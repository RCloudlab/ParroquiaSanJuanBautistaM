import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { DISENOS } from '../src/data/tarjetaNavidad.ts';

// Vistas públicas de los enlaces de Navidad (la imagen que muestran WhatsApp
// y Facebook al compartirlos). La foto privada de cada familia no sale del
// navegador, así que la vista es siempre la ilustración del diseño.
//
//   vistas/<diseño>.jpg  tarjeta virtual de cada diseño
//                        (/eventos/navidad/virtual/<diseño>)
//   vista-bordado.jpg    tarjeta virtual sin diseño en la dirección
//                        (/eventos/navidad/virtual, enlaces anteriores)
//   vista-crear.jpg      creador (/eventos/navidad)
//
// Uso: node scripts/crear-vista-whatsapp.mjs   (requiere Node 22.18 o posterior)
// Hay que volver a ejecutarlo al agregar un diseño o cambiar su ilustración.

const ANCHO_ESCENA = 660;
const ALTO = 630;

// Estrella de Belén para los diseños sin ilustración.
function escenaPlana(d) {
  return sharp(Buffer.from(`
<svg width="${ANCHO_ESCENA}" height="${ALTO}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.fondo[0]}"/><stop offset="1" stop-color="${d.fondo[1]}"/></linearGradient>
    <radialGradient id="l"><stop offset="0" stop-color="#ffe8aa" stop-opacity="0.45"/><stop offset="1" stop-color="#ffe8aa" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${ANCHO_ESCENA}" height="${ALTO}" fill="url(#f)"/>
  <circle cx="330" cy="315" r="300" fill="url(#l)"/>
  <rect x="26" y="26" width="${ANCHO_ESCENA - 52}" height="${ALTO - 52}" fill="none" stroke="${d.acento}" stroke-width="3"/>
  <g transform="translate(330 315) scale(2.2)" fill="${d.acento}">
    <path d="M0-96 9-9 96 0 9 9 0 96-9 9-96 0-9-9Z"/>
    <path d="M0-52 6-6 52 0 6 6 0 52-6 6-52 0-6-6Z" transform="rotate(45)" opacity="0.55"/>
  </g>
</svg>`)).png().toBuffer();
}

async function crearVista(archivo, d, invitacion) {
  // El panel de texto toma el color de la zona de texto de la tarjeta.
  const superior = d.disposicion === 'superior';
  const fondo = superior ? d.fondo[0] : d.fondo[1];
  const escena = d.ilustracion
    ? await sharp(`public${d.ilustracion}`)
      // La escena queda del lado contrario al texto de la tarjeta.
      .resize(ANCHO_ESCENA, ALTO, { fit: 'cover', position: superior ? 'south' : 'north' })
      .toBuffer()
    : await escenaPlana(d);

  const texto = Buffer.from(`
<svg width="540" height="${ALTO}" xmlns="http://www.w3.org/2000/svg">
  <rect width="540" height="${ALTO}" fill="${fondo}"/>
  <path d="M42 82H498" stroke="${d.acento}" stroke-width="2"/>
  <text x="270" y="185" text-anchor="middle" fill="${d.acento}" font-family="Arial, sans-serif" font-weight="bold" font-size="25" letter-spacing="5">NAVIDAD EN FAMILIA</text>
  <text x="270" y="292" text-anchor="middle" fill="${d.texto}" font-family="Georgia, serif" font-style="italic" font-size="77">¡Feliz</text>
  <text x="270" y="378" text-anchor="middle" fill="${d.texto}" font-family="Georgia, serif" font-style="italic" font-size="77">Navidad!</text>
  <path d="M182 426H358" stroke="${d.acento}" stroke-width="2"/>
  <text x="270" y="490" text-anchor="middle" fill="${d.suave}" font-family="Arial, sans-serif" font-size="29">${invitacion}</text>
  <text x="270" y="565" text-anchor="middle" fill="${d.acento}" font-family="Arial, sans-serif" font-size="22">Parroquia San Juan Bautista</text>
</svg>`);

  await sharp({ create: { width: 1200, height: ALTO, channels: 3, background: fondo } })
    .composite([{ input: escena, left: 0, top: 0 }, { input: texto, left: ANCHO_ESCENA, top: 0 }])
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile(`public/navidad/${archivo}`);
}

const diseno = id => DISENOS.find(d => d.id === id);

await mkdir('public/navidad/vistas', { recursive: true });
for (const d of DISENOS) {
  await crearVista(`vistas/${d.id}.jpg`, d, 'Con cariño para ti');
}
await crearVista('vista-bordado.jpg', diseno('bordado'), 'Con cariño para ti');
await crearVista('vista-crear.jpg', diseno('belen-ilustrado'), 'Crea la tarjeta de tu familia');
console.log(`✔ ${DISENOS.length} vistas de diseño + vista-bordado.jpg + vista-crear.jpg`);
