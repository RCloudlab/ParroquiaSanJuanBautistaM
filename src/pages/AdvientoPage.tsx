import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Seo from '../components/Seo';
import { Corona } from '../components/CoronaAdviento';
import { domingosAdviento, etapaAdviento } from '../lib/adviento';
import './AdvientoPage.css';

const SEMANAS = [
  { nombre: 'Esperanza', texto: 'Encendemos la primera vela y nos preparamos para recibir a Jesús.' },
  { nombre: 'Paz', texto: 'Encendemos la segunda vela y buscamos llevar paz a los demás.' },
  { nombre: 'Alegría', texto: 'Encendemos la vela rosa: la Navidad ya está cerca.' },
  { nombre: 'Amor', texto: 'Encendemos la cuarta vela y nos preparamos para celebrar el nacimiento de Jesús.' },
] as const;

function suscribirFecha(actualizar: () => void) {
  const intervalo = window.setInterval(actualizar, 60 * 60 * 1000);
  window.addEventListener('focus', actualizar);
  return () => { window.clearInterval(intervalo); window.removeEventListener('focus', actualizar); };
}

const leerEtapa = () => etapaAdviento(new Date());
const leerEtapaServidor = () => 0;

export default function AdvientoPage() {
  const actual = useSyncExternalStore(suscribirFecha, leerEtapa, leerEtapaServidor);
  const [vista, setVista] = useState<number | null>(null);
  const [reproduccion, setReproduccion] = useState(0);
  const etapa = vista ?? actual;
  const semana = etapa === 0 ? 0 : Math.min(etapa, 4) - 1;
  const encendidas = etapa === 5 ? 4 : etapa;
  const anio = new Date().getFullYear();
  const fechas = domingosAdviento(anio);
  const fechaTexto = (i: number) => `${fechas[i].getDate()} de ${fechas[i].getMonth() === 10 ? 'noviembre' : 'diciembre'}`;

  return <>
    <Seo titulo="Origen y significado de la corona de Adviento" descripcion="Conoce el origen de la corona de Adviento y el significado de sus ramas, sus cuatro velas y su luz en la espera de Navidad." />
    <Navbar />
    <main className="adv">
      <div className="adv__contenedor">
        <Link className="adv__volver" to="/eventos"><ArrowLeft size={16} /> Eventos</Link>
        <header className="adv__intro">
          <span className="adv__sobrelinea"><Sparkles size={15} /> Camino a la Navidad</span>
          <h1>El significado de la corona de Adviento</h1>
          <p>La corona nos acompaña mientras esperamos la Navidad. Su forma, sus ramas y sus velas cuentan una historia de esperanza.</p>
          <nav className="adv__intro-nav" aria-label="Temas de esta página"><a href="#adv-origen">Su origen</a><a href="#adv-aprende">Cada parte</a><a href="#adv-explora">Los cuatro domingos</a></nav>
        </header>

        <section className="adv__origen" id="adv-origen" aria-labelledby="adv-origen-titulo">
          <div className="adv__origen-texto"><span className="adv__etiqueta">Su origen</span><h2 id="adv-origen-titulo">Una forma de contar los días hasta Navidad</h2><p>En 1839, el pastor protestante Johann Hinrich Wichern puso velas sobre una rueda de madera en un hogar para niños de Hamburgo, Alemania. Las velas grandes marcaban los domingos y las pequeñas, los demás días.</p><p>Con el tiempo, la costumbre llegó a más comunidades cristianas, también católicas, y se simplificó: hoy muchas familias usan una corona de ramas verdes con cuatro velas, una por cada domingo de Adviento.</p><a className="adv__fuente" href="https://www.rauheshaus.de/ueber-uns/geschichte-des-rauhen-hauses/" target="_blank" rel="noopener noreferrer">Conoce la historia del Rauhes Haus <ArrowRight size={15} /></a></div>
          <figure><img src="/adviento/origen-1839.webp" alt="Ilustración de una rueda de madera con velas grandes blancas y pequeñas rojas, como la primera corona de Adviento" loading="lazy" width="1200" height="800" /><figcaption>Ilustración inspirada en la corona de Wichern de 1839.</figcaption></figure>
        </section>

        <section className="adv__aprende" id="adv-aprende" aria-labelledby="adv-aprende-titulo">
          <div className="adv__aprende-intro"><span>Parte por parte</span><h2 id="adv-aprende-titulo">Mira la corona y descubre su significado</h2><p>Cada imagen muestra una parte distinta. Sigue el recorrido de las ramas a la primera luz.</p></div>
          <div className="adv__aprende-grid">
            <article className="adv__parte">
              <figure><div className="adv__aprende-dibujo" role="img" aria-label="Corona circular de ramas verdes con una cinta dorada y pequeñas bayas"><Corona velas={0} sinVelas fps={30} /></div><figcaption>La base de la corona: un círculo de ramas verdes.</figcaption></figure>
              <div className="adv__aprende-cuerpo"><span className="adv__aprende-paso">Parte 1 · La base</span><h3>El círculo y las ramas</h3><div className="adv__parte-detalle"><strong>El círculo</strong><p>No tiene principio ni fin. Nos recuerda el amor de Dios, que permanece.</p></div><div className="adv__parte-detalle"><strong>Las ramas verdes</strong><p>Representan la vida y la esperanza durante la espera de Navidad.</p></div><p className="adv__parte-nota">Las bayas, las esferas y las lucecitas son adornos de esta ilustración.</p></div>
            </article>
            <article className="adv__parte">
              <figure><div className="adv__aprende-dibujo" role="img" aria-label="Cuatro velas apagadas sobre ramas: morada, morada, rosa y morada"><Corona velas={0} fps={30} /></div><figcaption>Aquí se ven apagadas para distinguir sus colores.</figcaption></figure>
              <div className="adv__aprende-cuerpo"><span className="adv__aprende-paso">Parte 2 · Las velas</span><h3>Cuatro domingos, cuatro velas</h3><div className="adv__parte-detalle"><strong>Tres moradas</strong><p>Nos invitan a prepararnos y a dedicar tiempo a la oración.</p></div><div className="adv__parte-detalle"><strong>La tercera es rosa</strong><p>Se enciende el tercer domingo y expresa alegría: la Navidad está cerca.</p></div></div>
            </article>
            <article className="adv__parte">
              <figure><div className="adv__aprende-dibujo" role="img" aria-label="Corona con una vela morada encendida y las otras tres apagadas"><Corona velas={1} fps={30} /></div><figcaption>La imagen muestra el primer domingo: una vela encendida.</figcaption></figure>
              <div className="adv__aprende-cuerpo"><span className="adv__aprende-paso">Parte 3 · La luz</span><h3>Una luz que crece</h3><div className="adv__parte-detalle"><strong>Una más cada domingo</strong><p>El segundo domingo brillan dos velas; el tercero, tres; y el cuarto, las cuatro.</p></div><div className="adv__parte-detalle"><strong>¿Qué nos recuerda?</strong><p>La luz creciente expresa nuestra esperanza mientras esperamos a Jesús, luz del mundo.</p></div></div>
            </article>
          </div>
          <div className="adv__aprende-oracion"><span>Una oración sencilla</span><p>“Ven, Señor Jesús. Llena nuestro hogar de tu luz y ayúdanos a compartirla.”</p></div>
          <p className="adv__aprende-fuentes">Sobre el significado: <a href="https://www.vatican.va/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20020513_vers-direttorio_sp.html" target="_blank" rel="noopener noreferrer">Directorio del Vaticano</a> y <a href="https://www.usccb.org/prayer-worship/liturgical-year/advent" target="_blank" rel="noopener noreferrer">Conferencia de Obispos de EE. UU.</a></p>
        </section>

        <section className="adv__experiencia" id="adv-explora" aria-label="Explora la corona de Adviento">
          <div className="adv__experiencia-intro"><span className="adv__etiqueta">Los cuatro domingos</span><h2>Una luz más cada semana</h2><p>Toca un domingo para ver cómo crece la luz de la corona.</p></div>
          <div className="adv__semanas" role="group" aria-label="Ver los domingos de Adviento">
            <button type="button" className={vista === null ? 'adv__semana--activa' : ''} aria-pressed={vista === null} onClick={() => { setVista(null); setReproduccion(n => n + 1); }}><strong>Hoy</strong><span>{actual === 5 ? 'Navidad' : actual === 0 ? 'Aún no comienza' : `${actual} ${actual === 1 ? 'vela encendida' : 'velas encendidas'}`}</span></button>
            {SEMANAS.map((s, i) => <button type="button" key={s.nombre} className={vista === i + 1 ? 'adv__semana--activa' : ''} aria-pressed={vista === i + 1} onClick={() => { setVista(i + 1); setReproduccion(n => n + 1); }}><strong>Domingo {i + 1}</strong><span className={i === 2 ? 'adv__semana-tema adv__semana-tema--rosa' : 'adv__semana-tema'}>{s.nombre}</span><span>{fechaTexto(i)}</span></button>)}
            <button type="button" className={vista === 5 ? 'adv__semana--activa' : ''} aria-pressed={vista === 5} onClick={() => { setVista(5); setReproduccion(n => n + 1); }}><strong>Navidad</strong><span>25 de diciembre</span></button>
          </div>

          <div className="adv__escenario adv__escenario--retablo">
            <div className="adv__decoracion" aria-hidden="true" />
            <div className="adv__escenario-top"><span>ADVIENTO {anio}</span><span>{etapa === 5 ? 'NAVIDAD' : etapa === 0 ? 'LA ESPERA' : `${etapa}ª SEMANA`}</span></div>
            <div className="adv__corona" role="img" aria-label={`Corona de Adviento con ${encendidas} ${encendidas === 1 ? 'vela encendida' : 'velas encendidas'}`}>
              <Corona key={reproduccion} velas={encendidas} desdeCero arrastrar />
            </div>
            <p className="adv__corona-pie">Parroquia San Juan Bautista · Maravatío</p>
            <div className="adv__escenario-mensaje" aria-live="polite">
              <span>{etapa === 5 ? '25 de diciembre' : etapa === 0 ? 'Antes del primer domingo' : `${etapa} ${etapa === 1 ? 'vela encendida' : 'velas encendidas'}`}</span>
              <h2>{etapa === 5 ? '¡Feliz Navidad!' : etapa === 0 ? 'La espera comienza' : SEMANAS[semana].nombre}</h2>
              <p>{etapa === 5 ? 'Celebramos el nacimiento de Jesús.' : etapa === 0 ? 'El primer domingo encenderemos la primera vela.' : SEMANAS[semana].texto}</p>
            </div>
          </div>

          <div className="adv__controles">
            <p>La tercera vela, de color rosa, anuncia la alegría de la Navidad cercana.</p>
            <button type="button" onClick={() => setReproduccion(n => n + 1)}><RotateCcw size={16} /> Ver de nuevo</button>
          </div>
        </section>

        <section className="adv__cierre">
          <p>En Adviento esperamos juntos el nacimiento de Jesús.</p>
          <Link to="/eventos/navidad">Ver la actividad de Navidad <ArrowRight size={17} /></Link>
        </section>
      </div>
    </main>
    <Footer />
  </>;
}
