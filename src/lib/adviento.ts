/** El primer domingo de Adviento es el domingo más cercano al 30 de noviembre. */
export function domingosAdviento(anio: number) {
  const noviembre30 = new Date(anio, 10, 30);
  const distancia = noviembre30.getDay();
  const primerDomingo = new Date(anio, 10, 30 - (distancia <= 3 ? distancia : distancia - 7));
  return Array.from({ length: 4 }, (_, i) => new Date(anio, primerDomingo.getMonth(), primerDomingo.getDate() + i * 7));
}

/** 0 antes de Adviento, 1–4 durante sus semanas y 5 desde Navidad hasta Reyes. */
export function etapaAdviento(fecha: Date) {
  const anio = fecha.getFullYear();
  const dia = new Date(anio, fecha.getMonth(), fecha.getDate()).getTime();
  if (fecha.getMonth() === 0 && fecha.getDate() <= 6) return 5;
  const navidad = new Date(anio, 11, 25).getTime();
  if (dia >= navidad && fecha.getMonth() === 11) return 5;
  const domingos = domingosAdviento(anio);
  if (dia < domingos[0].getTime()) return 0;
  for (let i = 3; i >= 0; i--) {
    if (dia >= domingos[i].getTime()) return i + 1;
  }
  return 0;
}
