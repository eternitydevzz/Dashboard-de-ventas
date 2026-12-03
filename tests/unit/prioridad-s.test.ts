// 3 dic 2026 (Cristian): «Prioridad S» (de Seguimiento) = ya tuvo cita y no compró; va antes que la A.
import { describe, expect, it } from "vitest";
import { colaCaller, ordenarCola } from "@/lib/cola";
import { nivel } from "@/lib/prioridad";

const muyBueno = [{ pregunta: "¿Puedes invertir?", respuesta: "Sí" }, { pregunta: "¿Cuándo quieres empezar?", respuesta: "Ya mismo" }, { pregunta: "Tiempo", respuesta: "Más de 20 h" }];
const lead = (id: string, respuestas: { pregunta: string; respuesta: string }[] = []) => ({ id, nombre: id, apellido: "", pais: "ES", estado_caller: "nuevo" as const, creado_en: "2026-12-01T10:00:00Z", respuestas });

describe("Prioridad S", () => {
  const cola = colaCaller([lead("a", muyBueno), lead("s"), lead("c")], "todos", null, new Set(["s"]));
  const de = (id: string) => cola.find((l) => l.id === id)!;

  it("el lead con cita y sin venta sale S", () => expect(nivel(de("s").puntos, de("s").s).texto).toBe("Prioridad S"));
  it("los demás siguen con su letra", () => {
    expect(nivel(de("a").puntos, de("a").s).texto).toBe("Prioridad A");
    expect(nivel(de("c").puntos, de("c").s).texto).toBe("Prioridad C");
  });
  it("al ordenar por prioridad, la S va antes que la A", () => {
    expect(ordenarCola(cola, { campo: "prio", dir: 1 }).map((l) => l.id)).toEqual(["s", "a", "c"]);
  });
  it("sin lista de S, nadie sale S", () => expect(colaCaller([lead("s")], "todos").every((l) => !l.s)).toBe(true));
});
