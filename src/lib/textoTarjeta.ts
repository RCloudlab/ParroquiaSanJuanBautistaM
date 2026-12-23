import type { DisenoTarjeta, MensajeTarjeta } from '../data/tarjetaNavidad';

// Acomodo del texto de las tarjetas ilustradas. Es la única fuente de
// verdad: la imagen (lib/tarjetaCanvas.ts) y la tarjeta virtual
// (pages/NavidadVirtual.tsx) dibujan exactamente estos renglones.
//
// Cada ilustración deja un hueco distinto para el texto (`zona` en
// data/tarjetaNavidad.ts). El texto se centra en ese hueco y crece hasta
// llenarlo: donde hay más espacio, la letra es más grande.
//
//   TE DESEA UNA                 (o «TE DESEAMOS UNA» sin apellido)
//   ¡Feliz Navidad!
//   LA FAMILIA GARCÍA LÓPEZ      (o «CON TODO NUESTRO CARIÑO»)
//   ─────
//   oración, en renglones parejos
//   CITA

const ANCHO = 1080;
const SERIF = '"Cinzel", "Times New Roman", serif';
const SANS = '"Lato", "Helvetica Neue", Arial, sans-serif';
const TITULO = '"Cormorant Garamond", Georgia, serif';

export type ParteTexto = 'entrada' | 'titulo' | 'firma' | 'oracion' | 'cita';

export interface LineaTexto {
  parte: ParteTexto;
  texto: string;
  /** Centro vertical del renglón y alto de su caja, en px de la tarjeta (1080 de ancho). */
  centro: number;
  caja: number;
  tam: number;
  familia: string;
  peso: number;
  estilo: 'normal' | 'italic';
  espaciado: number;
  color: 'acento' | 'texto';
}

export interface ComposicionTexto {
  lineas: LineaTexto[];
  /** Rayita entre la firma y la oración. */
  regla: { y: number; ancho: number };
}

/** Mide el ancho de un texto con la tipografía de `linea`. */
export type Medidor = (texto: string, linea: Pick<LineaTexto, 'tam' | 'familia' | 'peso' | 'estilo' | 'espaciado'>) => number;

export const fuenteCss = (l: Pick<LineaTexto, 'tam' | 'familia' | 'peso' | 'estilo'>) =>
  `${l.estilo} ${l.peso} ${l.tam}px ${l.familia}`;

export function medidorDeCanvas(ctx: CanvasRenderingContext2D): Medidor {
  return (texto, linea) => {
    ctx.save();
    ctx.font = fuenteCss(linea);
    const ancho = ctx.measureText(texto).width + texto.length * linea.espaciado;
    ctx.restore();
    return ancho;
  };
}

/** Hueco para el texto cuando el diseño no declara el suyo. */
export function zonaDeTexto(d: DisenoTarjeta): [number, number] {
  return d.zona ?? (d.disposicion === 'superior' ? [50, 390] : [945, 1250]);
}

/** Lo que dice la tarjeta según lleve o no el apellido. */
export function fraseTarjeta(apellido: string) {
  const familia = apellido.trim();
  return familia
    ? { entrada: 'Te desea una', firma: `la familia ${familia}` }
    : { entrada: 'Te deseamos una', firma: 'con todo nuestro cariño' };
}

function partir(texto: string, ancho: number, medir: (t: string) => number) {
  const lineas: string[] = [];
  let actual = '';
  for (const palabra of texto.split(/\s+/)) {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (medir(prueba) > ancho && actual) {
      lineas.push(actual);
      actual = palabra;
    } else {
      actual = prueba;
    }
  }
  if (actual) lineas.push(actual);
  return lineas;
}

/** Renglones parejos: con el mismo número de renglones, busca el ancho más
 *  angosto posible para que no quede una palabra sola al final. */
export function partirParejo(texto: string, anchoMax: number, medir: (t: string) => number) {
  const base = partir(texto, anchoMax, medir);
  let min = anchoMax * 0.4;
  let max = anchoMax;
  let mejor = base;
  for (let i = 0; i < 12; i++) {
    const medio = (min + max) / 2;
    const prueba = partir(texto, medio, medir);
    if (prueba.length <= base.length) {
      mejor = prueba;
      max = medio;
    } else {
      min = medio;
    }
  }
  return mejor;
}

/**
 * Acomoda el texto dentro de `zona` (por omisión, la del diseño). Prueba de
 * la letra más grande a la más chica y se queda con la primera que cabe.
 */
export function componerTexto(
  medir: Medidor,
  diseno: DisenoTarjeta,
  mensaje: MensajeTarjeta,
  apellido: string,
  zona: [number, number] = zonaDeTexto(diseno),
  /** Tope de crecimiento de la letra (la tarjeta virtual lo sube en pantallas altas). */
  escalaMax = 1.25,
): ComposicionTexto {
  const [arriba, abajo] = zona;
  const alto = abajo - arriba;
  const anchoTexto = 880;
  const frase = fraseTarjeta(apellido);
  const cosido = Boolean(diseno.bordado);

  let resultado: ComposicionTexto | null = null;
  for (let s = escalaMax; s >= 0.6; s -= 0.025) {
    const lineas: LineaTexto[] = [];
    let y = 0;
    const renglon = (parte: ParteTexto, texto: string, base: Omit<LineaTexto, 'parte' | 'texto' | 'centro'>) => {
      lineas.push({ parte, texto, centro: y + base.caja / 2, ...base });
      y += base.caja;
    };

    renglon('entrada', frase.entrada.toUpperCase(), { caja: 30 * s, tam: 22 * s, familia: SANS, peso: 700, estilo: 'normal', espaciado: 5 * s, color: 'acento' });
    y += 2 * s;
    // El título nunca se sale de la tarjeta, por grande que sea la letra.
    const titulo: Omit<LineaTexto, 'parte' | 'texto' | 'centro'> = cosido
      ? { caja: 78 * s, tam: 70 * s, familia: 'Georgia, serif', peso: 700, estilo: 'italic', espaciado: 0, color: 'texto' }
      : { caja: 78 * s, tam: 76 * s, familia: TITULO, peso: 600, estilo: 'italic', espaciado: 0, color: 'texto' };
    while (titulo.tam > 40 && medir('¡Feliz Navidad!', titulo) > 940) titulo.tam -= 1;
    renglon('titulo', '¡Feliz Navidad!', titulo);
    y += 4 * s;

    // La firma se achica si el apellido es muy largo.
    const firma = { caja: 42 * s, tam: 32 * s, familia: SERIF, peso: 700, estilo: 'normal' as const, espaciado: 0, color: 'acento' as const };
    while (firma.tam > 20 * s && medir(frase.firma, firma) > 900) firma.tam -= 1;
    renglon('firma', frase.firma, firma);
    y += 12 * s;
    const regla = { y: y + s, ancho: 150 * s };
    y += 2 * s + 14 * s;

    const oracion = { caja: 41 * s, tam: 32 * s, familia: SANS, peso: cosido ? 700 : 400, estilo: 'normal' as const, espaciado: 0, color: 'texto' as const };
    for (const texto of partirParejo(mensaje.texto, anchoTexto, t => medir(t, oracion))) renglon('oracion', texto, oracion);

    if (mensaje.cita) {
      y += 6 * s;
      renglon('cita', mensaje.cita.toUpperCase(), { caja: 26 * s, tam: 20 * s, familia: SANS, peso: 700, estilo: 'normal', espaciado: 2 * s, color: 'acento' });
    }

    // Centrado en el hueco de la ilustración.
    const inicio = arriba + Math.max(0, (alto - y) / 2);
    resultado = {
      lineas: lineas.map(l => ({ ...l, centro: l.centro + inicio })),
      regla: { y: regla.y + inicio, ancho: regla.ancho },
    };
    if (y <= alto) break;
  }
  return resultado!;
}

export { ANCHO as ANCHO_TARJETA };
