// Prerenderizado: después de `vite build`, guarda cada página pública como
// HTML real (título, descripción, canonical y contenido propios).
//
// Por qué: el sitio es una SPA. Sin esto, todas las direcciones devuelven
// el mismo HTML vacío y el contenido solo aparece al ejecutar JavaScript;
// Google tarda mucho en indexarlas ("Descubierta: actualmente sin indexar")
// y los asistentes de IA, que no ejecutan JavaScript, no ven nada.
//
// Genera en dist/:
//   - <ruta>/index.html   una por página (RUTAS en src/entry-server.tsx)
//   - 404.html            Vercel la sirve con estado 404 en rutas inexistentes
//   - app.html            cascarón vacío para /admin (no se indexa)
//   - sitemap.xml         con las mismas rutas y la fecha del build
//
// Uso: lo ejecuta `npm run build` (ver package.json).

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(RAIZ, 'dist');
const SITIO = 'https://sanjuanmaravatio.org';

const { render, RUTAS, RUTAS_TARJETAS, RUTA_404, archivosDeRuta } = await import(
  pathToFileURL(path.join(RAIZ, 'dist-ssr', 'entry-server.js')).href
);

const plantilla = await readFile(path.join(DIST, 'index.html'), 'utf8');
const BLOQUE_SEO = /<!--seo:inicio-->[\s\S]*?<!--seo:fin-->/;
if (!BLOQUE_SEO.test(plantilla) || !plantilla.includes('<div id="root"></div>')) {
  throw new Error('index.html ya no tiene el bloque <!--seo:inicio-->…<!--seo:fin--> o el <div id="root">');
}

// React coloca al inicio del resultado las etiquetas de <head> que declara
// cada página (<title>, <meta>, <link>): se separan del contenido.
function separar(html) {
  const cabecera = [];
  let resto = html;
  for (;;) {
    const m = resto.match(/^(<title>[\s\S]*?<\/title>|<meta [^>]*>|<link [^>]*>)/);
    if (!m) break;
    // data-prerender: main.tsx las quita al arrancar, porque React vuelve a
    // crear las suyas y quedarían duplicadas.
    cabecera.push(m[1].replace(/^<(title|meta|link)/, '<$1 data-prerender'));
    resto = resto.slice(m[1].length);
  }
  return { cabecera: cabecera.join('\n    '), cuerpo: resto };
}

// Cada página se descarga bajo demanda (code splitting), así que su CSS y
// su JavaScript no van en el bundle principal. Aquí se enlazan en el HTML de
// la página: el CSS para que el contenido prerenderizado se vea con estilos
// desde el primer momento, y el JavaScript (modulepreload) para que baje en
// paralelo con el bundle principal en vez de esperar a que este se ejecute.
const manifest = JSON.parse(await readFile(path.join(DIST, '.vite', 'manifest.json'), 'utf8'));
const entrada = Object.values(manifest).find(m => m.isEntry);
const yaEnPlantilla = new Set();
(function marcar(m) {
  if (yaEnPlantilla.has(m.file)) return;
  yaEnPlantilla.add(m.file);
  (m.css ?? []).forEach(c => yaEnPlantilla.add(c));
  (m.imports ?? []).forEach(i => marcar(manifest[i]));
})(entrada);

function enlacesDePagina(ruta) {
  const css = new Set();
  const js = new Set();
  const visitar = clave => {
    const m = manifest[clave];
    if (!m) throw new Error(`${clave} no está en el manifest de Vite (¿cambió de lugar la página?)`);
    if (js.has(m.file) || yaEnPlantilla.has(m.file)) return;
    js.add(m.file);
    (m.css ?? []).forEach(c => { if (!yaEnPlantilla.has(c)) css.add(c); });
    (m.imports ?? []).forEach(visitar);
  };
  archivosDeRuta(ruta).forEach(visitar);
  return [
    ...[...css].map(c => `<link rel="stylesheet" crossorigin href="/${c}">`),
    ...[...js].map(j => `<link rel="modulepreload" crossorigin href="/${j}">`),
  ].join('\n    ');
}

async function pagina(ruta) {
  const { cabecera, cuerpo } = separar(await render(ruta));
  if (!cabecera.includes('<title')) throw new Error(`La ruta ${ruta} no declara <title> (falta <Seo />)`);
  const enlaces = enlacesDePagina(ruta);
  return plantilla
    .replace(BLOQUE_SEO, cabecera)
    .replace('</head>', enlaces ? `  ${enlaces}\n  </head>` : '</head>')
    .replace('<div id="root"></div>', `<div id="root">${cuerpo}</div>`);
}

// El build falla si una página no tiene su rewrite en vercel.json: sin él,
// Vercel respondería 404 en esa dirección.
const vercel = JSON.parse(await readFile(path.join(RAIZ, 'vercel.json'), 'utf8'));
const conRewrite = new Set(vercel.rewrites.map(r => r.source));
const sinRewrite = RUTAS.map(r => r.ruta).filter(r => r !== '/' && !conRewrite.has(r));
if (sinRewrite.length) {
  throw new Error(`Faltan rewrites en vercel.json para: ${sinRewrite.join(', ')}`);
}
if (!conRewrite.has('/eventos/navidad/virtual/:diseno')) {
  throw new Error('Falta en vercel.json el rewrite de /eventos/navidad/virtual/:diseno');
}

// Cascarón para /admin, guardado ANTES de sobrescribir index.html.
await writeFile(
  path.join(DIST, 'app.html'),
  plantilla.replace('<!--seo:inicio-->', '<meta name="robots" content="noindex" />\n    <!--seo:inicio-->'),
);

for (const { ruta } of RUTAS) {
  const destino = ruta === '/' ? path.join(DIST, 'index.html') : path.join(DIST, ruta, 'index.html');
  await mkdir(path.dirname(destino), { recursive: true });
  await writeFile(destino, await pagina(ruta));
  console.log(`✔ ${ruta}`);
}

// Tarjetas virtuales: una página por diseño, para que la vista previa del
// enlace (og:image) muestre la escena de ese diseño. No van al sitemap.
for (const ruta of RUTAS_TARJETAS) {
  const destino = path.join(DIST, ruta, 'index.html');
  await mkdir(path.dirname(destino), { recursive: true });
  await writeFile(destino, await pagina(ruta));
}
console.log(`✔ /eventos/navidad/virtual/<diseño> (${RUTAS_TARJETAS.length} tarjetas)`);

await writeFile(path.join(DIST, '404.html'), await pagina(RUTA_404));
console.log('✔ 404.html');

// El manifest solo hacía falta para compilar: no se publica.
await rm(path.join(DIST, '.vite'), { recursive: true, force: true });

const hoy = new Date().toISOString().slice(0, 10);
const urls = RUTAS.map(({ ruta, prioridad }) =>
  `  <url><loc>${SITIO}${ruta}</loc><lastmod>${hoy}</lastmod>${prioridad ? `<priority>${prioridad.toFixed(1)}</priority>` : ''}</url>`);
await writeFile(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`✔ sitemap.xml (${RUTAS.length} páginas)`);
