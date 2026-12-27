// Örs CAD masaüstü kabuğu: derlenmiş arayüzü kendi protokolünden açar, internete çıkmaz.
const { app, BrowserWindow, protocol, net, shell, Menu } = require('electron');
const path = require('node:path'), { pathToFileURL } = require('node:url'), fs = require('node:fs');
protocol.registerSchemesAsPrivileged([{ scheme: 'ors', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const kok = path.join(__dirname, '..', 'dist');
if (!app.requestSingleInstanceLock()) app.quit();
let pencere; const bekleyen = [];
const dosyaBul = l => l.filter(a => /\.(ors|stl|3mf|obj|svg)$/i.test(a) && fs.existsSync(a));
async function dosyaAc(yol) { const b = fs.readFileSync(yol).toString('base64'); await pencere.webContents.executeJavaScript(`(async()=>{for(let i=0;i<200&&!window.ors;i++)await new Promise(r=>setTimeout(r,50));const b=Uint8Array.from(atob(${JSON.stringify(b)}),c=>c.charCodeAt(0));await window.ors.dosyaAl(new File([b],${JSON.stringify(path.basename(yol))}));})()`); }
app.on('second-instance', (_, argv) => { if (!pencere) return; if (pencere.isMinimized()) pencere.restore(); pencere.focus(); dosyaBul(argv.slice(1)).forEach(dosyaAc); });
app.on('open-file', (e, y) => { e.preventDefault(); pencere ? dosyaAc(y) : bekleyen.push(y); });
app.whenReady().then(() => {
  protocol.handle('ors', ist => { const u = new URL(ist.url), y = path.normalize(path.join(kok, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname))); if (y !== kok && !y.startsWith(kok + path.sep)) return new Response('', { status: 403 }); return fs.existsSync(y) ? net.fetch(pathToFileURL(y).toString()) : new Response('', { status: 404 }); });
  Menu.setApplicationMenu(null);
  pencere = new BrowserWindow({ width: 1440, height: 900, minWidth: 900, minHeight: 600, title: 'Örs CAD', backgroundColor: '#f3f6f7', icon: path.join(__dirname, 'ikon.png'), webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false } });
  pencere.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; }); pencere.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('ors://')) e.preventDefault(); });
  pencere.loadURL('ors://uygulama/'); pencere.webContents.once('did-finish-load', () => { if (process.env.ORS_DENEME) { setTimeout(async () => { console.log('DENEME', await pencere.webContents.executeJavaScript(`JSON.stringify([!!window.ors, window.ors && (ors.ekle('yazi'), ors.son.get(ors.belge.dugum[0].id).olcu.hacim), document.title])`)); app.quit(); }, 6000); } [...bekleyen, ...dosyaBul(process.argv.slice(1))].forEach(dosyaAc); });
});
app.on('window-all-closed', () => app.quit());
