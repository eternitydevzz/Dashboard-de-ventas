// Cristian, 3 dic 2026: «Buscar en GHL» (Admin → Integraciones GHL): usuarios y calendarios con su id.
import { describe, expect, it } from "vitest";
import { calendariosGhl, usuariosGhl } from "@/lib/ghl";

const responde = (cuerpo: unknown, status = 200) => (async (url: string) => {
  pedidas.push(url);
  return new Response(JSON.stringify(cuerpo), { status });
}) as unknown as typeof fetch;
let pedidas: string[] = [];

describe("Buscar en GHL", () => {
  it("usuarios: nombre (o nombre y apellido), email e id", async () => {
    pedidas = [];
    const u = await usuariosGhl({ token: "t", locationId: "loc1", fetchImpl: responde({ users: [{ id: "u1", name: "Nathalia Botero", email: "n@x.test" }, { id: "u2", firstName: "Ana", lastName: "Gil" }, { name: "sin id" }] }) });
    expect(u).toEqual([{ id: "u1", nombre: "Nathalia Botero", email: "n@x.test" }, { id: "u2", nombre: "Ana Gil", email: null }]);
    expect(pedidas[0]).toContain("/users/?locationId=loc1");
  });
  it("calendarios: nombre, id y sus usuarios", async () => {
    const c = await calendariosGhl({ token: "t", locationId: "loc1", fetchImpl: responde({ calendars: [{ id: "c1", name: "Calendario Nathalia", teamMembers: [{ userId: "u1" }] }] }) });
    expect(c).toEqual([{ id: "c1", nombre: "Calendario Nathalia", usuarios: ["u1"] }]);
  });
  it("sin permiso, un error claro (sin enseñar el token)", async () => {
    await expect(usuariosGhl({ token: "pit-secreto", locationId: "loc1", fetchImpl: responde({ message: "Unauthorized" }, 401) })).rejects.toThrow(/no acepta el token/);
  });
});

describe("Copiar calendario en GHL", () => {
  it("copia los ajustes, cambia nombre, slug y miembro, y quita lo que GHL no acepta", async () => {
    const cuerpos: Record<string, unknown>[] = [];
    let n = 0;
    const f = (async (url: string, init?: RequestInit) => {
      if (!init?.method) return new Response(JSON.stringify({ calendar: { id: "orig", name: "0. Calendar Paula", slug: "paula", slotDuration: 30, isActive: true, openHours: [{}], formSubmitRedirectURL: null, teamMembers: [{ userId: "paula", priority: 0.5, isPrimary: true }] } }));
      cuerpos.push(JSON.parse(String(init.body)));
      const r = [
        { message: ["property isActive should not exist"] },
        { message: ["openHours.must be a valid day of week", "openHours.daysOfTheWeek must be an array"] },
        { message: ["formSubmitRedirectURL must be a string."] },
      ][n++];
      return r ? new Response(JSON.stringify(r), { status: 422 }) : new Response(JSON.stringify({ calendar: { id: "nuevo" } }), { status: 201 });
    }) as unknown as typeof fetch;
    const { copiarCalendarioGhl } = await import("@/lib/ghl");
    expect(await copiarCalendarioGhl({ token: "t", locationId: "loc", origenId: "orig", nombre: "0. Calendar Nathalia", usuarioId: "nath", fetchImpl: f })).toBe("nuevo");
    const ultimo = cuerpos.at(-1)!;
    expect(ultimo).toMatchObject({ name: "0. Calendar Nathalia", slotDuration: 30, locationId: "loc", teamMembers: [{ userId: "nath", priority: 0.5, isPrimary: true }] });
    expect(ultimo).not.toHaveProperty("id");
    expect(ultimo).not.toHaveProperty("isActive");
    expect(ultimo).not.toHaveProperty("openHours");
    expect(ultimo.formSubmitRedirectURL).toBe(""); // GHL lo exige como texto aunque venga vacío
    expect(String(ultimo.slug)).toMatch(/^0-calendar-nathalia-/);
  });
});
