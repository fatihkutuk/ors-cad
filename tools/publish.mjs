// Web sürümünün yayın klasörünü kurar: cikti/yayin. Önce `npm run build` (programı dist'e, tanıtım sitesini cikti/tanitim'e derler) ve `composer install --no-dev` çalışmış olmalı.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
// Program app.orscad.com'da, tanıtım sayfası orscad.com'da durur; ikisi aynı klasörden sunulur, hesap ve veritabanı ortaktır.
// SITE_MOVED false iken orscad.com da programı açar, tanıtım sayfasına /tanitim/ ile bakılır. Google istemcisinde https://app.orscad.com
// "yetkili JavaScript kaynağı" olmadan true yapma: yeni adreste Google ile giriş çalışmaz.
const SITE_MOVED = true;
const target = process.argv[2] || 'cikti/yayin',
  s = `${target}/_sunucu`;
if (
  !existsSync('dist/index.html') ||
  !existsSync('cikti/tanitim/index.html') ||
  !existsSync('sunucu/vendor/autoload.php')
)
  throw new Error('Önce derle: npm run build ve sunucu içinde composer install --no-dev');
rmSync(target, { recursive: true, force: true });
mkdirSync(`${s}/bootstrap/cache`, { recursive: true });
cpSync('dist', target, { recursive: true });
cpSync('cikti/tanitim', `${target}/tanitim`, { recursive: true });
for (const k of [
  'app',
  'config',
  'database/migrations',
  'resources',
  'routes',
  'vendor',
  'bootstrap/app.php',
  'bootstrap/providers.php',
  'composer.json',
  'composer.lock',
  'artisan',
])
  cpSync(`sunucu/${k}`, `${s}/${k}`, { recursive: true });
writeFileSync(`${s}/bootstrap/cache/.gitignore`, '*\n!.gitignore\n');
writeFileSync(`${s}/.htaccess`, 'Require all denied\n');
writeFileSync(
  `${target}/index.php`,
  `<?php
// Örs CAD web sürümü: yalnız /api, /gizlilik, /kvkk ve /admin (altıyla) buraya gelir. Program dosyaları doğrudan sunulur.
use Illuminate\\Http\\Request;

define('LARAVEL_START', microtime(true));
require __DIR__.'/_sunucu/vendor/autoload.php';
(require __DIR__.'/_sunucu/bootstrap/app.php')->handleRequest(Request::capture());
`,
);
const summary = [...readFileSync('dist/index.html', 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
  .join(' ');
const G = 'https://accounts.google.com/gsi/';
export const csp = `default-src 'self'; script-src 'self' 'wasm-unsafe-eval' ${summary} ${G}client; style-src 'self' 'unsafe-inline' ${G}style; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob: ${G}; frame-src ${G}; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`;
writeFileSync(
  `${target}/.htaccess`,
  `Options -Indexes
DirectoryIndex index.html
AddType application/wasm .wasm
RewriteEngine On
RewriteCond %{HTTP_HOST} ^app\\.orscad\\.com$ [NC]
RewriteCond %{HTTPS} !=on
RewriteRule ^ https://app.orscad.com%{REQUEST_URI} [R=301,L]
RewriteCond %{HTTP_HOST} !^app\\.orscad\\.com$ [NC]
RewriteCond %{HTTPS} !=on [OR]
RewriteCond %{HTTP_HOST} ^www\\. [NC]
RewriteRule ^ https://orscad.com%{REQUEST_URI} [R=301,L]
RewriteRule ^(_sunucu|\\.git)(/|$) - [F,L]
RewriteRule (^|/)\\.(?!well-known) - [F,L]
${
  SITE_MOVED
    ? `RewriteCond %{HTTP_HOST} ^orscad\\.com$ [NC]
RewriteRule ^admin(/.*)?$ https://app.orscad.com%{REQUEST_URI} [R=302,L]
RewriteCond %{HTTP_HOST} ^orscad\\.com$ [NC]
RewriteRule ^(index\\.html)?$ tanitim/index.html [L]
RewriteCond %{HTTP_HOST} ^orscad\\.com$ [NC]
RewriteRule ^(robots\\.txt|sitemap\\.xml)$ tanitim/$1 [L]
RewriteRule ^robots\\.txt$ tanitim/robots-app.txt [L]
`
    : ''
}RewriteRule ^tanitim/?$ tanitim/index.html [L]
RewriteRule ^(api/.*|gizlilik|kvkk|admin(/.*)?)$ index.php [L]
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE application/wasm
</IfModule>
<IfModule mod_headers.c>
Header set X-Content-Type-Options "nosniff"
Header set Referrer-Policy "strict-origin-when-cross-origin"
Header set Strict-Transport-Security "max-age=15552000"
<FilesMatch "\\.html$">
Header set Content-Security-Policy "${csp}"
Header set Cache-Control "no-cache"
</FilesMatch>
<If "%{REQUEST_URI} =~ m#^/tanitim/#">
Header set Cache-Control "no-cache"
</If>
<If "%{REQUEST_URI} =~ m#^/(tanitim/)?assets/#">
Header set Cache-Control "public, max-age=31536000, immutable"
</If>
</IfModule>
`,
);
// A rewrite to a file that is not there would take the whole site down, so the build stops here instead
const rules = readFileSync(`${target}/.htaccess`, 'utf8').matchAll(
  /^RewriteRule \S+ ([\w./-]+\.(?:html|php|txt)) \[L\]/gm,
);
const missing = [...rules].map(rule => rule[1]).filter(file => !existsSync(`${target}/${file}`));
if (missing.length) throw new Error(`.htaccess olmayan dosyaya yönlendiriyor: ${missing.join(', ')}`);
console.log(`${target} hazır`);
