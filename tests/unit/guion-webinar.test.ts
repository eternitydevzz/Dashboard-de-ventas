// 1 dic 2026 (Cristian): segundo guion del caller, «Webinars». Tiene que pasar la validación tal cual
// (si no, al guardarlo en «Guiones» se recortaría) y sus ramas «Si dice…» tienen que leerse como tales.
import { describe, expect, it } from "vitest";
import { GUION_POST_WEBINAR, GUION_WEBINAR, bloquesGuion, guionValido, rellenar, tipoGuionValido } from "@/lib/guiones";

describe("Guion de webinars", () => {
  it("los dos (webinars y post webinar) pasan la validación sin perder nada", () => {
    expect(guionValido(GUION_WEBINAR)).toEqual(GUION_WEBINAR);
    expect(guionValido(GUION_POST_WEBINAR)).toEqual(GUION_POST_WEBINAR);
    expect(GUION_WEBINAR.objeciones).toHaveLength(6);
    expect(GUION_POST_WEBINAR.objeciones).toHaveLength(2);
  });

  it("ningún texto deja huecos sin rellenar ni dice «Cristian» como quien llama", () => {
    for (const g of [GUION_WEBINAR, GUION_POST_WEBINAR]) {
      const todo = [...g.pasos.map((p) => p.texto), ...g.objeciones.map((o) => o.respuesta)].map((t) => rellenar(t, { nombre: "Ana", "tu nombre": "Paula" })).join("\n");
      expect(todo).not.toMatch(/\{/);
      expect(todo).not.toMatch(/Soy Cristian/);
    }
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

  it("el tipo de la dirección: solo «webinar», «post_webinar» o «biblioteca»", () => {
    expect(tipoGuionValido("webinar")).toBe("webinar");
    expect(tipoGuionValido("post_webinar")).toBe("post_webinar");
    expect(tipoGuionValido("otro")).toBe("biblioteca");
    expect(tipoGuionValido(undefined)).toBe("biblioteca");
  });
});
