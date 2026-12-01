// 1 dic 2026 (Cristian): la base acepta los 3 guiones del caller (biblioteca, webinar y post_webinar), uno de cada,
// y rechaza otros tipos (migraciones 20261201120000 y 20261201130000).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { borrarEscenario, crearEscenario, db, type Escenario } from "../apoyo/escenario";

let e: Escenario;
const contenido = { pasos: [{ id: "p1", titulo: "Paso", texto: "", checklist: [], pistas: [] }], objeciones: [] };

beforeAll(async () => {
  e = await crearEscenario();
});
afterAll(async () => {
  if (e) await borrarEscenario(e);
});

describe("Guiones por tipo", () => {
  it("guarda un guion de cada tipo para el mismo rol y mercado", async () => {
    for (const tipo of ["biblioteca", "webinar", "post_webinar"]) {
      const { error } = await db.from("guiones").upsert({ proyecto_id: e.proyecto.id, rol: "caller", tipo, contenido });
      expect(error).toBeNull();
    }
    const { data } = await db.from("guiones").select("tipo").eq("proyecto_id", e.proyecto.id).eq("rol", "caller");
    expect((data ?? []).map((x) => x.tipo).sort()).toEqual(["biblioteca", "post_webinar", "webinar"]);
  });

  it("un tipo que no existe no entra", async () => {
    const { error } = await db.from("guiones").upsert({ proyecto_id: e.proyecto.id, rol: "caller", tipo: "otro", contenido });
    expect(error).not.toBeNull();
  });
});
