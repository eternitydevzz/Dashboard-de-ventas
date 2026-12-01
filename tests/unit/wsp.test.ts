// 1 dic 2026 (Cristian): el mensaje que sale escrito al abrir WhatsApp desde la app.
import { describe, expect, it } from "vitest";
import { enlaceWsp, mensajeWsp } from "@/lib/wsp";

describe("Mensaje de WhatsApp por defecto", () => {
  it("con los primeros nombres del lead y de quien llama", () => {
    expect(mensajeWsp("Agata Mistretta", "Paula Gamba")).toBe("Hola Agata soy Paula, de Código Maestria!");
  });

  it("sin nombre del lead, sigue saludando; sin nombre de quien llama, sin mensaje", () => {
    expect(mensajeWsp("", "Paula")).toBe("Hola soy Paula, de Código Maestria!");
    expect(mensajeWsp("Agata", "")).toBe("");
  });

  it("el enlace: teléfono solo con dígitos y el mensaje codificado", () => {
    const url = enlaceWsp("+1 (786) 488-8842", "Agata", "Paula");
    expect(url).toBe("https://wa.me/17864888842?text=" + encodeURIComponent("Hola Agata soy Paula, de Código Maestria!"));
    expect(decodeURIComponent(new URL(url).searchParams.get("text") ?? "")).toBe("Hola Agata soy Paula, de Código Maestria!");
    expect(enlaceWsp(null, "Agata", "Paula")).toBe("");
  });
});
