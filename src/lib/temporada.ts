// Temporadas del sitio. Todo se calcula con la fecha del visitante, así que
// los adornos cambian y se quitan solos, sin tocar código:
//
//   Adviento  25 de noviembre → 23 de diciembre   corona de Adviento
//   Navidad   24 de diciembre → 6 de enero        foquitos, nieve y tarjetas
//
// La corona enciende una vela más cada domingo de Adviento. Los días previos
// al primer domingo se muestra todavía sin encender.

const DIA = 86_400_000;
const soloFecha = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Primer domingo de Adviento: tres semanas antes del domingo anterior a
 *  Navidad (cae siempre entre el 27 de noviembre y el 3 de diciembre). */
export function primerDomingoAdviento(anio: number) {
  const navidad = new Date(anio, 11, 25);
  // Domingo anterior al 25; si el 25 es domingo, el cuarto es el 18.
  const cuarto = new Date(anio, 11, 25 - (navidad.getDay() || 7));
  return new Date(anio, 11, cuarto.getDate() - 21);
}

export type Temporada =
  /** velas: cuántas van encendidas (0 antes del primer domingo, luego 1 a 4). */
  | { tipo: 'adviento'; velas: 0 | 1 | 2 | 3 | 4 }
  | { tipo: 'navidad' };

export function temporadaActual(hoy = new Date()): Temporada | null {
  const fecha = soloFecha(hoy);
  const valor = (fecha.getMonth() + 1) * 100 + fecha.getDate();

  if (valor >= 1224 || valor <= 106) return { tipo: 'navidad' };
  if (valor >= 1125) {
    const dias = Math.round((fecha.getTime() - primerDomingoAdviento(fecha.getFullYear()).getTime()) / DIA);
    const velas = dias < 0 ? 0 : Math.min(4, Math.floor(dias / 7) + 1);
    return { tipo: 'adviento', velas: velas as 0 | 1 | 2 | 3 | 4 };
  }
  return null;
}

export const esTemporadaNavidad = (hoy = new Date()) => temporadaActual(hoy)?.tipo === 'navidad';

/** Las tarjetas navideñas se abren el 23 de diciembre, un día antes de
 *  Nochebuena (para que las familias lleguen a la cena con su tarjeta ya
 *  hecha), y siguen hasta Reyes. Los adornos de Navidad sí esperan al 24. */
export function tarjetasAbiertas(hoy = new Date()) {
  // Para revisar la página antes de tiempo: añadir ?adelanto a la dirección.
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('adelanto')) return true;
  const valor = (hoy.getMonth() + 1) * 100 + hoy.getDate();
  return valor >= 1223 || valor <= 106;
}

/** Los dos días previos a la Navidad el sitio deja la corona de Adviento y
 *  muestra «En espera del Nacimiento»: 'vispera' el 23 de diciembre y
 *  'nochebuena' el 24. El resto del año, null. */
export function esperaNacimiento(hoy = new Date()): 'vispera' | 'nochebuena' | null {
  if (hoy.getMonth() !== 11) return null;
  return hoy.getDate() === 23 ? 'vispera' : hoy.getDate() === 24 ? 'nochebuena' : null;
}

/** Próximo 24 de diciembre (a medianoche), para la cuenta regresiva. */
export function proximaNochebuena(hoy = new Date()) {
  const esteAnio = new Date(hoy.getFullYear(), 11, 24);
  return hoy.getTime() < esteAnio.getTime() ? esteAnio : new Date(hoy.getFullYear() + 1, 11, 24);
}
