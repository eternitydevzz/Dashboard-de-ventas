// 1 dic 2026 (Cristian): Aitzi trabaja su cola con su cuenta de directora. Lo que pulsa un jefe (CEO o director) en un
// lead de un caller cuenta en KPIs y Ranking para ese caller; lo que pulsa otro caller, no.
import { describe, expect, it } from "vitest";
import { calcularKpis } from "@/lib/kpis";
import type { Base } from "@/lib/metricas";
import { rangoDe } from "@/lib/formato";
import type { Perfil } from "@/lib/tipos";

const NY = "America/New_York";
const persona = (id: string, rol: Perfil["rol"]): Perfil =>
  ({ id, nombre: id, email: `${id}@t`, rol, telefono: null, whatsapp: null, admin_activo: false, onboarding_completo: true, activo: true }) as Perfil;
const act = (perfil_id: string, lead_id: string, tipo = "llamada", resultado = "wsp_enviado") => ({ lead_id, perfil_id, tipo, resultado, creado_en: "2026-11-30T15:00:00Z" });
const base = (): Base =>
  ({
    gente: [persona("aitzi", "caller"), persona("aitzi-dir", "director"), persona("cris", "ceo"), persona("doly", "caller")],
    leads: [
      { id: "l1", creado_en: "2026-11-01T00:00:00Z", caller_id: "aitzi", closer_id: null },
      { id: "l2", creado_en: "2026-11-01T00:00:00Z", caller_id: "aitzi", closer_id: null },
      { id: "l3", creado_en: "2026-11-01T00:00:00Z", caller_id: "aitzi", closer_id: null },
      { id: "l4", creado_en: "2026-11-01T00:00:00Z", caller_id: "doly", closer_id: null },
    ],
    actividades: [act("aitzi-dir", "l1"), act("cris", "l2", "cambio_etapa", "frio"), act("doly", "l3"), act("aitzi-dir", "l4")],
    citas: [{ id: "c1", lead_id: "l2", closer_id: null, agendada_por: "aitzi-dir", creado_en: "2026-11-30T16:00:00Z", fecha: "2026-12-10T16:00:00Z", estado: "pendiente" }],
    ventas: [],
    pagos: [],
  }) as unknown as Base;

describe("KPIs: lo que pulsa un jefe en un lead del caller cuenta para ese caller", () => {
  const { callers } = calcularKpis(base(), rangoDe("todo", NY), NY);
  const de = (id: string) => callers.find((c) => c.perfil.id === id)!;
  it("Aitzi: el Wsp de su cuenta de directora (l1), el «Frío» del CEO (l2) y la agenda de la directora", () => {
    expect([de("aitzi").llamadas, de("aitzi").contactados, de("aitzi").agendados]).toEqual([2, 2, 1]);
  });
  it("lo que pulsa otro caller en un lead de Aitzi (l3) cuenta para quien lo pulsa, no para Aitzi", () => {
    expect(de("doly").llamadas).toBe(2); // l3 (suyo, aunque el lead es de Aitzi) y l4 (la directora en un lead de Doly)
  });
  it("los jefes no tienen fila de caller (nada se cuenta dos veces)", () => {
    expect(callers.map((c) => c.perfil.id).sort()).toEqual(["aitzi", "doly"]);
  });
});
