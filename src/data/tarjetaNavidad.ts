// Datos del creador de tarjetas navideñas (página /eventos/navidad). Todo
// lo editable vive aquí: los diseños, las oraciones y el enlace que se
// imprime en la tarjeta para que cada quien cree la suya.

/** Enlace impreso en la tarjeta y enviado junto con ella al compartir. */
export const ENLACE_CORTO = 'sanjuanmaravatio.org/eventos/navidad';
export const ENLACE = `https://${ENLACE_CORTO}`;
export const ENLACE_VIRTUAL = `${ENLACE}/virtual`;

/** Vista previa del enlace (WhatsApp, Facebook) con la escena de cada diseño.
 *  Las genera scripts/crear-vista-whatsapp.mjs. */
export const vistaDeDiseno = (disenoId: string) => `/navidad/vistas/${disenoId}.jpg`;

/** El diseño va en la dirección (/virtual/<diseño>) para que la vista previa
 *  del enlace muestre esa misma escena. El apellido y la oración viajan en el
 *  fragmento, que no se envía al servidor. */
export function enlaceTarjetaVirtual(apellido: string, mensajeId: string, disenoId: string) {
  const datos = new URLSearchParams();
  if (apellido.trim()) datos.set('familia', apellido.trim().slice(0, 36));
  datos.set('oracion', mensajeId);
  return `${ENLACE_VIRTUAL}/${disenoId}#${datos.toString()}`;
}

export type AdornoTarjeta = 'estrellas' | 'nochebuenas' | 'nieve' | 'acebo';

export interface DisenoTarjeta {
  id: string;
  nombre: string;
  /** Degradado del fondo, de arriba a abajo. */
  fondo: [string, string];
  /** Dorado (o equivalente) de marcos, título y detalles. */
  acento: string;
  texto: string;
  suave: string;
  adorno: AdornoTarjeta;
  /** Escena original; la foto familiar se añade como retrato secundario. */
  ilustracion?: string;
  /** Zona reservada para el texto en la ilustración. */
  disposicion?: 'superior' | 'inferior';
  fotoIzquierda?: boolean;
  bordado?: boolean;
  /** Hueco que la ilustración deja libre para el texto: [arriba, abajo] en
   *  px de la tarjeta (1080 × 1350). El texto se centra y crece dentro. */
  zona?: [number, number];
}

export const DISENOS: DisenoTarjeta[] = [
  { id: 'barro-familia', nombre: 'Familia de barro', fondo: ['#fff1d2', '#ffedc6'], acento: '#883516', texto: '#412317', suave: '#67442e', adorno: 'acebo', ilustracion: '/navidad/barro-familia.webp', disposicion: 'superior', fotoIzquierda: true, zona: [50, 470] },
  { id: 'luna', nombre: 'Luna de oro', fondo: ['#330326', '#330326'], acento: '#ffdb8a', texto: '#fff4de', suave: '#f7dfcf', adorno: 'estrellas', ilustracion: '/navidad/luna.webp', disposicion: 'superior', fotoIzquierda: true, zona: [50, 440] },
  { id: 'talavera', nombre: 'Belén de talavera', fondo: ['#fff8e6', '#fff8e6'], acento: '#164989', texto: '#112c59', suave: '#385372', adorno: 'estrellas', ilustracion: '/navidad/talavera.webp', disposicion: 'superior', fotoIzquierda: true, zona: [50, 430] },
  { id: 'bordado', nombre: 'Navidad bordada', fondo: ['#053638', '#053638'], acento: '#ffda8a', texto: '#fff7e4', suave: '#f7e6c9', adorno: 'nochebuenas', ilustracion: '/navidad/bordado.webp', disposicion: 'superior', fotoIzquierda: true, bordado: true, zona: [45, 382] },
  { id: 'crochet', nombre: 'Navidad a crochet', fondo: ['#490814', '#490814'], acento: '#ffda8a', texto: '#fff7e4', suave: '#f7e6c9', adorno: 'nochebuenas', ilustracion: '/navidad/crochet.webp', disposicion: 'superior', fotoIzquierda: true, bordado: true, zona: [45, 348] },
  { id: 'fieltro', nombre: 'Esfera de Navidad', fondo: ['#071329', '#071329'], acento: '#ffda8a', texto: '#fff7e4', suave: '#f7e6c9', adorno: 'nochebuenas', ilustracion: '/navidad/fieltro.webp', disposicion: 'superior', fotoIzquierda: true, bordado: true, zona: [50, 335] },
  { id: 'barro', nombre: 'Nacimiento de barro', fondo: ['#fff1d2', '#ffedc6'], acento: '#883516', texto: '#412317', suave: '#67442e', adorno: 'acebo', ilustracion: '/navidad/barro.webp', zona: [835, 1250] },
  { id: 'oro', nombre: 'Trazos de oro', fondo: ['#43062d', '#330326'], acento: '#ffdb8a', texto: '#fff4de', suave: '#f7dfcf', adorno: 'estrellas', ilustracion: '/navidad/oro.webp', zona: [915, 1250] },
  { id: 'belen-ilustrado', nombre: 'Belén bajo la estrella', fondo: ['#0c2a64', '#081d46'], acento: '#f3ce77', texto: '#ffffff', suave: '#d9e4fa', adorno: 'estrellas', ilustracion: '/navidad/belen-azul.webp', zona: [950, 1250] },
  { id: 'vitral', nombre: 'Vitral de Nochebuena', fondo: ['#081d46', '#03072a'], acento: '#ffd477', texto: '#fff9ed', suave: '#d9e4fa', adorno: 'estrellas', ilustracion: '/navidad/vitral.webp', zona: [870, 1250] },
  { id: 'abrazo', nombre: 'Abrazo en acuarela', fondo: ['#fff1db', '#fcebd5'], acento: '#853729', texto: '#493026', suave: '#704738', adorno: 'acebo', ilustracion: '/navidad/abrazo.webp', zona: [955, 1250] },
  { id: 'camino', nombre: 'Camino a Belén', fondo: ['#123821', '#092515'], acento: '#ffda8c', texto: '#fff9e9', suave: '#e6efda', adorno: 'acebo', ilustracion: '/navidad/camino.webp', zona: [870, 1250] },
  { id: 'pesebre-acuarela', nombre: 'Pesebre en acuarela', fondo: ['#f7ebd5', '#f0dfbe'], acento: '#345440', texto: '#284032', suave: '#755c46', adorno: 'acebo', ilustracion: '/navidad/belen-acuarela.webp', zona: [935, 1250] },
  { id: 'belen-retablo', nombre: 'Retablo de Navidad', fondo: ['#19383a', '#6b0912'], acento: '#f4d58a', texto: '#fff7e8', suave: '#f1d9bd', adorno: 'nochebuenas', ilustracion: '/navidad/belen-retablo.webp', zona: [950, 1250] },
  { id: 'belen-papel', nombre: 'Belén de papel', fondo: ['#1b3044', '#f5e3c4'], acento: '#355443', texto: '#2e4138', suave: '#655446', adorno: 'acebo', ilustracion: '/navidad/belen-papel.webp', zona: [985, 1250] },
  { id: 'belen-cielo', nombre: 'Cielo de Belén', fondo: ['#071b49', '#152c53'], acento: '#f4d58a', texto: '#fff9ec', suave: '#e1e7f0', adorno: 'estrellas', ilustracion: '/navidad/belen-cielo.webp', disposicion: 'superior', zona: [50, 390] },
  { id: 'belen-pergamino', nombre: 'Pesebre de pergamino', fondo: ['#f8ead4', '#eed7b8'], acento: '#315548', texto: '#34463a', suave: '#705b48', adorno: 'acebo', ilustracion: '/navidad/belen-pergamino.webp', disposicion: 'superior', zona: [50, 385] },
  { id: 'belen',      nombre: 'Noche de Belén', fondo: ['#0a1030', '#1c2356'], acento: '#f2d68c', texto: '#ffffff', suave: '#c7cff0', adorno: 'estrellas' },
  { id: 'nochebuena', nombre: 'Nochebuena',     fondo: ['#8a1422', '#4d0a13'], acento: '#f5d98f', texto: '#fff8ec', suave: '#f3d2c8', adorno: 'nochebuenas' },
  { id: 'pino',       nombre: 'Pino nevado',    fondo: ['#12493a', '#082c22'], acento: '#f2d68c', texto: '#fbfff8', suave: '#cfe5d8', adorno: 'nieve' },
  { id: 'marfil',     nombre: 'Marfil',         fondo: ['#fcf5e3', '#f0e0bc'], acento: '#a8782c', texto: '#7c1524', suave: '#6c5a43', adorno: 'acebo' },
];

// Los diseños retirados siguen disponibles en los enlaces virtuales ya enviados.
const retirados = new Set(['belen-pergamino', 'barro', 'oro', 'belen-retablo', 'belen-papel', 'talavera']);
export const DISENOS_EDITOR = DISENOS.filter(d => !retirados.has(d.id));

export interface MensajeTarjeta {
  id: string;
  /** Etiqueta corta para elegirlo en la lista. */
  titulo: string;
  texto: string;
  /** Cita bíblica, si el texto lo es. */
  cita?: string;
}

/** Oraciones y bendiciones para los seres queridos. Cortas a propósito:
 *  deben caber en cuatro renglones de la tarjeta. */
export const MENSAJES: MensajeTarjeta[] = [
  { id: 'paz',       titulo: 'Paz en tu hogar',      texto: 'Que el Niño Dios nazca en tu hogar y lo llene de paz, salud y amor.' },
  { id: 'gloria',    titulo: 'Gloria a Dios',        texto: 'Gloria a Dios en las alturas, y en la tierra paz a los hombres que ama el Señor.', cita: 'Lucas 2, 14' },
  { id: 'luz',       titulo: 'Luz en tu camino',     texto: 'Que la luz de Belén ilumine tu camino y cuide siempre de tu familia.' },
  { id: 'salvador',  titulo: 'Nos ha nacido',        texto: 'Les ha nacido hoy, en la ciudad de David, un Salvador, que es el Cristo Señor.', cita: 'Lucas 2, 11' },
  { id: 'gracias',   titulo: 'Gracias por ti',       texto: 'Damos gracias a Dios por tu vida. Que Jesús recién nacido te bendiga.' },
  { id: 'emmanuel',  titulo: 'Dios con nosotros',    texto: 'La Virgen dará a luz un hijo y le pondrán por nombre Emmanuel, que significa: Dios con nosotros.', cita: 'Mateo 1, 23' },
  { id: 'ano-nuevo', titulo: 'Navidad y Año Nuevo',  texto: 'Feliz Navidad y un Año Nuevo lleno de bendiciones para tu familia.' },
];
