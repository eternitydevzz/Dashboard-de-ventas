"use client";

import { useMemo, useState } from "react";
import { CalendarCheck, Eye, Flame, GraduationCap, PhoneCall, Search, ShoppingCart, Snowflake, Target, UserX, Users, Wallet, type LucideIcon } from "lucide-react";
import type { ConError } from "@/lib/resultado";
import { descompactarLeads, type LeadVista } from "@/lib/leads-vista";
import type { LeadsCompactos } from "@/lib/leads-vista";
import { cifras, compararFuentes, embudo, filtrarLeads, filtrarSinFuente, paisDe, repartir, serieLeads } from "@/lib/leads-cifras";
import { ETIQUETA_ESTADO_CALLER, SIN_PAIS, nombrePais, pct } from "@/lib/formato";
import { COLUMNAS_LANZAMIENTO, colorEstado, etiquetaEstado } from "@/lib/estados-caller";
import { cifrasLanzamiento, columnaEn, esPipelineLanzamiento, respuestasDe, resumenFormulario } from "@/lib/lanzamientos";
import { Kpi, Seccion } from "@/components/ui";
import { Desplegable } from "@/components/eleccion";
import { EstrellaLanzamiento } from "@/components/estrellas";
import { PopupLead } from "@/components/popup-lead";
import { MapaPaises } from "@/components/mapa-paises";
import { EmbudoVidrio } from "@/components/embudo-vidrio";
import { GraficoLeads } from "@/components/grafico-leads";
import { AnilloPartes } from "@/components/anillo-partes";
import { PREFIJO_ETIQUETA } from "@/lib/canal";
import { DETALLE_PASO } from "./leads";
import { AccionesLeads } from "./leads-acciones";
import { Modal } from "@/components/modal";

// Cristian, 2 dic 2026: KPIs → «Lanzamientos». Los leads ☆ (este webinar y los futuros: todo pipeline «webinar ads» o
// «lanzamiento»), con sus pipelines y columnas, las columnas del caller y sus formularios. Mismos datos que «Leads»
// (page.tsx), filtrados aquí: cambiar un filtro no pide nada a la base.
export function PestanaLanzamientos({ datos, barra, desde, hasta, zona }: { datos: LeadsCompactos | ConError; barra: React.ReactNode; desde: number | null; hasta: number | null; zona: string }) {
  const vista = useMemo(() => ("error" in datos ? null : descompactarLeads(datos)), [datos]);
  if ("error" in datos || !vista)
    return (
      <>
        <div className="tarjeta px-4">{barra}</div>
        <p className="text-sm text-mal">{"error" in datos ? datos.error : ""}</p>
      </>
    );
  return <Contenido barra={barra} vista={vista} desde={desde} hasta={hasta} zona={zona} />;
}

type Vista = ReturnType<typeof descompactarLeads>;
const TEMP: { v: "frio" | "curioso" | "interesado" | "oportunidad"; icono: LucideIcon }[] = [
  { v: "frio", icono: Snowflake },
  { v: "curioso", icono: Eye },
  { v: "interesado", icono: Flame },
  { v: "oportunidad", icono: Target },
];

function Contenido({ barra, vista, desde, hasta, zona }: { barra: React.ReactNode; vista: Vista; desde: number | null; hasta: number | null; zona: string }) {
  const { gente, etapas } = vista;
  const leads = useMemo(() => vista.leads.filter((l) => l.lanzamiento), [vista]);
  const pipelines = useMemo(() => vista.pipelines.filter((p) => esPipelineLanzamiento(p.nombre)), [vista]);
  const [fuente, setFuente] = useState<string | null>(null);
  const [pais, setPais] = useState("");
  const [paisVentana, setPaisVentana] = useState<string | null>(null); // clic en el mapa = ventana con sus leads, como «Leads»
  const [sinCaller, setSinCaller] = useState(false);
  const [q, setQ] = useState("");

  const base = useMemo(() => ({ desde, hasta, pais, oferta: "", sinCaller, q }), [desde, hasta, pais, sinCaller, q]);
  const sinFuente = useMemo(() => filtrarSinFuente(leads, base), [leads, base]);
  const visibles = useMemo(() => filtrarLeads(leads, { ...base, pipelineId: fuente }), [leads, base, fuente]);
  const paises = useMemo(() => repartir(filtrarLeads(leads, { ...base, pais: "", pipelineId: fuente }), paisDe, SIN_PAIS), [leads, base, fuente]);
  const fuentes = useMemo(() => compararFuentes(sinFuente, pipelines), [sinFuente, pipelines]);
  const c = cifras(visibles);
  const l = useMemo(() => cifrasLanzamiento(visibles, pipelines, etapas), [visibles, pipelines, etapas]);
  const formulario = useMemo(() => resumenFormulario(visibles), [visibles]);
  // Lo mismo que «Leads» (mapa, embudo, leads por día y de dónde vienen), con los ☆ (Cristian, 2 dic)
  const nombre = useMemo(() => new Map([...vista.pipelines, ...etapas].map((x) => [x.id, x.nombre])), [vista, etapas]);
  const serie = useMemo(() => serieLeads(visibles, zona, desde, hasta, (x) => nombre.get(x.pipelineId ?? "") ?? "Sin pipeline"), [visibles, zona, desde, hasta, nombre]);
  const canal = (x: LeadVista) => x.etiquetas.find((e) => e.startsWith(PREFIJO_ETIQUETA))?.slice(PREFIJO_ETIQUETA.length) ?? null;
  // Por fuente: el pipeline de lanzamiento del lead (el principal o el de su 🔗)
  const lanzamientoDe = (x: LeadVista) => pipelines.find((p) => p.id === x.pipelineId || x.tarjetas.some((t) => t.pipelineId === p.id))?.nombre ?? "Otro";
  const de = (n: number) => `${pct(c.total ? Math.round((n / c.total) * 1000) / 10 : null)} del total`;

  return (
    <div className="space-y-5">
      <div className="tarjeta space-y-3 px-4 pb-3.5">
        {barra}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-full sm:basis-auto">
            <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-texto-3" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar lead…" title="Busca por nombre, email, teléfono, país o etiqueta" className="campo pl-9" aria-label="Buscar leads" />
          </div>
          <label className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm text-texto-2"><input type="checkbox" className="interruptor" checked={sinCaller} onChange={(e) => setSinCaller(e.target.checked)} /> Sin caller</label>
          <Desplegable aria-label="País" value={pais} onChange={(e) => setPais(e.target.value)} className="campo min-w-0 flex-1 sm:w-44 sm:flex-none">
            <option value="">Todos los países</option>
            {paises.map((p) => <option key={p.t} value={p.t}>{`${nombrePais(p.t)} (${p.n})`}</option>)}
          </Desplegable>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        <Kpi compacto titulo="Leads ☆" valor={c.total.toLocaleString("es-ES")} icono={Users} detalle={fuente ? pipelines.find((p) => p.id === fuente)?.nombre : "Todos los lanzamientos"} />
        <Kpi compacto titulo="Sin caller" valor={c.sinCaller.n.toLocaleString("es-ES")} icono={UserX} tono="aviso" detalle={`${pct(c.sinCaller.pct)} del total`} />
        <Kpi compacto titulo="Contactados" valor={c.contactados.n.toLocaleString("es-ES")} icono={PhoneCall} detalle={`${pct(c.contactados.pct)} del total`} ayuda="Con una llamada o un WhatsApp apuntado, o que agendaron" />
        <Kpi compacto titulo="Agendados" valor={c.agendados.n.toLocaleString("es-ES")} icono={CalendarCheck} tono="ok" detalle={`${pct(c.agendados.pct)} del total`} />
        <Kpi compacto titulo="Compraron" valor={c.compran.n.toLocaleString("es-ES")} icono={ShoppingCart} tono="oro" detalle={`${pct(c.compran.pct)} del total`} />
        <Kpi compacto titulo="Asisten a clase" valor={l.asistenClase.toLocaleString("es-ES")} icono={GraduationCap} tono="ok" detalle={de(l.asistenClase)} ayuda="En una columna «Clase» (1, 2 o 3) de su pipeline de lanzamiento" />
        <Kpi compacto titulo="Ingresos ≥ 2.000" valor={pct(l.ingresosAltos.de ? Math.round((l.ingresosAltos.n / l.ingresosAltos.de) * 1000) / 10 : null)} icono={Wallet} tono="oro" detalle={`${l.ingresosAltos.n} de ${l.ingresosAltos.de}`} ayuda={`${l.ingresosAltos.n} de ${l.ingresosAltos.de} que respondieron ingresos ganan 2.000 o más al mes ($ o €)`} />
        {TEMP.map(({ v, icono: Icono }) => (
          <div key={v} className="tarjeta px-3 py-2.5" title={`Marcados «${etiquetaEstado(v)}» por el caller`} style={{ ["--c" as string]: colorEstado(v) }}>
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--c)_18%,transparent)] text-[var(--c)]"><Icono className="h-3 w-3" /></span>
              <div className="titulo-seccion truncate text-[10px]">{etiquetaEstado(v)}</div>
            </div>
            <div className="mt-1 text-xl font-semibold tracking-tight tabular-nums">{l.temperatura[v].toLocaleString("es-ES")}</div>
            <div className="mt-0.5 text-[11px] text-texto-3">{de(l.temperatura[v])}</div>
          </div>
        ))}
      </div>

      {/* Cómo rinde cada lanzamiento (clic = filtra todo lo de abajo) */}
      <Seccion>
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-5">
          <table className="tabla [&_td]:py-1.5 [&_td]:text-[13px] [&_th]:py-1.5 [&_th]:text-[10px]">
            <thead>
              <tr><th>Lanzamiento</th><th className="text-right">Leads</th><th className="text-right">Sin caller</th><th className="text-right">Contactados</th><th className="text-right">Contestan</th><th className="text-right">Agendan</th><th className="text-right">Asisten</th><th className="text-right">Compran</th></tr>
            </thead>
            <tbody>
              {fuentes.map((f) => (
                <tr key={f.id ?? "todos"} className={`cursor-pointer hover:bg-panel-2 ${fuente === f.id ? "bg-primario-suave/40" : ""}`} onClick={() => setFuente(f.id)}>
                  <td className="whitespace-nowrap font-medium">{f.id ? f.nombre : "Todos los lanzamientos"}</td>
                  <td className="text-right tabular-nums">{f.pasos[0].n.toLocaleString("es-ES")}</td>
                  <td className="text-right tabular-nums">{f.sinCaller.toLocaleString("es-ES")}</td>
                  {f.pasos.slice(1).map((p) => <td key={p.t} className="whitespace-nowrap text-right tabular-nums">{p.n.toLocaleString("es-ES")} <small className="text-texto-3">{pct(p.pct)}</small></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Seccion>

      <Seccion titulo="Mapa">
        <MapaPaises paises={repartir(visibles, paisDe, SIN_PAIS).map((p) => ({ pais: p.t, n: p.n }))} alElegir={setPaisVentana} />
      </Seccion>
      <Seccion>
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-0">
          <div className="min-w-0 lg:pr-6">
            <h2 className="titulo-seccion mb-4">Embudo</h2>
            <EmbudoVidrio pasos={embudo(visibles).map((p, i) => ({ t: p.t, n: p.n, d: DETALLE_PASO[i] }))} />
          </div>
          <div className="min-w-0 border-t border-borde pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <h2 className="titulo-seccion mb-4">{serie.porHoras ? "Leads por hora de alta" : "Leads por día de alta"}</h2>
            <GraficoLeads puntos={serie.puntos} porHoras={serie.porHoras} />
          </div>
        </div>
      </Seccion>
      <Seccion titulo="De dónde vienen">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {!fuente && <AnilloPartes titulo="Por lanzamiento" partes={repartir(visibles, lanzamientoDe)} />}
          <AnilloPartes titulo="Por país" partes={repartir(visibles, (x) => nombrePais(x.pais), SIN_PAIS)} />
          <AnilloPartes titulo="Canal de la cita" partes={repartir(visibles.filter(canal), canal)} />
        </div>
      </Seccion>

      {/* Columnas: las del pipeline de cada lanzamiento y las del caller (vista «Lanzamientos» de la cola) */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Seccion titulo="Columnas del pipeline">
          <div className="space-y-4">
            {pipelines.filter((p) => !fuente || p.id === fuente).map((p) => {
              const cols = etapas.filter((e) => e.pipeline_id === p.id).map((e) => ({ t: e.nombre, color: e.color, n: visibles.filter((x) => columnaEn(x, p.id) === e.id).length }));
              return <Barras key={p.id} titulo={p.nombre} filas={cols} />;
            })}
            {pipelines.length === 0 && <p className="text-sm text-texto-3">No hay pipelines de lanzamiento.</p>}
          </div>
        </Seccion>
        <Seccion titulo="Columnas del caller">
          <Barras titulo="Cola de los callers (vista Lanzamientos)" filas={COLUMNAS_LANZAMIENTO.map((e) => ({ t: etiquetaEstado(e), color: colorEstado(e), n: visibles.filter((x) => x.estado === e).length }))} />
        </Seccion>
      </div>

      {/* Formularios: cada pregunta con sus respuestas (las que se repiten con dos nombres, juntas) */}
      <Seccion titulo="Formularios">
        {formulario.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {formulario.map((t) => <Barras key={t.titulo} titulo={`${t.titulo} · ${t.total}`} filas={t.filas} />)}
          </div>
        ) : (
          <p className="text-sm text-texto-3">Nadie de lo elegido ha rellenado un formulario.</p>
        )}
      </Seccion>

      <Seccion titulo="Todos los datos">
        <TablaLanzamiento leads={visibles} vista={vista} fuente={fuente} zona={zona} gente={gente} />
      </Seccion>
      {paisVentana && (
        <Modal titulo={`${nombrePais(paisVentana)} · ${visibles.filter((x) => paisDe(x) === paisVentana).length.toLocaleString("es-ES")} leads ☆`} onCerrar={() => setPaisVentana(null)} ancho="max-w-6xl">
          <div className="mb-3 flex flex-wrap justify-end gap-2">
            <AccionesLeads leads={visibles.filter((x) => paisDe(x) === paisVentana)} pipelines={vista.pipelines} etapas={etapas} gente={gente} fuente={fuente} zona={zona} callers={gente.filter((g) => g.rol === "caller" && !g.baja)} repartir={`Repartir ${nombrePais(paisVentana)}`} />
          </div>
          <div className="-mx-5 max-h-[65vh] overflow-y-auto px-5">
            <TablaLanzamiento leads={visibles.filter((x) => paisDe(x) === paisVentana)} vista={vista} fuente={fuente} zona={zona} gente={gente} />
          </div>
        </Modal>
      )}
    </div>
  );
}

// Barras horizontales: cuántos hay en cada fila y su % del total
function Barras({ titulo, filas }: { titulo: string; filas: { t: string; n: number; color?: string }[] }) {
  const total = filas.reduce((s, f) => s + f.n, 0);
  const max = Math.max(1, ...filas.map((f) => f.n));
  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold text-texto-2">{titulo}</div>
      <div className="space-y-1">
        {filas.map((f) => (
          <div key={f.t} className="flex items-center gap-2 text-[13px]">
            <span className="w-40 shrink-0 truncate" title={f.t}>{f.t}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-panel-2">
              <span className="block h-full rounded-full" style={{ width: `${(f.n / max) * 100}%`, background: f.color ?? "var(--primario)" }} />
            </span>
            <span className="w-24 shrink-0 text-right tabular-nums">{f.n.toLocaleString("es-ES")} <small className="text-texto-3">{pct(total ? Math.round((f.n / total) * 1000) / 10 : null)}</small></span>
          </div>
        ))}
      </div>
    </div>
  );
}

const POR_PAGINA = 100;

function TablaLanzamiento({ leads, vista, fuente, zona, gente }: { leads: LeadVista[]; vista: Vista; fuente: string | null; zona: string; gente: Vista["gente"] }) {
  const nombre = useMemo(() => {
    const m = new Map<string, string>([...vista.pipelines, ...vista.etapas, ...gente].map((x) => [x.id, x.nombre]));
    return (id: string | null) => (id ? m.get(id) ?? "—" : "—");
  }, [vista, gente]);
  const [col, setCol] = useState("alta");
  const [dir, setDir] = useState(-1);
  const [limite, setLimite] = useState(POR_PAGINA);
  const [ficha, setFicha] = useState<LeadVista | null>(null);
  const donde = (l: LeadVista) => {
    const p = fuente ?? (l.pipelineId && esPipelineLanzamiento(nombre(l.pipelineId)) ? l.pipelineId : l.tarjetas.find((t) => esPipelineLanzamiento(nombre(t.pipelineId)))?.pipelineId ?? l.pipelineId);
    return p ? `${p === l.pipelineId ? "" : "🔗 "}${nombre(p)} → ${nombre(columnaEn(l, p))}` : "—";
  };
  const filas = useMemo(() => leads.map((l) => ({ l, r: respuestasDe(l), d: donde(l) })), [leads, fuente, nombre]); // eslint-disable-line react-hooks/exhaustive-deps
  type Fila = (typeof filas)[number];
  // Las columnas del formulario (situación, ingresos e IA) solo si alguien las respondió
  const preguntas = (["situacion", "ingresos", "ia"] as const).filter((k) => filas.some((f) => f.r.has(k)));
  const TITULO = { situacion: "Situación", ingresos: "Ingresos al mes", ia: "Relación con la IA" };
  // Clic en un título = ordena por esa columna; otro clic, al revés (como «Leads»). Los vacíos, siempre al final.
  const COLS: { k: string; t: string; v: (f: Fila) => string | number | null }[] = [
    { k: "nombre", t: "Nombre", v: (f) => f.l.nombre || null },
    { k: "telefono", t: "Teléfono", v: (f) => f.l.telefono },
    { k: "pais", t: "País", v: (f) => nombrePais(f.l.pais) },
    { k: "alta", t: "Alta", v: (f) => f.l.alta },
    { k: "caller", t: "Caller", v: (f) => (f.l.callerId ? nombre(f.l.callerId) : null) },
    { k: "estado", t: "Estado", v: (f) => { const i = COLUMNAS_LANZAMIENTO.indexOf(f.l.estado as (typeof COLUMNAS_LANZAMIENTO)[number]); return i < 0 ? 99 : i; } }, // en el orden de la cola
    { k: "estrellas", t: "★", v: (f) => f.l.estrellas },
    ...preguntas.map((k) => ({ k, t: TITULO[k], v: (f: Fila) => f.r.get(k)?.r ?? null })),
    { k: "pipeline", t: "Pipeline → columna", v: (f) => f.d },
  ];
  const ordenadas = useMemo(() => {
    const c = COLS.find((x) => x.k === col) ?? COLS[3];
    return [...filas].sort((a, b) => {
      const x = c.v(a);
      const y = c.v(b);
      if (x === y) return b.l.alta - a.l.alta;
      if (x === null) return 1;
      if (y === null) return -1;
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "es")) * dir;
    });
  }, [filas, col, dir]); // eslint-disable-line react-hooks/exhaustive-deps
  const ordenar = (k: string) => {
    if (k === col) setDir(-dir);
    else {
      setCol(k);
      setDir(k === "alta" || k === "estrellas" ? -1 : 1);
    }
  };
  return (
    <div className="space-y-3">
      <div className="text-xs text-texto-3">Mostrando {Math.min(limite, ordenadas.length).toLocaleString("es-ES")} de {ordenadas.length.toLocaleString("es-ES")}. Clic en una fila para ver todos sus datos y formularios; clic en un título para ordenar.</div>
      <div className="-mx-4 overflow-x-auto sm:-mx-5">
        <table className="tabla">
          <thead>
            <tr>
              {COLS.map((c) => (
                <th key={c.k} aria-sort={col === c.k ? (dir === 1 ? "ascending" : "descending") : "none"}>
                  <button type="button" className="flex items-center gap-1 whitespace-nowrap" onClick={() => ordenar(c.k)}>
                    {c.t}<span className="text-texto-3">{col === c.k ? (dir === 1 ? "▲" : "▼") : "↕"}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ordenadas.slice(0, limite).map(({ l, r, d }) => (
              <tr key={l.id} tabIndex={0} className="cursor-pointer hover:bg-panel-2" onClick={() => setFicha(l)} onKeyDown={(e) => e.key === "Enter" && setFicha(l)}>
                <td className="whitespace-nowrap font-medium">{l.nombre || <span className="text-texto-3">Sin nombre</span>}<EstrellaLanzamiento si={l.lanzamiento} /></td>
                <td className="whitespace-nowrap">{l.telefono ?? "—"}</td>
                <td className="whitespace-nowrap">{nombrePais(l.pais)}</td>
                <td className="whitespace-nowrap tabular-nums">{new Date(l.alta).toLocaleDateString("es-ES", { timeZone: zona })}</td>
                <td className="whitespace-nowrap text-texto-2">{l.callerId ? nombre(l.callerId) : "—"}</td>
                <td className="whitespace-nowrap"><span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: colorEstado(l.estado) }} />{ETIQUETA_ESTADO_CALLER[l.estado] ?? l.estado}</span></td>
                <td className="tabular-nums">{l.estrellas ?? "—"}</td>
                {preguntas.map((k) => <td key={k} className="whitespace-nowrap">{r.get(k)?.r ?? "—"}</td>)}
                <td className="whitespace-nowrap text-texto-2">{d}</td>
              </tr>
            ))}
            {ordenadas.length === 0 && <tr><td colSpan={COLS.length} className="py-6 text-center text-texto-3">No hay leads con esos filtros.</td></tr>}
          </tbody>
        </table>
      </div>
      {ordenadas.length > limite && <button onClick={() => setLimite((x) => x + POR_PAGINA)} className="w-full rounded-lg py-2 text-sm text-primario hover:bg-panel-2">Ver {Math.min(POR_PAGINA, ordenadas.length - limite)} más</button>}
      {ficha && <PopupLead leadId={ficha.id} nombre={ficha.nombre} onCerrar={() => setFicha(null)} />}
    </div>
  );
}
