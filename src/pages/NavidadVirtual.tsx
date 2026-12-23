import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import Seo from '../components/Seo';
import { DISENOS, MENSAJES, vistaDeDiseno } from '../data/tarjetaNavidad';
import { cargarFuentes } from '../lib/tarjetaCanvas';
import { componerTexto, fraseTarjeta, medidorDeCanvas, zonaDeTexto, type ComposicionTexto, type LineaTexto } from '../lib/textoTarjeta';
import './NavidadVirtual.css';

// Unidad de la tarjeta: 1 = un píxel de la imagen de 1080 de ancho.
const u = (n: number) => `calc(${n.toFixed(2)} * var(--u))`;

// Un renglón del texto, en el mismo lugar y tamaño que en la imagen.
function Renglon({ linea }: { linea: LineaTexto }) {
  const estilo: CSSProperties = {
    top: u(linea.centro - linea.caja / 2),
    height: u(linea.caja),
    lineHeight: u(linea.caja),
    fontFamily: linea.familia,
    fontSize: u(linea.tam),
    fontWeight: linea.peso,
    fontStyle: linea.estilo,
    letterSpacing: u(linea.espaciado),
    color: `var(--virtual-${linea.color})`,
  };
  switch (linea.parte) {
    case 'entrada': return <span className="navidad-virtual__etiqueta" style={estilo}>{linea.texto}</span>;
    case 'titulo': return <h1 style={estilo}>{linea.texto}</h1>;
    case 'firma': return <p className="navidad-virtual__firma" style={estilo}>{linea.texto}</p>;
    case 'cita': return <cite style={estilo}>{linea.texto}</cite>;
    default: return <p className="navidad-virtual__oracion" style={estilo}>{linea.texto}</p>;
  }
}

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
  const frase = fraseTarjeta(datos.familia);

  // Tarjetas ilustradas: el texto se acomoda igual que en la imagen. Hace
  // falta medir con las tipografías ya cargadas, así que se calcula en el
  // navegador (en el HTML prerenderizado va el texto sin acomodar).
  const [composicion, setComposicion] = useState<{ clave: string; texto: ComposicionTexto } | null>(null);

  // La tarjeta es la página: ocupa toda la pantalla. En pantallas más altas
  // que la imagen (celular de pie) lo que sobra, en px de la tarjeta, se le
  // da a la zona del texto, que crece; la ilustración conserva su lugar.
  const tarjeta = useRef<HTMLElement>(null);
  const [extra, setExtra] = useState(0);
  useEffect(() => {
    const nodo = tarjeta.current;
    if (!nodo) return;
    const medir = () => {
      const unidad = nodo.clientWidth / 1080;
      if (unidad > 0) setExtra(Math.max(0, Math.round(nodo.clientHeight / unidad - 1350)));
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(nodo);
    return () => observador.disconnect();
  }, [reproduccion]);

  const clave = `${elegido.id}|${oracion.id}|${datos.familia}|${extra}`;
  useEffect(() => {
    if (plano) return;
    let vigente = true;
    cargarFuentes().then(() => {
      const ctx = document.createElement('canvas').getContext('2d');
      if (!vigente || !ctx) return;
      const [arriba, abajo] = zonaDeTexto(elegido);
      setComposicion({
        clave,
        texto: componerTexto(medidorDeCanvas(ctx), elegido, oracion, datos.familia, [arriba, abajo + extra], Math.min(2.1, 1.25 + extra / 900)),
      });
    });
    return () => { vigente = false; };
  }, [clave, plano, elegido, oracion, datos.familia, extra]);
  const texto = !plano && composicion?.clave === clave ? composicion.texto : null;

  const clases = `navidad-virtual${superior ? ' navidad-virtual--superior' : ''}${plano ? ' navidad-virtual--plano' : ''}${extra > 30 ? ' navidad-virtual--alta' : ''}`;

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

        <article ref={tarjeta} className="navidad-virtual__tarjeta" style={{ '--extra': extra } as CSSProperties}>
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

          {texto ? (
            <div className="navidad-virtual__mensaje navidad-virtual__mensaje--compuesto" data-bordado={elegido.bordado}>
              {texto.lineas.map((linea, i) => <Renglon key={i} linea={linea} />)}
              <span className="navidad-virtual__linea" aria-hidden="true" style={{ top: u(texto.regla.y - 1), width: u(texto.regla.ancho), marginLeft: u(-texto.regla.ancho / 2) }} />
            </div>
          ) : (
            <div className={`navidad-virtual__mensaje${plano ? '' : ' navidad-virtual__mensaje--espera'}`} data-bordado={elegido.bordado}>
              <span className="navidad-virtual__etiqueta">{frase.entrada}</span>
              <h1>¡Feliz Navidad!</h1>
              <p className="navidad-virtual__firma">{frase.firma}</p>
              <span className="navidad-virtual__linea" aria-hidden="true" />
              <p className="navidad-virtual__oracion">{oracion.texto}</p>
              {oracion.cita && <cite>{oracion.cita}</cite>}
            </div>
          )}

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
