// Prepara la carpeta _publicar/ con SOLO lo que hay que subir a Hostinger (public_html).
// - Copia las páginas, css, js, fuentes y únicamente las imágenes que la web usa.
// - Cambia la dirección provisional de GitHub Pages por el dominio definitivo.
// - Cambia el texto del alojamiento (GitHub Pages -> Hostinger) en privacidad y cookies.
// - Ajusta la 404 para que funcione en cualquier ruta y crea el .htaccess.
// Uso (desde la carpeta rivers-nueva):  node _src/preparar-hostinger.mjs https://www.dominio.es
// Sin dominio deja el marcador DOMINIO-PENDIENTE y avisa de que NO se puede subir así.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '_publicar');
const PROVISIONAL = 'https://tenisraul162010-lab.github.io/rivers-nueva';
const arg = (process.argv[2] || '').replace(/\/+$/, '');
if (arg && !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(arg)) {
  console.error('El dominio debe ser como https://www.ejemplo.es (con https y sin carpeta).');
  process.exit(1);
}
const dominio = arg || 'https://DOMINIO-PENDIENTE';
const host = dominio.replace('https://', '');

// Textos del alojamiento: deben existir tal cual; si alguien los cambia, el script se para.
const HOSTING = [
  ['politica-de-privacidad.html',
   'esta web está alojada en GitHub Pages, un servicio de GitHub (Estados Unidos). GitHub registra la dirección IP de quien visita la web por motivos de seguridad, según su propia política de privacidad, y figura en la lista oficial del Marco de Privacidad de Datos UE-EE. UU.',
   'esta web está alojada en Hostinger. Como cualquier servidor, registra datos técnicos de las visitas, como la dirección IP, por motivos de seguridad y funcionamiento. Hostinger publica un acuerdo de tratamiento de datos (DPA) que forma parte de sus condiciones de servicio.'],
  ['politica-de-cookies.html',
   'El alojamiento (GitHub Pages) no instala cookies en su navegador.',
   'El alojamiento (Hostinger) no instala cookies en su navegador.'],
];

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
const paginas = readdirSync(root).filter(f => f.endsWith('.html'));
const texto = [...paginas, 'robots.txt', 'sitemap.xml', ...readdirSync(join(root, 'css')).map(f => 'css/' + f), ...readdirSync(join(root, 'js')).map(f => 'js/' + f)];
const todo = texto.map(f => readFileSync(join(root, f), 'utf8')).join('\n');

// Imágenes: solo las que aparecen, más la grande de cada "-800" (la abre el visor de la galería).
const imgs = readdirSync(join(root, 'img')).filter(f => {
  if (f.startsWith('muro-exterior')) return false; // foto retirada: no se publica nunca
  if (todo.includes('img/' + f) || todo.includes('/' + f)) return true;
  const m = f.match(/^(.+)\.jpg$/);
  return m && !m[1].endsWith('-800') && todo.includes('img/' + m[1] + '-800.jpg');
});
const fuentes = readdirSync(join(root, 'fonts')).filter(f => todo.includes(f));
for (const d of ['css', 'js', 'img', 'fonts']) mkdirSync(join(out, d));
for (const f of imgs) copyFileSync(join(root, 'img', f), join(out, 'img', f));
for (const f of fuentes) copyFileSync(join(root, 'fonts', f), join(out, 'fonts', f));

for (const f of texto) {
  let t = readFileSync(join(root, f), 'utf8').split(PROVISIONAL).join(dominio);
  for (const [archivo, viejo, nuevo] of HOSTING) if (archivo === f) {
    if (!t.includes(viejo)) { console.error(`No encuentro el texto del alojamiento en ${f}. Revisa el script.`); process.exit(1); }
    t = t.replace(viejo, nuevo);
  }
  if (f === '404.html') {
    // La 404 se sirve en cualquier ruta (/a/b/c): sus enlaces tienen que empezar por /.
    const abs = u => /^(https?:|mailto:|tel:|#|\/|data:)/.test(u) ? u : '/' + u.replace(/^\.\//, '');
    t = t.replace(/\b(href|src)="([^"]*)"/g, (m, a, u) => `${a}="${abs(u)}"`)
         .replace(/\bsrcset="([^"]*)"/g, (m, s) => `srcset="${s.split(',').map(p => { const [u, w] = p.trim().split(/\s+/); return abs(u) + (w ? ' ' + w : ''); }).join(', ')}"`);
  }
  writeFileSync(join(out, f), t);
}

// .htaccess (Hostinger usa LiteSpeed, que lo lee igual que Apache)
const sinWww = host.replace(/^www\./, ''), conWww = host.startsWith('www.');
writeFileSync(join(out, '.htaccess'), `# Diseños y reformas River's - configuración para Hostinger
ErrorDocument 404 /404.html

RewriteEngine On
${arg ? `# Todo por https y siempre en ${dominio}
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} ${conWww ? '!^www\\.' : '^www\\.'} [NC]
RewriteRule ^ ${dominio}%{REQUEST_URI} [L,R=301]` : `# Todo por https (falta el dominio para fijar con o sin www)
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]`}
# /index.html -> /
RewriteRule ^index\\.html$ / [L,R=301]

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  # Activar solo cuando el https funcione bien varios días:
  # Header always set Strict-Transport-Security "max-age=31536000"
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType text/css "access plus 1 day"
  ExpiresByType application/javascript "access plus 1 day"
  ExpiresByType image/jpeg "access plus 1 month"
  ExpiresByType image/png "access plus 1 month"
  ExpiresByType image/webp "access plus 1 month"
  ExpiresByType font/woff2 "access plus 1 year"
</IfModule>
`);

// Comprobaciones: nada provisional, nada interno, ningún recurso local roto.
const errores = [];
const publicados = new Set();
const recorre = (d, p = '') => readdirSync(d, { withFileTypes: true }).forEach(e => e.isDirectory() ? recorre(join(d, e.name), p + e.name + '/') : publicados.add(p + e.name));
recorre(out);
for (const f of publicados) {
  if (/^(_src|_legal|\.git)|muro-exterior|\.md$/i.test(f)) errores.push('No debería publicarse: ' + f);
  if (!/\.(html|txt|xml|css|js|htaccess)$/.test(f)) continue;
  const t = readFileSync(join(out, f), 'utf8');
  if (/github/i.test(t)) errores.push('Queda "github" en ' + f);
  if (!f.endsWith('.html')) continue;
  for (const [, , u] of t.matchAll(/\b(href|src)="([^"#?]+)/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(u)) continue;
    const r = u.replace(/^\.?\//, '');
    if (r && !publicados.has(r)) errores.push(`Enlace roto en ${f}: ${u}`);
  }
  for (const [, s] of t.matchAll(/srcset="([^"]+)"/g)) for (const p of s.split(',')) {
    const r = p.trim().split(/\s+/)[0].replace(/^\//, '');
    if (!publicados.has(r)) errores.push(`Imagen que falta en ${f}: ${r}`);
  }
}
console.log(`Carpeta lista: _publicar/ (${publicados.size} archivos, ${imgs.length} imágenes de ${readdirSync(join(root, 'img')).length}). Dominio: ${dominio}`);
if (errores.length) { console.error(errores.join('\n')); process.exit(1); }
if (!arg) console.log('AVISO: sin dominio. Esta carpeta NO se puede subir todavía: vuelve a ejecutar el script con el dominio definitivo.');
