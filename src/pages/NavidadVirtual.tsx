import { useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Seo from '../components/Seo';
import { DISENOS, MENSAJES } from '../data/tarjetaNavidad';
import './NavidadVirtual.css';

const BRILLOS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 47 + 9) % 92}%`,
  top: `${(i * 31 + 8) % 68}%`,
  delay: `${(i * 0.37) % 4}s`,
}));

const suscribirHash = (actualizar: () => void) => {
  window.addEventListener('hashchange', actualizar);
  return () => window.removeEventListener('hashchange', actualizar);
};
const leerHash = () => window.location.hash;
const leerHashServidor = () => '';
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
  const estilo = {
    '--virtual-fondo': elegido.disposicion === 'superior' ? elegido.fondo[0] : elegido.fondo[1],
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
      <Navbar />
      <main className="navidad-virtual">
        <div className="navidad-virtual__envoltura">
          <Link className="navidad-virtual__volver" to="/eventos/navidad"><ArrowLeft size={16} /> Volver al creador</Link>
          <p className="navidad-virtual__intro"><Sparkles size={18} /> Una felicitación para ti</p>
          <article key={reproduccion} className={`navidad-virtual__tarjeta${elegido.disposicion === 'superior' ? ' navidad-virtual__tarjeta--superior' : ''}`} style={estilo}>
            <div className="navidad-virtual__escena">
              <img src={elegido.ilustracion} alt="La Sagrada Familia junto al Niño Jesús en el pesebre" />
              <div className="navidad-virtual__brillos" aria-hidden="true">
                {BRILLOS.map((brillo, i) => <span key={i} style={{ left: brillo.left, top: brillo.top, animationDelay: brillo.delay }} />)}
              </div>
            </div>
            <div className="navidad-virtual__mensaje">
              <span className="navidad-virtual__etiqueta">Navidad en familia</span>
              <h1>¡Feliz Navidad!</h1>
              {datos.familia && <p className="navidad-virtual__firma">Con cariño, familia {datos.familia}</p>}
              <p className="navidad-virtual__oracion">{oracion.texto}</p>
              {oracion.cita && <cite>{oracion.cita}</cite>}
              <p className="navidad-virtual__parroquia">Parroquia San Juan Bautista · Maravatío</p>
            </div>
          </article>
          <button className="navidad-virtual__repetir" type="button" onClick={() => setReproduccion(n => n + 1)}><RotateCcw size={16} /> Repetir animación</button>
          <p className="navidad-virtual__invitacion">Comparte también una bendición con tu familia.</p>
          <Link className="navidad-virtual__cta" to="/eventos/navidad">Crear mi propia tarjeta</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
