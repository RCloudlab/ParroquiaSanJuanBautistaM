// Textos de la corona de Adviento (componente CoronaAdviento). Una entrada
// por vela, en el orden en que se encienden.

export interface SemanaAdviento {
  /** "Primer domingo de Adviento", etc. */
  nombre: string;
  /** Lo que recuerda esa vela. */
  tema: string;
  color: 'morada' | 'rosa';
  texto: string;
  cita: string;
  referencia: string;
}

export const SEMANAS_ADVIENTO: SemanaAdviento[] = [
  {
    nombre: 'Primera semana de Adviento',
    tema: 'Esperanza',
    color: 'morada',
    texto: 'Encendemos la primera vela: el Señor viene, y lo esperamos despiertos y con el corazón preparado.',
    cita: 'Estén prevenidos, porque no saben qué día vendrá su Señor',
    referencia: 'Mateo 24, 42',
  },
  {
    nombre: 'Segunda semana de Adviento',
    tema: 'Paz',
    color: 'morada',
    texto: 'La segunda vela nos llama a la conversión: allanar el camino para que el Señor llegue a nuestra vida.',
    cita: 'Preparen el camino del Señor, enderecen sus senderos',
    referencia: 'Marcos 1, 3',
  },
  {
    nombre: 'Tercera semana de Adviento',
    tema: 'Alegría',
    color: 'rosa',
    texto: 'La vela rosa es la del domingo de Gaudete, «alégrense»: la Navidad ya está cerca.',
    cita: 'Estén siempre alegres en el Señor. El Señor está cerca',
    referencia: 'Filipenses 4, 4-5',
  },
  {
    nombre: 'Cuarta semana de Adviento',
    tema: 'Amor',
    color: 'morada',
    texto: 'Con la cuarta vela acompañamos a María, que espera el nacimiento de su Hijo.',
    cita: 'La Virgen concebirá y dará a luz un hijo, y le pondrán por nombre Emmanuel',
    referencia: 'Mateo 1, 23',
  },
];
