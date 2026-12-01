// C11 (plan Callers, 7 nov 2026; decisiones de Cristian): los estados del caller = las 12 columnas del pipeline
// «Callers», en su orden. Sin «No contesta» (pasó a «Seguimiento», migración 20261107150200). 10 nov: fuera «Llamado»
// (sus leads volvieron a «Leads») y vuelve «Link enviado» antes de «Agendado» (migración 20261110120000). «Llamar luego» guarda cuándo (opcional, solo se muestra; 10 nov), sin aviso de vencidos ni vuelta
// sola a la cola. 16 nov (N1): fuera «No responde» (sus leads volvieron a «Leads»; migración 20261119100000).
export const ESTADOS_CALLER = [
  { v: "nuevo", t: "Leads", color: "#64748b" },
  { v: "wsp_enviado", t: "Wsp enviado", color: "#15924a" },
  // Cristian, 1 dic: temperatura de los leads de lanzamiento (☆), solo en la vista «Lanzamientos» (migración 20261201140000)
  { v: "frio", t: "Frío", color: "#5b8def" },
  { v: "curioso", t: "Curioso", color: "#9b6bdb" },
  { v: "interesado", t: "Interesado", color: "#d9930d" },
  { v: "oportunidad", t: "Oportunidad", color: "#e0457b" },
  { v: "no_interesa", t: "No interesa", color: "#d0303f" },
  { v: "seguimiento", t: "Seguimiento", color: "#c98a12" },
  { v: "llamar_luego", t: "Llamar luego", color: "#c46a08" },
  { v: "link_enviado", t: "Link enviado", color: "#0d9488" },
  { v: "agendado", t: "Agendado", color: "#3f6ee6" },
  { v: "confirma_agenda", t: "Confirma Agenda", color: "#0891b2" },
  { v: "reagendado", t: "Reagendado", color: "#7c4ddb" },
  { v: "descartado", t: "Descartado", color: "var(--estado-descartado)" },
  { v: "vendido", t: "Cerrados", color: "#16a34a" },
] as const;
export type EstadoCaller = (typeof ESTADOS_CALLER)[number]["v"];

// Los 8 botones de «¿Cómo ha ido?» (7c.1; 16 nov: sin «No responde», migración 20261119100000). «Leads» es la entrada, «Reagendado» lo pone GHL y «Cerrados» el closer.
// 10 nov: «Link de agenda» (estado «Link enviado») ocupa el sitio de «Llamado».
export const BOTONES_RESULTADO = ["link_enviado", "wsp_enviado", "no_interesa", "seguimiento", "llamar_luego", "agendado", "confirma_agenda", "descartado"] as const;
export type BotonResultado = (typeof BOTONES_RESULTADO)[number];

// Cristian, 1 dic: la cola tiene dos vistas. «Evergreen» = leads sin ☆ con las columnas de siempre; «Lanzamientos» = los ☆.
export const TEMPERATURAS = ["frio", "curioso", "interesado", "oportunidad"] as const;
export const COLUMNAS_EVERGREEN: readonly EstadoCaller[] = ["nuevo", "wsp_enviado", "no_interesa", "seguimiento", "llamar_luego", "link_enviado", "agendado", "confirma_agenda", "reagendado", "descartado", "vendido"];
export const COLUMNAS_LANZAMIENTO: readonly EstadoCaller[] = ["nuevo", "wsp_enviado", ...TEMPERATURAS, "no_interesa", "link_enviado", "agendado", "reagendado", "vendido"];
// Botones de los ☆, en el orden de Cristian. «agendar_manual» no es un estado: el caller elige closer y hora libre (acaba en «Agendado»).
export const BOTONES_LANZAMIENTO = ["wsp_enviado", ...TEMPERATURAS, "no_interesa", "agendado", "link_enviado", "agendar_manual"] as const;
export const columnasDe = (lanzamiento: boolean | null | undefined) => (lanzamiento ? COLUMNAS_LANZAMIENTO : COLUMNAS_EVERGREEN);

// Punto 16: «contacto» = el lead avanzó (hablaste con él). «No responde» (historial) no cuenta. Desde el 10 nov «Wsp enviado» y
// «Link de agenda» apuntan una llamada y sí cuentan (ver esContacto).
export const AVANZAN: ReadonlySet<string> = new Set(["frio", "curioso", "interesado", "oportunidad", "no_interesa", "seguimiento", "llamar_luego", "agendado", "confirma_agenda", "reagendado", "vendido"]);
// Estrellas de cómo fue la llamada (2 a 5), como hoy (Cristian, 7 nov). Se copian a la cita del closer.
export const CON_ESTRELLAS: ReadonlySet<string> = new Set(["frio", "curioso", "interesado", "oportunidad", "llamar_luego", "no_interesa", "seguimiento", "agendado"]);

// Una actividad del historial ¿es un contacto? Desde el 7 nov los botones apuntan «cambio_etapa» con el estado nuevo;
// antes, «llamada» con su resultado (todo menos «no_contesta» era contestar).
export function esContacto(a: { tipo: string; resultado: string | null }) {
  if (a.tipo === "cambio_etapa") return !!a.resultado && AVANZAN.has(a.resultado);
  if (a.tipo === "cita") return a.resultado === "agendada"; // «Agendado» con su botón (agendarCita)
  if (a.tipo === "llamada") return !!a.resultado && a.resultado !== "no_contesta" && a.resultado !== "llamado";
  return false;
}

const VIEJOS: Record<string, string> = { no_contesta: "No contesta", llamado: "Llamado", no_responde: "No responde" }; // historial de antes
export const ETIQUETA_ESTADO: Record<string, string> = { ...VIEJOS, ...Object.fromEntries(ESTADOS_CALLER.map((e) => [e.v, e.t])) };
export const etiquetaEstado = (v: string) => ETIQUETA_ESTADO[v] ?? v;
export const colorEstado = (v: string) => ESTADOS_CALLER.find((e) => e.v === v)?.color ?? "#64748b";
