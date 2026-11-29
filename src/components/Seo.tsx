import { useLocation } from "react-router-dom";

const SITE_URL = "https://sanjuanmaravatio.org";
const SITE_NAME = "Parroquia San Juan Bautista";
const IMAGEN_DEFAULT = "/optimized/hero-1600.webp";

type SeoProps = {
  titulo: string;
  descripcion: string;
  imagen?: string;
  imagenAlt?: string;
  imagenAncho?: number;
  imagenAlto?: number;
  /** Usa `titulo` tal cual, sin añadir "— Parroquia San Juan Bautista". */
  tituloExacto?: boolean;
  /** Para páginas que Google no debe guardar (p. ej. la 404). */
  noindex?: boolean;
};

export default function Seo({
  titulo,
  descripcion,
  imagen = IMAGEN_DEFAULT,
  imagenAlt,
  imagenAncho,
  imagenAlto,
  tituloExacto = false,
  noindex = false,
}: SeoProps) {
  const { pathname } = useLocation();
  // Sin diagonal final (salvo el inicio): una sola dirección oficial por página.
  const ruta = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const urlCompleta = `${SITE_URL}${ruta}`;
  const imagenCompleta = `${SITE_URL}${imagen}`;
  const tituloPagina = tituloExacto ? titulo : `${titulo} — ${SITE_NAME}`;

  return (
    <>
      {/*lo que Google muestra en resultados */}
      <title>{tituloPagina}</title>
      <meta name="description" content={descripcion} />
      <meta
        name="robots"
        content={noindex ? "noindex" : "index, follow, max-image-preview:large, max-snippet:-1"}
      />

      {/* Canonical: la URL "oficial" de esta página */}
      {!noindex && <link rel="canonical" href={urlCompleta} />}

      {/* Open Graph: vista previa en WhatsApp y Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={titulo} />
      <meta property="og:description" content={descripcion} />
      <meta property="og:url" content={urlCompleta} />
      <meta property="og:image" content={imagenCompleta} />
      {imagenAlt && <meta property="og:image:alt" content={imagenAlt} />}
      {imagenAncho && <meta property="og:image:width" content={String(imagenAncho)} />}
      {imagenAlto && <meta property="og:image:height" content={String(imagenAlto)} />}
      <meta property="og:locale" content="es_MX" />

      {/* Twitter/X*/}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={titulo} />
      <meta name="twitter:description" content={descripcion} />
      <meta name="twitter:image" content={imagenCompleta} />
    </>
  );
}
