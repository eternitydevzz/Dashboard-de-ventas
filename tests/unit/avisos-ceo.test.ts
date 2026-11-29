// Plan GHL F1a: los 4 avisos del CEO y el reporte de leads y agendas del día anterior en Madrid.
// Base falsa: cada tabla devuelve lo que pone `filas`, y se apuntan los filtros de cada consulta.
import { beforeEach, describe, expect, it, vi } from "vitest";

type Op = [string, unknown[]];
let filas: Record<string, unknown>;
let consultas: { tabla: string; ops: Op[] }[];
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (tabla: string) => {
      const ops: Op[] = [];
      consultas.push({ tabla, ops });
      const q: Record<string, unknown> = {};
      for (const m of ["select", "eq", "in", "is", "or", "gte", "lt", "order", "limit", "maybeSingle"]) q[m] = (...a: unknown[]) => (ops.push([m, a]), q);
      q.then = (r: (v: unknown) => unknown) => {
        const v = filas[tabla];
        return Promise.resolve(typeof v === "number" ? { count: v, data: null, error: null } : { data: v ?? [], error: null }).then(r);
      };
      return q;
    },
  }),
}));
const { avisosCeo, diaAnterior, reporteDia } = await import("@/lib/avisos-ceo");

beforeEach(() => {
  filas = {};
  consultas = [];
});

const iso = (d: Date) => d.toISOString();

describe("diaAnterior en Madrid", () => {
  it("un día normal de invierno (UTC+1)", () => {
    const d = diaAnterior(new Date("2026-11-08T07:00:00Z"));
    expect([d.ymd, iso(d.desde), iso(d.hasta)]).toEqual(["2026-11-07", "2026-11-06T23:00:00.000Z", "2026-11-07T23:00:00.000Z"]);
  });
  it("a las 00:30 de Madrid ya es el día siguiente, aunque en UTC no", () => {
    expect(diaAnterior(new Date("2026-11-08T23:30:00Z")).ymd).toBe("2026-11-08");
  });
  it("cambio de hora de octubre: el día tiene 25 horas", () => {
    const d = diaAnterior(new Date("2026-10-26T07:00:00Z"));
    expect([d.ymd, iso(d.desde), iso(d.hasta)]).toEqual(["2026-10-25", "2026-10-24T22:00:00.000Z", "2026-10-25T23:00:00.000Z"]);
  });
  it("cambio de hora de marzo: el día tiene 23 horas", () => {
    const d = diaAnterior(new Date("2026-03-30T06:00:00Z"));
    expect([d.ymd, iso(d.desde), iso(d.hasta)]).toEqual(["2026-03-29", "2026-03-28T23:00:00.000Z", "2026-03-29T22:00:00.000Z"]);
  });
});

describe("avisosCeo", () => {
  it("sin nada raro, no hay avisos", async () => {
    filas = { proyectos: { ghl_ultimo_resultado: "3 nuevas · 1 actualizadas · 0 sin unir · 0 inválidas" }, entradas: [{ id: "e1" }] };
    expect(await avisosCeo("p1")).toEqual([]);
  });

  it("cada uno de los 4 avisos, con cuántos hay", async () => {
    filas = {
      citas: 2, // se cuentan en la base (count, sin tope de 1000 filas)
      entradas: [{ id: "e1" }, { id: "e2" }],
      webhook_eventos: [{ id: "w1" }],
      workflow_ejecuciones: 3,
      // «5 con error» cuenta también citas y workflows: el aviso usa solo los calendarios sin leer
      proyectos: { ghl_ultimo_resultado: "0 nuevas · 0 actualizadas · 0 sin unir · 0 inválidas · 5 con error · 2 calendario(s) sin leer" },
    };
    const avisos = await avisosCeo("p1");
    expect(avisos.map((a) => [a.tipo, a.cuantos])).toEqual([
      ["cita_sin_closer", 2],
      ["envio_rojo", 1],
      ["workflow_error", 3],
      ["calendario", 2],
    ]);
    expect(avisos.every((a) => a.texto.length > 0)).toBe(true);
    // Todo es del proyecto: las citas y los workflows filtran por él, y los envíos por sus Entradas
    for (const t of ["citas", "workflow_ejecuciones", "entradas"]) expect(consultas.find((c) => c.tabla === t)!.ops).toContainEqual(["eq", ["proyecto_id", "p1"]]);
    expect(consultas.find((c) => c.tabla === "webhook_eventos")!.ops).toContainEqual(["in", ["entrada_id", ["e1", "e2"]]]);
    expect(consultas.find((c) => c.tabla === "workflow_ejecuciones")!.ops).toContainEqual(["eq", ["estado", "error"]]);
    // Las citas sin closer abiertas se filtran en la base (lo mismo que porRecuperar)
    const citas = consultas.find((c) => c.tabla === "citas")!.ops;
    expect(citas).toContainEqual(["is", ["closer_id", null]]);
    expect(citas).toContainEqual(["select", ["id", { count: "exact", head: true }]]);
  });

  it("F3: otros errores de la app, uno por sitio y texto con sus veces, del proyecto o sin proyecto y del último día", async () => {
    filas = { errores_app: [{ sitio: "ghl-leer citas", texto: "GHL 500", veces: 5 }] };
    const antes = Date.now();
    const avisos = await avisosCeo("p1");
    expect(avisos).toEqual([{ tipo: "otro_error", cuantos: 5, texto: "ghl-leer citas: GHL 500 (5 veces)" }]);
    const ops = consultas.find((c) => c.tabla === "errores_app")!.ops;
    expect(ops).toContainEqual(["or", ["proyecto_id.eq.p1,proyecto_id.is.null"]]);
    const desde = new Date(ops.find((o) => o[0] === "gte")![1][1] as string).getTime();
    expect(antes - desde).toBeGreaterThanOrEqual(86_400_000 - 1000);
    expect(antes - desde).toBeLessThanOrEqual(86_400_000 + 1000);
  });
  it("29 nov: un error marcado como arreglado no sale; si volvió a pasar después, sí", async () => {
    filas = {
      errores_app: [
        { sitio: "ghl", texto: "arreglado", veces: 6, ultimo_en: "2026-11-27T15:29:00+00:00", arreglado_en: "2026-11-28T10:00:00+00:00" },
        { sitio: "ghl", texto: "volvió", veces: 7, ultimo_en: "2026-11-28T11:00:00+00:00", arreglado_en: "2026-11-28T10:00:00+00:00" },
      ],
    };
    expect((await avisosCeo("p1")).map((a) => a.texto)).toEqual(["ghl: volvió (7 veces)"]);
  });
  it("1.7 (9 nov): un error sin proyecto sale marcado, porque sale en todos los proyectos", async () => {
    filas = { errores_app: [{ sitio: "acción", texto: "falló", veces: 1, proyecto_id: null }, { sitio: "ghl", texto: "500", veces: 2, proyecto_id: "p1" }] };
    expect((await avisosCeo("p1")).map((a) => a.texto)).toEqual(["acción: falló (1 vez) · sin proyecto", "ghl: 500 (2 veces)"]);
  });
});

describe("reporteDia", () => {
  it("cuenta los leads y las agendas creados el día anterior en Madrid", async () => {
    filas = { leads: 7, citas: 3 };
    expect(await reporteDia("p1", new Date("2026-10-26T07:00:00Z"))).toEqual({ dia: "2026-10-25", leads: 7, agendas: 3 });
    for (const t of ["leads", "citas"]) {
      const ops = consultas.find((c) => c.tabla === t)!.ops;
      expect(ops).toContainEqual(["eq", ["proyecto_id", "p1"]]);
      expect(ops).toContainEqual(["gte", ["creado_en", "2026-10-24T22:00:00.000Z"]]);
      expect(ops).toContainEqual(["lt", ["creado_en", "2026-10-25T23:00:00.000Z"]]);
    }
  });
});
