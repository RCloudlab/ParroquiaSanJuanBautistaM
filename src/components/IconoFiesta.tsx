// Iconos del tiempo de Navidad, dibujados a línea para el sitio (no vienen de
// una librería): mismo grosor de trazo, puntas redondeadas y un solo relleno
// —la estrella o la flama— para que se lean como una familia.
// El color lo pone quien los usa con `color` (trazo y relleno = currentColor).

export type FiestaIcono = 'pesebre' | 'vela' | 'amanecer' | 'corona';

const ESTRELLA = 'M24 1.5 C24.5 5.6 25.9 7 30 7.5 C25.9 8 24.5 9.4 24 13.5 C23.5 9.4 22.1 8 18 7.5 C22.1 7 23.5 5.6 24 1.5 Z';

const DIBUJOS: Record<FiestaIcono, React.ReactNode> = {
  // El portal: techo a dos aguas, la estrella encima y el Niño en el pesebre
  pesebre: (
    <>
      <path d={ESTRELLA} fill="currentColor" stroke="none" />
      <path d="M5.5 27 L24 16 L42.5 27" />
      <path d="M10 24.6 V42 M38 24.6 V42" />
      <path d="M6 42 H42" />
      <path d="M15.5 32.5 Q24 40.5 32.5 32.5" />
      <path d="M19.5 36.4 L17 42 M28.5 36.4 L31 42" />
      <circle cx="20.6" cy="30.4" r="2.3" />
      <path d="M23.2 31.6 Q27.6 27.6 31.4 31.8" />
      <path d="M17.2 26.6 A4.6 4.6 0 0 1 24 26.6" opacity="0.6" />
    </>
  ),
  // Fin de año: una vela encendida, para dar gracias
  vela: (
    <>
      <path d="M24 5 C28.6 10.5 27.6 16.2 24 17.4 C20.4 16.2 19.4 10.5 24 5 Z" fill="currentColor" stroke="none" />
      <path d="M24 17.6 V21.5" />
      <rect x="18.5" y="21.5" width="11" height="18" rx="2" />
      <path d="M18.5 27.5 Q21.5 30 24 27.5 T29.5 27.5" opacity="0.6" />
      <path d="M12 42 H36" />
      <path d="M13.5 9.5 L16 11.5 M34.5 9.5 L32 11.5 M11 17 H14.5 M37 17 H33.5" opacity="0.7" />
    </>
  ),
  // Año Nuevo: el sol que nace sobre el horizonte
  amanecer: (
    <>
      <path d="M12 33 A12 12 0 0 1 36 33" />
      <path d="M4.5 33 H43.5" />
      <path d="M11 39 H37 M17 44 H31" opacity="0.6" />
      <path d="M24 6.5 V13.5 M9.2 12.6 L13.6 17.6 M38.8 12.6 L34.4 17.6 M3.5 24.5 L9.6 26.4 M44.5 24.5 L38.4 26.4" />
    </>
  ),
  // Reyes: la corona de los Magos bajo la estrella
  corona: (
    <>
      <path d={ESTRELLA} fill="currentColor" stroke="none" />
      <path d="M11.5 37 L9 21.5 L17.5 28 L24 18.5 L30.5 28 L39 21.5 L36.5 37 Z" />
      <path d="M11 42 H37" />
      <circle cx="9" cy="20.4" r="1.7" fill="currentColor" stroke="none" />
      <circle cx="39" cy="20.4" r="1.7" fill="currentColor" stroke="none" />
      <circle cx="24" cy="32" r="2" />
      <path d="M16.2 32 H16.4 M31.6 32 H31.8" />
    </>
  ),
};

export default function IconoFiesta({ icono, size = 32, className }: { icono: FiestaIcono; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {DIBUJOS[icono]}
    </svg>
  );
}
