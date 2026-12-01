// 1 dic 2026 (Cristian): los links de «Regalos» del guion, exactos y por equipo.
import { describe, expect, it } from "vitest";
import { regalosPara } from "@/lib/regalos";

describe("Regalos del guion", () => {
  it("el equipo de España ve solo los suyos: 7 regalos y su grupo", () => {
    const [g, ...resto] = regalosPara("es", false);
    expect(resto).toEqual([]);
    expect(g.titulo).toBe("España");
    expect(g.regalos.map((r) => r.url)).toEqual([
      ...[1, 2, 3, 4, 5, 6, 7].map((n) => `https://clase.codigomaestria.com/regalo-esp-${n}`),
      "https://chat.whatsapp.com/BxvlRB444imEHSdGqWnP5p",
      "https://drive.google.com/drive/folders/115wxjVGImY7hOw4aXpiyeIcFCuO5soOc",
    ]);
  });

  it("el equipo de USA ve solo los suyos: 7 regalos y su grupo", () => {
    const [g, ...resto] = regalosPara("latam", false);
    expect(resto).toEqual([]);
    expect(g.titulo).toBe("USA");
    expect(g.regalos.map((r) => r.url)).toEqual([
      ...[1, 2, 3, 4, 5, 6, 7].map((n) => `https://clase.codigomaestria.com/regalo-usa-${n}`),
      "https://chat.whatsapp.com/E4QoYZS6TA20fgTFUobR2F",
      "https://drive.google.com/drive/folders/115wxjVGImY7hOw4aXpiyeIcFCuO5soOc",
    ]);
  });

  it("«Videos» va al final de cada lista y solo se puede abrir (sin copiar); el resto, con copiar", () => {
    for (const g of regalosPara(null, false)) {
      const ultimo = g.regalos[g.regalos.length - 1];
      expect(ultimo).toMatchObject({ nombre: "Videos", soloAbrir: true });
      expect(g.regalos.slice(0, -1).every((r) => !r.soloAbrir)).toBe(true);
    }
  });

  it("los jefes y quien no eligió equipo ven los dos", () => {
    expect(regalosPara("es", true).map((g) => g.titulo)).toEqual(["España", "USA"]);
    expect(regalosPara(null, false).map((g) => g.titulo)).toEqual(["España", "USA"]);
  });
});
