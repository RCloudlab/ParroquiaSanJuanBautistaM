import { useCallback, useState, type ReactNode } from 'react';
import NavidadProxima from './NavidadProxima';
import { tarjetasAbiertas } from '../lib/temporada';

/**
 * Deja pasar a las páginas de tarjetas navideñas solo cuando están abiertas
 * (del 24 de diciembre al 6 de enero, ver lib/temporada.ts). Antes muestra
 * la cuenta regresiva; al llegar la fecha abre sin recargar la página.
 */
export default function PuertaNavidad({ children }: { children: ReactNode }) {
  const [abiertas, setAbiertas] = useState(() => tarjetasAbiertas());
  const abrir = useCallback(() => setAbiertas(true), []);
  return abiertas ? <>{children}</> : <NavidadProxima onAbrir={abrir} />;
}
