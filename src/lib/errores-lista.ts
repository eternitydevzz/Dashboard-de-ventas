import "server-only";
import { db, escribir } from "@/lib/datos";

// 29 nov 2026 (Cristian): los errores de errores_app para Admin → Errores y el MCP. «Arreglado» guarda quién y cuándo;
// si el mismo error vuelve a pasar después, vuelve a estar abierto (registrar_error_app sube ultimo_en).
export type ErrorApp = { id: string; sitio: string; texto: string; veces: number; primero_en: string; ultimo_en: string; arreglado_en: string | null; arreglado_por: string | null; proyecto_id: string | null };

export const errorAbierto = (e: Pick<ErrorApp, "ultimo_en" | "arreglado_en">) => !e.arreglado_en || Date.parse(e.ultimo_en) > Date.parse(e.arreglado_en);

const delProyecto = (proyectoId: string) => `proyecto_id.eq.${proyectoId},proyecto_id.is.null`;

// Los de este proyecto y los sin proyecto (las acciones), los más recientes primero. La base solo guarda 30 días.
export async function listarErrores(proyectoId: string, todos = false): Promise<ErrorApp[]> {
  const r = await db()
    .from("errores_app")
    .select("id, sitio, texto, veces, primero_en, ultimo_en, arreglado_en, arreglado_por, proyecto_id")
    .or(delProyecto(proyectoId))
    .order("ultimo_en", { ascending: false })
    .limit(500);
  if (r.error) throw new Error(`errores de la app: ${r.error.message}`);
  const lista = (r.data ?? []) as ErrorApp[];
  return todos ? lista : lista.filter(errorAbierto);
}

// Solo los ids que existen en este proyecto (o sin proyecto). Devuelve cuántos marcó.
export async function marcarArreglados(proyectoId: string, ids: string[], quien: string) {
  const pedidos = new Set(ids);
  const suyos = (await listarErrores(proyectoId, true)).filter((e) => pedidos.has(e.id)).map((e) => e.id);
  if (!suyos.length) return 0;
  await escribir(db().from("errores_app").update({ arreglado_en: new Date().toISOString(), arreglado_por: quien.slice(0, 100) }).in("id", suyos).or(delProyecto(proyectoId)), "errores_app");
  return suyos.length;
}
