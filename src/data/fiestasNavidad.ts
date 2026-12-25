// Lámina de felicitación del inicio durante el tiempo de Navidad. Cambia sola
// según la fecha del visitante: no hay que tocar nada el día de la fiesta.
// Fuera del 24 de diciembre al 6 de enero no hay lámina.

import type { FiestaIcono } from '../components/IconoFiesta';

export interface FiestaNavidad {
  /** Renglón pequeño sobre el título. */
  entrada: string;
  titulo: string;
  /** Saludo corto para el aviso que acompaña en todas las páginas. */
  breve: string;
  /** Icono del día (ver components/IconoFiesta.tsx). */
  icono: FiestaIcono;
  cita: string;
  referencia: string;
  /** Ilustración de public/navidad y el color de su borde, para fundirla. */
  imagen: 'belen-cielo' | 'belen-azul';
  /** Día grande: la lámina va primero en el carrusel. */
  principal: boolean;
  /** Botón que baja a los horarios de misa (solo en Nochebuena). */
  horarios?: boolean;
}

const OCTAVA: FiestaNavidad = {
  entrada: 'Tiempo de Navidad',
  titulo: '¡Feliz Navidad!',
  breve: '¡Feliz Navidad!',
  icono: 'pesebre',
  cita: 'La Palabra se hizo carne y habitó entre nosotros',
  referencia: 'Juan 1, 14',
  imagen: 'belen-cielo',
  principal: false,
};

export function fiestaDeNavidad(hoy = new Date()): FiestaNavidad | null {
  const valor = (hoy.getMonth() + 1) * 100 + hoy.getDate();
  switch (valor) {
    case 1224:
      return {
        entrada: 'Nochebuena',
        titulo: 'Esta noche nace el Salvador',
        breve: '¡Feliz Nochebuena!',
        icono: 'pesebre',
        cita: 'No teman. Les traigo una buena noticia, que será motivo de gran alegría para todo el pueblo',
        referencia: 'Lucas 2, 10',
        imagen: 'belen-cielo',
        principal: true,
        horarios: true,
      };
    case 1225:
      return {
        entrada: 'Natividad del Señor',
        titulo: '¡Feliz Navidad!',
        breve: '¡Feliz Navidad!',
        icono: 'pesebre',
        cita: 'Hoy les ha nacido, en la ciudad de David, un Salvador, que es el Mesías, el Señor',
        referencia: 'Lucas 2, 11',
        imagen: 'belen-cielo',
        principal: true,
      };
    case 1231:
      return {
        entrada: 'Último día del año',
        titulo: 'Gracias, Señor, por este año',
        breve: '¡Feliz fin de año!',
        icono: 'vela',
        cita: 'Den gracias al Señor, porque es bueno, porque es eterno su amor',
        referencia: 'Salmo 136, 1',
        imagen: 'belen-cielo',
        principal: true,
      };
    case 101:
      return {
        entrada: 'Santa María, Madre de Dios',
        titulo: '¡Feliz Año Nuevo!',
        breve: '¡Feliz Año Nuevo!',
        icono: 'amanecer',
        cita: 'El Señor te bendiga y te proteja, te muestre su rostro y te conceda la paz',
        referencia: 'Números 6, 24-26',
        imagen: 'belen-cielo',
        principal: true,
      };
    case 106:
      return {
        entrada: 'Día de Reyes',
        titulo: '¡Feliz Día de Reyes!',
        breve: '¡Feliz Día de Reyes!',
        icono: 'corona',
        cita: 'Vimos su estrella en el Oriente y venimos a adorarlo',
        referencia: 'Mateo 2, 2',
        imagen: 'belen-azul',
        principal: true,
      };
    default:
      if (valor >= 1226 && valor <= 1230) return OCTAVA;
      if (valor >= 102 && valor <= 105) {
        return {
          ...OCTAVA,
          cita: 'Gloria a Dios en el cielo, y en la tierra paz a los hombres que ama el Señor',
          referencia: 'Lucas 2, 14',
        };
      }
      return null;
  }
}
