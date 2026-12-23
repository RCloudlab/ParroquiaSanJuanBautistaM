import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import App, { archivosDeRuta } from './App';
import { REQUISITOS } from './data/requisitos';
import { DISENOS } from './data/tarjetaNavidad';

// Entrada de prerenderizado (solo se usa al compilar, ver
// scripts/prerender.mjs): convierte una ruta en su HTML, para que Google y
// los asistentes de IA reciban el contenido de cada página sin tener que
// ejecutar JavaScript. `prerender` espera a los componentes cargados con
// lazy() antes de devolver el resultado.
export async function render(url: string): Promise<string> {
  const { prelude } = await prerender(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
  return new Response(prelude).text();
}

export { archivosDeRuta };

/** Tarjetas virtuales de Navidad: una página por diseño, para que la vista
 *  previa del enlace muestre la escena elegida. No entran al sitemap. */
export const RUTAS_TARJETAS = DISENOS.map(d => `/eventos/navidad/virtual/${d.id}`);

/** Ruta que no existe: se usa para generar la página 404. */
export const RUTA_404 = '/pagina-no-encontrada';

/** Páginas públicas del sitio: cada una se guarda como HTML y entra al
 *  sitemap. Al agregar una página nueva en App.tsx hay que sumarla aquí y
 *  en los `rewrites` de vercel.json (el build avisa si falta). */
export const RUTAS: { ruta: string; prioridad?: number }[] = [
  { ruta: '/', prioridad: 1.0 },
  { ruta: '/horarios', prioridad: 0.9 },
  { ruta: '/contacto', prioridad: 0.9 },
  { ruta: '/eventos', prioridad: 0.8 },
  { ruta: '/eventos/navidad', prioridad: 0.8 },
  { ruta: '/eventos/navidad/virtual', prioridad: 0.7 },
  { ruta: '/eventos/adviento', prioridad: 0.8 },
  { ruta: '/evangelio', prioridad: 0.8 },
  { ruta: '/rosario', prioridad: 0.8 },
  { ruta: '/rosario/guiado' },
  { ruta: '/rosario/contador' },
  { ruta: '/rosario/libro' },
  ...REQUISITOS.map(r => ({ ruta: `/sacramentos/${r.id}`, prioridad: 0.7 })),
  { ruta: '/historia' },
  { ruta: '/capillas' },
  { ruta: '/virgen-de-los-dolores' },
  { ruta: '/galeria' },
];
