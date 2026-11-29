import './CitaBiblica.css';

/**
 * Cita bíblica bajo el título de una sección: el versículo en cursiva y,
 * debajo, la referencia en versalitas doradas entre dos filetes. Así se
 * distingue de un subtítulo cualquiera (clase .section-subtitle).
 */
export default function CitaBiblica({ texto, referencia }: { texto: string; referencia: string }) {
  return (
    <blockquote className="cita-biblica">
      <p className="cita-biblica__texto">«{texto}»</p>
      <cite className="cita-biblica__ref">{referencia}</cite>
    </blockquote>
  );
}
