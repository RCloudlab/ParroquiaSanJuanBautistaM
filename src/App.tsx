import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SectionDivider from './components/SectionDivider';
import { ErrorBoundary } from './components/ErrorBoundary';
import Hero from './sections/Hero';
import Horarios from './sections/Horarios';
import EvangelioDia from './sections/EvangelioDia';
import RezaRosario from './sections/RezaRosario';
import Eventos from './sections/Eventos';
import Galeria from './sections/Galeria';
import VaticanNews from './sections/VaticanNews';
import VirgenDolores from './sections/VirgenDolores';
import Contacto from './sections/Contacto';
import NoEncontrada from './pages/NoEncontrada';
import { REQUISITOS } from './data/requisitos';
import { useRevealOnScroll } from './hooks/useRevealOnScroll';
import Seo from './components/Seo';
import { Nieve } from './components/AdornosNavidad';
import { CoronaFlotante } from './components/CoronaAdviento';
import PuertaNavidad from './components/PuertaNavidad';
import EsperaNacimiento from './components/EsperaNacimiento';
import { esperaNacimiento, temporadaActual } from './lib/temporada';
import { paginaDiferida, type PaginaDiferida } from './lib/paginaDiferida';
import { Analytics } from '@vercel/analytics/react';

// Cada página se descarga bajo demanda (code splitting): quien entra al
// Home no baja el código ni los estilos de Navidad, Capillas, el Rosario,
// etc. El Home sí va en el bundle principal por ser la entrada más común.
// Ver lib/paginaDiferida.tsx y `precargarRuta` más abajo.
const Historia = paginaDiferida(() => import('./pages/Historia'), 'src/pages/Historia.tsx');
const GaleriaPage = paginaDiferida(() => import('./pages/GaleriaPage'), 'src/pages/GaleriaPage.tsx');
const VirgenDoloresPage = paginaDiferida(() => import('./pages/VirgenDoloresPage'), 'src/pages/VirgenDoloresPage.tsx');
const HorariosPage = paginaDiferida(() => import('./pages/HorariosPage'), 'src/pages/HorariosPage.tsx');
const EvangelioPage = paginaDiferida(() => import('./pages/EvangelioPage'), 'src/pages/EvangelioPage.tsx');
const EventosPage = paginaDiferida(() => import('./pages/EventosPage'), 'src/pages/EventosPage.tsx');
const NavidadPage = paginaDiferida(() => import('./pages/NavidadPage'), 'src/pages/NavidadPage.tsx');
const NavidadVirtual = paginaDiferida(() => import('./pages/NavidadVirtual'), 'src/pages/NavidadVirtual.tsx');
const AdvientoPage = paginaDiferida(() => import('./pages/AdvientoPage'), 'src/pages/AdvientoPage.tsx');
const ContactoPage = paginaDiferida(() => import('./pages/ContactoPage'), 'src/pages/ContactoPage.tsx');
const CapillasPage = paginaDiferida(() => import('./pages/CapillasPage'), 'src/pages/CapillasPage.tsx');
const SacramentosLayout = paginaDiferida(() => import('./pages/SacramentosLayout'), 'src/pages/SacramentosLayout.tsx');
const Sacramento = paginaDiferida(() => import('./pages/Sacramento'), 'src/pages/Sacramento.tsx');
const RosarioPage = paginaDiferida(() => import('./pages/RosarioPage'), 'src/pages/RosarioPage.tsx');
const RosarioGuiado = paginaDiferida(() => import('./pages/RosarioGuiado'), 'src/pages/RosarioGuiado.tsx');
const RosarioContador = paginaDiferida(() => import('./pages/RosarioContador'), 'src/pages/RosarioContador.tsx');
const RosarioLibro = paginaDiferida(() => import('./pages/RosarioLibro'), 'src/pages/RosarioLibro.tsx');

const PAGINAS_POR_RUTA: Record<string, PaginaDiferida[]> = {
  '/historia': [Historia],
  '/horarios': [HorariosPage],
  '/evangelio': [EvangelioPage],
  '/virgen-de-los-dolores': [VirgenDoloresPage],
  '/eventos': [EventosPage],
  '/eventos/navidad': [NavidadPage],
  '/eventos/navidad/virtual': [NavidadVirtual],
  '/eventos/adviento': [AdvientoPage],
  '/galeria': [GaleriaPage],
  '/contacto': [ContactoPage],
  '/capillas': [CapillasPage],
  '/rosario': [RosarioPage],
  '/rosario/guiado': [RosarioGuiado],
  '/rosario/contador': [RosarioContador],
  '/rosario/libro': [RosarioLibro],
};

function paginasDeRuta(pathname: string): PaginaDiferida[] {
  const ruta = pathname.replace(/\/+$/, '') || '/';
  if (ruta.startsWith('/sacramentos')) return [SacramentosLayout, Sacramento];
  // /eventos/navidad/virtual/<diseño>: la tarjeta de cada diseño
  if (ruta.startsWith('/eventos/navidad/virtual/')) return [NavidadVirtual];
  return PAGINAS_POR_RUTA[ruta] ?? [];
}

/**
 * Descarga el código de la página de `pathname` antes de montar React
 * (lo usa main.tsx), para que el HTML prerenderizado no parpadee. Si la
 * descarga falla no se interrumpe nada: React la reintenta al dibujar.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function precargarRuta(pathname: string): Promise<unknown> {
  return Promise.all(paginasDeRuta(pathname).map(p => p.precargar())).catch(() => {});
}

/**
 * Archivos fuente de las páginas de `pathname`. Lo usa el prerenderizado
 * para enlazar en el HTML de cada página su CSS y su JavaScript: sin eso el
 * contenido prerenderizado se vería sin estilos hasta que cargara el código.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function archivosDeRuta(pathname: string): string[] {
  return paginasDeRuta(pathname).map(p => p.archivo);
}

// El panel /admin (Supabase, formularios, sidebar) es código que solo el
// administrador visita; separado del bundle principal para no pesarle al
// público general.
const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const EventosAdmin = lazy(() => import('./admin/eventos/EventosAdmin'));
const EvangeliosAdmin = lazy(() => import('./admin/evangelio/EvangeliosAdmin'));

// React Router conserva la posición de scroll al cambiar de ruta; esto hace
// que cada página nueva abra siempre desde arriba. 'instant' evita que el
// scroll-behavior: smooth global anime el salto entre páginas.
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

// Adornos de temporada en todo el sitio público (no en el panel de
// administración): en Adviento, la corona flotante; en Navidad, la nieve.
// También pone una clase en <html> para los detalles de temporada en CSS.
// Cambia y se apaga sola según la fecha (lib/temporada.ts).
function suscribirDia(actualizar: () => void) {
  const intervalo = window.setInterval(actualizar, 60_000);
  window.addEventListener('focus', actualizar);
  return () => { window.clearInterval(intervalo); window.removeEventListener('focus', actualizar); };
}
const leerDia = () => new Date().toDateString();
const leerDiaServidor = () => '';

function AdornosTemporada() {
  const { pathname } = useLocation();
  const diaActual = useSyncExternalStore(suscribirDia, leerDia, leerDiaServidor);
  const fecha = diaActual ? new Date() : null;
  const temporada = pathname.startsWith('/admin') || !fecha ? null : temporadaActual(fecha);
  const tipo = temporada?.tipo;
  const dias = fecha?.getMonth() === 11 ? Math.min(fecha.getDate(), 24) : 0;
  useEffect(() => {
    document.documentElement.classList.toggle('temporada-adviento', tipo === 'adviento');
    document.documentElement.classList.toggle('temporada-navidad', tipo === 'navidad');
  }, [tipo]);
  // 23 y 24 de diciembre: en vez de la corona, «En espera del Nacimiento».
  // No se muestra a quien llega por un enlace de invitación (tarjeta virtual).
  const espera = temporada && fecha ? esperaNacimiento(fecha) : null;
  if (espera) {
    return (
      <>
        <EsperaNacimiento nochebuena={espera === 'nochebuena'} invitacion={pathname.startsWith('/eventos/navidad/virtual')} />
        {temporada?.tipo === 'navidad' && <Nieve />}
      </>
    );
  }
  if (temporada?.tipo === 'adviento') return <CoronaFlotante velas={temporada.velas} dias={dias} />;
  if (temporada?.tipo === 'navidad') return <Nieve />;
  return null;
}

function Home() {
  useRevealOnScroll();

  return (
    <>
      <Seo
        titulo="Parroquia San Juan Bautista, Maravatío | Horarios de misa"
        tituloExacto
        descripcion="Horarios de misas y confesiones, sacramentos, eventos y contacto de la Parroquia San Juan Bautista en Maravatío. Te esperamos con las puertas abiertas."
      />
      <Navbar />
      <main>
        <Hero />
        <SectionDivider tone="cream" />
        <Horarios />
        <VirgenDolores />
        <SectionDivider tone="cream" />
        <ErrorBoundary seccion="Evangelio del Día">
          <EvangelioDia />
        </ErrorBoundary>
        <RezaRosario />
        <SectionDivider tone="dark" />
        <ErrorBoundary seccion="Eventos">
          <Eventos />
        </ErrorBoundary>
        <SectionDivider tone="dark" />
        <Galeria />
        <VaticanNews />
        <SectionDivider tone="cream" />
        <Contacto />
      </main>
      <Footer />
    </>
  );
}

/**
 * Analítica de visitas (Vercel Web Analytics).
 *
 * Es analítica sin cookies: no usa identificadores que sigan al visitante
 * entre sitios, no guarda su IP y la sesión se descarta a las 24 horas. Por
 * eso no hace falta el banner de consentimiento de cookies.
 *
 * `beforeSend` es una capa extra de nuestra parte: descarta los parámetros de
 * la URL antes de enviar nada, de modo que si algún día se añade un formulario
 * o un enlace con datos en la query (?nombre=, ?correo=), esa información no
 * sale del navegador del visitante. Solo se reporta la ruta.
 */
function Analitica() {
  return (
    <Analytics
      beforeSend={evento => ({
        ...evento,
        url: evento.url.split('?')[0].split('#')[0],
      })}
    />
  );
}

export default function App() {
  return (
    <Suspense fallback={null}>
    <ScrollToTop />
    <AdornosTemporada />
    <Analitica />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/historia" element={<Historia />} />
      <Route path="/horarios" element={<HorariosPage />} />
      <Route path="/evangelio" element={<EvangelioPage />} />
      <Route path="/virgen-de-los-dolores" element={<VirgenDoloresPage />} />
      <Route path="/eventos" element={<EventosPage />} />
      <Route path="/eventos/navidad" element={<PuertaNavidad><NavidadPage /></PuertaNavidad>} />
      <Route path="/eventos/navidad/virtual" element={<PuertaNavidad><NavidadVirtual /></PuertaNavidad>} />
      <Route path="/eventos/navidad/virtual/:diseno" element={<PuertaNavidad><NavidadVirtual /></PuertaNavidad>} />
      <Route path="/eventos/adviento" element={<AdvientoPage />} />
      <Route path="/galeria" element={<GaleriaPage />} />
      <Route path="/contacto" element={<ContactoPage />} />
      <Route path="/capillas" element={<CapillasPage />} />
      <Route path="/rosario" element={<RosarioPage />} />
      <Route path="/rosario/guiado" element={<RosarioGuiado />} />
      <Route path="/rosario/contador" element={<RosarioContador />} />
      <Route path="/rosario/libro" element={<RosarioLibro />} />
      <Route path="/sacramentos" element={<SacramentosLayout />}>
        <Route index element={<Navigate to={`/sacramentos/${REQUISITOS[0].id}`} replace />} />
        <Route path=":id" element={<Sacramento />} />
      </Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/eventos" replace />} />
        <Route path="eventos" element={<EventosAdmin />} />
        <Route path="evangelio" element={<EvangeliosAdmin />} />
      </Route>
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
    </Suspense>
  );
}
