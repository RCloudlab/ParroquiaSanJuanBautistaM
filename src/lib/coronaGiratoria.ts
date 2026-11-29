// Corona de Adviento giratoria: el dibujo del diseño «Corona de adviento»
// (lienzo de Claude Design) llevado a un módulo. Dibuja un SVG dentro de un
// elemento y lo vuelve a trazar en cada cuadro: la corona gira despacio sobre
// su charola dorada, las llamas titilan y suben chispas.
//
// Sobre el diseño original se agregó:
// - cada vela se enciende o apaga poco a poco (nivel de 0 a 1), no de golpe;
// - límite de cuadros por segundo, para el icono que vive en todas las páginas;
// - arrastre opcional, y desenfoques con filtros SVG (Safari no aplica
//   `filter: blur()` de CSS dentro de un SVG).

const CX = 256, CY = 326, RX = 168, RY = 60, G = Math.PI / 180, GIRO = 0.13; // radianes por segundo: una vuelta cada 48 s
const VERDES = ['#14462d', '#1b5837', '#256f45', '#2f8553', '#3f9c66', '#5bb37d'];
const RAMA = 'M0 0V-46M0-6l-11-6M0-6l11-6M0-12l-11-7M0-12l11-7M0-18l-10-7M0-18l10-7M0-24l-9-7M0-24l9-7M0-30l-8-6M0-30l8-6M0-36l-6-6M0-36l6-6M0-41l-4-5M0-41l4-5';
const ALTOS = [118, 140, 152, 166]; // la primera lleva más semanas ardiendo: es la más corta
const f1 = (v: number) => v.toFixed(1);

interface Semilla {
  ramas: { t: number; rr: number; jy: number; phi: number; sube: number; s: number; cr: number; oro: boolean }[];
  pie: { kx: number; oy: number; rot: number; s: number; ci: number }[][];
  adornos: { t: number; rr: number; k: string; r: number; ph: number }[];
  estrellas: { x: number; y: number; r: number; ph: number }[];
}

function sembrar(): Semilla {
  let a = 20261129;
  const azar = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const S: Semilla = { ramas: [], pie: [], adornos: [], estrellas: [] };
  for (let i = 0; i < 200; i++) S.ramas.push({ t: i / 200 * 6.2832 + (azar() - 0.5) * 0.05, rr: 1 + (azar() - 0.5) * 0.36, jy: (azar() - 0.5) * 6, phi: (azar() < 0.5 ? 1 : -1) * 1.5708 + (azar() - 0.5) * 1.9, sube: 0.15 + azar() * 0.45, s: 0.72 + azar() * 0.45, cr: azar(), oro: azar() < 0.07 });
  for (let c = 0; c < 4; c++) {
    const b = [];
    for (let k = -3; k <= 3; k++) b.push({ kx: k * 8, oy: 7 + azar() * 9, rot: k * 27 + (azar() - 0.5) * 22, s: 0.8 + azar() * 0.3, ci: 2 + Math.floor(azar() * 4) });
    S.pie.push(b);
  }
  // b = baya, l = lucecita, g = esfera dorada
  const tipos = 'blbglblbglblbglblbglblbl';
  for (let i = 0; i < 24; i++) S.adornos.push({ t: (i + 0.5) / 24 * 6.2832 + (azar() - 0.5) * 0.1, rr: 0.88 + azar() * 0.26, k: tipos.charAt(i), r: 6 + azar() * 3, ph: azar() * 6.28 });
  for (let i = 0; i < 12; i++) S.estrellas.push({ x: 40 + azar() * 432, y: 40 + azar() * 150, r: 0.7 + azar() * 1.1, ph: azar() * 6.28 });
  return S;
}

interface Trazo { y: number; html: string }

/** Traza la escena para un ángulo `th`, un tiempo `tm` y el nivel de
 *  encendido (0 a 1) de cada vela. */
function escena(S: Semilla, th: number, tm: number, nivel: number[], sinVelas: boolean): string {
  const ramas: Trazo[] = [], velas: Trazo[] = [];
  let luces = '';
  const rama = (y: number, t: string, c: string) => ramas.push({ y, html: `<path transform="${t}" stroke="${c}" d="${RAMA}"/>` });

  for (const p of S.ramas) {
    const ang = p.t + th, cs = Math.cos(ang), sn = Math.sin(ang);
    const x = CX + RX * p.rr * cs, y = CY + RY * p.rr * sn + p.jy;
    const al = ang + p.phi, dx = Math.cos(al), dy = Math.sin(al) * RY / RX - p.sube;
    const f = (sn + 1) / 2, sc = p.s * (0.85 + 0.3 * f), largo = Math.max(0.5, Math.sqrt(dx * dx + dy * dy));
    rama(y, `translate(${f1(x)} ${f1(y)}) rotate(${(Math.atan2(dx, -dy) / G).toFixed(0)}) scale(${sc.toFixed(2)} ${(sc * largo).toFixed(2)})`,
      p.oro ? (f > 0.5 ? '#f0cf7a' : '#b08a3a') : VERDES[Math.min(5, Math.floor(f * 2.4 + p.cr * 3.2))]);
  }

  for (let i = 0; i < (sinVelas ? 0 : 4); i++) {
    const ang = (45 + 90 * i) * G + th, sn = Math.sin(ang);
    const x = CX + RX * Math.cos(ang), y = CY + RY * sn, s = 0.86 + 0.14 * (sn + 1) / 2, h = ALTOS[i], rosa = i === 2, p = i * 1.7;
    const nv = nivel[i], encendida = nv > 0.02;
    const brillo = ((0.84 + 0.16 * Math.sin(tm * 3.1 + p)) * nv).toFixed(2);
    const cima = rosa ? '#fbd0df' : '#a988e0';
    const llama = `translate(0 -7) skewX(${(3 * Math.sin(tm * 5 + p) + 1.5 * Math.sin(tm * 13 + p * 3)).toFixed(1)}) scale(${(nv * (1 + 0.04 * Math.sin(tm * 9 + p) + 0.02 * Math.sin(tm * 23 + p * 2))).toFixed(3)} ${(nv * (1 + 0.06 * Math.sin(tm * 7 + p * 1.3) + 0.03 * Math.sin(tm * 17 + p))).toFixed(3)})`;
    velas.push({
      y,
      html: `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s.toFixed(3)})"><path d="M-22 ${-h}V0A22 7 0 0 0 22 0V${-h}Z" fill="url(#${rosa ? 'caRosa' : 'caMorada'})"/>` +
        `<path d="M-22 ${f1(-h * 0.3)}A22 7 0 0 0 22 ${f1(-h * 0.3)}" fill="none" stroke="#e9c46a" stroke-width="2.6" opacity=".9"/>` +
        `<rect x="-15" y="${-h + 10}" width="5" height="${h - 20}" rx="2.5" fill="#fff" opacity=".2"/>` +
        `<g transform="translate(0 ${-h})"><ellipse rx="22" ry="7" fill="${cima}"/><path d="M-21.5 2c0 10 1 18 3.5 24c1.5 3 4 2 4-2c0-8-1-15-1-21z" fill="${cima}" opacity=".85"/><ellipse cy=".5" rx="16" ry="4.6" fill="${rosa ? '#d67fa2' : '#5c3a99'}"/>` +
        (encendida ? `<g opacity="${nv.toFixed(2)}"><rect x="-22" width="44" height="66" fill="url(#caBanio)"/><ellipse cy=".5" rx="16" ry="4.6" fill="#ffdf9a" opacity=".85"/></g>` : '') +
        '<path d="M0 1q2.2-5 0-10" fill="none" stroke="#24160f" stroke-width="2.2" stroke-linecap="round"/>' +
        (encendida ? `<circle cy="-28" r="82" fill="url(#caHalo)" opacity="${brillo}" style="mix-blend-mode:screen"/><g transform="${llama}"><ellipse cy="-2" rx="5" ry="4" fill="#5aa8ff" opacity=".55"/><path d="M0 3C-11-3-9-17-3-28C-1-33 0-39 0-46C0-39 3-32 5-27C10-16 11-3 0 3Z" fill="url(#caLlama)"/><path d="M0 0C-5-3-4-11-1-17C0-20 0-23 0-26C1-22 2-19 3-16C5-10 5-3 0 0Z" fill="#fffef6" opacity=".9"/></g>` : '') +
        '</g></g>',
    });
    for (const b of S.pie[i]) rama(y + b.oy, `translate(${f1(x + b.kx * s)} ${f1(y + b.oy)}) rotate(${b.rot.toFixed(0)}) scale(${(b.s * s).toFixed(2)})`, VERDES[b.ci]);
    if (encendida) {
      luces += `<ellipse cx="${f1(x)}" cy="${f1(y + 4)}" rx="${(74 * s).toFixed(0)}" ry="${(28 * s).toFixed(0)}" fill="url(#caHalo)" opacity="${brillo}" style="mix-blend-mode:screen"/>`;
      for (let j = 0; j < 2; j++) {
        const u = (tm * 0.22 + i * 0.31 + j * 0.5) % 1;
        luces += `<circle cx="${f1(x + Math.sin(u * 7 + i + j * 3) * 9)}" cy="${f1(y - h * s - 22 - u * 80)}" r="1.4" fill="#ffd98a" opacity="${((1 - u) * 0.85 * nv).toFixed(2)}"/>`;
      }
    }
  }

  const adornos: Trazo[] = S.adornos.map(d => {
    const ang = d.t + th, sn = Math.sin(ang), x = CX + RX * d.rr * Math.cos(ang), y = CY + RY * d.rr * sn, luz = d.k === 'l';
    const sc = (luz ? 1.5 : d.r / 8) * (0.85 + 0.3 * (sn + 1) / 2);
    return {
      y,
      html: `<g transform="translate(${f1(x)} ${f1(y - 4)}) scale(${sc.toFixed(2)})"><circle r="8" fill="url(#${luz ? 'caHalo' : d.k === 'g' ? 'caEsfera' : 'caBaya'})" opacity="${luz ? (0.55 + 0.45 * Math.sin(tm * 2.3 + d.ph)).toFixed(2) : '1'}"/>` +
        `<circle cx="${luz ? 0 : -2.6}" cy="${luz ? 0 : -3}" r="${luz ? 1.6 : 1.9}" fill="${luz ? '#fff3c4' : '#fff'}" opacity=".8"/></g>`,
    };
  });

  // De atrás hacia adelante: cada vela queda entre las ramas que le tocan.
  const porY = (p: Trazo, q: Trazo) => p.y - q.y;
  ramas.sort(porY); adornos.sort(porY); velas.sort(porY);
  const GRUPO = '<g fill="none" stroke-width="2.3" stroke-linecap="round">';
  let out = '', ri = 0, ai = 0;
  for (const v of velas) {
    out += GRUPO;
    while (ri < ramas.length && ramas[ri].y <= v.y + 4) out += ramas[ri++].html;
    out += '</g>';
    while (ai < adornos.length && adornos[ai].y <= v.y + 2) out += adornos[ai++].html;
    out += v.html;
  }
  out += GRUPO;
  while (ri < ramas.length) out += ramas[ri++].html;
  out += '</g>';
  while (ai < adornos.length) out += adornos[ai++].html;
  return out + luces;
}

const DEFS = '<defs>' +
  '<radialGradient id="caFondo" cx="50%" cy="34%" r="80%"><stop offset="0" stop-color="#23355e"/><stop offset=".55" stop-color="#0e1730"/><stop offset="1" stop-color="#060914"/></radialGradient>' +
  '<linearGradient id="caMorada" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#351b5a"/><stop offset=".3" stop-color="#9168d4"/><stop offset=".58" stop-color="#6a42ab"/><stop offset="1" stop-color="#281342"/></linearGradient>' +
  '<linearGradient id="caRosa" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a04d72"/><stop offset=".3" stop-color="#f8bcd2"/><stop offset=".58" stop-color="#e58aae"/><stop offset="1" stop-color="#7f3757"/></linearGradient>' +
  '<linearGradient id="caOro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5c4212"/><stop offset=".25" stop-color="#f6dc8c"/><stop offset=".5" stop-color="#b98a2e"/><stop offset=".75" stop-color="#f1d07a"/><stop offset="1" stop-color="#4d360d"/></linearGradient>' +
  '<radialGradient id="caCharola" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#4a340f"/><stop offset=".7" stop-color="#8a6520"/><stop offset="1" stop-color="#d8b35a"/></radialGradient>' +
  '<linearGradient id="caBanio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".75"/><stop offset=".45" stop-color="#ff9a4a" stop-opacity=".28"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></linearGradient>' +
  '<radialGradient id="caHalo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffc56b" stop-opacity=".7"/><stop offset=".35" stop-color="#ff9a3c" stop-opacity=".28"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="caLlama" cx="50%" cy="72%" r="62%"><stop offset="0" stop-color="#fffdf0"/><stop offset=".4" stop-color="#ffe07a"/><stop offset=".78" stop-color="#ff9a2e"/><stop offset="1" stop-color="#ff5a00" stop-opacity=".15"/></radialGradient>' +
  '<radialGradient id="caBaya" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#ff8a80"/><stop offset=".4" stop-color="#cf1f33"/><stop offset="1" stop-color="#5a0714"/></radialGradient>' +
  '<radialGradient id="caEsfera" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#fff2b8"/><stop offset=".45" stop-color="#e0b04a"/><stop offset="1" stop-color="#6e4c10"/></radialGradient>' +
  '<filter id="caDesenfoque8" x="-15%" y="-40%" width="130%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>' +
  '<filter id="caDesenfoque14" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>' +
  '</defs>';

/** Proporción del dibujo sin fondo (ancho / alto), para reservar su espacio. */
export const PROPORCION_CORONA = '468 / 396';

export interface OpcionesCorona {
  /** Velas encendidas al montar (0 a 4). */
  velas: number;
  /** Giro automático. */
  girar?: boolean;
  /** Fondo azul de noche con estrellas (el icono cuadrado del diseño). */
  fondo?: boolean;
  /** Se puede girar arrastrándola. */
  arrastrar?: boolean;
  /** Cuadros por segundo como máximo. */
  fps?: number;
  /** Solo el círculo de ramas, sin velas. */
  sinVelas?: boolean;
}

export interface CoronaMontada {
  /** Cambia cuántas velas están encendidas; se encienden o apagan poco a poco. */
  setVelas(velas: number): void;
  destroy(): void;
}

export function montarCorona(el: HTMLElement, { velas, girar = true, fondo = false, arrastrar = false, fps = 60, sinVelas = false }: OpcionesCorona): CoronaMontada {
  const acotar = (v: number) => Math.max(0, Math.min(4, Math.trunc(v)));
  let n = acotar(velas);
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ancho = fondo ? 512 : 468;
  el.innerHTML = `<svg viewBox="${fondo ? '0 0 512 512' : '22 74 468 396'}" aria-hidden="true" style="display:block;width:100%;height:auto;overflow:visible;user-select:none;${arrastrar ? 'cursor:grab;touch-action:pan-y' : 'pointer-events:none'}">${DEFS}` +
    (fondo ? '<rect width="512" height="512" rx="116" fill="url(#caFondo)"/>' : '') +
    '<g class="ca-estrellas"></g>' +
    '<ellipse cx="256" cy="372" rx="214" ry="74" fill="#000" opacity=".55" filter="url(#caDesenfoque14)"/>' +
    '<ellipse cx="256" cy="346" rx="206" ry="78" fill="url(#caOro)"/>' +
    '<ellipse cx="256" cy="339" rx="206" ry="78" fill="url(#caCharola)"/>' +
    '<ellipse cx="256" cy="339" rx="206" ry="78" fill="none" stroke="#f6dc8c" stroke-width="1.2" opacity=".7"/>' +
    '<ellipse cx="256" cy="332" rx="172" ry="62" fill="#000" opacity=".45" filter="url(#caDesenfoque8)"/>' +
    '<ellipse cx="256" cy="326" rx="168" ry="60" fill="none" stroke="#0c2a1b" stroke-width="46"/>' +
    '<g class="ca-escena"></g></svg>';
  const svg = el.firstElementChild as SVGSVGElement;
  const gEstrellas = svg.querySelector('.ca-estrellas') as SVGGElement;
  const gEscena = svg.querySelector('.ca-escena') as SVGGElement;

  const S = sembrar();
  const nivel: number[] = [0, 1, 2, 3].map(i => (i < n ? 1 : 0));
  let th = -0.26, vel = 0, tm = 0, visible = true, vivo = true, ultimo = 0, sucio = true;
  let arrastre: { x: number } | null = null;

  const dibujar = () => {
    gEscena.innerHTML = escena(S, th, tm, nivel, sinVelas);
    if (fondo) gEstrellas.innerHTML = S.estrellas.map(s => `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${s.r.toFixed(1)}" fill="#fff" opacity="${(0.25 + 0.3 * (0.5 + 0.5 * Math.sin(tm * 1.4 + s.ph))).toFixed(2)}"/>`).join('');
    sucio = false;
  };

  const cuadro = (ahora: number) => {
    if (!vivo) return;
    requestAnimationFrame(cuadro);
    if (!visible || ahora - ultimo < 1000 / fps - 3) return;
    const dt = Math.min(0.05, (ahora - ultimo) / 1000 || 0);
    ultimo = ahora;
    // Las velas se encienden o apagan poco a poco
    for (let i = 0; i < 4; i++) {
      const meta = i < n ? 1 : 0;
      if (nivel[i] === meta) continue;
      // Una tras otra: cada vela espera a que la anterior ya haya prendido
      if (meta === 1 && i > 0 && nivel[i - 1] < 0.6 && !quieto) continue;
      const paso = quieto ? 1 : dt * 1.6;
      nivel[i] = Math.abs(meta - nivel[i]) <= paso ? meta : nivel[i] + Math.sign(meta - nivel[i]) * paso;
      sucio = true;
    }
    if (!quieto) {
      tm += dt;
      if (!arrastre) { vel += ((girar ? GIRO : 0) - vel) * Math.min(1, dt * 1.5); th += vel * dt; }
      sucio = true;
    }
    if (sucio) dibujar();
  };

  if (arrastrar) {
    svg.addEventListener('pointerdown', e => { arrastre = { x: e.clientX }; svg.setPointerCapture(e.pointerId); svg.style.cursor = 'grabbing'; });
    svg.addEventListener('pointermove', e => {
      if (!arrastre) return;
      const d = -(e.clientX - arrastre.x) * (ancho / svg.getBoundingClientRect().width) / RX;
      arrastre.x = e.clientX;
      th += d; vel = Math.max(-6, Math.min(6, d * 60)); sucio = true;
    });
    const soltar = () => { arrastre = null; svg.style.cursor = 'grab'; };
    svg.addEventListener('pointerup', soltar);
    svg.addEventListener('pointercancel', soltar);
  }

  const observador = 'IntersectionObserver' in window
    ? new IntersectionObserver(en => { visible = en[0].isIntersecting; })
    : null;
  observador?.observe(el);

  dibujar();
  requestAnimationFrame(cuadro);

  return {
    setVelas(v) { n = acotar(v); },
    destroy() { vivo = false; observador?.disconnect(); el.innerHTML = ''; },
  };
}
