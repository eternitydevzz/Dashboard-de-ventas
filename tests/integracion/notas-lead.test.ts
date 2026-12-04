// Cristian, 4 dic: las notas de las ventanas (estrellas + nota) se guardaban pero «Mis leads» no las enseñaba.
// Ahora el caller las ve en la ficha del lead (leerNotas), solo de sus leads.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { borrarEscenario, como, crearEscenario, falla, ok, type Escenario } from "../apoyo/escenario";
import { registrarLlamada } from "@/app/(panel)/leads/acciones";
import { leerNotas } from "@/app/(panel)/caller/ficha-acciones";

let e: Escenario;
beforeAll(async () => {
  e = await crearEscenario();
});
afterAll(async () => {
  if (e) await borrarEscenario(e);
});

describe("Notas del lead en «Mis leads»", () => {
  it("el caller ve la nota que acaba de guardar, con su nombre y la más nueva primero", async () => {
    como(e, e.p.callerA);
    await ok(registrarLlamada(e.leads.LeadA, "interesado", "Quiere automatizar su trabajo", 4));
    await ok(registrarLlamada(e.leads.LeadA, "seguimiento", "Llamar la semana que viene", 3));
    const notas = await ok(leerNotas(e.leads.LeadA));
    expect(notas[0].nota).toMatch(/Seguimiento · 3★ · Llamar la semana que viene/);
    expect(notas[1].nota).toMatch(/Interesado · 4★ · Quiere automatizar su trabajo/);
    expect(notas[0].quien).toBe(e.p.callerA.nombre);
  });
  it("no ve las notas de un lead que no es suyo", async () => {
    como(e, e.p.callerA);
    await falla(leerNotas(e.leads.LeadB), /no está asignado a ti/);
  });
});
