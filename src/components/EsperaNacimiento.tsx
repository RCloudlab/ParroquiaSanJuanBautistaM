import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import './EsperaNacimiento.css';

// «En espera del Nacimiento»: sustituye a la corona de Adviento los días 23
// y 24 de diciembre (ver esperaNacimiento en lib/temporada.ts).
// - La primera vez que se entra al sitio en la sesión, la estrella de Belén
//   aparece a pantalla completa con el aviso.
// - Después queda como un icono fijo en la esquina; al tocarlo abre un
//   recuadro con el mismo mensaje.
// Quien llega por un enlace de invitación (la tarjeta virtual) no ve nada
// de esto: abrió un regalo, no la página de la parroquia.

/** Marca de sessionStorage: la entrada ya se vio (o no debe salir) en esta sesión. */
const CLAVE_ENTRADA = 'espera-nacimiento-vista';
const DURACION_ENTRADA = 4600;

function tocaEntrada() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return sessionStorage.getItem(CLAVE_ENTRADA) !== '1';
  } catch {
    return false;
  }
}

function marcarVista() {
  try { sessionStorage.setItem(CLAVE_ENTRADA, '1'); } catch { /* sin almacenamiento: se repetirá */ }
}

function Estrella({ className = '' }: { className?: string }) {
  return (
    <svg className={`espera-estrella ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      <circle className="espera-estrella__halo" cx="50" cy="50" r="30" />
      <path className="espera-estrella__rayos" d="M50 14 L54 46 L86 50 L54 54 L50 86 L46 54 L14 50 L46 46 Z" transform="rotate(45 50 50) scale(0.62) translate(30.6 30.6)" />
      <path d="M50 0 L56 44 L100 50 L56 56 L50 100 L44 56 L0 50 L44 44 Z" />
    </svg>
  );
}

interface Props {
  /** true el 24 de diciembre; false la víspera. */
  nochebuena: boolean;
  /** La persona entró por un enlace de invitación: no se muestra nada y la
   *  entrada tampoco saldrá después en esta visita. */
  invitacion: boolean;
}

export default function EsperaNacimiento({ nochebuena, invitacion }: Props) {
  const [abierta, setAbierta] = useState(false);
  const [entrada, setEntrada] = useState(() => !invitacion && tocaEntrada());
  const contenedor = useRef<HTMLDivElement>(null);
  const idPanel = useId();

  const cuando = nochebuena ? 'Hoy es Nochebuena' : 'Mañana es Nochebuena';
  const frase = nochebuena ? 'Esta noche nace el Salvador' : 'Falta un día para que nazca el Salvador';

  // Entrada a pantalla completa: se quita sola, o al tocarla.
  useEffect(() => {
    if (invitacion) { marcarVista(); return; }
    if (!entrada) return;
    marcarVista();
    const id = window.setTimeout(() => setEntrada(false), DURACION_ENTRADA);
    return () => window.clearTimeout(id);
  }, [entrada, invitacion]);

  // El recuadro se cierra con Escape o al tocar cualquier otra parte de la página.
  useEffect(() => {
    if (!abierta) return;
    const alTeclear = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierta(false); };
    const alTocarFuera = (e: PointerEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) setAbierta(false);
    };
    window.addEventListener('keydown', alTeclear);
    document.addEventListener('pointerdown', alTocarFuera);
    return () => {
      window.removeEventListener('keydown', alTeclear);
      document.removeEventListener('pointerdown', alTocarFuera);
    };
  }, [abierta]);

  if (invitacion) return null;

  return (
    <>
      {entrada && (
        <div className="espera-entrada" role="presentation" onClick={() => setEntrada(false)}>
          <div className="espera-entrada__contenido">
            <Estrella className="espera-entrada__estrella" />
            <p className="espera-entrada__cuando">{cuando}</p>
            <p className="espera-entrada__titulo">En espera del Nacimiento</p>
            <p className="espera-entrada__frase">{frase}</p>
          </div>
        </div>
      )}

      <div
        ref={contenedor}
        className={`espera-flotante${abierta ? ' espera-flotante--abierta' : ''}${entrada ? ' espera-flotante--en-entrada' : ''}`}
      >
        {abierta && (
          <div className="espera-flotante__panel" id={idPanel} role="dialog" aria-label="En espera del Nacimiento">
            <button type="button" className="espera-flotante__cerrar" onClick={() => setAbierta(false)} aria-label="Cerrar">
              <X size={16} />
            </button>
            <Estrella className="espera-flotante__dibujo" />
            <p className="espera-flotante__cuando">{cuando}</p>
            <p className="espera-flotante__titulo">En espera del Nacimiento</p>
            <p className="espera-flotante__frase">{frase}.</p>
            <blockquote className="espera-flotante__cita">
              «El pueblo que caminaba en tinieblas vio una gran luz.»
              <cite>Isaías 9, 1</cite>
            </blockquote>
          </div>
        )}

        <button
          type="button"
          className="espera-flotante__boton"
          onClick={() => setAbierta(a => !a)}
          aria-expanded={abierta}
          aria-controls={idPanel}
          aria-label={`En espera del Nacimiento: ${cuando.toLowerCase()}. Ver el mensaje`}
        >
          <Estrella />
        </button>
      </div>
    </>
  );
}
