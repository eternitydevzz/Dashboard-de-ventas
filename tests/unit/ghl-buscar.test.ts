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
