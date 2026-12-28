// Örs CAD masaüstü kabuğu: derlenmiş arayüzü kendi protokolünden açar, internete çıkmaz.
const { app, BrowserWindow, protocol, net, shell, Menu } = require('electron');
const path = require('node:path'),
  { pathToFileURL } = require('node:url'),
  fs = require('node:fs');
protocol.registerSchemesAsPrivileged([
  { scheme: 'ors', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);
const root = path.join(__dirname, '..', 'dist');
if (!app.requestSingleInstanceLock()) app.quit();
let dialog;
const TRY_STEP = `new Promise(resolve => {
  const real = URL.createObjectURL;
  URL.createObjectURL = file => {
    file.text().then(text => resolve([file.size, text.slice(0, 12)].join(' ')));
    return real.call(URL, file);
  };
  ors.outward('step');
  setTimeout(() => resolve('yok: ' + document.querySelector('#status')?.textContent), 40000);
})`;
const pending = [];
const findFile = l => l.filter(a => /\.(ors|step|stp|stl|3mf|obj|svg)$/i.test(a) && fs.existsSync(a));
async function openFile(filePath) {
  const b = fs.readFileSync(filePath).toString('base64');
  await dialog.webContents.executeJavaScript(
    `(async()=>{for(let i=0;i<200&&!window.ors;i++)await new Promise(r=>setTimeout(r,50));const b=Uint8Array.from(atob(${JSON.stringify(b)}),c=>c.charCodeAt(0));await window.ors.receiveFile(new File([b],${JSON.stringify(path.basename(filePath))}));})()`,
  );
}
app.on('second-instance', (_, argv) => {
  if (!dialog) return;
  if (dialog.isMinimized()) dialog.restore();
  dialog.focus();
  findFile(argv.slice(1)).forEach(openFile);
});
app.on('open-file', (e, y) => {
  e.preventDefault();
  dialog ? openFile(y) : pending.push(y);
});
app.whenReady().then(() => {
  protocol.handle('ors', ist => {
    const u = new URL(ist.url),
      y = path.normalize(path.join(root, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
    if (y !== root && !y.startsWith(root + path.sep)) return new Response('', { status: 403 });
    return fs.existsSync(y) ? net.fetch(pathToFileURL(y).toString()) : new Response('', { status: 404 });
  });
  Menu.setApplicationMenu(null);
  dialog = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    title: 'Örs CAD',
    backgroundColor: '#f3f6f7',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  dialog.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  dialog.webContents.on('will-navigate', (e, u) => {
    if (!u.startsWith('ors://')) e.preventDefault();
  });
  dialog.loadURL('ors://uygulama/');
  dialog.webContents.once('did-finish-load', () => {
    if (process.env.ORS_DENEME) {
      setTimeout(async () => {
        console.log(
          'DENEME',
          await dialog.webContents.executeJavaScript(
            `JSON.stringify([!!window.ors, window.ors && (ors.add('text'), ors.last.get(ors.doc.nodes[0].id).size.volume), document.title])`,
          ),
        );
        // The STEP worker loads its own engine through the same protocol
        console.log('DENEME STEP', await dialog.webContents.executeJavaScript(TRY_STEP));
        app.quit();
      }, 6000);
    }
    [...pending, ...findFile(process.argv.slice(1))].forEach(openFile);
  });
});
app.on('window-all-closed', () => app.quit());
