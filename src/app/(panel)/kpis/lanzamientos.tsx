"use client";

import { useMemo, useState } from "react";
import { CalendarCheck, Eye, Flame, GraduationCap, PhoneCall, Search, ShoppingCart, Snowflake, Target, UserX, Users, Wallet, type LucideIcon } from "lucide-react";
import type { ConError } from "@/lib/resultado";
import { descompactarLeads, type LeadVista } from "@/lib/leads-vista";
import type { LeadsCompactos } from "@/lib/leads-vista";
import { cifras, compararFuentes, filtrarLeads, filtrarSinFuente, paisDe, repartir } from "@/lib/leads-cifras";
import { ETIQUETA_ESTADO_CALLER, SIN_PAIS, nombrePais, pct } from "@/lib/formato";
import { COLUMNAS_LANZAMIENTO, colorEstado, etiquetaEstado } from "@/lib/estados-caller";
import { cifrasLanzamiento, columnaEn, esPipelineLanzamiento, respuestasDe, resumenFormulario } from "@/lib/lanzamientos";
import { Kpi, Seccion } from "@/components/ui";
import { Desplegable } from "@/components/eleccion";
import { EstrellaLanzamiento } from "@/components/estrellas";
import { PopupLead } from "@/components/popup-lead";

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
  const [limite, setLimite] = useState(POR_PAGINA);
  const [ficha, setFicha] = useState<LeadVista | null>(null);
  // Las columnas del formulario: situación, ingresos (una sola columna, € o $) y relación con la IA
  const claves = useMemo(() => (["situacion", "ingresos", "ia"] as const).filter((k) => leads.some((l) => respuestasDe(l).has(k))), [leads]);
  const titulo = { situacion: "Situación", ingresos: "Ingresos al mes", ia: "Relación con la IA" };
  const ordenados = useMemo(() => [...leads].sort((a, b) => b.alta - a.alta), [leads]);
  const donde = (l: LeadVista) => {
    const p = fuente ?? (l.pipelineId && esPipelineLanzamiento(nombre(l.pipelineId)) ? l.pipelineId : l.tarjetas.find((t) => esPipelineLanzamiento(nombre(t.pipelineId)))?.pipelineId ?? l.pipelineId);
    return p ? `${p === l.pipelineId ? "" : "🔗 "}${nombre(p)} → ${nombre(columnaEn(l, p))}` : "—";
  };
  return (
    <div className="space-y-3">
      <div className="text-xs text-texto-3">Mostrando {Math.min(limite, ordenados.length).toLocaleString("es-ES")} de {ordenados.length.toLocaleString("es-ES")}, los más recientes primero. Clic en una fila para ver todos sus datos y formularios.</div>
      <div className="-mx-4 overflow-x-auto sm:-mx-5">
        <table className="tabla">
          <thead>
            <tr>
              <th>Nombre</th><th>Teléfono</th><th>País</th><th>Alta</th><th>Caller</th><th>Estado</th><th>★</th>
              {claves.map((k) => <th key={k}>{titulo[k]}</th>)}
              <th>Pipeline → columna</th>
            </tr>
          </thead>
          <tbody>
            {ordenados.slice(0, limite).map((l) => {
              const r = respuestasDe(l);
              return (
                <tr key={l.id} tabIndex={0} className="cursor-pointer hover:bg-panel-2" onClick={() => setFicha(l)} onKeyDown={(e) => e.key === "Enter" && setFicha(l)}>
                  <td className="whitespace-nowrap font-medium">{l.nombre || <span className="text-texto-3">Sin nombre</span>}<EstrellaLanzamiento si={l.lanzamiento} /></td>
                  <td className="whitespace-nowrap">{l.telefono ?? "—"}</td>
                  <td className="whitespace-nowrap">{nombrePais(l.pais)}</td>
                  <td className="whitespace-nowrap tabular-nums">{new Date(l.alta).toLocaleDateString("es-ES", { timeZone: zona })}</td>
                  <td className="whitespace-nowrap text-texto-2">{l.callerId ? nombre(l.callerId) : "—"}</td>
                  <td className="whitespace-nowrap"><span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: colorEstado(l.estado) }} />{ETIQUETA_ESTADO_CALLER[l.estado] ?? l.estado}</span></td>
                  <td className="tabular-nums">{l.estrellas ?? "—"}</td>
                  {claves.map((k) => <td key={k} className="whitespace-nowrap">{r.get(k)?.r ?? "—"}</td>)}
                  <td className="whitespace-nowrap text-texto-2">{donde(l)}</td>
                </tr>
              );
            })}
            {ordenados.length === 0 && <tr><td colSpan={8 + claves.length} className="py-6 text-center text-texto-3">No hay leads con esos filtros.</td></tr>}
          </tbody>
        </table>
      </div>
      {ordenados.length > limite && <button onClick={() => setLimite((x) => x + POR_PAGINA)} className="w-full rounded-lg py-2 text-sm text-primario hover:bg-panel-2">Ver {Math.min(POR_PAGINA, ordenados.length - limite)} más</button>}
      {ficha && <PopupLead leadId={ficha.id} nombre={ficha.nombre} onCerrar={() => setFicha(null)} />}
    </div>
  );
}
