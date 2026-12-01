// 1 dic 2026 (Cristian): segundo guion del caller, «Webinars». Tiene que pasar la validación tal cual
// (si no, al guardarlo en «Guiones» se recortaría) y sus ramas «Si dice…» tienen que leerse como tales.
import { describe, expect, it } from "vitest";
import { GUION_WEBINAR, bloquesGuion, guionValido, rellenar, tipoGuionValido } from "@/lib/guiones";

describe("Guion de webinars", () => {
  it("pasa la validación sin perder nada", () => {
    expect(guionValido(GUION_WEBINAR)).toEqual(GUION_WEBINAR);
  });

  it("las ramas «Si dice…» y la lista de regalos se leen bien", () => {
    const lineas = GUION_WEBINAR.pasos.flatMap((p) => bloquesGuion(p.texto).flat());
    expect(lineas.filter((l) => l.tipo === "si").map((l) => l.etiqueta)).toEqual([
      "Si hay silencio 2 segundos",
      "Si dice que no",
      "Si dice que sí",
      "Si te dice que no sabe y pregunta cuáles tenéis",
    ]);
    expect(lineas.filter((l) => l.tipo === "punto")).toHaveLength(6);
  });

  it("dice el nombre de quien llama, no «Cristian»", () => {
    const texto = rellenar(GUION_WEBINAR.pasos[0].texto, { nombre: "Ana", "tu nombre": "Paula" });
    expect(texto).toContain("Paula, de Código Maestria");
    expect(texto).not.toContain("{");
  });

  it("el tipo de la dirección: solo «webinar» o «biblioteca»", () => {
    expect(tipoGuionValido("webinar")).toBe("webinar");
    expect(tipoGuionValido("otro")).toBe("biblioteca");
    expect(tipoGuionValido(undefined)).toBe("biblioteca");
  });
});
