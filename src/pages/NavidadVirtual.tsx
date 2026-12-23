import { useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import Seo from '../components/Seo';
import { DISENOS, MENSAJES, vistaDeDiseno } from '../data/tarjetaNavidad';
import './NavidadVirtual.css';

// Luces que titilan sobre la tarjeta (posiciones fijas: render estable).
const BRILLOS = Array.from({ length: 22 }, (_, i) => ({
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
// enlace. Es la misma tarjeta que se guarda como imagen —mismo formato 4:5,
// mismo acomodo del texto sobre la ilustración (lib/tarjetaCanvas.ts)—,
// pero animada: aparece, se ilumina y el texto se va mostrando.
//
// Sin menú ni pie del sitio: es un regalo, no una página para navegar. Al
// terminar la animación aparecen dos botones flotantes pequeños: volver a
// verla y hacer la propia. Los datos (apellido, oración y diseño) viajan en
// el fragmento de la dirección y nunca llegan al servidor; el diseño va en
// la ruta (/virtual/<diseño>) para que la vista previa del enlace coincida.
// Los enlaces anteriores (#diseno=…) siguen funcionando.
export default function NavidadVirtual() {
  const { diseno: disenoRuta } = useParams();
  const [reproduccion, setReproduccion] = useState(0);
  const hash = useSyncExternalStore(suscribirHash, leerHash, leerHashServidor);
  const params = new URLSearchParams(hash.slice(1));
  const datos = {
    familia: (params.get('familia') ?? '').trim().slice(0, 36),
    oracion: params.get('oracion') ?? MENSAJES[0].id,
    diseno: disenoRuta ?? params.get('diseno') ?? DISENOS[0].id,
  };

  const elegido = DISENOS.find(d => d.id === datos.diseno) ?? DISENOS[0];
  // Diseños sin ilustración: fondo de color, marco y la estrella de Belén.
  const plano = !elegido.ilustracion;
  const oracion = MENSAJES.find(m => m.id === datos.oracion) ?? MENSAJES[0];
  const superior = elegido.disposicion === 'superior';
  const estilo = {
    '--virtual-fondo': superior ? elegido.fondo[0] : elegido.fondo[1],
    '--virtual-texto': elegido.texto,
    '--virtual-acento': elegido.acento,
    '--virtual-suave': elegido.suave,
    '--virtual-imagen': elegido.ilustracion
      ? `url(${elegido.ilustracion})`
      : `linear-gradient(180deg, ${elegido.fondo[0]}, ${elegido.fondo[1]})`,
  } as CSSProperties;
  const clases = `navidad-virtual${superior ? ' navidad-virtual--superior' : ''}${plano ? ' navidad-virtual--plano' : ''}`;

  return (
    <>
      <Seo
        titulo="Hay una tarjeta de Navidad para ti 💌"
        descripcion="Ábrela para descubrir la oración que eligieron para ti en esta Navidad."
        imagen={disenoRuta ? vistaDeDiseno(elegido.id) : '/navidad/vista-bordado.jpg'}
        imagenAlt="La Sagrada Familia junto al Niño Jesús bajo la estrella de Belén"
        imagenAncho={1200}
        imagenAlto={630}
        noindex={Boolean(disenoRuta)}
      />
      {/* `key`: «Ver de nuevo» vuelve a montar todo y repite la animación */}
      <main key={reproduccion} className={clases} style={estilo}>
        {/* Fondo: la misma ilustración, desenfocada, para llenar la pantalla */}
        <div className="navidad-virtual__fondo" aria-hidden="true" />

        <article className="navidad-virtual__tarjeta">
          <div className="navidad-virtual__escena">
            {elegido.ilustracion
              ? <img src={elegido.ilustracion} alt="La Sagrada Familia junto al Niño Jesús en el pesebre" />
              : (
                <svg className="navidad-virtual__estrella" viewBox="-100 -100 200 200" role="img" aria-label="La estrella de Belén">
                  <path d="M0-96 9-9 96 0 9 9 0 96-9 9-96 0-9-9Z" />
                  <path d="M0-52 6-6 52 0 6 6 0 52-6 6-52 0-6-6Z" transform="rotate(45)" opacity="0.55" />
                </svg>
              )}
          </div>
          <div className="navidad-virtual__resplandor" aria-hidden="true" />

          <div className="navidad-virtual__mensaje" data-bordado={elegido.bordado}>
            <span className="navidad-virtual__etiqueta">Navidad en familia</span>
            <h1>¡Feliz Navidad!</h1>
            <p className="navidad-virtual__firma">{datos.familia ? `Familia ${datos.familia}` : 'Con cariño para ti'}</p>
            <span className="navidad-virtual__linea" aria-hidden="true" />
            <p className="navidad-virtual__oracion">{oracion.texto}</p>
            {oracion.cita && <cite>{oracion.cita}</cite>}
          </div>

          <span className="navidad-virtual__logo" role="img" aria-label="Parroquia San Juan Bautista, Maravatío"><i /></span>

          <div className="navidad-virtual__brillos" aria-hidden="true">
            {BRILLOS.map((b, i) => <span key={i} style={{ left: b.left, top: b.top, width: b.tam, height: b.tam, animationDelay: b.delay }} />)}
          </div>
        </article>

        <div className="navidad-virtual__copos" aria-hidden="true">
          {COPOS.map((c, i) => (
            <span key={i} style={{ left: c.left, width: c.tam, height: c.tam, animationDelay: c.delay, animationDuration: c.dur, '--deriva': c.deriva } as CSSProperties} />
          ))}
        </div>

        {/* Botones flotantes: aparecen cuando termina la animación */}
        <div className="navidad-virtual__acciones">
          <button className="navidad-virtual__repetir" type="button" onClick={() => setReproduccion(n => n + 1)} aria-label="Ver de nuevo" title="Ver de nuevo">
            <RotateCcw size={18} />
          </button>
          <Link className="navidad-virtual__propia" to="/eventos/navidad">Hacer la mía</Link>
        </div>
      </main>
    </>
  );
}
