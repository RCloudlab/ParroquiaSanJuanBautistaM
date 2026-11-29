import './AdornosNavidad.css';

// Adornos de Navidad para todo el sitio. Solo se montan en temporada (ver
// esTemporadaNavidad en lib/temporada.ts):
// - LucesMenu: serie de foquitos de colores colgando bajo el menú.
// - Nieve: copos que caen despacio sobre toda la página (no estorban clics).
// - NievePie: nieve acumulada sobre el borde del pie de página.

const COLORES = ['rojo', 'oro', 'verde', 'azul'] as const;
const FOCOS = Array.from({ length: 30 }, (_, i) => ({
  color: COLORES[i % COLORES.length],
  delay: ((i * 7) % 10) * 0.22,
  // El cable cuelga en ondas: cada foco baja un poco distinto.
  baja: Math.round(Math.sin((i / 30) * Math.PI * 6) * 3 + 3),
}));

export function LucesMenu() {
  return (
    <div className="luces-menu" aria-hidden="true">
      {FOCOS.map((f, i) => (
        <span
          key={i}
          className={`luces-menu__foco luces-menu__foco--${f.color}`}
          style={{ animationDelay: `${f.delay}s`, marginTop: f.baja }}
        />
      ))}
    </div>
  );
}

// Posiciones fijas (no Math.random) para un render estable entre montajes.
const COPOS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 5) % 100,
  size: 3 + (i % 4) * 1.5,
  dur: 11 + ((i * 5) % 9),
  delay: -((i * 2.3) % 14),
  deriva: ((i % 5) - 2) * 14,
}));

export function Nieve() {
  return (
    <div className="nieve" aria-hidden="true">
      {COPOS.map((c, i) => (
        <span
          key={i}
          style={{
            left: `${c.left}%`,
            width: c.size,
            height: c.size,
            animationDuration: `${c.dur}s`,
            animationDelay: `${c.delay}s`,
            '--deriva': `${c.deriva}px`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

export function NievePie() {
  return (
    <div className="nieve-pie" aria-hidden="true">
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none">
        <path d="M0 40 L0 22 Q40 4 90 18 Q140 30 200 14 Q260 0 330 16 Q390 28 450 12 Q520 -2 590 16 Q650 30 720 14 Q790 0 860 18 Q920 30 980 12 Q1050 -2 1110 14 Q1160 24 1200 12 L1200 40 Z" />
      </svg>
    </div>
  );
}
