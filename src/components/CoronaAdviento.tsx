import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { SEMANAS_ADVIENTO } from '../data/adviento';
import { montarCorona, type CoronaMontada } from '../lib/coronaGiratoria';
import './CoronaAdviento.css';

// Corona de Adviento para todo el sitio (solo en Adviento, ver
// lib/temporada.ts):
// - Corona: el dibujo, con tantas velas encendidas como domingos han pasado.
// - CoronaFlotante: la corona como icono fijo en la esquina; al tocarla
//   abre un recuadro con la semana y su cita. La primera vez que se entra
//   al sitio en la sesión, la corona aparece en grande a pantalla completa
//   y se enciende la vela de la semana.

/** La corona de Adviento: cuatro velas (tres moradas y una rosa) sobre una
 *  corona de pino que gira despacio (lib/coronaGiratoria.ts).
 *  `velas` = cuántas van encendidas.
 *  `estrenar`: las velas de semanas pasadas salen ya encendidas y la de esta
 *  semana se enciende tras una pausa (para la entrada al sitio).
 *  `desdeCero`: empieza apagada y enciende las velas una tras otra.
 *  `arrastrar`: se puede girar con el dedo o el ratón.
 *  `fps`: límite de cuadros por segundo. */
interface PropsCorona {
  velas: number;
  className?: string;
  estrenar?: boolean;
  /** Empieza apagada y enciende las velas una tras otra. */
  desdeCero?: boolean;
  arrastrar?: boolean;
  fps?: number;
  /** Solo el círculo de ramas, sin velas. */
  sinVelas?: boolean;
}

export function Corona({ velas, className = '', estrenar = false, desdeCero = false, arrastrar = false, fps = 60, sinVelas = false }: PropsCorona) {
  const caja = useRef<HTMLDivElement>(null);
  const corona = useRef<CoronaMontada | null>(null);
  // Solo cuentan al montar; después las velas se cambian con setVelas.
  const alMontar = useRef({ velas, estrenar, desdeCero });

  useEffect(() => {
    if (!caja.current) return;
    const { velas, estrenar, desdeCero } = alMontar.current;
    const montada = montarCorona(caja.current, { velas: desdeCero ? 0 : estrenar ? velas - 1 : velas, arrastrar, fps, sinVelas });
    corona.current = montada;
    const id = desdeCero || estrenar ? window.setTimeout(() => montada.setVelas(velas), desdeCero ? 450 : 1100) : undefined;
    return () => {
      window.clearTimeout(id);
      montada.destroy();
      corona.current = null;
    };
  }, [arrastrar, fps, sinVelas]);

  useEffect(() => {
    if (velas !== alMontar.current.velas) {
      alMontar.current = { velas, estrenar: false, desdeCero: false };
      corona.current?.setVelas(velas);
    }
  }, [velas]);

  return <div ref={caja} className={`corona ${className}`} aria-hidden="true" />;
}

/** Marca de sessionStorage: la entrada con la corona ya se vio en esta sesión. */
const CLAVE_ENTRADA = 'adviento-entrada-vista';
const DURACION_ENTRADA = 4200;

/** Cuándo sale la entrada a pantalla completa:
 *  - true: cada vez que se carga el inicio (al abrir el sitio, al recargar
 *    y al volver al inicio desde otra página).
 *  - false: una sola vez por visita, en la primera página que se abra. */
const ENTRADA_CADA_VEZ_EN_INICIO = false;

function tocaEntrada(velas: number, enInicio: boolean) {
  if (typeof window === 'undefined' || velas === 0) return false;
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (ENTRADA_CADA_VEZ_EN_INICIO) return enInicio;
    return sessionStorage.getItem(CLAVE_ENTRADA) !== '1';
  } catch {
    return false;
  }
}

export function CoronaFlotante({ velas }: { velas: number; dias?: number }) {
  const [abierta, setAbierta] = useState(false);
  // `key` cambia en cada navegación: así la entrada vuelve a salir cada vez
  // que se llega al inicio, y `vistaEn` recuerda en cuál ya se quitó.
  const { pathname, key } = useLocation();
  const [vistaEn, setVistaEn] = useState<string | null>(null);
  const entrada = vistaEn !== key && tocaEntrada(velas, pathname === '/');
  const quitarEntrada = () => setVistaEn(key);
  const contenedor = useRef<HTMLDivElement>(null);
  const idPanel = useId();
  // Antes del primer domingo aún no hay vela encendida: se muestra la primera semana como anuncio.
  const semana = SEMANAS_ADVIENTO[Math.max(0, velas - 1)];

  // Entrada a pantalla completa: se quita sola, o al tocarla.
  useEffect(() => {
    if (!entrada) return;
    try { sessionStorage.setItem(CLAVE_ENTRADA, '1'); } catch { /* sin almacenamiento: se repetirá */ }
    const id = window.setTimeout(() => setVistaEn(key), DURACION_ENTRADA);
    return () => window.clearTimeout(id);
  }, [entrada, key]);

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

  return (
    <>
      {entrada && (
        <div className="corona-entrada" role="presentation" onClick={quitarEntrada}>
          <div className="corona-entrada__contenido">
            <Corona velas={velas} estrenar className="corona-entrada__dibujo" />
            <p className="corona-entrada__semana">{semana.nombre}</p>
            <p className="corona-entrada__tema">{semana.tema}</p>
          </div>
        </div>
      )}

      <div
        ref={contenedor}
        className={`corona-flotante${abierta ? ' corona-flotante--abierta' : ''}${entrada ? ' corona-flotante--en-entrada' : ''}`}
      >
        {abierta && (
          <div className="corona-flotante__panel" id={idPanel} role="dialog" aria-label="Corona de Adviento">
            <button type="button" className="corona-flotante__cerrar" onClick={() => setAbierta(false)} aria-label="Cerrar">
              <X size={16} />
            </button>
            <Corona velas={velas} arrastrar className="corona-flotante__dibujo" />
            <p className="corona-flotante__semana">
              {velas === 0 ? 'El Adviento comienza este domingo' : semana.nombre}
            </p>
            <p className="corona-flotante__tema">{velas === 0 ? 'Tiempo de espera' : semana.tema}</p>
            <blockquote className="corona-flotante__cita">
              «{semana.cita}»
              <cite>{semana.referencia}</cite>
            </blockquote>
            <Link className="corona-flotante__enlace" to="/eventos/adviento" onClick={() => setAbierta(false)}>Conoce la corona de Adviento <ArrowRight size={15} /></Link>
          </div>
        )}

        <button
          type="button"
          className="corona-flotante__boton"
          onClick={() => setAbierta(a => !a)}
          aria-expanded={abierta}
          aria-controls={idPanel}
          aria-label={`Corona de Adviento: ${velas === 0 ? 'comienza este domingo' : semana.nombre}. Ver la reflexión`}
        >
          <Corona velas={velas} fps={30} />
        </button>
      </div>
    </>
  );
}
