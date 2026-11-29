import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Seo from '../components/Seo';

// Página para direcciones que no existen. Vercel la sirve con estado 404
// (dist/404.html, ver scripts/prerender.mjs) y lleva `noindex` para que
// Google no la guarde.
export default function NoEncontrada() {
  return (
    <>
      <Seo
        titulo="Página no encontrada"
        descripcion="La página que buscas no existe o cambió de dirección."
        noindex
      />
      <Navbar />
      <main className="page-standalone">
        <div className="section-container" style={{ textAlign: 'center', padding: '6rem 1.5rem' }}>
          <h1 className="section-title">Página no encontrada</h1>
          <div className="gold-divider" />
          <p style={{ maxWidth: 480, margin: '0 auto 2rem' }}>
            La página que buscas no existe o cambió de dirección. Desde el inicio puedes
            llegar a los horarios de misa, los sacramentos y los eventos de la parroquia.
          </p>
          <Link to="/" className="btn-gold">Ir al inicio</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
