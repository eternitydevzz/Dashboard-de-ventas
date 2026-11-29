"use server";

import { revalidatePath } from "next/cache";
import { exigir } from "@/lib/auth";
import { ErrorUsuario, seguro } from "@/lib/resultado";
import { marcarArreglados } from "@/lib/errores-lista";

// 29 nov 2026 (Cristian): Admin → Errores, botón «Arreglado» (solo el CEO, como la campana)
export async function marcarErroresArreglados(ids: string[]) {
  return seguro(async () => {
    const { perfil, proyecto } = await exigir(["ceo"]);
    if (!Array.isArray(ids) || ids.length > 500 || ids.some((x) => typeof x !== "string" || x.length > 40)) throw new ErrorUsuario("Lista de errores no válida.");
    const marcados = await marcarArreglados(proyecto.id, ids, perfil.nombre);
    revalidatePath("/", "layout"); // la campana está en el marco de la app
    return { marcados };
  });
}
