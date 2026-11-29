import { ChevronDown } from 'lucide-react';
import './Hero.css';

export default function Hero() {
  const scrollDown = () => {
    document.querySelector('#horarios')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="hero" className="hero">
      {/* Foto real de la fachada — es el LCP de la página, se carga con
          alta prioridad y sin lazy, pero en WebP responsive para pesar poco */}
      <img
        className="hero__bg-img"
        src="/optimized/hero-2200.webp"
        srcSet="/optimized/hero-480.webp 480w, /optimized/hero-960.webp 960w, /optimized/hero-1600.webp 1600w, /optimized/hero-2200.webp 2200w"
        sizes="100vw"
        alt=""
        fetchPriority="high"
        decoding="async"
      />

      {/* Overlay decorativo */}
      <div className="hero__overlay" />

      {/* Cruz ornamental SVG — reemplaza el emoji ✝ */}
      

      <div className="hero__content">
        <p className="hero__eyebrow">Parroquia de</p>
        <h1 className="hero__title">San Juan Bautista</h1>
        <div className="hero__gold-line" />
        {/* Palabras de san Juan Bautista, patrono de la parroquia */}
        <blockquote className="hero__quote">
          <p className="hero__quote-texto">«Este es el Cordero de Dios, que quita el pecado del mundo»</p>
          <p className="hero__quote-latin" lang="la">Ecce Agnus Dei, qui tollit peccatum mundi</p>
          <cite className="hero__quote-ref">Juan 1, 29</cite>
        </blockquote>
      </div>

      <button className="hero__scroll-hint" onClick={scrollDown} aria-label="Ir a la sección siguiente">
        <ChevronDown size={28} />
      </button>
    </section>
  );
}
