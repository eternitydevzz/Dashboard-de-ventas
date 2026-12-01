import "server-only";
import { db } from "@/lib/datos";
import { GUION_BASE, GUION_EJEMPLO, guionValido, type Guion, type RolGuion, type TipoGuion } from "@/lib/guiones";
import { getSesion } from "@/lib/sesion";
import { contenidoMercado, type Mercado } from "@/lib/mercado";
import { miMercado } from "@/lib/mercado-datos";

// Fase 6: el guion guardado del proyecto o, si no hay (o la base aún no tiene la tabla), el de ejemplo.
// 13 nov: el de su mercado (España cae en el de Latam). Sin `mercado`, el de quien ha entrado.
// `propio` = hay uno guardado para ese mercado (para «Volver al de…» en el editor).
// 1 dic: `tipo` = la pestaña «Biblioteca» (la de siempre), «Webinars» o «Post webinar» (estas dos, solo caller)
export async function cargarGuion(proyectoId: string, rol: RolGuion, mercado?: Mercado | null, tipo: TipoGuion = "biblioteca"): Promise<{ guion: Guion; deEjemplo: boolean; propio: boolean }> {
  const m = mercado !== undefined ? mercado : await miMercado(proyectoId, (await getSesion()).perfil.id);
  const { data, error } = await db().from("guiones").select("*").eq("proyecto_id", proyectoId).eq("rol", rol).eq("tipo", tipo);
  const fila = !error ? contenidoMercado(m).guion((data ?? []) as { mercado?: string; contenido: unknown }[]) : null;
  const g = fila ? guionValido(fila.contenido) : null;
  const propio = !!fila && (fila.mercado ?? "latam") === (m === "es" ? "es" : "latam");
  return g ? { guion: g, deEjemplo: false, propio } : { guion: tipo === "biblioteca" ? GUION_EJEMPLO[rol] : GUION_BASE[tipo], deEjemplo: true, propio: false };
}

// El guion que ve quien llama: el del closer para los closers; el del caller para el resto
export const rolDelGuion = (rol: string): RolGuion => (rol === "closer" ? "closer" : "caller");

type MarcaGuardada = { id: string; lead_id: string; perfil_id: string | null; rol: RolGuion; hechos: number; total: number; resultado: string | null; creado_en: string };

// S2-13 (17 nov): la persona va en la consulta (antes se filtraba después de cortar a las 200 de todo el equipo)
// y `cortada` dice si hay más de las que se enseñan
export async function ultimasMarcas(proyectoId: string, persona = "", limite = 200): Promise<{ filas: MarcaGuardada[]; sinTabla: boolean; cortada: boolean }> {
  let q = db().from("guion_marcas").select("id, lead_id, perfil_id, rol, hechos, total, resultado, creado_en").eq("proyecto_id", proyectoId);
  if (persona) q = q.eq("perfil_id", persona);
  const { data, error } = await q.order("creado_en", { ascending: false }).limit(limite + 1);
  if (error) return { filas: [], sinTabla: true, cortada: false };
  const filas = (data ?? []) as MarcaGuardada[];
  return { filas: filas.slice(0, limite), sinTabla: false, cortada: filas.length > limite };
}
