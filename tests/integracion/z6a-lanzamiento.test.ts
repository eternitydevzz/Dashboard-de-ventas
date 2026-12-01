// 1 dic 2026 (Cristian): ☆ blanca en los leads de lanzamiento (supabase/migrations/20261201100000_lanzamiento.sql).
// Se marca al entrar en un pipeline «webinar ads»/«lanzamiento» (principal o tarjeta extra) y no se quita al salir.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { borrarEscenario, crearEscenario, db, type Escenario } from "../apoyo/escenario";

let e: Escenario;
const pipe: Record<string, string> = {};

async function crearPipeline(nombre: string, orden: number) {
  const { data, error } = await db.from("pipelines").insert({ proyecto_id: e.proyecto.id, nombre, orden, tipo: "normal" }).select("id").single();
  if (error) throw new Error(`pipeline ${nombre}: ${error.message}`);
  return data.id as string;
}
async function crearLead(nombre: string, pipelineId: string | null) {
  const { data, error } = await db.from("leads").insert({ proyecto_id: e.proyecto.id, nombre, pipeline_id: pipelineId }).select("id").single();
  if (error) throw new Error(`lead ${nombre}: ${error.message}`);
  return data.id as string;
}
const marcado = async (id: string) => (await db.from("leads").select("lanzamiento").eq("id", id).single()).data?.lanzamiento;

beforeAll(async () => {
  e = await crearEscenario();
  pipe.ads = await crearPipeline("2. Webinar Ads USA", 20);
  pipe.lanz = await crearPipeline("Lanzamiento Enero", 21);
  pipe.otro = await crearPipeline("Referidos", 22);
});
afterAll(async () => {
  if (e) await borrarEscenario(e);
});

describe("☆ Lead de lanzamiento", () => {
  it("entra en «Webinar Ads» o «Lanzamiento» → marcado; en otro pipeline, no", async () => {
    expect(await marcado(await crearLead("Z6A ads", pipe.ads))).toBe(true);
    expect(await marcado(await crearLead("Z6A lanz", pipe.lanz))).toBe(true);
    expect(await marcado(await crearLead("Z6A otro", pipe.otro))).toBe(false);
  });

  it("al moverlo a un pipeline de lanzamiento se marca, y al sacarlo sigue marcado", async () => {
    const id = await crearLead("Z6A mover", pipe.otro);
    await db.from("leads").update({ pipeline_id: pipe.ads }).eq("id", id);
    expect(await marcado(id)).toBe(true);
    await db.from("leads").update({ pipeline_id: pipe.otro }).eq("id", id);
    expect(await marcado(id)).toBe(true);
  });

  it("con una tarjeta extra en un pipeline de lanzamiento, también", async () => {
    const id = await crearLead("Z6A extra", pipe.otro);
    const { error } = await db.from("tarjetas_extra").insert({ proyecto_id: e.proyecto.id, lead_id: id, pipeline_id: pipe.lanz });
    expect(error).toBeNull();
    expect(await marcado(id)).toBe(true);
  });

  it("si a un pipeline se le pone nombre de lanzamiento, sus leads pasan a estar marcados", async () => {
    const nuevo = await crearPipeline("Febrero", 23);
    const id = await crearLead("Z6A renombrar", nuevo);
    expect(await marcado(id)).toBe(false);
    await db.from("pipelines").update({ nombre: "Lanzamiento Febrero" }).eq("id", nuevo);
    expect(await marcado(id)).toBe(true);
  });
});
