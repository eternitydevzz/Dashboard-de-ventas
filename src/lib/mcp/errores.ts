import "server-only";
import { exigir } from "@/lib/auth";
import { errorAbierto, listarErrores, marcarArreglados } from "@/lib/errores-lista";

// 29 nov 2026 (Cristian): ver los errores de la app desde Claude y marcar los arreglados (solo el CEO)
export async function herramientaErrores(a: { todos?: boolean }) {
  const { proyecto } = await exigir(["ceo"]);
  const errores = (await listarErrores(proyecto.id, !!a.todos)).map((e) => ({
    id: e.id,
    estado: errorAbierto(e) ? (e.arreglado_en ? "volvió a pasar después de arreglarlo" : "abierto") : "arreglado",
    sitio: e.sitio,
    texto: e.texto,
    veces: e.veces,
    primero_en: e.primero_en,
    ultimo_en: e.ultimo_en,
    arreglado: e.arreglado_en ? `${e.arreglado_por ?? "?"} · ${e.arreglado_en}` : null,
    sin_proyecto: e.proyecto_id === null,
  }));
  return { cuantos: errores.length, errores };
}

export async function herramientaMarcarArreglados(a: { ids: string[]; confirmar?: boolean }) {
  const { perfil, proyecto } = await exigir(["ceo"]);
  if (!a.confirmar) {
    const pedidos = new Set(a.ids);
    const cuales = (await listarErrores(proyecto.id, true)).filter((e) => pedidos.has(e.id)).map((e) => `${e.sitio}: ${e.texto} (${e.veces} veces)`);
    return { vistaPrevia: true as const, marcaria: cuales, no_encontrados: a.ids.length - cuales.length, efecto: "Se ocultan de la campana y de Admin → Errores, con quién y cuándo. Si vuelven a pasar, salen otra vez.", paraHacerlo: "No se ha cambiado nada. Si está bien, vuelve a llamar igual con confirmar: true." };
  }
  return { marcados: await marcarArreglados(proyecto.id, a.ids, `${perfil.nombre} (Claude, MCP)`) };
}
