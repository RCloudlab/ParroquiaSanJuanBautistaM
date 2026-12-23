import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Clock, BookOpen, FileText, ArrowRight, Tv2, Radio, Moon, Sun } from 'lucide-react';
import CitaBiblica from '../components/CitaBiblica';
import './Horarios.css';

interface HoraMisa {
  hora: string;
  meridiano: 'am' | 'pm';
  envivo?: boolean;
  etiqueta?: string; // texto destacado junto a la hora (p. ej. "Pro pópulo")
}

interface TurnoMisa {
  etiqueta: 'Mañana' | 'Tarde';
  horas: HoraMisa[];
}

interface MisaRow {
  dia: string;
  turnos: TurnoMisa[];
  destacado?: boolean;
}

// Al cambiar un horario, actualizar también public/llms.txt (el resumen
// que leen los asistentes de IA).
const MISAS: MisaRow[] = [
  {
    dia: 'Lunes a Viernes',
    turnos: [
      { etiqueta: 'Mañana', horas: [{ hora: '7:00', meridiano: 'am' }] },
      { etiqueta: 'Tarde',  horas: [{ hora: '7:00', meridiano: 'pm' }] },
    ],
  },
  {
    dia: 'Sábado',
    turnos: [
      { etiqueta: 'Mañana', horas: [{ hora: '7:00', meridiano: 'am' }] },
      { etiqueta: 'Tarde',  horas: [{ hora: '8:00', meridiano: 'pm' }] },
    ],
  },
  {
    dia: 'Domingo',
    destacado: true,
    turnos: [
      {
        etiqueta: 'Mañana',
        horas: [
          { hora: '6:00',  meridiano: 'am' },
          { hora: '7:00',  meridiano: 'am' },
          { hora: '8:00',  meridiano: 'am', envivo: true },
          { hora: '9:00',  meridiano: 'am' },
          { hora: '11:00', meridiano: 'am' },
        ],
      },
      {
        etiqueta: 'Tarde',
        horas: [
          { hora: '12:00', meridiano: 'pm', etiqueta: 'Pro pópulo' },
          { hora: '1:00',  meridiano: 'pm' },
          { hora: '6:00',  meridiano: 'pm' },
        ],
      },
    ],
  },
];

// Celebraciones especiales (Nochebuena y Navidad). Van arriba de todo y cada
// día se quita solo al pasar su fecha, así que no hay que borrarlas a mano.
// mes: 1 a 12.
interface CelebracionEspecial {
  nombre: string;
  dia: string;
  fecha: { anio: number; mes: number; dia: number };
  horas: { hora: string; meridiano: 'am' | 'pm' | 'md'; etiqueta?: string }[];
}

const CELEBRACIONES_NAVIDAD: CelebracionEspecial[] = [
  {
    nombre: 'Nochebuena',
    dia: 'Jueves 24 de diciembre',
    fecha: { anio: 2026, mes: 12, dia: 24 },
    horas: [
      { hora: '7:30', meridiano: 'pm' },
      { hora: '9:00', meridiano: 'pm' },
    ],
  },
  {
    nombre: 'Navidad',
    dia: 'Viernes 25 de diciembre',
    fecha: { anio: 2026, mes: 12, dia: 25 },
    horas: [
      { hora: '8:00',  meridiano: 'am' },
      { hora: '9:00',  meridiano: 'am' },
      { hora: '11:00', meridiano: 'am' },
      { hora: '12:00', meridiano: 'md', etiqueta: 'Por las embarazadas' },
      { hora: '1:00',  meridiano: 'pm' },
      { hora: '6:00',  meridiano: 'pm' },
    ],
  },
];

/** Las celebraciones que todavía no pasan (se anuncian desde dos semanas antes). */
function celebracionesVigentes(hoy: Date) {
  const hoyNum = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime();
  return CELEBRACIONES_NAVIDAD.filter(c => {
    const dia = new Date(c.fecha.anio, c.fecha.mes - 1, c.fecha.dia).getTime();
    return hoyNum <= dia && dia - hoyNum <= 14 * 86_400_000;
  });
}

const FACEBOOK_URL = 'https://www.facebook.com/ParroquiaSanJuanBautistaMaravatioMich';
const RADIO_URL = 'https://www.facebook.com/RadioSensitiva88.3Fm';

const CONFESIONES = [
  { dia: 'Lunes a Viernes', horario: 'Durante las misas de 7:00 am y 7:00 pm' },
];

const NOTARIA = [
  { dia: 'Lunes',          horario: 'No hay servicio' },
  { dia: 'Martes a Viernes', horario: '9:00 am – 2:00 pm / 4:00 – 7:00 pm' },
  { dia: 'Sábado',         horario: '9:00 am – 1:00 pm' },
  { dia: 'Domingo',        horario: '10:00 am – 2:00 pm' },
];

const LIBRERIA = [
  { dia: 'Lunes',          horario: 'No hay servicio' },
  { dia: 'Martes a Viernes', horario: '9:00 am – 2:00 pm / 4:00 – 7:00 pm' },
  { dia: 'Sábado',         horario: '9:00 am – 1:00 pm' },
  { dia: 'Domingo',        horario: '10:00 am – 2:00 pm' },
];

const TRANSMISIONES = [
  { medio: 'Facebook',        detalle: 'Domingo · 8:00 am',  tipo: 'facebook' as const, url: FACEBOOK_URL },
  { medio: 'Radio Sensitiva', detalle: 'Domingo · 10:00 am', tipo: 'radio' as const,    url: RADIO_URL },
];

// Preguntas frecuentes en datos estructurados (schema.org FAQPage), armadas
// con las mismas tablas de arriba para que nunca se desfasen. Es lo que
// leen los buscadores y los asistentes de IA para responder "¿a qué hora
// hay misa en la Parroquia San Juan Bautista de Maravatío?".
const horasDe = (row: MisaRow) =>
  row.turnos.flatMap(t => t.horas.map(h => `${h.hora} ${h.meridiano}`)).join(', ');
const lista = (filas: { dia: string; horario: string }[]) =>
  filas.map(f => `${f.dia}: ${f.horario}`).join('. ');

const PREGUNTAS = [
  {
    pregunta: '¿A qué hora son las misas en la Parroquia San Juan Bautista de Maravatío?',
    respuesta: `${MISAS.map(row => `${row.dia}: ${horasDe(row)}`).join('. ')}.`,
  },
  {
    pregunta: '¿A qué hora son las misas del domingo en la Parroquia San Juan Bautista de Maravatío?',
    respuesta: `Los domingos hay misa a las ${horasDe(MISAS[MISAS.length - 1])}.`,
  },
  {
    pregunta: '¿Cuándo hay confesiones en la Parroquia San Juan Bautista de Maravatío?',
    respuesta: `${lista(CONFESIONES)}.`,
  },
  {
    pregunta: '¿Cuál es el horario de la notaría parroquial de San Juan Bautista en Maravatío?',
    respuesta: `${lista(NOTARIA)}.`,
  },
  {
    pregunta: '¿La Parroquia San Juan Bautista de Maravatío transmite la misa en vivo?',
    respuesta: `Sí. ${TRANSMISIONES.map(t => `${t.medio}: ${t.detalle}`).join('. ')}.`,
  },
];

const PREGUNTAS_JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: PREGUNTAS.map(p => ({
    '@type': 'Question',
    name: p.pregunta,
    acceptedAnswer: { '@type': 'Answer', text: p.respuesta },
  })),
});

// Lista día → horario de un servicio. Un horario partido ("mañana / tarde")
// se muestra en dos renglones en lugar de cortarse a media frase.
function ListaHorario({ filas }: { filas: { dia: string; horario: string }[] }) {
  return (
    <ul className="horarios__schedule-list">
      {filas.map(f => (
        <li
          key={f.dia}
          className={`horarios__schedule-item${f.horario === 'No hay servicio' ? ' horarios__schedule-item--closed' : ''}`}
        >
          <span className="horarios__schedule-day">{f.dia}</span>
          <span className="horarios__schedule-time">
            {f.horario.split(' / ').map(tramo => <span key={tramo}>{tramo}</span>)}
          </span>
        </li>
      ))}
    </ul>
  );
}

// mostrarCta: el botón "Ver más horarios" solo tiene sentido fuera de
// /horarios (en la home); la página standalone lo apaga.
// completo: la home muestra el resumen (misas + confesiones); la página
// /horarios activa además Notaría y Librería.
export default function Horarios({
  mostrarCta = true,
  completo = false,
}: {
  mostrarCta?: boolean;
  completo?: boolean;
}) {
  // En su propia página (/horarios) el título es el encabezado principal.
  const Titulo = completo ? 'h1' : 'h2';
  const [hoy] = useState(() => new Date());
  const especiales = celebracionesVigentes(hoy);
  // "Hoy" o "Mañana" junto al nombre de la celebración, cuando toca
  const cuando = (c: CelebracionEspecial) => {
    const dias = Math.round(
      (new Date(c.fecha.anio, c.fecha.mes - 1, c.fecha.dia).getTime() -
        new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime()) / 86_400_000,
    );
    return dias === 0 ? 'Hoy' : dias === 1 ? 'Mañana' : null;
  };
  return (
    <section id="horarios" className="horarios">
      {/* Solo en /horarios, para no repetir las mismas preguntas en el inicio */}
      {completo && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: PREGUNTAS_JSON_LD }} />
      )}
      <div className="section-container">
        <Titulo className="section-title">Horarios de Misas y Servicios</Titulo>
        <div className="gold-divider" />
        <CitaBiblica
          texto="Vengan a mí todos los que están cansados y agobiados, y yo los aliviaré"
          referencia="Mateo 11, 28"
        />

        {especiales.length > 0 && (
          <div className="horarios__navidad reveal">
            <div className="horarios__navidad-cielo" aria-hidden="true" />
            <div className="horarios__navidad-cabecera">
              {/* Estrella de Belén: destello de puntas curvas con un resplandor */}
              <svg className="horarios__navidad-estrella" viewBox="0 0 120 120" aria-hidden="true">
                <defs>
                  <radialGradient id="navidad-resplandor">
                    <stop offset="0" stopColor="#fff3d4" stopOpacity="0.75" />
                    <stop offset="0.45" stopColor="#f5dea0" stopOpacity="0.22" />
                    <stop offset="1" stopColor="#f5dea0" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="navidad-oro" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fffaf0" />
                    <stop offset="0.5" stopColor="#f5dea0" />
                    <stop offset="1" stopColor="#c9a85c" />
                  </linearGradient>
                </defs>
                <circle cx="60" cy="60" r="58" fill="url(#navidad-resplandor)" />
                <path
                  className="horarios__navidad-destello"
                  d="M60 34 C61 50 70 59 86 60 C70 61 61 70 60 86 C59 70 50 61 34 60 C50 59 59 50 60 34 Z"
                  fill="#f5dea0"
                  opacity="0.6"
                  transform="rotate(45 60 60)"
                />
                <path
                  d="M60 6 C62 40 80 58 114 60 C80 62 62 80 60 114 C58 80 40 62 6 60 C40 58 58 40 60 6 Z"
                  fill="url(#navidad-oro)"
                />
                <circle cx="60" cy="60" r="5" fill="#fffdf6" />
              </svg>
              <h3 className="horarios__navidad-titulo">Celebraciones de Navidad</h3>
              <p className="horarios__navidad-lema">
                Que la ternura del Niño Dios nos toque el corazón esta Navidad
              </p>
            </div>

            <div className={`horarios__navidad-dias${especiales.length === 1 ? ' horarios__navidad-dias--uno' : ''}`}>
              {especiales.map(c => (
                <div key={c.nombre} className="horarios__navidad-dia">
                  <div className="horarios__navidad-dia-cabecera">
                    <span className="horarios__navidad-icono">
                      {c.nombre === 'Nochebuena' ? <Moon size={20} /> : <Sun size={20} />}
                    </span>
                    <div>
                      <p className="horarios__navidad-nombre">
                        {c.nombre}
                        {cuando(c) && <span className="horarios__navidad-aviso">{cuando(c)}</span>}
                      </p>
                      <p className="horarios__navidad-fecha">{c.dia}</p>
                    </div>
                  </div>
                  <div className="horarios__navidad-horas">
                    {c.horas.map(h => (
                      <span
                        key={`${h.hora}-${h.meridiano}`}
                        className={`horarios__navidad-hora${h.etiqueta ? ' horarios__navidad-hora--especial' : ''}`}
                      >
                        <span className="horarios__hora-texto">
                          <span className="horarios__hora-num">{h.hora}</span>
                          <span className="horarios__hora-mer">{h.meridiano}</span>
                        </span>
                        {h.etiqueta && <span className="horarios__hora-nota">{h.etiqueta}</span>}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={`horarios__panel${completo ? '' : ' horarios__panel--resumen'}`}>
          {/* Misas: una tabla Día · Mañana · Tarde. En celular cada día se
              apila y las etiquetas "Mañana"/"Tarde" pasan junto a sus horas. */}
          <div className="card horarios__misas reveal">
            <div className="horarios__card-header">
              <Clock size={22} className="horarios__icon" />
              <h3>Santa Misa</h3>
            </div>

            <div className="horarios__tabla" role="table" aria-label="Horarios de misa">
              <div className="horarios__fila horarios__fila--cabecera" role="row">
                <span role="columnheader">Día</span>
                <span role="columnheader">Mañana</span>
                <span role="columnheader">Tarde</span>
              </div>

              {MISAS.map(row => (
                <div
                  key={row.dia}
                  role="row"
                  className={`horarios__fila${row.destacado ? ' horarios__fila--domingo' : ''}`}
                >
                  <div className="horarios__dia" role="rowheader">
                    {row.dia}
                    {row.destacado && <span className="horarios__dia-tag">Día del Señor</span>}
                  </div>
                  {row.turnos.map(turno => (
                    <div key={turno.etiqueta} className="horarios__turno" role="cell">
                      <span className="horarios__turno-etiqueta">{turno.etiqueta}</span>
                      <div className="horarios__horas">
                        {turno.horas.map(h => {
                          const clave = `${h.hora}-${h.meridiano}`;
                          const hora = (
                            <span className="horarios__hora-texto">
                              <span className="horarios__hora-num">{h.hora}</span>
                              <span className="horarios__hora-mer">{h.meridiano}</span>
                            </span>
                          );
                          if (h.envivo) {
                            return (
                              <a
                                key={clave}
                                href={FACEBOOK_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="horarios__hora horarios__hora--envivo"
                                aria-label={`Misa de ${h.hora} ${h.meridiano} transmitida en vivo por Facebook`}
                                title="Ver transmisión en Facebook"
                              >
                                {hora}
                                <span className="horarios__hora-nota">
                                  <span className="horarios__envivo-dot" />
                                  En vivo
                                </span>
                              </a>
                            );
                          }
                          if (h.etiqueta) {
                            return (
                              <span
                                key={clave}
                                className="horarios__hora horarios__hora--especial"
                                aria-label={`Misa de ${h.hora} ${h.meridiano}, ${h.etiqueta}`}
                              >
                                {hora}
                                <span className="horarios__hora-nota">{h.etiqueta}</span>
                              </span>
                            );
                          }
                          return <span key={clave} className="horarios__hora">{hora}</span>;
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <p className="horarios__note">
              * Los horarios pueden variar en días festivos. Consulta el tablón de avisos.
            </p>
          </div>

          {/* Servicios: confesiones y transmisiones siempre; notaría y
              librería solo en la página /horarios. */}
          <div className="horarios__servicios">
            <div className="card horarios__servicio reveal">
              <div className="horarios__card-header">
                <FileText size={20} className="horarios__icon" />
                <h3>Confesiones</h3>
              </div>
              <ul className="horarios__schedule-list">
                {CONFESIONES.map(c => (
                  <li key={c.dia} className="horarios__schedule-item">
                    <span className="horarios__schedule-day">{c.dia}</span>
                    <span className="horarios__schedule-time">{c.horario}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card horarios__servicio reveal">
              <div className="horarios__card-header">
                <Tv2 size={20} className="horarios__icon" />
                <h3>Misa en vivo</h3>
              </div>
              <ul className="horarios__schedule-list">
                {TRANSMISIONES.map(t => (
                  <li key={t.medio} className="horarios__schedule-item">
                    <a
                      href={t.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="horarios__schedule-day horarios__medio horarios__medio--link"
                      title={`Abrir la página de ${t.medio} en Facebook`}
                    >
                      {t.tipo === 'facebook' ? (
                        <Tv2 size={15} className="horarios__medio-icon" />
                      ) : (
                        <Radio size={15} className="horarios__medio-icon" />
                      )}
                      {t.medio}
                    </a>
                    <span className="horarios__schedule-time"><span>{t.detalle}</span></span>
                  </li>
                ))}
              </ul>
            </div>

            {completo && (
              <>
                <div className="card horarios__servicio reveal">
                  <div className="horarios__card-header">
                    <FileText size={20} className="horarios__icon" />
                    <h3>Notaría Parroquial</h3>
                  </div>
                  <p className="horarios__side-desc">
                    Tramitación de certificados de bautismo, confirmación, matrimonio y defunción.
                  </p>
                  <ListaHorario filas={NOTARIA} />
                </div>

                <div className="card horarios__servicio reveal">
                  <div className="horarios__card-header">
                    <BookOpen size={20} className="horarios__icon" />
                    <h3>Librería / Tienda Religiosa</h3>
                  </div>
                  <p className="horarios__side-desc">
                    Biblias, rosarios, medallas, velas y artículos religiosos para toda la familia.
                  </p>
                  <ListaHorario filas={LIBRERIA} />
                </div>
              </>
            )}
          </div>
        </div>

        {mostrarCta && (
          <div className="horarios__cta">
            <Link to="/horarios" className="btn-gold">
              Ver más horarios <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
