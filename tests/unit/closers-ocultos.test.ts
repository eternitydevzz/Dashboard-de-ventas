// 1 dic 2026 (Cristian): como closers solo salen Facu, Aitzi, Nathalia Botero, Paula, José Gómez y Cristian.
import { describe, expect, it } from "vitest";
import { sinClosersOcultos } from "@/lib/closers-ocultos";
import { esCloser, type Rol } from "@/lib/tipos";

const p = (id: string, nombre: string, rol: Rol, tambien_closer = false) => ({ id, nombre, rol, tambien_closer });
const equipo = [
  p("9ba55ff5-62d8-41a1-878a-d40d14af8f62", "Facu Cepeda", "caller", true),
  p("84c5c4d0-4bf3-462f-9f0a-46c1ee023c61", "Nathalia Botero", "closer"),
  p("9bd9131a-7e91-4e6a-a821-5329fca30eec", "Thiago closer", "closer"),
  p("6a892c29-164b-4779-b121-53e3bbaa0a3e", "Natalia Iglesia", "closer"),
  p("89f80a81-094d-492c-b2fc-9618b5497731", "Estefanía Rodríguez", "caller", true),
  p("44ae3d3c-67eb-43e9-a2f9-f6b747c59731", "Yulieth Restrepo", "caller"),
];

describe("Closers ocultos", () => {
  const visto = sinClosersOcultos(equipo);
  it("como closers solo quedan los que siguen", () => expect(visto.filter(esCloser).map((g) => g.nombre)).toEqual(["Facu Cepeda", "Nathalia Botero"]));
  it("Estefanía sigue en el equipo como caller, sin «también closer»", () => expect(visto.find((g) => g.nombre === "Estefanía Rodríguez")).toMatchObject({ rol: "caller", tambien_closer: false }));
  it("los callers normales no cambian", () => expect(visto).toContainEqual(equipo[5]));
  it("no cambia la lista original", () => expect(equipo[4].tambien_closer).toBe(true));
});
