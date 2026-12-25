import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { fiestaDeNavidad } from '../data/fiestasNavidad';
import IconoFiesta from './IconoFiesta';
import './SaludoNavidad.css';

// Saludo de Navidad que acompaña en todas las páginas del sitio: un aviso
// discreto abajo, con el saludo del día (ver data/fiestasNavidad.ts). Se
// puede cerrar y ya no vuelve a salir ese día. En el inicio espera a que la
// persona baje, porque arriba ya saluda la lámina del carrusel. No sale en
// la tarjeta virtual, que va a pantalla completa.

const claveDe = (hoy: Date) => `saludo-navidad-${hoy.getMonth() + 1}-${hoy.getDate()}`;

function yaCerrado(hoy: Date) {
  try { return localStorage.getItem(claveDe(hoy)) === '1'; } catch { return false; }
}

export default function SaludoNavidad() {
  const { pathname } = useLocation();
  const [hoy] = useState(() => new Date());
  const [fiesta] = useState(() => fiestaDeNavidad(hoy));
  const [cerrado, setCerrado] = useState(() => yaCerrado(hoy));
  const [bajo, setBajo] = useState(false);

  const enInicio = pathname === '/';
  useEffect(() => {
    if (!enInicio) return;
    const alBajar = () => setBajo(window.scrollY > window.innerHeight * 0.6);
    alBajar();
    window.addEventListener('scroll', alBajar, { passive: true });
    return () => window.removeEventListener('scroll', alBajar);
  }, [enInicio]);

  if (!fiesta || cerrado || pathname.startsWith('/eventos/navidad/virtual')) return null;

  const cerrar = () => {
    setCerrado(true);
    try { localStorage.setItem(claveDe(hoy), '1'); } catch { /* sin almacenamiento: solo se cierra en esta visita */ }
  };

  return (
    <aside
      className={`saludo-navidad${enInicio && !bajo ? ' saludo-navidad--oculto' : ''}`}
      aria-label="Saludo de Navidad de la parroquia"
    >
      <span className="saludo-navidad__sello">
        <IconoFiesta icono={fiesta.icono} size={34} />
      </span>
      <p className="saludo-navidad__texto">
        <span className="saludo-navidad__de">Parroquia San Juan Bautista</span>
        <strong>{fiesta.breve}</strong>
      </p>
      <button type="button" className="saludo-navidad__cerrar" onClick={cerrar} aria-label="Cerrar el saludo">
        <X size={18} />
      </button>
    </aside>
  );
}
