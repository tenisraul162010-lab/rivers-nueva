// Monta las páginas interiores: cabecera, barra y pie comunes + el cuerpo de cada página.
// Uso: node _src/build.mjs   (desde la carpeta rivers-nueva)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';


// Fotos: el navegador elige la versión de 800 px o la grande según la pantalla
import { existsSync } from 'node:fs';
// Lee el ancho real de un JPG en su cabecera (el width del HTML no siempre coincide)
function jpgWidth(file) {
  const b = readFileSync(file);
  for (let i = 2; i < b.length - 9;) {
    if (b[i] !== 0xFF) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return b.readUInt16BE(i + 7);
    i += 2 + b.readUInt16BE(i + 2);
  }
  return 0;
}
function srcset(html) {
  return html.replace(/<img\b([^>]*?)\bsrc="img\/([^"]+?)\.jpg"([^>]*)>/g, (tag, pre, name, post) => {
    if (/srcset=|ledger-preview/.test(tag) || name.endsWith('-800') || !existsSync(join(root, 'img', name + '-800.jpg'))) return tag;
    const big = jpgWidth(join(root, 'img', name + '.jpg')), small = jpgWidth(join(root, 'img', name + '-800.jpg'));
    if (!big || !small || small >= big) return tag;
    const sizes = /\bsizes=/.test(tag) ? '' : ' sizes="(max-width: 760px) 100vw, 50vw"';
    return `<img${pre}src="img/${name}.jpg" srcset="img/${name}-800.jpg ${small}w, img/${name}.jpg ${big}w"${sizes}${post}>`;
  });
}
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = join(root, '_src', 'pages');

// Mismo menú que la web original: Inicio, Quiénes somos, Servicios (4), Galería, Contacto y Pide presupuesto
const services = [
  ['construccion-desde-plano.html', 'Construcción desde plano'],
  ['reformas-integrales.html', 'Reformas integrales'],
  ['reformas-de-bano.html', 'Reformas de baños'],
  ['reformas-de-cocina.html', 'Reformas de cocinas'],
];

export function bar(current, file) {
  const cur = id => (id === current ? ' aria-current="page"' : '');
  const svc = services.map(([href, label]) =>
    `<a href="${href}"${href === file ? ' aria-current="page"' : ''}>${label}</a>`).join('\n        ');
  return `<header class="bar">
  <a class="bar-name" href="./" aria-label="Diseños y reformas River's, inicio"><img src="img/foto1.png" alt="" width="420" height="278"></a>
  <nav class="bar-links" aria-label="Navegación principal">
    <a href="./"${cur('inicio')}>Inicio</a>
    <a href="quienes-somos.html"${cur('quienes')}>Quiénes somos</a>
    <div class="drop${current === 'servicios' ? ' is-current' : ''}">
      <button type="button" aria-expanded="false">Servicios <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg></button>
      <div class="drop-list">
        ${svc}
      </div>
    </div>
    <a href="galeria.html"${cur('trabajos')}>Galería</a>
    <a href="contacto.html"${cur('contacto')}>Contacto</a>
    <a class="btn" href="presupuesto.html">Pide presupuesto</a>
  </nav>
  ${menu()}
</header>`;
}

export function menu(extraClass = '') {
  return `<details class="bar-menu${extraClass}">
    <summary>Menú</summary>
    <nav aria-label="Menú">
      <a href="./">Inicio</a>
      <a href="quienes-somos.html">Quiénes somos</a>
      <p class="menu-group">Servicios</p>
      ${services.map(([href, label]) => `<a class="sub" href="${href}">${label}</a>`).join('\n      ')}
      <a href="galeria.html">Galería</a>
      <a href="contacto.html">Contacto</a>
      <a class="btn" href="presupuesto.html">Pide presupuesto</a>
    </nav>
  </details>`;
}

export const foot = `<footer class="foot foot-full">
  <div class="foot-col">
    <p class="foot-name">Diseños y reformas River's</p>
    <p>Calle Carretera de Loeches 6<br>28500 Arganda del Rey, Madrid, España</p>
    <p>Lunes a viernes, de 9:00 a 18:00</p>
  </div>
  <div class="foot-col">
    <p class="foot-h">Contacto</p>
    <p><a href="tel:+34614239410">614 239 410</a></p>
    <p><a href="mailto:reformasrivers@gmail.com">reformasrivers@gmail.com</a></p>
    <p><a href="https://wa.me/34614239410" target="_blank" rel="noopener">WhatsApp</a></p>
  </div>
  <nav class="foot-col" aria-label="Enlaces legales">
    <p class="foot-h">Enlaces legales</p>
    <p><a href="aviso-legal.html">Aviso legal</a></p>
    <p><a href="politica-de-privacidad.html">Política de privacidad</a></p>
    <p><a href="politica-de-cookies.html">Política de cookies</a></p>
    <p><a href="declaracion-de-accesibilidad.html">Accesibilidad</a></p>
    <p><a href="aviso-legal.html#reclamaciones">Existen hojas de reclamaciones a disposición del consumidor</a></p>
  </nav>
  <img class="foot-logo" src="img/foto1.png" alt="Logotipo de Diseños y reformas River's" width="420" height="278" loading="lazy">
  <p class="foot-copy">© 2026 Diseños y reformas River's. Todos los derechos reservados.</p>
</footer>
<a class="wa" href="https://wa.me/34614239410" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp a Diseños y reformas River's">
  <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M16.04 3C9.4 3 4 8.4 4 15.03c0 2.12.55 4.18 1.6 6L4 29l8.17-1.57a12.03 12.03 0 0 0 3.87.63h.01C22.7 28.06 28 22.66 28 16.03 28 9.4 22.68 3 16.04 3zm0 22.04c-1.2 0-2.38-.32-3.4-.93l-.24-.15-4.85.93.95-4.72-.16-.25a9.97 9.97 0 0 1-1.54-5.3c0-5.5 4.5-9.98 10.03-9.98 5.52 0 9.99 4.47 9.99 9.98 0 5.5-4.47 10.42-9.78 10.42zm5.5-7.45c-.3-.15-1.78-.88-2.05-.98-.28-.1-.48-.15-.68.15-.2.3-.78.98-.95 1.18-.18.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.18-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.68-1.64-.93-2.25-.25-.58-.5-.5-.68-.51h-.58c-.2 0-.53.08-.8.38-.28.3-1.05 1.03-1.05 2.5s1.08 2.9 1.23 3.1c.15.2 2.12 3.25 5.15 4.55.72.3 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.08 1.78-.73 2.03-1.43.25-.7.25-1.3.18-1.43-.08-.13-.28-.2-.58-.35z"/></svg>
</a>`;

function page({ title, description, current, scripts, robots }, body, file) {
  const extra = (scripts || '').split(',').map(s => s.trim()).filter(Boolean)
    .map(s => `<script src="js/${s}.js" defer></script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" content="#ffffff">
<title>${title}</title>
<meta name="description" content="${description}">
${robots ? `<meta name="robots" content="${robots}">\n` : ''}<link rel="icon" type="image/png" href="img/favicon.png">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Diseños y reformas River's">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="https://tenisraul162010-lab.github.io/rivers-nueva/img/og.jpg">
<link rel="preload" href="fonts/bricolagegrotesque-latin.woff2" as="font" type="font/woff2" crossorigin>
<link href="css/fonts.css" rel="stylesheet">
<link rel="canonical" href="https://tenisraul162010-lab.github.io/rivers-nueva/${file}">
<link rel="stylesheet" href="css/rivers-nueva.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Saltar al contenido</a>

${bar(current, file)}

<main id="main">
${body.trim()}
</main>

${foot}

<script src="js/rivers-nueva.js" defer></script>
${extra}
</body>
</html>
`;
}

for (const file of readdirSync(pagesDir).filter(f => f.endsWith('.html'))) {
  const src = readFileSync(join(pagesDir, file), 'utf8');
  const m = src.match(/^<!--([\s\S]*?)-->\s*/);
  const meta = {};
  if (m) for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  writeFileSync(join(root, file), srcset(page(meta, m ? src.slice(m[0].length) : src, file)));
  console.log('ok', file);
}

// La portada se escribe a mano; aquí solo se le pone el mismo menú y el mismo pie
{
  const home = join(root, 'index.html');
  let h = readFileSync(home, 'utf8');
  h = h.replace(/<!--MENU-->[\s\S]*?<!--\/MENU-->/, `<!--MENU-->\n${bar('inicio', 'index.html')}\n<!--/MENU-->`);
  h = h.replace(/<!--FOOT-->[\s\S]*?<!--\/FOOT-->/, `<!--FOOT-->\n${foot}\n<!--/FOOT-->`);
  writeFileSync(home, srcset(h));
  console.log('ok index.html (menú y pie)');
}