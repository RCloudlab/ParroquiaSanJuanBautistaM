import { useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import Seo from '../components/Seo';
import { DISENOS, MENSAJES } from '../data/tarjetaNavidad';
import './NavidadVirtual.css';

// Luces que titilan sobre toda la tarjeta (posiciones fijas: render estable).
const BRILLOS = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 47 + 9) % 96}%`,
  top: `${(i * 31 + 8) % 92}%`,
  delay: `${(i * 0.37) % 4}s`,
  tam: 3 + (i % 3) * 1.5,
}));

// Copos que caen despacio por toda la pantalla.
const COPOS = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 43 + 5) % 100}%`,
  delay: `${-((i * 1.7) % 14)}s`,
  dur: `${11 + (i % 5) * 2.5}s`,
  tam: 4 + (i % 4) * 2,
  deriva: `${((i % 5) - 2) * 18}px`,
}));

const suscribirHash = (actualizar: () => void) => {
  window.addEventListener('hashchange', actualizar);
  return () => window.removeEventListener('hashchange', actualizar);
};
const leerHash = () => window.location.hash;
const leerHashServidor = () => '';

// Página /eventos/navidad/virtual: la tarjeta que abre quien recibe el
// enlace. Ocupa toda la pantalla, sin menú ni pie del sitio: es un regalo,
// no una página para navegar. Los datos (apellido, oración y diseño) viajan
// en el fragmento de la dirección y nunca llegan al servidor. Abajo queda
// solo un enlace discreto para quien quiera hacer la suya.
export default function NavidadVirtual() {
  const [reproduccion, setReproduccion] = useState(0);
  const hash = useSyncExternalStore(suscribirHash, leerHash, leerHashServidor);
  const params = new URLSearchParams(hash.slice(1));
  const datos = {
    familia: (params.get('familia') ?? '').trim().slice(0, 36),
    oracion: params.get('oracion') ?? MENSAJES[0].id,
    diseno: params.get('diseno') ?? DISENOS[0].id,
  };

  const elegido = DISENOS.find(d => d.id === datos.diseno && d.ilustracion) ?? DISENOS[0];
  const oracion = MENSAJES.find(m => m.id === datos.oracion) ?? MENSAJES[0];
  const superior = elegido.disposicion === 'superior';
  const estilo = {
    '--virtual-fondo': superior ? elegido.fondo[0] : elegido.fondo[1],
    '--virtual-texto': elegido.texto,
    '--virtual-acento': elegido.acento,
    '--virtual-suave': elegido.suave,
  } as CSSProperties;

  return (
    <>
      <Seo
        titulo="Una felicitación de Navidad para ti"
        descripcion="Una felicitación navideña de la Parroquia San Juan Bautista. Descubre el pesebre y crea tu propia tarjeta para compartir."
        imagen="/navidad/vista-whatsapp.jpg"
        imagenAlt="La Sagrada Familia junto al Niño Jesús bajo la estrella de Belén"
        imagenAncho={1200}
        imagenAlto={630}
      />
      <main className={`navidad-virtual${superior ? ' navidad-virtual--superior' : ''}`} style={estilo}>
        <article key={reproduccion} className="navidad-virtual__tarjeta">
          <div className="navidad-virtual__escena">
            <img src={elegido.ilustracion} alt="La Sagrada Familia junto al Niño Jesús en el pesebre" />
            <div className="navidad-virtual__resplandor" aria-hidden="true" />
          </div>

          <div className="navidad-virtual__mensaje" data-diseno={elegido.id}>
            <span className="navidad-virtual__etiqueta">Navidad en familia</span>
            <h1>¡Feliz Navidad!</h1>
            <span className="navidad-virtual__linea" aria-hidden="true" />
            {datos.familia && <p className="navidad-virtual__firma">Con cariño, familia {datos.familia}</p>}
            <p className="navidad-virtual__oracion">{oracion.texto}</p>
            {oracion.cita && <cite>{oracion.cita}</cite>}
            <span className="navidad-virtual__logo" role="img" aria-label="Parroquia San Juan Bautista, Maravatío" />
          </div>

          <div className="navidad-virtual__brillos" aria-hidden="true">
            {BRILLOS.map((b, i) => <span key={i} style={{ left: b.left, top: b.top, width: b.tam, height: b.tam, animationDelay: b.delay }} />)}
          </div>
          <div className="navidad-virtual__copos" aria-hidden="true">
            {COPOS.map((c, i) => (
              <span key={i} style={{ left: c.left, width: c.tam, height: c.tam, animationDelay: c.delay, animationDuration: c.dur, '--deriva': c.deriva } as CSSProperties} />
            ))}
          </div>
        </article>

        <footer className="navidad-virtual__pie">
          <button className="navidad-virtual__repetir" type="button" onClick={() => setReproduccion(n => n + 1)}>
            <RotateCcw size={15} /> Ver de nuevo
          </button>
          <Link className="navidad-virtual__propia" to="/eventos/navidad">Hacer la tarjeta de mi familia</Link>
        </footer>
      </main>
    </>
  );
}
