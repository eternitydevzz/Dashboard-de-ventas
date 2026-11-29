// 29 nov 2026 (Cristian): pestaña «Errores» de Admin y MCP para ver los errores y marcarlos como arreglados (solo CEO).
// «Arreglado» los oculta con historial (quién y cuándo); si el mismo error vuelve a pasar después, se abre otra vez.
// Base falsa: errores_app devuelve `filas`, y se apuntan las operaciones de cada consulta.
import { beforeEach, describe, expect, it, vi } from "vitest";

type Op = [string, unknown[]];
let filas: unknown[];
let consultas: { tabla: string; ops: Op[] }[];
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (tabla: string) => {
      const ops: Op[] = [];
      consultas.push({ tabla, ops });
      const q: Record<string, unknown> = {};
      for (const m of ["select", "update", "eq", "in", "is", "or", "gte", "order", "limit"]) q[m] = (...a: unknown[]) => (ops.push([m, a]), q);
      q.then = (r: (v: unknown) => unknown) => Promise.resolve({ data: filas, error: null }).then(r);
      return q;
    },
  }),
}));
const { getSesion } = await import("@/lib/sesion");
const { errorAbierto, listarErrores } = await import("@/lib/errores-lista");
const { marcarErroresArreglados } = await import("@/app/(panel)/admin/errores-acciones");
const { herramientaErrores, herramientaMarcarArreglados } = await import("@/lib/mcp/errores");

const como = (rol: string) => vi.mocked(getSesion).mockResolvedValue({ perfil: { id: "u1", rol, nombre: "Cristian" }, proyecto: { id: "p1" } } as never);
const ID1 = "11111111-1111-4111-8111-111111111111";
const ID2 = "22222222-2222-4222-8222-222222222222";
const abierto = { id: ID1, sitio: "ghl-leer leads", texto: "GHL 400", veces: 6, primero_en: "2026-11-27T15:24:00+00:00", ultimo_en: "2026-11-27T15:29:00+00:00", arreglado_en: null, arreglado_por: null, proyecto_id: "p1" };
const arreglado = { ...abierto, id: ID2, texto: "otro", arreglado_en: "2026-11-28T10:00:00+00:00", arreglado_por: "Cristian" };
const update = () => consultas.flatMap((c) => c.ops).find((o) => o[0] === "update");

beforeEach(() => {
  filas = [abierto, arreglado];
  consultas = [];
});

describe("errorAbierto", () => {
  it("sin marcar, abierto; marcado, cerrado; si vuelve a pasar después de marcarlo, abierto otra vez", () => {
    expect(errorAbierto(abierto)).toBe(true);
    expect(errorAbierto(arreglado)).toBe(false);
    expect(errorAbierto({ ...arreglado, ultimo_en: "2026-11-28T11:00:00+00:00" })).toBe(true);
  });
});

describe("listarErrores", () => {
  it("por defecto solo los abiertos, del proyecto o sin proyecto; con todos, también los arreglados", async () => {
    expect((await listarErrores("p1")).map((e) => e.id)).toEqual([ID1]);
    expect(consultas[0].ops).toContainEqual(["or", ["proyecto_id.eq.p1,proyecto_id.is.null"]]);
    expect((await listarErrores("p1", true)).map((e) => e.id)).toEqual([ID1, ID2]);
  });
});

describe("Admin · marcarErroresArreglados", () => {
  it("un director no puede (ni se toca la base)", async () => {
    como("director");
    expect(await marcarErroresArreglados([ID1])).toEqual({ error: "No tienes permiso para esto." });
    expect(consultas).toHaveLength(0);
  });
  it("el CEO los marca con su nombre y la hora", async () => {
    como("ceo");
    expect(await marcarErroresArreglados([ID1])).toEqual({ marcados: 1 });
    const [cambios] = update()![1] as [{ arreglado_en: string; arreglado_por: string }];
    expect(cambios.arreglado_por).toBe("Cristian");
    expect(Date.now() - Date.parse(cambios.arreglado_en)).toBeLessThan(5000);
    expect(consultas.at(-1)!.ops).toContainEqual(["in", ["id", [ID1]]]);
  });
  it("ids que no son de este proyecto o que no existen no se marcan", async () => {
    como("ceo");
    expect(await marcarErroresArreglados(["33333333-3333-4333-8333-333333333333"])).toEqual({ marcados: 0 });
    expect(update()).toBeUndefined();
  });
});

describe("MCP · errores y marcar_errores_arreglados", () => {
  it("solo el CEO", async () => {
    como("director");
    await expect(herramientaErrores({})).rejects.toThrow("No tienes permiso para esto.");
    await expect(herramientaMarcarArreglados({ ids: [ID1] })).rejects.toThrow("No tienes permiso para esto.");
  });
  it("lista los abiertos con su estado", async () => {
    como("ceo");
    const r = await herramientaErrores({});
    expect(r.errores.map((e) => [e.id, e.estado])).toEqual([[ID1, "abierto"]]);
  });
  it("sin confirmar, solo vista previa; con confirmar, los marca como «Cristian (Claude, MCP)»", async () => {
    como("ceo");
    const previa = await herramientaMarcarArreglados({ ids: [ID1] });
    expect(previa).toMatchObject({ vistaPrevia: true });
    expect(update()).toBeUndefined();
    expect(await herramientaMarcarArreglados({ ids: [ID1], confirmar: true })).toEqual({ marcados: 1 });
    expect((update()![1] as [{ arreglado_por: string }])[0].arreglado_por).toBe("Cristian (Claude, MCP)");
  });
});
