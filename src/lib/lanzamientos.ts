// Cristian, 2 dic 2026: KPIs → «Lanzamientos». Cálculos de los leads ☆ (webinars de ads y lanzamientos, este y los
// futuros). Sin "server-only": se calcula en el navegador con los mismos datos que «Leads» (lib/leads-vista.ts).
import type { LeadVista, PipelineVista } from "@/lib/leads-vista";
import { ganaMas2000 } from "@/lib/prioridad";
import { TEMPERATURAS } from "@/lib/estados-caller";

// Mismo criterio que la base (es_pipeline_lanzamiento, migración 20261201100000)
export const esPipelineLanzamiento = (nombre: string) => /webinar ads|lanzamiento/i.test(nombre);

// Cada pregunta del webinar llega con dos nombres (el formulario y GHL). Las que no se reconocen salen con su texto.
const CONOCIDAS: { clave: string; titulo: string; es: (p: string) => boolean }[] = [
  { clave: "situacion", titulo: "Situación", es: (p) => p.includes("situación") || p.includes("situacion") },
  { clave: "ingresos", titulo: "Ingresos al mes", es: (p) => p.includes("ingresos") || p.includes("generas al mes") },
  { clave: "ia", titulo: "Relación con la IA", es: (p) => p.includes("relacion ia") || p.includes("relación ia") || p.includes("usas hoy el ai") || p.includes("usas hoy la ia") },
];
const IGNORAR = new Set(["event_id"]);

export function preguntaDe(pregunta: string): { clave: string; titulo: string } | null {
  const p = pregunta.trim().toLowerCase();
  if (!p || IGNORAR.has(p)) return null;
  const c = CONOCIDAS.find((x) => x.es(p));
  return c ? { clave: c.clave, titulo: c.titulo } : { clave: p, titulo: pregunta.trim() };
}

// Respuestas de un lead, una por pregunta (la primera con texto)
export function respuestasDe(l: Pick<LeadVista, "respuestas">) {
  const m = new Map<string, { titulo: string; r: string }>();
  for (const x of l.respuestas) {
    const q = preguntaDe(x.pregunta);
    if (q && x.respuesta?.trim() && !m.has(q.clave)) m.set(q.clave, { titulo: q.titulo, r: x.respuesta.trim() });
  }
  return m;
}

// Ingresos en € (España) o en $ (USA): cada mercado con sus tramos, tal cual (Cristian, 2 dic)
export const monedaDe = (respuesta: string) => (respuesta.includes("€") ? "€" : "$");

export type Reparto = { titulo: string; total: number; filas: { t: string; n: number }[] };

// El formulario de los elegidos: una tabla por pregunta (ingresos, una por moneda), de más a menos respuestas
export function resumenFormulario(leads: Pick<LeadVista, "respuestas">[]): Reparto[] {
  // Cristian, 2 dic: las respuestas que solo cambian en mayúsculas («Freelance / self-employed» y «… Self-employed») van
  // juntas, con el texto de la que llegó primero
  const tablas = new Map<string, { titulo: string; cuenta: Map<string, number>; texto: Map<string, string> }>();
  for (const l of leads) {
    for (const [clave, { titulo, r }] of respuestasDe(l)) {
      const ing = clave === "ingresos";
      const k = ing ? `ingresos ${monedaDe(r)}` : clave;
      if (!tablas.has(k)) tablas.set(k, { titulo: ing ? `${titulo} (${monedaDe(r) === "€" ? "España, €" : "USA, $"})` : titulo, cuenta: new Map(), texto: new Map() });
      const { cuenta, texto } = tablas.get(k)!;
      const igual = r.toLocaleLowerCase("es");
      if (!texto.has(igual)) texto.set(igual, r);
      const t = texto.get(igual)!;
      cuenta.set(t, (cuenta.get(t) ?? 0) + 1);
    }
  }
  const orden = (k: string) => (k === "situacion" ? 0 : k.startsWith("ingresos") ? 1 : k === "ia" ? 2 : 3);
  return [...tablas.entries()]
    .map(([k, t]) => ({ k, titulo: t.titulo, total: [...t.cuenta.values()].reduce((s, n) => s + n, 0), filas: [...t.cuenta].map(([tx, n]) => ({ t: tx, n })).sort((a, b) => b.n - a.n) }))
    .sort((a, b) => orden(a.k) - orden(b.k) || b.total - a.total)
    .map(({ titulo, total, filas }) => ({ titulo, total, filas }));
}

// Columna del lead en un pipeline: la principal o la de su 🔗
export const columnaEn = (l: Pick<LeadVista, "pipelineId" | "etapaId" | "tarjetas">, pipelineId: string) =>
  l.pipelineId === pipelineId ? l.etapaId : l.tarjetas.find((t) => t.pipelineId === pipelineId)?.etapaId ?? null;

// Las tarjetas de arriba
export function cifrasLanzamiento(leads: LeadVista[], pipelines: PipelineVista[], etapas: { id: string; nombre: string; pipeline_id: string }[]) {
  const deLanzamiento = pipelines.filter((p) => esPipelineLanzamiento(p.nombre)).map((p) => p.id);
  const clases = new Set(etapas.filter((e) => deLanzamiento.includes(e.pipeline_id) && /clase/i.test(e.nombre)).map((e) => e.id));
  const conIngresos = leads.filter((l) => respuestasDe(l).has("ingresos"));
  const n = (f: (l: LeadVista) => boolean) => leads.filter(f).length;
  return {
    asistenClase: n((l) => deLanzamiento.some((p) => clases.has(columnaEn(l, p) ?? ""))),
    ingresosAltos: { n: conIngresos.filter((l) => ganaMas2000(l.respuestas)).length, de: conIngresos.length },
    temperatura: Object.fromEntries(TEMPERATURAS.map((t) => [t, n((l) => l.estado === t)])) as Record<(typeof TEMPERATURAS)[number], number>,
  };
}
