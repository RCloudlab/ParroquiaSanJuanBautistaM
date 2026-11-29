import { useCallback, useEffect, useRef, useState, type ChangeEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Camera, Check, ChevronDown, Copy, Download, ImagePlus, Link2, Lock, MessageCircle, RotateCcw, Share2, Shuffle, Sparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Seo from '../components/Seo';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { DISENOS, ENLACE, ENLACE_CORTO, MENSAJES, enlaceTarjetaVirtual } from '../data/tarjetaNavidad';
import { ALTO, ANCHO, POSICION_INICIAL, cargarFuentes, dibujarTarjeta, marcoFoto, type Encuadre, type PosicionTarjeta } from '../lib/tarjetaCanvas';
import './NavidadPage.css';

const ENCUADRE_INICIAL: Encuadre = { zoom: 1, x: 0, y: 0 };
const limitar = (v: number) => Math.max(-1, Math.min(1, v));

// Estrellas del hero (posiciones fijas: render estable entre montajes).
const ESTRELLAS = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  top: (i * 53 + 7) % 72,
  delay: (i * 1.3) % 8,
  dur: 6 + ((i * 5) % 6),
  size: 1.5 + (i % 3) * 0.6,
}));

function nombreArchivo(apellido: string) {
  const slug = apellido.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `navidad-familia${slug ? `-${slug}` : ''}.png`;
}

// Página /eventos/navidad: creador de tarjetas navideñas. Cada familia sube
// su foto, escribe su apellido, elige diseño y oración, y comparte la
// tarjeta; la imagen lleva el enlace para que quien la reciba cree la suya.
// Todo se dibuja en el navegador (lib/tarjetaCanvas.ts): la foto no se sube
// a ningún servidor. Diseños y oraciones en data/tarjetaNavidad.ts.
export default function NavidadPage() {
  useRevealOnScroll();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputFotoRef = useRef<HTMLInputElement>(null);
  const urlFoto = useRef<string | null>(null);

  const [apellido, setApellido] = useState('');
  const [foto, setFoto] = useState<HTMLImageElement | null>(null);
  const [ilustraciones, setIlustraciones] = useState<Record<string, HTMLImageElement>>({});
  const [encuadre, setEncuadre] = useState<Encuadre>(ENCUADRE_INICIAL);
  const [posicion, setPosicion] = useState<PosicionTarjeta>(POSICION_INICIAL);
  const [disenoId, setDisenoId] = useState(DISENOS[0].id);
  const [mensajeId, setMensajeId] = useState(MENSAJES[0].id);
  const [fuentes, setFuentes] = useState(false);
  const [errorFoto, setErrorFoto] = useState('');
  const [aviso, setAviso] = useState('');

  const diseno = DISENOS.find(d => d.id === disenoId) ?? DISENOS[0];
  const mensaje = MENSAJES.find(m => m.id === mensajeId) ?? MENSAJES[0];
  const ilustracion = diseno.ilustracion ? ilustraciones[diseno.id] ?? null : null;

  useEffect(() => {
    let vivo = true;
    cargarFuentes().then(() => { if (vivo) setFuentes(true); });
    return () => {
      vivo = false;
      if (urlFoto.current) URL.revokeObjectURL(urlFoto.current);
    };
  }, []);

  useEffect(() => {
    let vivo = true;
    const imagenes = DISENOS.filter(d => d.ilustracion).map(d => {
      const img = new Image();
      img.onload = () => { if (vivo) setIlustraciones(actual => ({ ...actual, [d.id]: img })); };
      img.src = d.ilustracion!;
      return img;
    });
    return () => {
      vivo = false;
      imagenes.forEach(img => { img.onload = null; });
    };
  }, []);

  // Redibuja la tarjeta con cada cambio (`fuentes` fuerza un trazo final
  // cuando ya cargaron las tipografías).
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (canvas) dibujarTarjeta(canvas, { apellido, mensaje, diseno, foto, ilustracion, encuadre, posicion });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [apellido, mensaje, diseno, foto, ilustracion, encuadre, posicion, fuentes]);

  const avisar = (texto: string) => {
    setAviso(texto);
    window.setTimeout(() => setAviso(a => (a === texto ? '' : a)), 3200);
  };

  const elegirFoto = (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    e.target.value = ''; // permite volver a elegir la misma foto
    if (!archivo) return;
    setErrorFoto('');
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      if (urlFoto.current) URL.revokeObjectURL(urlFoto.current);
      urlFoto.current = url;
      setEncuadre(ENCUADRE_INICIAL);
      setFoto(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setErrorFoto('No pudimos abrir esa foto. Prueba con otra (JPG o PNG).');
    };
    img.src = url;
  };

  // Con mouse se puede arrastrar la foto dentro del arco. En celular se usan
  // los controles de abajo: así deslizar el dedo sobre la tarjeta sigue
  // moviendo la página.
  const arrastre = useRef<{ x: number; y: number } | null>(null);
  const moverFoto = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!arrastre.current || !canvas || !foto) return;
    const marco = marcoFoto(diseno, posicion);
    const escala = ANCHO / canvas.clientWidth;
    const dx = (e.clientX - arrastre.current.x) * escala;
    const dy = (e.clientY - arrastre.current.y) * escala;
    arrastre.current = { x: e.clientX, y: e.clientY };
    setEncuadre(enc => {
      const k = Math.max(marco.w / foto.naturalWidth, marco.h / foto.naturalHeight) * enc.zoom;
      const sobraX = (foto.naturalWidth * k - marco.w) / 2;
      const sobraY = (foto.naturalHeight * k - marco.h) / 2;
      return {
        ...enc,
        x: sobraX > 1 ? limitar(enc.x + dx / sobraX) : 0,
        y: sobraY > 1 ? limitar(enc.y + dy / sobraY) : 0,
      };
    });
  };

  const comoArchivo = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    // La exportación toma el estado más reciente, incluso si hay un fotograma pendiente.
    if (diseno.ilustracion && !ilustracion) return null;
    dibujarTarjeta(canvas, { apellido, mensaje, diseno, foto, ilustracion, encuadre, posicion });
    const blob = await new Promise<Blob | null>(ok => canvas.toBlob(ok, 'image/png'));
    return blob ? new File([blob], nombreArchivo(apellido), { type: 'image/png' }) : null;
  }, [apellido, mensaje, diseno, foto, ilustracion, encuadre, posicion]);

  const enlaceVirtual = enlaceTarjetaVirtual(apellido, mensajeId, disenoId);
  const textoInvitacion = `¡Feliz Navidad${apellido.trim() ? ` de parte de la familia ${apellido.trim()}` : ''}!\n\n${mensaje.texto}${mensaje.cita ? ` (${mensaje.cita})` : ''}\n\nMira nuestra tarjeta virtual: ${enlaceVirtual}`;
  const enlaceWhatsApp = `https://wa.me/?text=${encodeURIComponent(textoInvitacion)}`;

  const guardarArchivo = (archivo: File) => {
    const url = URL.createObjectURL(archivo);
    const a = document.createElement('a');
    a.href = url;
    a.download = archivo.name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const descargar = async () => {
    const archivo = await comoArchivo();
    if (!archivo) { avisar('La ilustración se está cargando. Inténtalo de nuevo en un momento.'); return; }
    guardarArchivo(archivo);
    avisar('Tarjeta guardada. Ya puedes enviarla a quien quieras.');
  };

  const compartir = async () => {
    const archivo = await comoArchivo();
    if (!archivo) { avisar('La ilustración se está cargando. Inténtalo de nuevo en un momento.'); return; }
    try {
      if (navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({ files: [archivo], text: textoInvitacion });
      } else {
        // En escritorio se guarda la imagen y se prepara el texto para pegarlo.
        guardarArchivo(archivo);
        try {
          await navigator.clipboard.writeText(textoInvitacion);
          avisar('Imagen guardada e invitación copiada. Pega ambas en tu mensaje.');
        } catch {
          avisar('Imagen guardada. Copia la invitación con el botón de abajo.');
        }
      }
    } catch {
      /* la persona cerró el menú de compartir */
    }
  };

  const copiarInvitacion = async () => {
    try {
      await navigator.clipboard.writeText(textoInvitacion);
      avisar('Invitación copiada. Ya puedes pegarla en tu mensaje.');
    } catch {
      avisar('No se pudo copiar automáticamente. Selecciona el texto de la invitación.');
    }
  };

  const copiarEnlace = async () => {
    try {
      await navigator.clipboard.writeText(ENLACE);
      avisar('Enlace copiado.');
    } catch {
      avisar(`Copia este enlace: ${ENLACE_CORTO}`);
    }
  };

  const otraOracion = () => {
    const i = MENSAJES.findIndex(m => m.id === mensajeId);
    setMensajeId(MENSAJES[(i + 1) % MENSAJES.length].id);
  };

  return (
    <>
      <Seo
        titulo="Tarjeta navideña de tu familia"
        descripcion="Crea en un minuto la tarjeta navideña de tu familia: sube tu foto, escribe tu apellido, elige un diseño y una oración, y compártela."
      />
      <Navbar />
      <main className="nav">
        {/* ─── Hero ─── */}
        <header className="nav__hero">
          <div className="nav__cielo" aria-hidden="true">
            {ESTRELLAS.map((e, i) => (
              <span
                key={i}
                className="nav__estrella-fondo"
                style={{
                  left: `${e.left}%`, top: `${e.top}%`, width: e.size, height: e.size,
                  animationDelay: `${e.delay}s`, animationDuration: `${e.dur}s`,
                }}
              />
            ))}
            <svg className="nav__estrella-belen" viewBox="0 0 100 100">
              <path d="M50 0 L56 44 L100 50 L56 56 L50 100 L44 56 L0 50 L44 44 Z" />
            </svg>
          </div>
          <div className="nav__pueblo" aria-hidden="true">
            <svg viewBox="0 0 1000 160" preserveAspectRatio="none">
              <path d="M0 160 L0 100 L40 100 L40 70 L70 70 L70 100 L120 100 L120 60 L140 40 L160 60 L160 100 L210 100 L210 80 L240 80 L240 100 L300 100 L300 50 L330 50 L330 30 L360 30 L360 50 L390 50 L390 100 L450 100 L450 75 L480 75 L480 100 L540 100 L540 55 L560 35 L580 55 L580 100 L640 100 L640 85 L670 85 L670 100 L730 100 L730 60 L760 60 L760 40 L790 40 L790 60 L820 60 L820 100 L880 100 L880 70 L910 70 L910 100 L960 100 L960 90 L1000 90 L1000 160 Z" />
            </svg>
          </div>

          <Link className="nav__back" to="/eventos">
            <ArrowLeft size={16} /> Eventos
          </Link>

          <div className="nav__hero-contenido">
            <span className="nav__hero-tag">
              <Sparkles size={14} /> Navidad en familia
            </span>
            <h1 className="nav__hero-titulo">La tarjeta navideña de tu familia</h1>
            <p className="nav__hero-sub">
              Elige un pesebre ilustrado, añade la foto de tu familia y escribe una oración. Tendrás
              una tarjeta lista para enviar a tus seres queridos.
            </p>
            <a className="nav__btn nav__btn--gold" href="#crear">
              Crear mi tarjeta <ChevronDown size={16} />
            </a>
          </div>
        </header>

        {/* ─── Creador ─── */}
        <section id="crear" className="nav__crear">
          <div className="nav__contenedor nav__taller">
            {/* Vista previa */}
            <div className="nav__vista reveal">
              <canvas
                ref={canvasRef}
                className={`nav__lienzo${foto ? ' nav__lienzo--movible' : ''}`}
                width={ANCHO}
                height={ALTO}
                role="img"
                aria-label={`Vista previa de la tarjeta navideña${apellido.trim() ? ` de la familia ${apellido.trim()}` : ''}, diseño ${diseno.nombre}`}
                onPointerDown={e => {
                  if (!foto || e.pointerType !== 'mouse') return;
                  if (diseno.ilustracion) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const escala = ANCHO / rect.width;
                    const x = (e.clientX - rect.left) * escala;
                    const y = (e.clientY - rect.top) * escala;
                    const marco = marcoFoto(diseno, posicion);
                    if (x < marco.x || x > marco.x + marco.w || y < marco.y || y > marco.y + marco.h) return;
                  }
                  e.currentTarget.setPointerCapture(e.pointerId);
                  arrastre.current = { x: e.clientX, y: e.clientY };
                }}
                onPointerMove={moverFoto}
                onPointerUp={() => { arrastre.current = null; }}
                onPointerCancel={() => { arrastre.current = null; }}
              />
              <p className="nav__vista-nota">Así se verá tu tarjeta</p>
            </div>

            {/* Controles */}
            <div className="nav__controles">
              <div className="nav__paso reveal">
                <h2 className="nav__paso-titulo"><span>1</span> Tu foto familiar</h2>
                <input
                  ref={inputFotoRef}
                  type="file"
                  accept="image/*"
                  className="nav__input-foto"
                  onChange={elegirFoto}
                  aria-label="Elegir la foto de tu familia"
                />
                <button type="button" className="nav__subir" onClick={() => inputFotoRef.current?.click()}>
                  {foto ? <Camera size={22} /> : <ImagePlus size={22} />}
                  <span>
                    <strong>{foto ? 'Cambiar la foto' : 'Elegir una foto'}</strong>
                    <small>De tu galería o tomada en este momento</small>
                  </span>
                </button>
                {diseno.ilustracion && <p className="nav__foto-ilustrada">Tu foto aparecerá en un retrato pequeño junto al pesebre, dejando al Niño Jesús como protagonista.</p>}
                {errorFoto && <p className="nav__error" role="alert">{errorFoto}</p>}
                <p className="nav__privado">
                  <Lock size={13} /> Tu foto no se sube a ningún lado: la tarjeta se crea aquí, en tu dispositivo.
                </p>

                {foto && (
                  <div className="nav__ajustes">
                    <label>
                      Acercar
                      <input
                        type="range" min={1} max={2.5} step={0.01} value={encuadre.zoom}
                        onChange={e => setEncuadre(enc => ({ ...enc, zoom: Number(e.target.value) }))}
                      />
                    </label>
                    <label>
                      Mover a los lados
                      <input
                        type="range" min={-1} max={1} step={0.01} value={encuadre.x}
                        onChange={e => setEncuadre(enc => ({ ...enc, x: Number(e.target.value) }))}
                      />
                    </label>
                    <label>
                      Subir o bajar
                      <input
                        type="range" min={-1} max={1} step={0.01} value={encuadre.y}
                        onChange={e => setEncuadre(enc => ({ ...enc, y: Number(e.target.value) }))}
                      />
                    </label>
                  </div>
                )}
                <div className="nav__ajustes nav__ajustes--posicion">
                  <div className="nav__ajustes-cabecera">
                    <strong>Posición en la tarjeta</strong>
                    <button type="button" onClick={() => setPosicion(POSICION_INICIAL)}><RotateCcw size={14} /> Restablecer</button>
                  </div>
                  <label>Foto: izquierda o derecha
                    <input type="range" min={-1} max={1} step={0.05} value={posicion.fotoX} onChange={e => setPosicion(p => ({ ...p, fotoX: Number(e.target.value) }))} />
                  </label>
                  <label>Foto: arriba o abajo
                    <input type="range" min={-1} max={diseno.disposicion === 'superior' ? 0 : 1} step={0.05} value={diseno.disposicion === 'superior' ? Math.min(0, posicion.fotoY) : posicion.fotoY} onChange={e => setPosicion(p => ({ ...p, fotoY: Number(e.target.value) }))} />
                  </label>
                  <label>Texto: posición vertical
                    <input type="range" min={-1} max={diseno.disposicion === 'superior' ? 1 : 0} step={0.05} value={diseno.disposicion === 'superior' ? posicion.textoY : Math.min(0, posicion.textoY)} onChange={e => setPosicion(p => ({ ...p, textoY: Number(e.target.value) }))} />
                  </label>
                </div>
              </div>

              <div className="nav__paso reveal">
                <h2 className="nav__paso-titulo"><span>2</span> Escribe el apellido de tu familia</h2>
                <label className="nav__campo">
                  <span className="nav__campo-prefijo">Familia</span>
                  <input
                    type="text"
                    value={apellido}
                    onChange={e => setApellido(e.target.value)}
                    placeholder="Vega Espinoza"
                    maxLength={36}
                    autoComplete="family-name"
                    aria-label="Apellido de tu familia"
                  />
                </label>
              </div>

              <div className="nav__paso reveal">
                <h2 className="nav__paso-titulo"><span>3</span> Elige un diseño</h2>
                <div className="nav__disenos" role="group" aria-label="Diseño de la tarjeta">
                  {DISENOS.map(d => (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={d.id === disenoId}
                      className={`nav__diseno${d.id === disenoId ? ' nav__diseno--activo' : ''}`}
                      onClick={() => { setDisenoId(d.id); setPosicion(p => ({ ...p, fotoY: d.disposicion === 'superior' ? Math.min(0, p.fotoY) : p.fotoY, textoY: d.disposicion === 'superior' ? p.textoY : Math.min(0, p.textoY) })); }}
                    >
                      <span
                        className={`nav__diseno-muestra nav__diseno-muestra--${d.id}`}
                        style={{ background: d.ilustracion ? `url(${d.ilustracion}) center / cover no-repeat` : `linear-gradient(180deg, ${d.fondo[0]}, ${d.fondo[1]})`, borderColor: d.acento, color: d.acento }}
                      >
                        {!d.ilustracion && <span className="nav__diseno-motivo" aria-hidden="true">✦</span>}
                        {d.id === disenoId && <Check size={18} />}
                      </span>
                      {d.nombre}
                      <small className="nav__diseno-tipo">{d.disposicion === 'superior' ? 'Texto arriba' : d.ilustracion ? 'Texto abajo' : 'Foto protagonista'}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="nav__paso reveal">
                <div className="nav__paso-cabecera">
                  <h2 className="nav__paso-titulo"><span>4</span> Elige una oración</h2>
                  <button type="button" className="nav__otra" onClick={otraOracion}>
                    <Shuffle size={14} /> Otra
                  </button>
                </div>
                <div className="nav__mensajes" role="group" aria-label="Oración de la tarjeta">
                  {MENSAJES.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={m.id === mensajeId}
                      className={`nav__mensaje${m.id === mensajeId ? ' nav__mensaje--activo' : ''}`}
                      onClick={() => setMensajeId(m.id)}
                    >
                      <strong>{m.titulo}</strong>
                      <span>{m.texto}</span>
                      {m.cita && <em>{m.cita}</em>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="nav__acciones reveal">
                <a className="nav__btn nav__btn--whatsapp nav__btn--grande" href={enlaceWhatsApp} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={19} /> Enviar mensaje por WhatsApp
                </a>
                <button type="button" className="nav__btn nav__btn--gold nav__btn--grande" onClick={compartir}>
                  <Share2 size={18} /> Compartir imagen con foto
                </button>
                <button type="button" className="nav__btn nav__btn--contorno" onClick={descargar}>
                  <Download size={16} /> Guardar imagen
                </button>
                <div className="nav__invitacion">
                  <p>{textoInvitacion}</p>
                  <p className="nav__invitacion-ayuda">WhatsApp prepara el texto y el enlace. Para enviar también tu foto, usa «Compartir imagen con foto» en tu teléfono o adjunta la imagen guardada.</p>
                  <button type="button" className="nav__btn nav__btn--contorno" onClick={copiarInvitacion}>
                    <Copy size={16} /> Copiar invitación
                  </button>
                </div>
                <p className="nav__aviso" role="status" aria-live="polite">{aviso}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Invitar a otros ─── */}
        <section className="nav__cierre">
          <div className="nav__contenedor nav__cierre-inner reveal">
            <p className="nav__cierre-cita">
              «Les ha nacido hoy, en la ciudad de David, un Salvador, que es el Cristo Señor.»
              <cite>Lucas 2, 11</cite>
            </p>
            <p className="nav__cierre-texto">
              Cada tarjeta lleva este enlace para que quien la reciba pueda crear la de su
              familia. También puedes enviarlo directamente:
            </p>
            <button type="button" className="nav__enlace" onClick={copiarEnlace}>
              <Link2 size={16} /> {ENLACE_CORTO}
            </button>
            <Link className="nav__btn nav__btn--contorno" to="/eventos">
              Ver más eventos de la parroquia
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
