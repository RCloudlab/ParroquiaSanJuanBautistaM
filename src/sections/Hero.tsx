import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Sparkles, Star } from 'lucide-react';
import { tarjetasAbiertas } from '../lib/temporada';
import { fiestaDeNavidad } from '../data/fiestasNavidad';
import IconoFiesta from '../components/IconoFiesta';
import './Hero.css';

// Cuánto dura cada lámina (ms) antes de pasar sola a la siguiente. Con el
// cursor encima no pasa; al elegir una lámina a mano la cuenta empieza de cero.
const DURACION = 8000;

// Tarjetas de muestra de la lámina navideña (ya con su texto, 440 px).
const MUESTRAS = ['fieltro', 'abrazo', 'belen-cielo'];

export default function Hero() {
  // La lámina de las tarjetas solo existe mientras están abiertas (23 de
  // diciembre a 6 de enero); el resto del año el hero es el de siempre.
  const [conTarjetas] = useState(() => tarjetasAbiertas());
  // Felicitación del tiempo de Navidad: cambia sola con la fecha (Nochebuena,
  // Navidad, Año Nuevo, Reyes…) y en los días grandes va primero.
  const [fiesta] = useState(() => fiestaDeNavidad());
  const laminas: { id: 'parroquia' | 'fiesta' | 'tarjetas'; nombre: string }[] = [
    { id: 'parroquia', nombre: 'Parroquia San Juan Bautista' },
  ];
  if (fiesta) {
    const lam = { id: 'fiesta' as const, nombre: fiesta.titulo };
    if (fiesta.principal) laminas.unshift(lam); else laminas.push(lam);
  }
  if (conTarjetas) laminas.push({ id: 'tarjetas', nombre: 'Tarjeta navideña de tu familia' });
  const total = laminas.length;
  const carrusel = total > 1;
  const [lamina, setLamina] = useState(0);
  const activa = laminas[lamina].id;
  const [detenido, setDetenido] = useState(false);
  const toque = useRef<number | null>(null);

  useEffect(() => {
    if (total < 2 || detenido) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const reloj = window.setTimeout(() => setLamina(l => (l + 1) % total), DURACION);
    return () => window.clearTimeout(reloj);
  }, [total, detenido, lamina]);

  const ir = (n: number) => setLamina((n + total) % total);

  const alTocar = (e: TouchEvent) => { toque.current = e.touches[0].clientX; };
  const alSoltar = (e: TouchEvent) => {
    if (toque.current === null || total < 2) return;
    const avance = e.changedTouches[0].clientX - toque.current;
    toque.current = null;
    if (Math.abs(avance) > 50) ir(lamina + (avance < 0 ? 1 : -1));
  };

  const scrollDown = () => {
    document.querySelector('#horarios')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className={`hero${carrusel ? ' hero--carrusel' : ''}`}
      aria-roledescription={carrusel ? 'carrusel' : undefined}
      onMouseEnter={() => setDetenido(true)}
      onMouseLeave={() => setDetenido(false)}
      onTouchStart={alTocar}
      onTouchEnd={alSoltar}
    >
      {/* Foto real de la fachada — es el LCP de la página, se carga con
          alta prioridad y sin lazy, pero en WebP responsive para pesar poco */}
      <img
        className="hero__bg-img"
        src="/optimized/hero-2200.webp"
        srcSet="/optimized/hero-480.webp 480w, /optimized/hero-960.webp 960w, /optimized/hero-1600.webp 1600w, /optimized/hero-2200.webp 2200w"
        sizes="100vw"
        alt=""
        fetchPriority="high"
        decoding="async"
      />

      {/* Overlay decorativo */}
      <div className="hero__overlay" />

      <div className={`hero__content hero__lamina${activa === 'parroquia' ? ' hero__lamina--activa' : ''}`} inert={activa !== 'parroquia'}>
        <p className="hero__eyebrow">Parroquia de</p>
        <h1 className="hero__title">San Juan Bautista</h1>
        <div className="hero__gold-line" />
        {/* Palabras de san Juan Bautista, patrono de la parroquia */}
        <blockquote className="hero__quote">
          <p className="hero__quote-texto">«Este es el Cordero de Dios, que quita el pecado del mundo»</p>
          <p className="hero__quote-latin" lang="la">Ecce Agnus Dei, qui tollit peccatum mundi</p>
          <cite className="hero__quote-ref">Juan 1, 29</cite>
        </blockquote>
      </div>

      {/* Lámina de felicitación: el Nacimiento y el saludo del día */}
      {fiesta && (
        <div
          className={`hero__fiesta hero__fiesta--${fiesta.imagen} hero__lamina${activa === 'fiesta' ? ' hero__lamina--activa' : ''}`}
          inert={activa !== 'fiesta'}
        >
          <img
            className="hero__fiesta-img"
            src={`/navidad/${fiesta.imagen}.webp`}
            alt=""
            width={1080}
            height={1350}
            fetchPriority={fiesta.principal ? 'high' : 'low'}
            decoding="async"
          />
          <div className="hero__fiesta-texto">
            <p className="hero__fiesta-entrada">
              <span className="hero__fiesta-sello"><IconoFiesta icono={fiesta.icono} size={30} /></span>
              {fiesta.entrada}
            </p>
            <h2 className="hero__fiesta-titulo">{fiesta.titulo}</h2>
            <div className="hero__fiesta-linea" />
            <blockquote className="hero__fiesta-cita">
              <p>«{fiesta.cita}»</p>
              <cite>{fiesta.referencia}</cite>
            </blockquote>
            {fiesta.horarios ? (
              <button type="button" className="hero__promo-boton hero__fiesta-boton" onClick={scrollDown}>
                Ver las misas de hoy <ArrowRight size={17} />
              </button>
            ) : (
              <p className="hero__fiesta-firma">Con cariño, tu Parroquia San Juan Bautista</p>
            )}
          </div>
        </div>
      )}

      {/* Lámina de Navidad: invita a crear la tarjeta de la familia */}
      {conTarjetas && (
        <div className={`hero__promo hero__lamina${activa === 'tarjetas' ? ' hero__lamina--activa' : ''}`} inert={activa !== 'tarjetas'}>
          <div className="hero__promo-cuerpo">
            <div className="hero__promo-tarjetas" aria-hidden="true">
              {MUESTRAS.map(m => (
                <img key={m} src={`/navidad/promo/${m}.webp`} alt="" width={440} height={550} loading="lazy" decoding="async" />
              ))}
            </div>
            <div className="hero__promo-texto">
              <p className="hero__promo-tag"><Star size={13} /> Navidad en familia</p>
              <h2 className="hero__promo-titulo">Crea la tarjeta navideña de tu familia</h2>
              <p className="hero__promo-sub">
                Elige un diseño, escribe tu apellido y envíala por WhatsApp a tus seres queridos. Es gratis y se hace en un minuto.
              </p>
              <Link to="/eventos/navidad" className="hero__promo-boton">
                <Sparkles size={17} /> Crear mi tarjeta <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {carrusel && (
        <>
          <button type="button" className="hero__flecha hero__flecha--anterior" onClick={() => ir(lamina - 1)} aria-label="Lámina anterior">
            <ChevronLeft size={26} />
          </button>
          <button type="button" className="hero__flecha hero__flecha--siguiente" onClick={() => ir(lamina + 1)} aria-label="Lámina siguiente">
            <ChevronRight size={26} />
          </button>
          <div className="hero__puntos">
            {laminas.map(({ id, nombre }, i) => (
              <button
                key={id}
                type="button"
                className={`hero__punto${lamina === i ? ' hero__punto--activo' : ''}`}
                onClick={() => ir(i)}
                aria-label={`Ver: ${nombre}`}
                aria-current={lamina === i}
              />
            ))}
          </div>
        </>
      )}

      <button className="hero__scroll-hint" onClick={scrollDown} aria-label="Ir a la sección siguiente">
        <ChevronDown size={28} />
      </button>
    </section>
  );
}
