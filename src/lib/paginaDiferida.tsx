import { lazy, type ComponentType } from 'react';

export type PaginaDiferida = ComponentType & {
  precargar: () => Promise<void>;
  /** Ruta del archivo fuente, como aparece en el manifest de Vite. */
  archivo: string;
};

/**
 * Página que se descarga bajo demanda (code splitting), con opción de
 * precargarla antes del primer render.
 *
 * Por qué no basta con lazy(): cada página llega ya dibujada en el HTML
 * (prerenderizado). Si al arrancar React la página aún no se ha descargado,
 * Suspense mostraría su fallback vacío y el contenido parpadearía. main.tsx
 * llama a `precargar()` de la página de la dirección actual y solo entonces
 * monta React; a partir de ahí el componente se dibuja de forma síncrona.
 */
export function paginaDiferida(
  cargar: () => Promise<{ default: ComponentType }>,
  archivo: string,
): PaginaDiferida {
  let Lista: ComponentType | null = null;
  const Perezosa = lazy(cargar);
  function Pagina() {
    return Lista ? <Lista /> : <Perezosa />;
  }
  Pagina.precargar = () => cargar().then(m => { Lista = m.default; });
  Pagina.archivo = archivo;
  return Pagina;
}
