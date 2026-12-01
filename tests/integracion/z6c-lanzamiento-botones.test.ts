// 1 dic 2026 (Cristian): botones de los leads ☆ (supabase/migrations/20261201140000_estados_lanzamiento.sql).
// Frío, Curioso, Interesado y Oportunidad mueven el lead a su columna y piden estrellas; «Agendar manual» deja al
// caller elegir el closer (no la rotación), solo en leads ☆ y con un closer de la lista.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { borrarEscenario, como, crearEscenario, db, falla, ok, type Escenario } from "../apoyo/escenario";
import { agendarCita, registrarLlamada } from "@/app/(panel)/leads/acciones";
import { kpisHoyCola, llamadasHoyCola } from "@/lib/kpis-cola";

let e: Escenario;
let estrella: string;
const TODO = { semana: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((d) => [d, [{ desde: "00:00", hasta: "24:00" }]])), fechas: {} };
const miembro = (perfilId: string, cambios: Record<string, unknown>) => db.from("miembros_proyecto").update(cambios).eq("proyecto_id", e.proyecto.id).eq("perfil_id", perfilId);

beforeAll(async () => {
  e = await crearEscenario();
  const { data, error } = await db.from("leads").insert({ proyecto_id: e.proyecto.id, nombre: "Z6C estrella", caller_id: e.p.callerA.id }).select("id").single();
  if (error) throw new Error(error.message);
  estrella = data.id;
  await db.from("leads").update({ lanzamiento: true }).eq("id", estrella);
  await miembro(e.p.closerA.id, { rotacion_pct: 100, rotacion_cuenta: 0, horario: TODO });
  await miembro(e.p.closerB.id, { rotacion_pct: 0, rotacion_cuenta: 0, horario: TODO });
});
afterAll(async () => {
  if (e) await borrarEscenario(e);
});

describe("Botones de los ☆", () => {
  it("«Frío» pide estrellas y mueve el lead a su columna", async () => {
    como(e, e.p.callerA);
    await falla(registrarLlamada(estrella, "frio", ""), /de 2 a 5/);
    await ok(registrarLlamada(estrella, "frio", "Solo mira", 3));
    expect((await db.from("leads").select("estado_caller, estrellas_caller").eq("id", estrella).single()).data).toMatchObject({ estado_caller: "frio", estrellas_caller: 3 });
  });

  it("«Agendar manual»: la cita es del closer que elige el caller, no de la rotación", async () => {
    como(e, e.p.callerA);
    await ok(agendarCita(estrella, e.p.closerB.id, "2037-12-02T10:00", "", 4, true));
    const { data: cita } = await db.from("citas").select("closer_id, agendada_por").eq("lead_id", estrella).single();
    expect(cita).toMatchObject({ closer_id: e.p.closerB.id, agendada_por: e.p.callerA.id });
    const { data: rot } = await db.from("miembros_proyecto").select("rotacion_cuenta").eq("proyecto_id", e.proyecto.id).eq("perfil_id", e.p.closerB.id).single();
    expect(rot?.rotacion_cuenta).toBe(0); // no suma en la rotación
  });

  it("«Agendar manual» no vale en un lead sin ☆ ni con alguien que no es closer", async () => {
    como(e, e.p.callerA);
    await falla(agendarCita(e.leads.LeadA, e.p.closerB.id, "2037-12-03T10:00", "", 4, true), /lanzamiento/);
    await db.from("leads").update({ estado_caller: "nuevo" }).eq("id", estrella);
    await falla(agendarCita(estrella, e.p.callerB.id, "2037-12-03T11:00", "", 4, true), /closer de la lista/);
  });
});

// Cristian, 1 dic: Aitzi trabaja su cola con su cuenta de directora y «Llamadas hoy» salía 0
describe("Llamadas hoy de la cola: cuenta lo pulsado en sus leads, lo pulse quien lo pulse", () => {
  it("una directora marca «Wsp enviado» en un lead de la cola de callerA → la cola de callerA cuenta 1", async () => {
    const desde = new Date(Date.now() - 60_000).toISOString();
    const antes = llamadasHoyCola((await kpisHoyCola(e.proyecto.id, e.p.callerA.id, desde)).acts);
    como(e, e.p.director);
    await ok(registrarLlamada(e.leads.LeadA, "wsp_enviado", ""));
    const k = await kpisHoyCola(e.proyecto.id, e.p.callerA.id, desde);
    expect(llamadasHoyCola(k.acts)).toBe(antes + 1);
    expect(k.acts.filter((a) => a.tipo === "whatsapp")).toHaveLength(1);
  });
});
