import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Heart, Lock } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import Seo from './Seo';
import { Corona } from './CoronaAdviento';
import { proximaNochebuena, temporadaActual } from '../lib/temporada';
import { domingosAdviento } from '../lib/adviento';
import { SEMANAS_ADVIENTO } from '../data/adviento';
import './NavidadProxima.css';

function faltan(hasta: Date) {
  const ms = Math.max(0, hasta.getTime() - Date.now());
  const s = Math.floor(ms / 1000);
  return { dias: Math.floor(s / 86400), horas: Math.floor(s / 3600) % 24, min: Math.floor(s / 60) % 60, seg: s % 60 };
}

/**
 * Pantalla que se muestra en /eventos/navidad (y en la tarjeta virtual)
 * mientras las tarjetas navideñas están cerradas: se abren el 24 de
 * diciembre (ver tarjetasAbiertas en lib/temporada.ts). Al llegar la fecha
 * avisa a la página para que muestre el creador sin recargar.
 */
export default function NavidadProxima({ onAbrir }: { onAbrir: () => void }) {
  const [hasta] = useState(() => proximaNochebuena());
  const [resta, setResta] = useState(() => faltan(hasta));
  const temporada = temporadaActual();
  const velas = temporada?.tipo === 'adviento' ? temporada.velas : 0;

  useEffect(() => {
    const id = window.setInterval(() => {
      if (Date.now() >= hasta.getTime()) onAbrir();
      else setResta(faltan(hasta));
    }, 1000);
    return () => window.clearInterval(id);
  }, [hasta, onAbrir]);

  const domingos = domingosAdviento(hasta.getFullYear());
  const semana = SEMANAS_ADVIENTO[Math.max(0, velas - 1)];

  const bloques = [
    { valor: resta.dias, etiqueta: resta.dias === 1 ? 'día' : 'días' },
    { valor: resta.horas, etiqueta: 'horas' },
    { valor: resta.min, etiqueta: 'min' },
    { valor: resta.seg, etiqueta: 'seg' },
  ];

  return (
    <>
      <Seo
        titulo="Tarjeta navideña de tu familia"
        descripcion="A partir del 24 de diciembre podrás crear la tarjeta navideña de tu familia con tu foto, tu apellido y una oración, y compartirla con tus seres queridos."
      />
      <Navbar />
      <main className="nav-proxima">
        <Link className="nav-proxima__volver" to="/eventos">
          <ArrowLeft size={16} /> Eventos
        </Link>

        <div className="nav-proxima__contenido">
          <div className="nav-proxima__ilustracion">
            <div className="nav-proxima__dibujo" role="img" aria-label="Cuatro velas de Adviento sobre ramas verdes: tres moradas y una rosa"><Corona velas={velas} arrastrar /></div>
            <span>Una vela por cada domingo de Adviento</span>
          </div>
          <div className="nav-proxima__principal">
            <span className="nav-proxima__tag"><Lock size={13} /> Disponible el 24 de diciembre</span>
            <h1 className="nav-proxima__titulo">Mientras llega la Navidad</h1>
            <p className="nav-proxima__texto">Cada domingo de Adviento encendemos una vela más. Es una forma de preparar el corazón y compartir la esperanza mientras esperamos el nacimiento de Jesús.</p>
            <div className="nav-proxima__progreso">
              <div><strong>{velas === 0 ? 'La primera luz está por llegar' : `${velas} de 4 velas encendidas`}</strong><span>{velas === 0 ? 'La corona comienza a iluminarse el primer domingo.' : 'La luz crece con cada domingo de Adviento.'}</span></div>
            </div>
            <ol className="nav-proxima__semanas" aria-label="Los cuatro domingos de Adviento">
              {SEMANAS_ADVIENTO.map((s, i) => (
                <li key={s.tema} className={`nav-proxima__semana${i < velas ? ' nav-proxima__semana--encendida' : ''}${s.color === 'rosa' ? ' nav-proxima__semana--rosa' : ''}`}>
                  <i aria-hidden="true" />
                  <strong>{s.tema}</strong>
                  <span>{domingos[i].getDate()} {domingos[i].getMonth() === 10 ? 'nov' : 'dic'}</span>
                  <span className="nav-proxima__oculto">{i < velas ? '(vela encendida)' : '(aún apagada)'}</span>
                </li>
              ))}
            </ol>
            <blockquote className="nav-proxima__cita">
              «{semana.cita}»
              <cite>{semana.referencia}</cite>
            </blockquote>
            <div className="nav-proxima__cuenta-titulo"><CalendarDays size={18} /><span>Para Nochebuena faltan</span></div>
            <div className="nav-proxima__cuenta" role="timer" aria-label={`Faltan ${resta.dias} días y ${resta.horas} horas`}>
              {bloques.map(b => (
                <div key={b.etiqueta} className="nav-proxima__bloque" aria-hidden="true">
                  <span className="nav-proxima__numero">{String(b.valor).padStart(2, '0')}</span>
                  <span className="nav-proxima__etiqueta">{b.etiqueta}</span>
                </div>
              ))}
            </div>
            <p className="nav-proxima__disponible"><Heart size={17} /> El 24 de diciembre podrás crear una tarjeta con tu foto, apellido y oración para compartirla con tu familia.</p>
            <div className="nav-proxima__enlaces"><Link className="nav-proxima__boton nav-proxima__boton--principal" to="/eventos/adviento">Conoce la corona <ArrowRight size={17} /></Link><Link className="nav-proxima__boton" to="/horarios">Ver horarios de misa</Link></div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
