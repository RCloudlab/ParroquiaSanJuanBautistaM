import sharp from 'sharp';

// Vista pública del enlace: la foto privada de cada familia no sale del navegador.
const escena = await sharp('public/navidad/belen-azul.webp')
  .resize(660, 630, { fit: 'cover', position: 'north' })
  .toBuffer();

const texto = Buffer.from(`
<svg width="540" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect width="540" height="630" fill="#0a2455"/>
  <path d="M42 82H498" stroke="#dfbd70" stroke-width="2"/>
  <text x="270" y="185" text-anchor="middle" fill="#dfbd70" font-family="Arial, sans-serif" font-weight="bold" font-size="25" letter-spacing="5">NAVIDAD EN FAMILIA</text>
  <text x="270" y="292" text-anchor="middle" fill="#fff8e9" font-family="Georgia, serif" font-style="italic" font-size="77">¡Feliz</text>
  <text x="270" y="378" text-anchor="middle" fill="#fff8e9" font-family="Georgia, serif" font-style="italic" font-size="77">Navidad!</text>
  <path d="M182 426H358" stroke="#dfbd70" stroke-width="2"/>
  <text x="270" y="490" text-anchor="middle" fill="#e9e8df" font-family="Arial, sans-serif" font-size="29">Abre tu tarjeta virtual</text>
  <text x="270" y="565" text-anchor="middle" fill="#dfbd70" font-family="Arial, sans-serif" font-size="22">Parroquia San Juan Bautista</text>
</svg>`);

await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#0a2455' } })
  .composite([{ input: escena, left: 0, top: 0 }, { input: texto, left: 660, top: 0 }])
  .jpeg({ quality: 87, mozjpeg: true })
  .toFile('public/navidad/vista-whatsapp.jpg');
