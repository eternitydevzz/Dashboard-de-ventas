// 1 dic 2026 (Cristian): «todos los de webinar o lanzamiento, prioridad A» → solo los ☆ (leads.lanzamiento).
import { describe, expect, it } from "vitest";
import { colaCaller } from "@/lib/cola";
import { ganaMas2000, nivel } from "@/lib/prioridad";

const lead = (id: string, lanzamiento: boolean, respuestas: { pregunta: string; respuesta: string }[] = []) => ({ id, estado_caller: "nuevo" as const, creado_en: "2026-12-01T10:00:00Z", respuestas, lanzamiento });
// Formulario real de «2. Webinar Ads ESPAÑA» (Enrique, 1 dic): no trae ninguna pregunta que puntúe
const webinar = [{ pregunta: "Ingresos mensuales", respuesta: "$2,000 - $5,000" }, { pregunta: "Relacion IA", respuesta: "Uso Claude / ChatGPT de vez en cuando" }];
const muyBueno = [{ pregunta: "¿Puedes invertir?", respuesta: "Sí" }, { pregunta: "¿Cuándo quieres empezar?", respuesta: "Ya mismo" }, { pregunta: "Tiempo", respuesta: "Más de 20 h" }];

describe("Prioridad de los leads ☆", () => {
  const cola = colaCaller([lead("estrella", true, webinar), lead("normal", false, webinar), lead("estrella-alta", true, muyBueno)], "todos");
  const de = (id: string) => cola.find((l) => l.id === id)!;

  it("un ☆ sin respuestas que puntúen sale A", () => expect(nivel(de("estrella").puntos).texto).toBe("Prioridad A"));
  it("sin ☆ pero gana $2,000 - $5,000 al mes: también A", () => expect(nivel(de("normal").puntos).texto).toBe("Prioridad A"));
  it("un ☆ que ya tenía más puntos se queda con los suyos", () => expect(de("estrella-alta").puntos).toBe(80));
});

describe("Ingresos de $2,000 o más (sin ☆)", () => {
  const r = (pregunta: string, respuesta: string) => ganaMas2000([{ pregunta, respuesta }]);
  it("cuenta $2,000 o más", () => {
    expect(r("Ingresos mensuales", "$2,000 - $5,000")).toBe(true);
    expect(r("¿Cuánto generas al mes ahora mismo?", "Más de $10,000")).toBe(true);
  });
  it("no cuenta menos de $2,000 ni otras preguntas", () => {
    expect(r("Ingresos mensuales", "Menos de $2,000")).toBe(false);
    expect(r("¿Qué quieres lograr en los próximos 90 días?", "Llegar a $5,000 al mes")).toBe(false);
    expect(r("Ingresos mensuales", "")).toBe(false);
  });
  it("un lead sin ☆ con «Menos de $2,000» no sube", () => {
    const [l] = colaCaller([lead("bajo", false, [{ pregunta: "Ingresos mensuales", respuesta: "Menos de $2,000" }])], "todos");
    expect(nivel(l.puntos).texto).toBe("Prioridad C");
  });
});
