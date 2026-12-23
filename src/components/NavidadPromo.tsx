import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import { tarjetasAbiertas } from '../lib/temporada';
import './NavidadPromo.css';

// Estrellitas que titilan por el banner (posiciones fijas: render estable).
const ESTRELLAS = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 23 + 5) % 96,
  top: (i * 31 + 9) % 70,
  delay: (i * 0.8) % 6,
}));

/** Banner que lleva al creador de tarjetas navideñas. Mismo lenguaje visual de
 *  la página de destino: cielo nocturno, estrellas y un detalle dorado. */
export default function NavidadPromo() {
  // Antes de que abran (ver tarjetasAbiertas) el banner solo anuncia: la página muestra la
  // cuenta regresiva.
  const abiertas = tarjetasAbiertas();
  return (
    <Link
      to="/eventos/navidad"
      className="navidad-promo reveal"
      aria-label="Tarjeta navideña de tu familia: crea la tuya y compártela"
    >
      <div className="navidad-promo__marco">
        <div className="navidad-promo__estrellas" aria-hidden="true">
          {ESTRELLAS.map((e, i) => (
            <span key={i} style={{ left: `${e.left}%`, top: `${e.top}%`, animationDelay: `${e.delay}s` }} />
          ))}
        </div>
        <div className="navidad-promo__rayos" aria-hidden="true" />

        <div className="navidad-promo__contenido">
          <span className="navidad-promo__tag">
            <Star size={13} className="navidad-promo__tag-icono" /> {abiertas ? 'Navidad en familia' : 'A partir del 24 de diciembre'}
          </span>
          <span className="navidad-promo__titulo">La tarjeta navideña de tu familia</span>
          <span className="navidad-promo__sub">
            {abiertas
              ? 'Sube tu foto, escribe tu apellido y compártela con tus seres queridos'
              : 'En Nochebuena podrás crear la tarjeta de tu familia y compartirla con tus seres queridos'}
          </span>
          <span className="navidad-promo__cta">
            <Sparkles size={14} /> {abiertas ? 'Crear mi tarjeta' : 'Ver cuánto falta'} <ArrowRight size={15} className="navidad-promo__flecha" />
          </span>
        </div>
      </div>
    </Link>
  );
}
