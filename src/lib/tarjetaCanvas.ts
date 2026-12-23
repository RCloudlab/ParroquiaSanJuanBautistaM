import type { DisenoTarjeta, MensajeTarjeta } from '../data/tarjetaNavidad';

// Dibuja la tarjeta navideña en un <canvas>. Todo ocurre en el navegador:
// la foto de la familia nunca se sube a ningún servidor.
//
// Formato 4:5 (1080×1350): el que mejor se ve en WhatsApp e Instagram.

export const ANCHO = 1080;
export const ALTO = 1350;

/** Ventana (arco) donde va la foto. */
export const ARCO = { x: 260, y: 236, w: 560, h: 540 };
/** Retrato secundario de la familia en las tarjetas con pesebre ilustrado. */
export const ARCO_ILUSTRADO = { x: 788, y: 698, w: 238, h: 248 };
export const ARCO_ILUSTRADO_SUPERIOR = { x: 788, y: 1000, w: 238, h: 248 };

export interface PosicionTarjeta { fotoX: number; fotoY: number; textoY: number }
export const POSICION_INICIAL: PosicionTarjeta = { fotoX: 0, fotoY: 0, textoY: 0 };

export function marcoFoto(diseno: DisenoTarjeta, posicion: PosicionTarjeta = POSICION_INICIAL) {
  const base = diseno.disposicion === 'superior' ? ARCO_ILUSTRADO_SUPERIOR : diseno.ilustracion ? ARCO_ILUSTRADO : ARCO;
  return {
    ...base,
    x: (diseno.fotoIzquierda ? ANCHO - base.x - base.w : base.x) + posicion.fotoX * (diseno.ilustracion ? 34 : 70),
    y: base.y + (diseno.disposicion === 'superior' ? Math.min(0, posicion.fotoY) * 60 : posicion.fotoY * (diseno.ilustracion ? 40 : 48)),
  };
}

export interface Encuadre {
  /** 1 = la foto cubre justo el arco; más = acercamiento. */
  zoom: number;
  /** Desplazamiento de -1 a 1 dentro de lo que sobra de la foto. */
  x: number;
  y: number;
}

export interface DatosTarjeta {
  apellido: string;
  mensaje: MensajeTarjeta;
  diseno: DisenoTarjeta;
  foto: HTMLImageElement | null;
  ilustracion: HTMLImageElement | null;
  encuadre: Encuadre;
  posicion: PosicionTarjeta;
}

const SERIF = '"Cinzel", "Times New Roman", serif';
const SANS = '"Lato", "Helvetica Neue", Arial, sans-serif';

/** Carga las tipografías del sitio antes de dibujar (si no, el canvas
 *  usaría la de respaldo en el primer trazo). */
export async function cargarFuentes() {
  await Promise.all([cargarTipografias(), cargarLogo()]);
}

// Logo de la parroquia: es lo único que lleva el pie de la tarjeta.
let logo: HTMLImageElement | null = null;
const logosTenidos = new Map<string, HTMLCanvasElement>();

function cargarLogo() {
  return new Promise<void>(listo => {
    if (logo) { listo(); return; }
    const img = new Image();
    img.onload = () => { logo = img; listo(); };
    img.onerror = () => listo(); // sin logo la tarjeta se dibuja igual
    img.src = '/logo.png';
  });
}

/** Dibuja el logo centrado en `cx`, con `alto` px y teñido de `color`
 *  (el archivo es de un solo tono; se pinta con el color de cada diseño). */
function dibujarLogo(ctx: CanvasRenderingContext2D, cx: number, y: number, alto: number, color: string) {
  if (!logo) return;
  let tenido = logosTenidos.get(color);
  if (!tenido) {
    tenido = document.createElement('canvas');
    tenido.width = logo.naturalWidth;
    tenido.height = logo.naturalHeight;
    const t = tenido.getContext('2d');
    if (!t) return;
    t.drawImage(logo, 0, 0);
    t.globalCompositeOperation = 'source-in';
    t.fillStyle = color;
    t.fillRect(0, 0, tenido.width, tenido.height);
    logosTenidos.set(color, tenido);
  }
  const ancho = alto * (logo.naturalWidth / logo.naturalHeight);
  ctx.drawImage(tenido, cx - ancho / 2, y, ancho, alto);
}

/**
 * Logo sobre una ilustración, sin franja de fondo: mira qué tan clara es la
 * zona donde va y elige logo blanco u oscuro, con un halo suave del tono
 * contrario para que se lea sobre cualquier dibujo.
 */
function dibujarLogoSobreImagen(ctx: CanvasRenderingContext2D, cx: number, y: number, alto: number) {
  if (!logo) return;
  const ancho = alto * (logo.naturalWidth / logo.naturalHeight);
  let claro = false;
  try {
    const { data } = ctx.getImageData(Math.round(cx - ancho / 2), y, Math.round(ancho), alto);
    let suma = 0;
    for (let i = 0; i < data.length; i += 16) suma += data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    claro = suma / (data.length / 16) > 140;
  } catch {
    /* sin acceso a los píxeles: se usa el logo blanco */
  }
  ctx.save();
  ctx.shadowColor = claro ? 'rgba(255, 250, 238, 0.9)' : 'rgba(0, 0, 0, 0.75)';
  ctx.shadowBlur = 14;
  dibujarLogo(ctx, cx, y, alto, claro ? '#3b2616' : '#ffffff');
  // Segunda pasada: refuerza el halo sin engrosar el trazo.
  dibujarLogo(ctx, cx, y, alto, claro ? '#3b2616' : '#ffffff');
  ctx.restore();
}

async function cargarTipografias() {
  if (!document.fonts?.load) return;
  await Promise.all([
    document.fonts.load(`700 80px ${SERIF}`),
    document.fonts.load(`600 60px ${SERIF}`),
    document.fonts.load(`400 38px ${SANS}`),
    document.fonts.load(`700 28px ${SANS}`),
    document.fonts.load(`italic 400 38px ${SANS}`),
    document.fonts.load('italic 600 88px "Cormorant Garamond"'),
  ]).catch(() => undefined);
}

/** Generador determinista: los mismos adornos en cada redibujado. */
function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function espaciado(ctx: CanvasRenderingContext2D, valor: string) {
  // letterSpacing en canvas aún no existe en todos los navegadores.
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = valor;
}

function trazarArco(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function estrella(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, puntas = 4, hundido = 0.38) {
  ctx.beginPath();
  for (let i = 0; i < puntas * 2; i++) {
    const radio = i % 2 === 0 ? r : r * hundido;
    const a = (Math.PI * i) / puntas - Math.PI / 2;
    ctx.lineTo(cx + Math.cos(a) * radio, cy + Math.sin(a) * radio);
  }
  ctx.closePath();
  ctx.fill();
}

/** Flor de nochebuena: dos coronas de pétalos puntiagudos y centro dorado. */
function nochebuena(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, petalo: string, petalo2: string, hoja: string) {
  const corona = (n: number, largo: number, ancho: number, color: string, giro: number) => {
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((Math.PI * 2 * i) / n + giro);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(ancho, -largo * 0.5, 0, -largo);
      ctx.quadraticCurveTo(-ancho, -largo * 0.5, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  };
  corona(6, r * 1.25, r * 0.42, hoja, Math.PI / 6);
  corona(7, r, r * 0.4, petalo, 0);
  corona(6, r * 0.62, r * 0.28, petalo2, 0.4);
  ctx.fillStyle = '#f5d98f';
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r * 0.1, cy + Math.sin(a) * r * 0.1, r * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Ramita de acebo: dos hojas y tres bayas. */
function acebo(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, giro: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(giro);
  ctx.fillStyle = '#2f7a4d';
  for (const lado of [-1, 1]) {
    ctx.save();
    ctx.rotate(lado * 0.75);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(r * 0.5, -r * 0.3, r * 0.45, -r * 0.95, 0, -r * 1.3);
    ctx.bezierCurveTo(-r * 0.45, -r * 0.95, -r * 0.5, -r * 0.3, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c62a3a';
  for (const [bx, by] of [[0, 0], [-r * 0.2, r * 0.22], [r * 0.2, r * 0.22]]) {
    ctx.beginPath();
    ctx.arc(bx, by, r * 0.17, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function dibujarAdornos(ctx: CanvasRenderingContext2D, d: DisenoTarjeta) {
  const rnd = azar(d.id.length * 97 + 11);
  const esquinas: [number, number, number][] = [
    [112, 112, 0], [ANCHO - 112, 112, 1], [112, ALTO - 112, 2], [ANCHO - 112, ALTO - 112, 3],
  ];

  if (d.adorno === 'estrellas' || d.adorno === 'nieve') {
    const n = d.adorno === 'estrellas' ? 90 : 110;
    for (let i = 0; i < n; i++) {
      const x = 70 + rnd() * (ANCHO - 140);
      const y = 70 + rnd() * (ALTO - 140);
      const r = 1.2 + rnd() * (d.adorno === 'estrellas' ? 2.4 : 4.2);
      ctx.globalAlpha = 0.25 + rnd() * 0.6;
      ctx.fillStyle = d.adorno === 'estrellas' && i % 9 === 0 ? d.acento : '#ffffff';
      if (d.adorno === 'estrellas' && i % 6 === 0) {
        estrella(ctx, x, y, r * 3.4);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    // Estrellas doradas en las esquinas
    ctx.fillStyle = d.acento;
    for (const [x, y] of esquinas) {
      estrella(ctx, x, y, 30);
      ctx.globalAlpha = 0.5;
      estrella(ctx, x, y, 46, 8, 0.3);
      ctx.globalAlpha = 1;
    }
  }

  if (d.adorno === 'nochebuenas') {
    for (const [x, y] of esquinas) nochebuena(ctx, x, y, 62, '#e23a4c', '#ff6b75', '#1f6a45');
  }

  if (d.adorno === 'acebo') {
    const giros = [Math.PI * 0.75, -Math.PI * 0.75, Math.PI * 0.25, -Math.PI * 0.25];
    for (const [x, y, i] of esquinas) acebo(ctx, x, y, 52, giros[i]);
    // Motas doradas sobre el papel
    for (let i = 0; i < 60; i++) {
      ctx.globalAlpha = 0.18 + rnd() * 0.3;
      ctx.fillStyle = d.acento;
      ctx.beginPath();
      ctx.arc(70 + rnd() * (ANCHO - 140), 70 + rnd() * (ALTO - 140), 1.5 + rnd() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

}

function dibujarFoto(ctx: CanvasRenderingContext2D, datos: DatosTarjeta) {
  const { x, y, w, h } = marcoFoto(datos.diseno, datos.posicion);
  const { foto, diseno: d, encuadre } = datos;

  ctx.save();
  trazarArco(ctx, x, y, w, h);
  ctx.clip();

  if (foto && foto.naturalWidth > 0) {
    const escala = Math.max(w / foto.naturalWidth, h / foto.naturalHeight) * encuadre.zoom;
    const fw = foto.naturalWidth * escala;
    const fh = foto.naturalHeight * escala;
    const sobraX = (fw - w) / 2;
    const sobraY = (fh - h) / 2;
    ctx.drawImage(foto, x - sobraX + encuadre.x * sobraX, y - sobraY + encuadre.y * sobraY, fw, fh);
  } else {
    // Sin foto: la estrella de Belén sobre un resplandor
    const g = ctx.createRadialGradient(x + w / 2, y + h * 0.45, 10, x + w / 2, y + h * 0.45, h * 0.7);
    g.addColorStop(0, 'rgba(255, 236, 180, 0.55)');
    g.addColorStop(1, 'rgba(255, 236, 180, 0.04)');
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = d.acento;
    ctx.globalAlpha = 0.35;
    estrella(ctx, x + w / 2, y + h * 0.45, 190, 8, 0.2);
    ctx.globalAlpha = 1;
    estrella(ctx, x + w / 2, y + h * 0.45, 120, 4, 0.3);
  }
  ctx.restore();

  // Marco doble del arco
  ctx.strokeStyle = d.acento;
  ctx.lineWidth = 7;
  trazarArco(ctx, x, y, w, h);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.7;
  trazarArco(ctx, x - 16, y - 16, w + 32, h + 32);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/** Parte el texto en renglones que quepan en `ancho`. */
function renglones(ctx: CanvasRenderingContext2D, texto: string, ancho: number) {
  const lineas: string[] = [];
  let actual = '';
  for (const palabra of texto.split(/\s+/)) {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (ctx.measureText(prueba).width > ancho && actual) {
      lineas.push(actual);
      actual = palabra;
    } else {
      actual = prueba;
    }
  }
  if (actual) lineas.push(actual);
  return lineas;
}

/** Ajusta la oración antes de dibujarla; nunca corta palabras ni elimina texto. */
function ajustarOracion(
  ctx: CanvasRenderingContext2D,
  texto: string,
  ancho: number,
  maxLineas: number,
  inicial: number,
  minimo: number,
  fuente: (tam: number) => string,
) {
  let tam = inicial;
  for (; tam >= minimo; tam -= 2) {
    ctx.font = fuente(tam);
    const lineas = renglones(ctx, texto, ancho);
    if (lineas.length <= maxLineas) return { lineas, tam };
  }
  ctx.font = fuente(minimo);
  return { lineas: renglones(ctx, texto, ancho), tam: minimo };
}

function dibujarTextoSuperior(ctx: CanvasRenderingContext2D, datos: DatosTarjeta) {
  const { diseno: d, mensaje } = datos;
  const cx = ANCHO / 2;
  const bordado = d.id === 'bordado';
  const hilo = (color: string) => {
    if (!bordado) return color;
    const muestra = document.createElement('canvas');
    muestra.width = muestra.height = 6;
    const pincel = muestra.getContext('2d')!;
    pincel.fillStyle = color;
    pincel.fillRect(0, 0, 6, 6);
    for (let x = 0; x < 6; x++) {
      pincel.fillStyle = '#63300e77';
      pincel.fillRect(x, 5 - x, 1, 1);
      pincel.fillStyle = '#ffffff99';
      pincel.fillRect(x, (6 - x) % 6, 1, 1);
    }
    return ctx.createPattern(muestra, 'repeat') ?? color;
  };
  const acento = hilo(d.acento);
  const texto = hilo(d.texto);
  ctx.save();
  if (bordado) {
    ctx.shadowColor = '#150d07';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 2;
  }
  ctx.translate(0, datos.posicion.textoY * 22);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = acento;
  ctx.font = `700 25px ${SANS}`;
  espaciado(ctx, '5px');
  ctx.fillText('NAVIDAD EN FAMILIA', cx, 64);
  espaciado(ctx, '0px');

  ctx.fillStyle = texto;
  ctx.font = 'italic 600 68px "Cormorant Garamond", Georgia, serif';
  if (bordado) {
    ctx.save();
    ctx.font = 'bold italic 76px Georgia, serif';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#af743a';
    ctx.strokeText('¡Feliz Navidad!', cx, 136);
    ctx.fillText('¡Feliz Navidad!', cx, 136);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#fff4cf';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 2]);
    ctx.strokeText('¡Feliz Navidad!', cx, 136);
    ctx.restore();
  } else {
    ctx.fillText('¡Feliz Navidad!', cx, 136);
  }

  const apellido = datos.apellido.trim();
  ctx.fillStyle = acento;
  let tam = 32;
  const firma = apellido ? `Familia ${apellido}` : 'Con cariño para ti';
  do {
    ctx.font = `700 ${tam}px ${SERIF}`;
    if (ctx.measureText(firma).width <= 900) break;
    tam -= 2;
  } while (tam > 22);
  ctx.fillText(firma, cx, 192);

  ctx.strokeStyle = d.acento;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 95, 212);
  ctx.lineTo(cx + 95, 212);
  if (bordado) ctx.setLineDash([7, 4]);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = texto;
  const oracion = ajustarOracion(ctx, mensaje.texto, 860, 3, 30, 26, size => `${bordado ? 700 : 400} ${size}px ${SANS}`);
  oracion.lineas.forEach((linea, i) => ctx.fillText(linea, cx, 254 + i * 35, 860));
  if (mensaje.cita) {
    ctx.fillStyle = acento;
    ctx.font = `700 20px ${SANS}`;
    ctx.fillText(mensaje.cita.toUpperCase(), cx, 254 + oracion.lineas.length * 35);
  }
  ctx.restore();

  // Pie: solo el logo de la parroquia, directamente sobre la ilustración
  // (sin franja de color).
  dibujarLogoSobreImagen(ctx, cx, 1258, 80);
}

function dibujarTarjetaIlustrada(ctx: CanvasRenderingContext2D, datos: DatosTarjeta) {
  const { diseno: d, ilustracion, mensaje, foto, encuadre } = datos;
  if (ilustracion) ctx.drawImage(ilustracion, 0, 0, ANCHO, ALTO);
  else {
    ctx.fillStyle = d.fondo[0];
    ctx.fillRect(0, 0, ANCHO, ALTO);
  }

  if (foto && foto.naturalWidth > 0) {
    const { x, y, w, h } = marcoFoto(d, datos.posicion);
    const escala = Math.max(w / foto.naturalWidth, h / foto.naturalHeight) * encuadre.zoom;
    const fw = foto.naturalWidth * escala;
    const fh = foto.naturalHeight * escala;
    const sobraX = (fw - w) / 2;
    const sobraY = (fh - h) / 2;

    // Retrato pequeño en el borde de la escena; el Niño Jesús permanece al centro.
    ctx.save();
    ctx.shadowColor = 'rgba(7, 15, 30, 0.55)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = ['vitral', 'camino', 'abrazo', 'barro', 'barro-familia', 'luna', 'oro'].includes(d.id)
      ? d.fondo[1]
      : ['belen-ilustrado', 'belen-retablo', 'belen-cielo'].includes(d.id) ? '#0a214c' : '#f9efdc';
    trazarArco(ctx, x - 8, y - 8, w + 16, h + 16);
    ctx.fill();
    ctx.restore();

    ctx.save();
    trazarArco(ctx, x, y, w, h);
    ctx.clip();
    ctx.drawImage(foto, x - sobraX + encuadre.x * sobraX, y - sobraY + encuadre.y * sobraY, fw, fh);
    ctx.restore();

    ctx.strokeStyle = d.acento;
    ctx.lineWidth = 7;
    trazarArco(ctx, x - 4, y - 4, w + 8, h + 8);
    ctx.stroke();
  }

  if (d.disposicion === 'superior') {
    dibujarTextoSuperior(ctx, datos);
    return;
  }

  const oscuro = ['belen-ilustrado', 'belen-retablo', 'vitral', 'camino', 'oro'].includes(d.id);
  const cx = ANCHO / 2;
  ctx.save();
  ctx.translate(0, Math.min(0, datos.posicion.textoY) * 18);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = d.acento;
  espaciado(ctx, '6px');
  ctx.font = `700 22px ${SANS}`;
  ctx.fillText('NAVIDAD EN FAMILIA', cx, 949);
  espaciado(ctx, '0px');

  ctx.fillStyle = d.texto;
  ctx.font = 'italic 600 68px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('¡Feliz Navidad!', cx, 1022);

  const apellido = datos.apellido.trim();
  if (apellido) {
    ctx.fillStyle = d.acento;
    let tam = 32;
    do {
      ctx.font = `700 ${tam}px ${SERIF}`;
      if (ctx.measureText(`Familia ${apellido}`).width <= 900) break;
      tam -= 2;
    } while (tam > 22);
    ctx.fillText(`Familia ${apellido}`, cx, 1078);
  } else {
    ctx.fillStyle = d.acento;
    ctx.font = `600 28px ${SERIF}`;
    ctx.fillText('Con cariño para ti', cx, 1078);
  }

  ctx.strokeStyle = d.acento;
  ctx.globalAlpha = oscuro ? 0.8 : 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 72, 1100);
  ctx.lineTo(cx + 72, 1100);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = d.texto;
  const oracion = ajustarOracion(ctx, mensaje.texto, 860, mensaje.cita ? 2 : 3, 30, 26, tam => `400 ${tam}px ${SANS}`);
  oracion.lineas.forEach((linea, i) => ctx.fillText(linea, cx, 1142 + i * 35, 860));

  if (mensaje.cita) {
    ctx.fillStyle = d.acento;
    ctx.font = `700 20px ${SANS}`;
    espaciado(ctx, '2px');
    ctx.fillText(mensaje.cita.toUpperCase(), cx, 1142 + oracion.lineas.length * 35);
    espaciado(ctx, '0px');
  }
  ctx.restore();

  // Pie: solo el logo de la parroquia.
  dibujarLogo(ctx, cx, 1256, 76, d.texto);
}

export function dibujarTarjeta(canvas: HTMLCanvasElement, datos: DatosTarjeta) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const d = datos.diseno;
  const cx = ANCHO / 2;

  canvas.width = ANCHO;
  canvas.height = ALTO;

  if (d.ilustracion) {
    dibujarTarjetaIlustrada(ctx, datos);
    return;
  }

  // Fondo
  const fondo = ctx.createLinearGradient(0, 0, 0, ALTO);
  fondo.addColorStop(0, d.fondo[0]);
  fondo.addColorStop(1, d.fondo[1]);
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  // Resplandor detrás de la foto
  const luz = ctx.createRadialGradient(cx, 520, 60, cx, 520, 640);
  luz.addColorStop(0, 'rgba(255, 232, 170, 0.22)');
  luz.addColorStop(1, 'rgba(255, 232, 170, 0)');
  ctx.fillStyle = luz;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  dibujarAdornos(ctx, d);

  // Marco de la tarjeta
  ctx.strokeStyle = d.acento;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, ANCHO - 72, ALTO - 72);
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.6;
  ctx.strokeRect(50, 50, ANCHO - 100, ALTO - 100);
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Encabezado
  ctx.fillStyle = d.acento;
  espaciado(ctx, '4px');
  ctx.font = `700 62px ${SERIF}`;
  ctx.fillText('Feliz Navidad', cx, 172);
  espaciado(ctx, '0px');

  dibujarFoto(ctx, datos);

  // Familia
  ctx.save();
  ctx.translate(0, Math.min(0, datos.posicion.textoY) * 18);
  const apellido = datos.apellido.trim() || 'Tu familia';
  ctx.fillStyle = d.acento;
  espaciado(ctx, '10px');
  ctx.font = `700 23px ${SANS}`;
  ctx.fillText(datos.apellido.trim() ? 'CON CARIÑO, LA FAMILIA' : 'CON CARIÑO DE', cx, 850);
  espaciado(ctx, '2px');

  let tam = 70;
  ctx.fillStyle = d.texto;
  do {
    ctx.font = `700 ${tam}px ${SERIF}`;
    tam -= 4;
  } while (ctx.measureText(apellido).width > 900 && tam > 30);
  ctx.fillText(apellido, cx, 926);
  espaciado(ctx, '0px');

  // Divisor con estrella
  ctx.strokeStyle = d.acento;
  ctx.fillStyle = d.acento;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 190, 962);
  ctx.lineTo(cx - 28, 962);
  ctx.moveTo(cx + 28, 962);
  ctx.lineTo(cx + 190, 962);
  ctx.stroke();
  estrella(ctx, cx, 962, 15);

  // Oración: prioridad de lectura y ajuste completo dentro del espacio disponible.
  ctx.fillStyle = d.texto;
  const oracion = ajustarOracion(ctx, `«${datos.mensaje.texto}»`, 820, 3, 34, 28, tam => `italic 400 ${tam}px ${SANS}`);
  const inicio = 1016;
  oracion.lineas.forEach((l, i) => ctx.fillText(l, cx, inicio + i * 39, 820));

  if (datos.mensaje.cita) {
    ctx.fillStyle = d.acento;
    espaciado(ctx, '3px');
    ctx.font = `700 22px ${SANS}`;
    ctx.fillText(datos.mensaje.cita.toUpperCase(), cx, inicio + oracion.lineas.length * 39 + 2);
    espaciado(ctx, '0px');
  }
  ctx.restore();

  // Pie: solo el logo de la parroquia.
  dibujarLogo(ctx, cx, 1182, 96, d.texto);
}
