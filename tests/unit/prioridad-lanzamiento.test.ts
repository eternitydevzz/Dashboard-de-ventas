// 1 dic 2026 (Cristian): «todos los de webinar o lanzamiento, prioridad A» → solo los ☆ (leads.lanzamiento).
import { describe, expect, it } from "vitest";
import { colaCaller } from "@/lib/cola";
import { nivel } from "@/lib/prioridad";

const lead = (id: string, lanzamiento: boolean, respuestas: { pregunta: string; respuesta: string }[] = []) => ({ id, estado_caller: "nuevo" as const, creado_en: "2026-12-01T10:00:00Z", respuestas, lanzamiento });
// Formulario real de «2. Webinar Ads ESPAÑA» (Enrique, 1 dic): no trae ninguna pregunta que puntúe
const webinar = [{ pregunta: "Ingresos mensuales", respuesta: "$2,000 - $5,000" }, { pregunta: "Relacion IA", respuesta: "Uso Claude / ChatGPT de vez en cuando" }];
const muyBueno = [{ pregunta: "¿Puedes invertir?", respuesta: "Sí" }, { pregunta: "¿Cuándo quieres empezar?", respuesta: "Ya mismo" }, { pregunta: "Tiempo", respuesta: "Más de 20 h" }];

describe("Prioridad de los leads ☆", () => {
  const cola = colaCaller([lead("estrella", true, webinar), lead("normal", false, webinar), lead("estrella-alta", true, muyBueno)], "todos");
  const de = (id: string) => cola.find((l) => l.id === id)!;

  it("un ☆ sin respuestas que puntúen sale A", () => expect(nivel(de("estrella").puntos).texto).toBe("Prioridad A"));
  it("el mismo formulario sin ☆ no cambia", () => expect(nivel(de("normal").puntos).texto).toBe("Prioridad C"));
  it("un ☆ que ya tenía más puntos se queda con los suyos", () => expect(de("estrella-alta").puntos).toBe(80));
});
