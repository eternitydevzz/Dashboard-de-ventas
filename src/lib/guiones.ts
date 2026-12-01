// Fase 6 · Guion de llamadas (Cristian, 12 oct 2026): un guion para el caller y otro para el closer, por pasos,
// cada paso con su checklist y sus pistas, y una lista de objeciones con su respuesta. Lo editan el CEO y los
// directores; mientras no pongan el suyo, sale este de ejemplo. Sin base de datos: se prueba con tests.

export type RolGuion = "caller" | "closer";
// 1 dic 2026 (Cristian): el caller tiene 3 guiones en pestañas. «webinar» y «post_webinar» solo existen para el caller.
export type TipoGuion = "biblioteca" | "webinar" | "post_webinar";
export const TIPOS_GUION: { tipo: TipoGuion; nombre: string }[] = [
  { tipo: "biblioteca", nombre: "Guion biblioteca" },
  { tipo: "webinar", nombre: "Guion webinars" },
  { tipo: "post_webinar", nombre: "Guion post webinar" },
];
export const tipoGuionValido = (v: unknown): TipoGuion => (v === "webinar" || v === "post_webinar" ? v : "biblioteca");
type PasoGuion = { id: string; titulo: string; texto: string; checklist: string[]; pistas: string[] };
type Objecion = { id: string; objecion: string; respuesta: string };
export type Guion = { pasos: PasoGuion[]; objeciones: Objecion[] };
// Lo que marcó una persona en una llamada: por paso, los índices de su checklist marcados
export type Marcas = Record<string, number[]>;

const LIMITES = { pasos: 15, checklist: 10, pistas: 8, objeciones: 30, texto: 1500, linea: 200 };

const id = (prefijo: string, i: number) => `${prefijo}${i + 1}`;

// Guiones de ejemplo (Cristian, 12 oct: «exacto, ponlo así»; los reales los carga él después)
export const GUION_EJEMPLO: Record<RolGuion, Guion> = {
  // Guion de la academia de IA (Cristian, 10 nov 2026). Las ramas «Si pregunta / Si dice…» van en objeciones.
  caller: {
    pasos: [
      { id: "p1", titulo: "Abrir la llamada", texto: `Paso 1
"¿{nombre}?"
Si hay silencio 2 segundos: "¿{nombre}?"

Paso 2
{nombre}: "Sí… ¿quién es?"
"Soy {tu nombre}."
(Silencio. Esperas a que pregunte quién.)

Paso 3
{nombre}: "¿Qué {tu nombre}?"
"{tu nombre}, de la academia de inteligencia artificial. Rellenaste un formulario para aprender de IA y generar ingresos. Cuéntame (o decime), ¿usas ChatGPT, Claude o Gemini?"`, checklist: ["Dije su nombre y esperé a que preguntara quién soy", "Le pregunté qué IA usa: ChatGPT, Claude o Gemini"], pistas: [] },
      { id: "p2", titulo: "Cualificar", texto: `"Entiendo. ¿Y hace mucho que usas [la IA que te diga]?"
"¿Y qué es lo que te gustaría aprender? ¿Qué es lo que te llama la atención de la IA?"
Si no sabe qué decir: "La mayoría viene por tres cosas: un dinero extra, dejar su trabajo o montar su propio negocio con IA. ¿Cuál es la tuya?"
"¿Y a qué te dedicas ahora mismo? ¿Más o menos cuánto sacas al mes con eso?"
Si vive en EE. UU.: "¿Cuánto te entra a la semana?"`, checklist: ["Sé qué IA usa y desde cuándo", "Sé qué quiere conseguir con la IA", "Sé a qué se dedica y cuánto gana"], pistas: [] },
      { id: "p3", titulo: "El dolor", texto: `"¿Qué no te gusta de tu situación ahora mismo?"
"¿Ganar más para qué? ¿Qué cambiaría en tu vida si ganaras más?"
"¿Y cuánto tiempo llevas así?"
"¿Ya probaste otros métodos?"`, checklist: ["Sé qué no le gusta de su situación", "Sé para qué quiere ganar más", "Sé cuánto tiempo lleva así y qué ha probado"], pistas: [] },
      { id: "p4", titulo: "La oportunidad", texto: `Si ya probó otro método: "¿Sabes por qué creo que no te funcionó [Amazon o lo que probó]? Porque llegaste tarde. Quien entró en Amazon hace diez años ganó; quien entra hoy se encuentra un mercado saturado. Con la IA todavía estás a tiempo, porque todo el mundo habla de IA, pero ¿cuántas personas conoces que hagan dinero con ella?"
"¿Sabes por qué? Porque la gente la usa mal. Si usas la IA, tienes dos caminos. El primero: usarla para hacer videítos graciosos. Y el segundo: usar la mejor herramienta de la historia para hacer dinero. ¿A ti cuál te gusta más?"`, checklist: ["Si probó otro método, le expliqué por qué no le funcionó", "Eligió el segundo camino: hacer dinero con IA"], pistas: [] },
      { id: "p5", titulo: "El filtro · Tiempo y dinero", texto: `"Perfecto. Para el segundo camino, hacer dinero con IA, hay que dedicarle tiempo. ¿Cuántas horas podrías dedicarle al día?"
"Para poder [deseo 1], [deseo 2] y [deseo 3] tienes que invertir para crear tu agencia de IA, ¿me entiendes?"
"¿Cuánto podrías invertir para [deseo 1], [deseo 2] y [deseo 3] gracias a la inteligencia artificial?"
• 200 $ o más → se agenda.
• Menos de 200 $ → Club.`, checklist: ["Sé cuántas horas al día puede dedicarle", "Sé cuánto puede invertir", "Decidí: se agenda (200 $ o más) o Club"], pistas: [] },
      { id: "p6", titulo: "Agendar · La cita", texto: `"Perfecto, pues por lo que me has contado, creo que encajas dentro de nuestra academia. Pero es importante que sepas que esto no es un curso: nosotros te damos los sistemas listos para copiar, pegar y vender. ¿Te hace sentido?"
"Nosotros te enseñamos cómo configurarlos y cómo venderlos. ¿Qué te parece?"
"Perfecto, pues ahí te envío el link para que puedas agendar tu sesión estratégica con nuestro equipo especialista en IA, para que evalúen tu caso y veamos si podemos colaborar juntos. Revisa tu WhatsApp."
(Le envías el link.)`, checklist: ["Le expliqué que no es un curso: son sistemas listos", "Le mandé el link para agendar por WhatsApp"], pistas: [] },
      { id: "p7", titulo: "Confirmar si viene con su pareja", texto: `"En caso de que el equipo vea que podemos trabajar juntos, la decisión de inversión, ¿la tomas solo tú o se lo tendrías que consultar a tu pareja?"
Si dice que lo consultaría: "Perfecto. ¿Y ella podría estar también en la reunión? Porque al ser una decisión que podría [deseo 1], [deseo 2] y [deseo 3], sería importante que ella estuviera, ¿sí?"`, checklist: ["Sé si decide solo o con su pareja", "Si lo consulta con su pareja, le pedí que venga a la reunión"], pistas: [] },
      { id: "p8", titulo: "Blindar la cita", texto: `"¿Me puedes enviar una captura por WhatsApp cuando agendes la llamada, para asegurar que todo esté correcto en nuestro sistema?"
Cuando envíe la captura: "Perfecto, pues un placer, {nombre}. Ya nuestro equipo confirmó tu llamada, nos vemos el [día]. Antes de la llamada te mando dos vídeos cortos para que veas cómo es por dentro nuestro sistema, ¿ok?"
"Perfecto, {nombre}. ¡Buen día!"`, checklist: ["Me mandó la captura de la cita agendada", "Le avisé de los dos vídeos antes de la llamada"], pistas: [] },
      // Cristian, 11 nov: cierre para quien no llega a 200 $ (paso 5 → Membresía) y para quien no llega ni a eso
      { id: "p9", titulo: "Si no cualifica · Club", texto: `"Mira, {nombre}, ahora mismo lo más inteligente para ti es empezar por el Club, 47 dólares al mes. Aprendes a tu ritmo, consigues tu primer cliente y, cuando estés listo, das el salto al programa. ¿Cómo lo ves?"

Si dice que es mucho: "Mira, esto no lo hago con todo el mundo, pero me has caído bien y te quiero ayudar. El equipo tiene un programa de 10 becas al mes para ayudar a personas que quieren pero que por x motivo no pueden, y te voy a dar 1 beca a ti…"
(Silencio.)
"Se te quedaría en $17 al mes. ¿Cómo lo ves?"

(Vendemos como sea: no se nos puede escapar.)
Si pregunta qué incluye: "Incluye toda nuestra formación, +100 módulos, 200 h de contenido para que puedas aprender de IA, construir tus primeros sistemas y así puedas acceder al programa completo cuando generes tus primeros ingresos. ¿Qué te parece?"

• Sí → manda el link por WhatsApp sin colgar.
• No → "Perfecto, {nombre}. Si cambias de idea, me escribes a este número. ¡Bendiciones!"`, checklist: [], pistas: [] },
      { id: "p10", titulo: "Si no tiene ni para el Club", texto: `"Te entiendo, {nombre}. Bueno, no te preocupes, te mando ahora por WhatsApp un vídeo de Cristian que te va a venir bien. Míralo con calma, y cuando quieras dar el paso me escribes a este número, que es el mío."
(Le envías alguna de nuestras clases.)`, checklist: [], pistas: [] },
    ],
    objeciones: [
      { id: "o1", objecion: "¿De dónde sacaste mi número?", respuesta: `"Lo dejaste tú en nuestro formulario, junto con tu email. Eres [nombre y apellidos], ¿cierto?"
Cuando diga que sí: "¿Sigues interesado en aprender a usar la IA para hacer dinero?"` },
      { id: "o2", objecion: "Ahora no puedo / estoy ocupado", respuesta: `"Te entiendo, {nombre}, pero una sola pregunta: ¿sigues queriendo aprender a ganar dinero con IA, o ya no?"
• Sí → "Perfecto. ¿Y qué IA sueles usar, ChatGPT, Claude o Gemini?"
• No → "Perfecto. Entonces, ¿no crees que la IA sea la herramienta más poderosa de la historia para generar ingresos?"` },
      { id: "o3", objecion: "De verdad no puede ahora", respuesta: `"Perfecto, {nombre}. ¿A qué hora te viene bien que te llame?"
Si dice "no sé": "¿Te queda bien a las [hora]?"
"Perfecto, a esa hora te llamo entonces. ¡Buen día!"` },
      { id: "o4", objecion: "No me interesa", respuesta: `"{nombre}, ¿no te interesa aprender a usar la IA para hacer dinero?"
• Sí → "Perfecto. ¿Y qué IA sueles usar, ChatGPT, Claude o Gemini?"
• No → "Perfecto. Entonces, ¿no crees que la IA sea la herramienta más poderosa de la historia para generar ingresos?"` },
      { id: "o5", objecion: "¿Qué sistemas?", respuesta: `"Bueno, tenemos un sistema que crea páginas web en 30 minutos. Tenemos un sistema que envía miles de emails al día para conseguir clientes. Tenemos un sistema que automatiza las conversaciones de WhatsApp para las empresas, y tenemos un montón de sistemas para poder vendérselos a los empresarios por miles de dólares. ¿Te hace sentido?"` },
    ],
  },
  closer: {
    pasos: [
      { id: "p1", titulo: "Conexión", texto: "Hola {nombre}, gracias por venir. Antes de nada, ¿cómo estás y desde dónde nos conectas?", checklist: ["Rompí el hielo", "Expliqué cómo va la llamada"], pistas: ["Lee la nota del caller y sus estrellas antes de empezar"] },
      { id: "p2", titulo: "Diagnóstico", texto: "Cuéntame tu situación ahora mismo y qué has probado hasta hoy.", checklist: ["Situación actual", "Lo que ha probado", "Por qué ahora"], pistas: ["Pregunta, no vendas todavía"] },
      { id: "p3", titulo: "Objetivo y coste de no actuar", texto: "¿Dónde quieres estar en 12 meses? ¿Qué pasa si sigues igual?", checklist: ["Objetivo con cifra", "Coste de no hacer nada"], pistas: ["Deja silencios: que lo piense"] },
      { id: "p4", titulo: "Presentación", texto: "Te cuento cómo lo hacemos y qué resultados tienen otros como tú.", checklist: ["Expliqué el programa", "Conté un caso parecido"], pistas: ["Conecta cada parte con su objetivo"] },
      { id: "p5", titulo: "Cierre", texto: "¿Ves que esto te lleva a tu objetivo? La inversión es {precio}. ¿Cómo prefieres hacerlo?", checklist: ["Di el precio", "Pregunté por la forma de pago", "Registré el resultado"], pistas: ["Tras decir el precio, calla", "Usa los links de pago de Programas"] },
    ],
    objeciones: [
      { id: "o1", objecion: "Es caro", respuesta: "Entiendo. Comparado con seguir igual 12 meses más, ¿cuánto te cuesta no hacerlo? Además hay pago en cuotas." },
      { id: "o2", objecion: "Lo tengo que hablar con mi pareja", respuesta: "Me parece bien. Si fuera solo tu decisión, ¿lo harías? ¿Qué crees que te va a preguntar?" },
      { id: "o3", objecion: "No es el momento", respuesta: "¿Qué tendría que pasar para que sea el momento? Lo que me cuentas suele empeorar si se espera." },
      { id: "o4", objecion: "Necesito pensarlo", respuesta: "Claro. ¿Qué parte quieres pensar? Mejor resolverlo ahora que me tienes aquí." },
    ],
  },
};

// Guion de webinars del caller (Cristian, 1 dic 2026: su texto, en el formato de pasos; «Cristian» → {tu nombre},
// el lead → {nombre}, los «(x)» → [día] / [su problema] / [recurso]). Sale mientras no se guarde otro en «Guiones».
export const GUION_WEBINAR: Guion = {
  pasos: [
    {
      id: "p1",
      titulo: "Abrir la llamada",
      texto: `Paso 1
"¿{nombre}?"
Si hay silencio 2 segundos: "¿{nombre}?"

Paso 2
{nombre}: "Sí… ¿quién es?"
"Soy {tu nombre}."
(Silencio. Esperas a que pregunte quién.)

Paso 3
{nombre}: "¿Qué {tu nombre}?"
"{tu nombre}, de Código Maestria. Te llamaba para hacerte un regalo, porque te registraste en nuestra Masterclass para vender Sistemas IA y crear tu agencia IA, ¿te acuerdas?"
Si dice que no: "Nada, es normal. Hace unos días te apuntaste a nuestra masterclass gratuita para aprender a vender Sistemas IA y montar tu agencia de IA, ¿te acuerdas?"
Si dice que sí: "Perfecto, tengo varios regalos distintos para ti. Para saber cuál encaja contigo, necesito conocerte un poco mejor. Cuéntame, ¿hace mucho que usas IA?"`,
      checklist: [],
      pistas: [
        "Objetivo 1: romper el hielo con el lead",
        "Objetivo 2: transmitir cercanía, que sientan que les podemos ayudar",
        "Objetivo 3: sacar sus dolores, problemas, miedos, inseguridades, deseos y objetivos",
        "Objetivo 4: aportarles valor (entregarles nuestro recurso pre-webinar)",
        "Objetivo 5: empujarlos a ver el webinar (que reserven ese día)",
      ],
    },
    {
      id: "p2",
      titulo: "Conocerle",
      texto: `"¿Eres más de ChatGPT, Gemini o Claude?"
"¿Has vendido ya servicios de IA?"
"¿Cuántos clientes tienes?"
"¿Qué es lo que más te gustaría hacer con IA?"
"¿Cuál dirías que está siendo tu reto o desafío ahora con la IA?"`,
      checklist: [],
      pistas: [],
    },
    {
      id: "p3",
      titulo: "Elegir su regalo",
      texto: `"Perfecto. Como sabrás, tenemos más de 150 agentes de IA, pero te vamos a regalar 1. Así que dime, si pudieras elegir una solución ahora mismo, ¿cuál te gustaría que te diéramos?"

Si te dice que no sabe y pregunta cuáles tenéis:
• Para conseguir clientes
• Para hacer anuncios
• Para hacer guiones de Instagram
• Para hacer webs premium en 30 min
• Para crear tu aplicación
• Para auditar tu aplicación`,
      checklist: [],
      pistas: [],
    },
    {
      id: "p4",
      titulo: "Preguntas y webinar",
      texto: `"¿Cuál sientes que ha sido tu mayor desafío hasta ahora?"
"¿Cuál es tu objetivo durante este último año?"
"¿Has hecho algún webinar anteriormente?"

"Ah, pues exactamente hablaremos de esto en el webinar del día [día]."
"No te lo puedes perder, porque ahí hablaremos de [su problema]."
(Que reserve ese día.)`,
      checklist: [],
      pistas: [],
    },
    {
      id: "p5",
      titulo: "Enviarle su regalo",
      texto: `(Teniendo en cuenta las respuestas que te ha dado.)
"Te voy a enviar [recurso]."
(También le puedes enviar a que vea los vídeos de YouTube.)`,
      checklist: [],
      pistas: [],
    },
    {
      id: "p6",
      titulo: "Grupo de WhatsApp",
      texto: `"¿Estás en el grupo de WhatsApp?"
"Tienes que estar atento, porque por ahí compartiremos toda la información."`,
      checklist: [],
      pistas: [],
    },
  ],
  // Cristian, 1 dic: «escribe tú unas propias» (aprobadas en el chat, sin prometer repetición ni precios)
  objeciones: [
    { id: "o1", objecion: "¿De dónde sacaste mi número?", respuesta: `"Lo dejaste tú al registrarte en nuestra masterclass gratuita para vender Sistemas IA. Eres [nombre y apellidos], ¿cierto?"
Cuando diga que sí: "Perfecto. Te llamaba para darte tu regalo. ¿Eres más de ChatGPT, Gemini o Claude?"` },
    { id: "o2", objecion: "Ahora no puedo / estoy ocupado", respuesta: `"Te entiendo, {nombre}, es un minuto: te llamo para darte un regalo por apuntarte a la masterclass. ¿Eres más de ChatGPT, Gemini o Claude?"
Si de verdad no puede: "Perfecto. ¿A qué hora te llamo hoy?"
Si dice que no sabe: "¿Te queda bien a las [hora]?"` },
    { id: "o3", objecion: "No me interesa", respuesta: `"{nombre}, te apuntaste para aprender a vender Sistemas IA y montar tu agencia. ¿Ya no te interesa?"
• Sí le interesa → "Perfecto. ¿Y qué IA sueles usar, ChatGPT, Gemini o Claude?"
• No → "Perfecto. Te mando por WhatsApp el canal de YouTube y el Instagram de Cristian (@cristianews.ai), por si te sirve. Y apunta el webinar del día [día], que ahí hablamos de [su problema]."` },
    { id: "o4", objecion: "Ese día no puedo ver el webinar", respuesta: `"Te entiendo, {nombre}. Por eso te llamo con tiempo: apúntalo ahora en tu calendario mientras hablamos. ¿Lo tienes?"` },
    { id: "o5", objecion: "¿Me vais a vender algo? / ¿Cuánto cuesta?", respuesta: `"La masterclass es gratuita, {nombre}. Ahí Cristian explica cómo funciona todo y tú decides si encaja contigo. Lo importante ahora es que no te la pierdas. ¿Te apunto para el día [día]?"` },
    { id: "o6", objecion: "Mándamelo por WhatsApp", respuesta: `"Claro, te lo mando ahora mismo. Para mandarte el que encaja contigo, dime una cosa: ¿cuál es tu mayor reto ahora con la IA?"` },
  ],
};

// Guion post webinar del caller (Cristian, 1 dic 2026: su texto mejorado y aprobado en el chat). Objetivo: agendar con el closer.
export const GUION_POST_WEBINAR: Guion = {
  pasos: [
    {
      id: "p1",
      titulo: "Abrir la llamada",
      texto: `Paso 1
"¿{nombre}?"
Si hay silencio 2 segundos: "¿{nombre}?"

Paso 2
"Hola, {nombre}. Soy {tu nombre}, del equipo de Maestria. Te llamo para ver si te puedo ayudar, porque vi que estuviste en la masterclass sobre IA. ¿Qué te pareció?"`,
      checklist: [],
      pistas: ["Objetivo: agendar la llamada con el closer", "Agendamos o nos cuelgan: tú no cuelgas"],
    },
    {
      id: "p2",
      titulo: "Lo que vivió en la masterclass",
      texto: `"¿Qué fue lo que más te gustó?"
"¿Y por qué eso, en tu caso?"
"¿Cuál es tu mayor desafío ahora mismo para conseguirlo?"
"¿Cuánto tiempo llevas con eso?"`,
      checklist: [],
      pistas: [],
    },
    {
      id: "p3",
      titulo: "Agendar con el equipo",
      texto: `"Perfecto, {nombre}. Por lo que me cuentas, creo que te puede ayudar mucho hablar con nuestro equipo especialista en IA, para que evalúen tu caso y veamos si podemos trabajar juntos. ¿Te parece?"
Si vive en EE. UU.: "¿En qué estado te encuentras?"
(Para cuadrar la hora de la cita.)
"Te envío ahora el link para que agendes tu sesión. Revisa tu WhatsApp."
(Le envías el link sin colgar.)`,
      checklist: [],
      pistas: [],
    },
    {
      id: "p4",
      titulo: "Blindar la cita",
      texto: `"¿Me mandas una captura por WhatsApp cuando agendes, para asegurar que todo esté correcto en nuestro sistema?"
Cuando envíe la captura: "Perfecto, {nombre}. Nos vemos el [día]. ¡Buen día!"`,
      checklist: [],
      pistas: [],
    },
    {
      id: "p5",
      titulo: "Si no contesta · Mensaje de WhatsApp",
      texto: `"Hola {nombre}, soy {tu nombre}, del equipo de Cristian. ¿Cuándo te puedo llamar?"`,
      checklist: [],
      pistas: [],
    },
    {
      id: "p6",
      titulo: "Si no quiere agendar ahora",
      texto: `"Te entiendo, {nombre}. Te mando por WhatsApp una clase de Cristian, su YouTube y su Instagram (@cristianews.ai). ¿Cuándo te vuelvo a llamar para ver cómo lo llevas?"`,
      checklist: [],
      pistas: [],
    },
  ],
  objeciones: [
    { id: "o1", objecion: "No me dio tiempo a ver la masterclass", respuesta: `"No pasa nada, {nombre}. ¿Qué te llevó a apuntarte? ¿Qué te gustaría conseguir con la IA?"
(Sigues con el paso 2.)` },
    { id: "o2", objecion: "Ahora no puedo", respuesta: `"Perfecto. ¿A qué hora te llamo hoy?"` },
  ],
};

// El guion de base de cada pestaña del caller (sale mientras no se guarde otro en «Guiones»)
export const GUION_BASE: Record<Exclude<TipoGuion, "biblioteca">, Guion> = { webinar: GUION_WEBINAR, post_webinar: GUION_POST_WEBINAR };

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const lineas = (v: unknown, max: number) => (Array.isArray(v) ? v.map((x) => texto(x, LIMITES.linea)).filter(Boolean).slice(0, max) : []);

// Limpia un guion que llega de la base o del editor: recorta, quita vacíos y pone ids únicos
export function guionValido(v: unknown): Guion | null {
  if (!v || typeof v !== "object") return null;
  const g = v as { pasos?: unknown; objeciones?: unknown };
  const pasos = (Array.isArray(g.pasos) ? g.pasos : [])
    .map((p) => p as Record<string, unknown>)
    .map((p) => ({ titulo: texto(p?.titulo, 80), texto: texto(p?.texto, LIMITES.texto), checklist: lineas(p?.checklist, LIMITES.checklist), pistas: lineas(p?.pistas, LIMITES.pistas) }))
    .filter((p) => p.titulo)
    .slice(0, LIMITES.pasos)
    .map((p, i) => ({ id: id("p", i), ...p }));
  const objeciones = (Array.isArray(g.objeciones) ? g.objeciones : [])
    .map((o) => o as Record<string, unknown>)
    .map((o) => ({ objecion: texto(o?.objecion, LIMITES.linea), respuesta: texto(o?.respuesta, LIMITES.texto) }))
    .filter((o) => o.objecion && o.respuesta)
    .slice(0, LIMITES.objeciones)
    .map((o, i) => ({ id: id("o", i), ...o }));
  if (!pasos.length) return null;
  return { pasos, objeciones };
}

// Cuántos puntos de la checklist marcó (y de cuántos), solo con los pasos que existen en el guion
export function resumenMarcas(guion: Guion, marcas: Marcas) {
  let hechos = 0;
  let total = 0;
  for (const p of guion.pasos) {
    total += p.checklist.length;
    hechos += new Set((marcas[p.id] ?? []).filter((i) => Number.isInteger(i) && i >= 0 && i < p.checklist.length)).size;
  }
  return { hechos, total };
}

// Para leer el guion con aire (Cristian, 10 nov): bloques separados por una línea en blanco y, en cada línea, qué es.
// titulo «Paso 2» · nota «(Silencio…)» · si «Si dice X: "…"» (etiqueta + frase) · punto «• …» · lead «Lorena: "…"» · frase
type LineaGuion = { tipo: "titulo" | "nota" | "si" | "punto" | "lead" | "frase"; texto: string; etiqueta?: string };
export function bloquesGuion(texto: string): LineaGuion[][] {
  return texto
    .split(/\n\s*\n/)
    .map((b) => b.split("\n").map((l) => l.trim()).filter(Boolean).map(tipoLinea))
    .filter((b) => b.length);
}
function tipoLinea(l: string): LineaGuion {
  if (/^Paso \d+(\s*·.*)?$/i.test(l)) return { tipo: "titulo", texto: l };
  if (/^\(.*\)$/.test(l)) return { tipo: "nota", texto: l.slice(1, -1) };
  if (/^[•*-]\s/.test(l)) return { tipo: "punto", texto: l.replace(/^[•*-]\s+/, "") };
  const conEtiqueta = l.match(/^([^"]{1,80}?):\s+(".*)$/); // «algo: "frase"»
  if (conEtiqueta) {
    const [, etiqueta, frase] = conEtiqueta;
    return { tipo: /^(si|cuando)\b/i.test(etiqueta) ? "si" : "lead", etiqueta, texto: frase };
  }
  if (/^(si|cuando)\b[^"]*:$/i.test(l)) return { tipo: "si", etiqueta: l.slice(0, -1), texto: "" };
  return { tipo: "frase", texto: l };
}

// «{nombre}» y compañía del texto del guion, con los datos del lead
export function rellenar(textoGuion: string, datos: Record<string, string | null | undefined>) {
  return textoGuion.replace(/\{(\w[\w ]*)\}/g, (todo, clave: string) => datos[clave.trim()] || todo);
}
