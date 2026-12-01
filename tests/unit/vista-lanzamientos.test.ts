// 1 dic 2026 (Cristian): la cola tiene «Evergreen» (leads sin ☆, columnas de siempre) y «Lanzamientos» (☆, columnas nuevas).
import { describe, expect, it } from "vitest";
import { AVANZAN, BOTONES_LANZAMIENTO, CON_ESTRELLAS, COLUMNAS_EVERGREEN, ESTADOS_CALLER, columnasDe, etiquetaEstado } from "@/lib/estados-caller";
import { CON_VENTANA } from "@/app/(panel)/crm/ventanas-estado";

describe("Vista Lanzamientos (☆)", () => {
  it("sus columnas, en el orden de Cristian", () =>
    expect(columnasDe(true).map(etiquetaEstado)).toEqual(["Leads", "Wsp enviado", "Frío", "Curioso", "Interesado", "Oportunidad", "No interesa", "Link enviado", "Agendado", "Reagendado", "Cerrados"]));
  it("Evergreen sigue con las 11 de siempre", () => {
    expect(columnasDe(false)).toBe(COLUMNAS_EVERGREEN);
    expect(COLUMNAS_EVERGREEN.map(etiquetaEstado)).toEqual(["Leads", "Wsp enviado", "No interesa", "Seguimiento", "Llamar luego", "Link enviado", "Agendado", "Confirma Agenda", "Reagendado", "Descartado", "Cerrados"]);
  });
  it("todas las columnas de las dos vistas son estados reales", () => {
    const estados = new Set(ESTADOS_CALLER.map((e) => e.v));
    for (const c of [...columnasDe(true), ...columnasDe(false)]) expect(estados.has(c)).toBe(true);
  });
  it("los botones de los ☆ y qué piden", () => {
    expect(BOTONES_LANZAMIENTO).toEqual(["wsp_enviado", "frio", "curioso", "interesado", "oportunidad", "no_interesa", "agendado", "link_enviado", "agendar_manual"]);
    for (const t of ["frio", "curioso", "interesado", "oportunidad"]) {
      expect(AVANZAN.has(t)).toBe(true); // cuentan como contacto
      expect(CON_ESTRELLAS.has(t)).toBe(true); // piden estrellas
      expect(CON_VENTANA).toContain(t); // abren la ventana de estrellas y nota
    }
    expect(CON_VENTANA).toContain("agendar_manual");
  });
});
