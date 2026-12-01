"use server";

import { revalidatePath } from "next/cache";
import { esJefe, exigir, getSesion } from "@/lib/auth";
import { db } from "@/lib/datos";
import { exigirSeccion } from "@/lib/permisos";
import { ErrorUsuario, seguro } from "@/lib/resultado";
import { guionValido, resumenMarcas, tipoGuionValido, type Marcas, type RolGuion, type TipoGuion } from "@/lib/guiones";
import { cargarGuion, rolDelGuion } from "@/lib/guiones-datos";
import { mercadoValido, type Mercado } from "@/lib/mercado";

// Fase 6 · Guion de llamadas: lo editan el CEO y los directores; lo usan callers y closers al llamar.
const ROLES: RolGuion[] = ["caller", "closer"];
const sinTabla = (m: string) => /guiones|guion_marcas|schema cache|does not exist/i.test(m);

// 13 nov: uno por mercado; el de España, si no hay, es el de Latam
export async function guardarGuion(rol: RolGuion, contenido: unknown, mercado: Mercado = "latam", tipo: TipoGuion = "biblioteca") {
  return seguro(async () => {
    const { perfil, proyecto } = await exigir(esJefe);
    const t = tipoGuionValido(tipo);
    if (!ROLES.includes(rol) || (t !== "biblioteca" && rol !== "caller")) throw new ErrorUsuario("Guion no válido.");
    const g = guionValido(contenido);
    if (!g) throw new ErrorUsuario("El guion necesita al menos un paso con título.");
    // Sin `mercado` en la fila, la de Latam (también vale si la base aún no tiene la columna)
    const deEspana = mercadoValido(mercado) === "es" ? { mercado: "es" } : {};
    const { error } = await db().from("guiones").upsert({ proyecto_id: proyecto.id, rol, ...deEspana, tipo: t, contenido: g, actualizado_en: new Date().toISOString(), actualizado_por: perfil.id });
    if (error) throw sinTabla(error.message) ? new ErrorUsuario("Falta aplicar la migración de la base (guiones).") : new Error(error.message); // Cristian, 14 nov: el detalle de la base va al registro (seguro), el usuario ve el mensaje genérico
    revalidatePath("/", "layout");
  });
}

// Vuelve al guion de ejemplo (en España: quita el suyo y el equipo de España ve el de Latam)
export async function restaurarGuion(rol: RolGuion, mercado: Mercado = "latam", tipo: TipoGuion = "biblioteca") {
  return seguro(async () => {
    const { proyecto } = await exigir(esJefe);
    if (!ROLES.includes(rol)) throw new ErrorUsuario("Guion no válido.");
    const { error } = await db().from("guiones").delete().eq("proyecto_id", proyecto.id).eq("rol", rol).eq("mercado", mercadoValido(mercado) ?? "latam").eq("tipo", tipoGuionValido(tipo));
    if (error && !sinTabla(error.message)) throw new Error(error.message);
    revalidatePath("/", "layout");
  });
}

// Lo que marcó quien llama, al terminar (con su resultado). Si la base aún no tiene la tabla, no se guarda.
export async function guardarMarcasGuion(leadId: string, marcas: Marcas, resultado: string | null) {
  return seguro(async () => {
    // F22 (plan Callers, 7 nov): pide la sección, como el resto de acciones del lead (antes, solo que fuera suyo)
    await exigirSeccion("cola", "crm", "agendas", "clientes");
    const { perfil, proyecto } = await getSesion();
    const { data: lead } = await db().from("leads").select("id, caller_id, closer_id").eq("id", leadId).eq("proyecto_id", proyecto.id).maybeSingle();
    if (!lead) throw new ErrorUsuario("Lead no encontrado.");
    if (!esJefe(perfil) && lead.caller_id !== perfil.id && lead.closer_id !== perfil.id) throw new ErrorUsuario("Este lead no está asignado a ti.");
    const rol = rolDelGuion(perfil.rol);
    const { guion } = await cargarGuion(proyecto.id, rol);
    // Solo índices válidos de pasos que existen
    const limpias: Marcas = {};
    for (const p of guion.pasos) {
      const v = (marcas?.[p.id] ?? []).filter((i) => Number.isInteger(i) && i >= 0 && i < p.checklist.length);
      if (v.length) limpias[p.id] = [...new Set(v)];
    }
    const { hechos, total } = resumenMarcas(guion, limpias);
    const { error } = await db().from("guion_marcas").insert({
      proyecto_id: proyecto.id,
      lead_id: leadId,
      perfil_id: perfil.id,
      rol,
      marcas: limpias,
      hechos,
      total,
      resultado: resultado ? String(resultado).slice(0, 40) : null,
    });
    if (error && !sinTabla(error.message)) throw new Error(error.message);
  });
}
