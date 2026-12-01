// C11 (plan Callers, 7 nov): 12 columnas del pipeline «Callers», una por estado, y sus reglas.
import { describe, expect, it } from "vitest";
import { ESTADOS_CALLER, BOTONES_RESULTADO, AVANZAN, CON_ESTRELLAS, esContacto, etiquetaEstado } from "@/lib/estados-caller";

describe("C11 · estados del caller", () => {
  it("11 columnas en el orden decidido (punto 12; 16 nov: sin «No responde»)", () => {
    expect(ESTADOS_CALLER.map((e) => e.t)).toEqual(["Leads", "Wsp enviado", "Frío", "Curioso", "Interesado", "Oportunidad", "No interesa", "Seguimiento", "Llamar luego", "Link enviado", "Agendado", "Confirma Agenda", "Reagendado", "Descartado", "Cerrados"]);
    expect(ESTADOS_CALLER.map((e) => e.v)).not.toContain("no_contesta");
    expect(ESTADOS_CALLER.map((e) => e.v)).not.toContain("llamado"); // 10 nov: fuera «Llamado»
  });
  it("8 botones de resultado (7c.1): sin Leads, Reagendado, Cerrados ni No responde (16 nov)", () => {
    expect(BOTONES_RESULTADO).toEqual(["link_enviado", "wsp_enviado", "no_interesa", "seguimiento", "llamar_luego", "agendado", "confirma_agenda", "descartado"]);
  });
  it("contacto = los que avanzan (punto 16), y desde el 10 nov Link de agenda y Wsp enviado; No responde no", () => {
    expect([...AVANZAN].sort()).toEqual(["agendado", "confirma_agenda", "curioso", "frio", "interesado", "llamar_luego", "no_interesa", "oportunidad", "reagendado", "seguimiento", "vendido"]);
    expect(esContacto({ tipo: "cambio_etapa", resultado: "seguimiento" })).toBe(true);
    expect(esContacto({ tipo: "llamada", resultado: "llamado" })).toBe(false); // historial de antes del 10 nov
    expect(esContacto({ tipo: "llamada", resultado: "link_enviado" })).toBe(true);
    expect(esContacto({ tipo: "llamada", resultado: "wsp_enviado" })).toBe(true);
    expect(esContacto({ tipo: "whatsapp", resultado: "wsp_enviado" })).toBe(false);
    expect(esContacto({ tipo: "cambio_etapa", resultado: "no_responde" })).toBe(false); // historial de antes del 16 nov
    expect(esContacto({ tipo: "cambio_etapa", resultado: null })).toBe(false); // mover a mano en el CRM
    // Revisión del 7 nov: «Agendado» con su botón apunta una cita (no un cambio de columna) y también es contacto
    expect(esContacto({ tipo: "cita", resultado: "agendada" })).toBe(true);
    expect(esContacto({ tipo: "cita", resultado: null })).toBe(false);
  });
  it("historial de antes del 7 nov: una llamada contestada sigue contando como contacto", () => {
    expect(esContacto({ tipo: "llamada", resultado: "llamar_luego" })).toBe(true);
    expect(esContacto({ tipo: "llamada", resultado: "no_contesta" })).toBe(false);
  });
  it("piden estrellas como hoy (Cristian, 7 nov): Llamar luego, No interesa, Seguimiento y Agendado", () => {
    expect([...CON_ESTRELLAS].sort()).toEqual(["agendado", "curioso", "frio", "interesado", "llamar_luego", "no_interesa", "oportunidad", "seguimiento"]);
  });
  it("nombres: también los estados viejos del historial", () => {
    expect(etiquetaEstado("confirma_agenda")).toBe("Confirma Agenda");
    expect(etiquetaEstado("no_contesta")).toBe("No contesta");
    expect(etiquetaEstado("raro")).toBe("raro");
  });
});
