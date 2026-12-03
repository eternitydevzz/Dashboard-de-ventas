// 2 dic 2026 (Cristian): KPIs → «Lanzamientos». Datos reales de los formularios de Webinar Ads USA y ESPAÑA.
import { describe, expect, it } from "vitest";
import { cifrasLanzamiento, esPipelineLanzamiento, preguntaDe, resumenFormulario } from "@/lib/lanzamientos";
import type { LeadVista } from "@/lib/leads-vista";

const lead = (id: string, o: Partial<LeadVista> = {}): LeadVista =>
  ({ id, nombre: id, telefono: null, email: null, pais: null, alta: 0, pipelineId: null, etapaId: null, tarjetas: [], callerId: null, closerId: null, estado: "nuevo", estrellas: null, oferta: null, fuente: null, etiquetas: [], respuestas: [], marcas: 0, lanzamiento: true, ...o }) as LeadVista;
const r = (pregunta: string, respuesta: string) => ({ pregunta, respuesta });

describe("Lanzamientos", () => {
  it("reconoce los pipelines de lanzamiento como la base", () => {
    expect(["2. Webinar Ads USA", "2. Webinar Ads ESPAÑA", "Lanzamiento Enero"].every(esPipelineLanzamiento)).toBe(true);
    expect(["2. Webinar 1", "1. Biblioteca Recursos"].some(esPipelineLanzamiento)).toBe(false);
  });

  it("junta los dos nombres de cada pregunta y separa los ingresos por moneda", () => {
    expect(preguntaDe("Ingresos mensuales")?.clave).toBe(preguntaDe("¿Cuánto generas al mes ahora mismo?")?.clave);
    expect(preguntaDe("event_id")).toBeNull();
    const t = resumenFormulario([
      lead("a", { respuestas: [r("Ingresos mensuales", "Menos de $2,000"), r("¿Cuánto generas al mes ahora mismo?", "Menos de $2,000"), r("Situación", "Empleado")] }),
      lead("b", { respuestas: [r("Ingresos mensuales", "Menos de 500 €"), r("¿Cuál describe mejor tu situación ahora mismo?", "Empleado"), r("Pregunta nueva", "Sí")] }),
    ]);
    expect(t.map((x) => [x.titulo, x.total])).toEqual([["Situación", 2], ["Ingresos al mes (USA, $)", 1], ["Ingresos al mes (España, €)", 1], ["Pregunta nueva", 1]]);
  });

  it("junta las respuestas que solo cambian en mayúsculas", () => {
    const [t] = resumenFormulario([lead("a", { respuestas: [r("Situación", "Freelance / self-employed")] }), lead("b", { respuestas: [r("Situación", "Freelance / Self-employed")] })]);
    expect(t.filas).toEqual([{ t: "Freelance / self-employed", n: 2 }]);
  });

  it("tarjetas: clase, ingresos ≥ 2.000 y temperatura", () => {
    const pipelines = [{ id: "usa", nombre: "2. Webinar Ads USA" }];
    const etapas = [{ id: "n", nombre: "Nuevos", pipeline_id: "usa" }, { id: "c1", nombre: "Clase 1", pipeline_id: "usa" }];
    const c = cifrasLanzamiento(
      [
        lead("a", { pipelineId: "usa", etapaId: "c1", estado: "frio", respuestas: [r("Ingresos mensuales", "$2,000 - $4,000")] }),
        lead("b", { tarjetas: [{ pipelineId: "usa", etapaId: "c1" }], estado: "oportunidad", respuestas: [r("Ingresos mensuales", "Más de 2.000 €")] }),
        lead("c", { pipelineId: "usa", etapaId: "n", respuestas: [r("Ingresos mensuales", "Menos de $2,000")] }),
      ],
      pipelines,
      etapas
    );
    expect(c.asistenClase).toBe(2);
    expect(c.ingresosAltos).toEqual({ n: 2, de: 3 });
    expect(c.temperatura).toEqual({ frio: 1, curioso: 0, interesado: 0, oportunidad: 1 });
  });
});

describe("Periodos «Ayer» y «Hace 3 días» (Cristian, 3 dic)", async () => {
  const { rangoDe, hoyEnZona, sumarDias, inicioDia } = await import("@/lib/formato");
  const NY = "America/New_York";
  const hoy = hoyEnZona(NY);
  it("ayer = el día anterior entero", () => {
    const r = rangoDe("ayer", NY);
    expect([r.desde?.getTime(), r.hasta?.getTime(), r.etiqueta]).toEqual([inicioDia(sumarDias(hoy, -1), NY).getTime(), inicioDia(hoy, NY).getTime(), "Ayer"]);
  });
  it("hace 3 días = hoy, ayer y anteayer", () => {
    const r = rangoDe("3dias", NY);
    expect([r.desde?.getTime(), r.hasta?.getTime()]).toEqual([inicioDia(sumarDias(hoy, -2), NY).getTime(), inicioDia(sumarDias(hoy, 1), NY).getTime()]);
  });
});
