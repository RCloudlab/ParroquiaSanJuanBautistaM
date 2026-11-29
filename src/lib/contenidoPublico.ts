// Lecturas públicas de Supabase (eventos y evangelio del día).
//
// El cliente de Supabase pesa ~227 KB. Importarlo de forma estática desde
// las secciones del Home obligaba a descargarlo antes de pintar cualquier
// página. Aquí se importa bajo demanda: la página se muestra primero y el
// cliente se descarga en segundo plano, solo cuando hace falta consultar.
import type { EvangelioRow, EventoRow } from './database.types';

export function listarEventosPublicados(): Promise<EventoRow[]> {
  return import('../admin/eventos/eventosApi').then(m => m.listarEventosPublicados());
}

export function obtenerEvangelioDeHoy(): Promise<EvangelioRow | null> {
  return import('../admin/evangelio/evangelioApi').then(m => m.obtenerEvangelioDeHoy());
}
