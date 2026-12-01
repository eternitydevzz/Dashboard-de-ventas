"use client";

import { enlaceWsp } from "@/lib/wsp";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight, ClipboardList, Copy, ExternalLink, Gift, Lightbulb, MessageSquare, Search, ShieldQuestion, ShoppingCart, X } from "lucide-react";
import { Modal } from "@/components/modal";
import { useToast } from "@/components/toasts";
import { PanelFicha, useFicha } from "@/components/ficha-cualificacion";
import { BotonRecursos } from "@/components/popup-recursos";
import { guardarMarcasGuion } from "@/app/(panel)/guiones/acciones";
import { TIPOS_GUION, bloquesGuion, rellenar, type Guion, type TipoGuion } from "@/lib/guiones";
import type { Respuesta } from "@/lib/tipos";
import type { GrupoRegalos } from "@/lib/regalos";

type ResultadoGuion = { clave: string; texto: string; icono: ReactNode };

// Logo de WhatsApp en su verde (lucide no trae logos de marca)
const LogoWsp = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#25D366" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

// El texto de un paso (o de una respuesta) como un documento (maqueta aprobada por Cristian, 10 nov): un bloque por
// párrafo; lo que dice el caller va junto bajo una raya azul (sin comillas) y cada «Si…» con su frase sigue en el mismo
// renglón que la frase de antes, con su etiqueta amarilla; «Lorena:» en negrita; notas en cursiva con su paréntesis.
const sinComillas = (t: string) => t.replace(/^"([^"]*)"$/, "$1");
const Si = ({ t }: { t: string }) => <span className="mx-1 inline-block rounded-md bg-oro-suave px-2.5 py-0.5 text-[13px] font-semibold text-oro-texto">{t}</span>;
type Fila = { clave: number; partes: ReactNode[] };

function TextoGuion({ texto, pequeno = false }: { texto: string; pequeno?: boolean }) {
  return (
    <div className={pequeno ? "space-y-[18px] text-sm leading-[1.6]" : "space-y-7 text-base leading-[1.6]"}>
      {bloquesGuion(texto).map((bloque, b) => {
        const salida: ReactNode[] = [];
        let raya: Fila[] = [];
        const cerrarRaya = () => {
          if (!raya.length) return;
          salida.push(
            <div key={`r${salida.length}`} className={`border-l-[3px] border-primario/45 pl-3.5 font-medium ${pequeno ? "space-y-2.5" : "space-y-3.5"}`}>
              {raya.map((f) => <p key={f.clave}>{f.partes}</p>)}
            </div>,
          );
          raya = [];
        };
        bloque.forEach((l, k) => {
          if (l.tipo === "frase") return void raya.push({ clave: k, partes: [sinComillas(l.texto)] });
          if (l.tipo === "si" && l.texto) {
            const partes = [<Si key={`s${k}`} t={l.etiqueta ?? ""} />, ` ${sinComillas(l.texto)}`];
            if (raya.length) raya[raya.length - 1].partes.push(" ", ...partes);
            else raya.push({ clave: k, partes });
            return;
          }
          cerrarRaya();
          if (l.tipo === "titulo") salida.push(<p key={k} className="font-bold">{l.texto}</p>);
          else if (l.tipo === "nota") salida.push(<p key={k} className="italic">({l.texto})</p>);
          else if (l.tipo === "lead") salida.push(<p key={k}><b>{l.etiqueta}:</b> {l.texto}</p>);
          else if (l.tipo === "punto") salida.push(<p key={k} className="flex gap-2.5"><span className="text-texto-3">•</span><span>{l.texto}</span></p>);
          else if (l.tipo === "si") salida.push(<p key={k}><Si t={l.etiqueta ?? ""} /></p>);
        });
        cerrarRaya();
        return <div key={b} className={pequeno ? "space-y-2.5" : "space-y-3.5"}>{salida}</div>;
      })}
    </div>
  );
}

// Ventana del guion (C5, plan Callers 7c.3; maqueta aprobada el 7 nov). Cabecera con el teléfono y «Grabar» (C10);
// a la izquierda todo el guion seguido en una tarjeta (10 nov; antes, pasos con casillas); a la derecha Form · Cualificación · Objeciones
// (Form abierta); abajo los 9 resultados y «Siguiente». Sin contador total del checklist ni aviso de grabación (decidido).
// La ficha de cualificación (C6) se guarda antes de cualquier botón; si falla, el botón no sigue y sale «Reintentar».
// Un resultado no cierra el guion: lo aplica (los que piden datos abren su ventana encima) y se queda marcado.
// «Siguiente» pide antes un resultado para este lead (decidido), guarda y abre el guion del siguiente de la lista.
export function GuionLlamada({
  leadId,
  nombreLead,
  telefono,
  miNombre,
  guion: guionBiblioteca,
  otrosGuiones,
  webinarPrimero = false,
  regalos,
  respuestas = [],
  resultados,
  actual,
  grabador,
  onResultado,
  onSiguiente,
  onVenta,
  onCerrar,
}: {
  leadId: string;
  nombreLead: string;
  telefono: string | null;
  miNombre: string;
  guion: Guion;
  otrosGuiones?: Record<Exclude<TipoGuion, "biblioteca">, Guion>; // 1 dic (Cristian): pestañas Biblioteca · Webinars · Post webinar (solo callers)
  webinarPrimero?: boolean; // lead de lanzamiento (☆): se abre en «Webinars»
  regalos?: GrupoRegalos[]; // 1 dic: en «Webinars» y «Post webinar», la pestaña «Regalos» sustituye a «Objeciones»
  respuestas?: Respuesta[];
  resultados: ResultadoGuion[];
  actual?: string; // columna en la que está el lead ahora (su botón se ve marcado)
  grabador?: ReactNode; // C10: «Grabar» con su contador
  onResultado: (clave: string) => void;
  onSiguiente?: () => void;
  onVenta?: () => void; // N1: «Venta» (verde) justo antes de «Siguiente»
  onCerrar: () => void;
}) {
  const toast = useToast();
  const [tipo, setTipo] = useState<TipoGuion>(webinarPrimero && otrosGuiones ? "webinar" : "biblioteca");
  const guion = tipo !== "biblioteca" && otrosGuiones ? otrosGuiones[tipo] : guionBiblioteca;
  const [busca, setBusca] = useState("");
  const [abierta, setAbierta] = useState<string | null>(null);
  const [lado, setLado] = useState<"form" | "ficha" | "objeciones" | "regalos">("form");
  const conRegalos = tipo !== "biblioteca" && !!regalos?.length;
  // La tercera pestaña es «Objeciones» en biblioteca y «Regalos» en webinars y post webinar (al cambiar de guion, se sigue en la tercera)
  const ladoVisto = lado === "objeciones" || lado === "regalos" ? (conRegalos ? "regalos" : "objeciones") : lado;
  const [aviso, setAviso] = useState("");
  const pulsado = useRef<string | null>(null); // último resultado pulsado en esta ventana
  const ficha = useFicha(leadId);
  // A3b-03: con el guion abierto, Tab no llega a los botones de detrás (se podía guardar un resultado sin verlo).
  // El foco solo vale dentro de una ventana (el guion o la que se abre encima); si sale, vuelve al guion.
  const dentro = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const guion = dentro.current?.closest('[role="dialog"]') as HTMLElement | null;
    if (!guion) return;
    const alEntrar = (e: FocusEvent) => {
      if (e.target instanceof Element && e.target.closest('[role="dialog"], [role="listbox"]')) return; // la lista de un desplegable va en un portal
      (guion.querySelector<HTMLElement>("button, a[href], input, textarea, select") ?? guion).focus();
    };
    document.addEventListener("focusin", alEntrar);
    return () => document.removeEventListener("focusin", alEntrar);
  }, []);
  const datos = { nombre: nombreLead.split(" ")[0], "tu nombre": miNombre.split(" ")[0] }; // solo el primer nombre, como el del lead
  const telWsp = (telefono ?? "").replace(/[^\d]/g, ""); // como en acciones-lead: wa.me quiere solo dígitos
  const objeciones = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return guion.objeciones.filter((o) => !t || o.objecion.toLowerCase().includes(t) || o.respuesta.toLowerCase().includes(t));
  }, [busca, guion.objeciones]);

  // Antes de seguir, la ficha tiene que estar guardada (7c.2)
  async function conFichaGuardada(siguiente: () => void) {
    setAviso("");
    if (await ficha.guardar()) return siguiente();
    setLado("ficha");
    setAviso("No se pudo guardar la ficha de cualificación. Pulsa «Reintentar» y vuelve a probar.");
  }

  // F11 (plan Callers): al salir del guion se apunta el resultado que de verdad quedó (la columna actual si coincide
  // con el último pulsado). Sin casillas desde el 10 nov (Cristian: «quita los checks»), así que van vacías.
  function guardarMarcas() {
    const quedo = pulsado.current && actual === pulsado.current ? actual : null;
    if (!quedo) return;
    void guardarMarcasGuion(leadId, {}, quedo).then((r) => {
      if (r && typeof r === "object" && "error" in r && r.error) toast(String(r.error), "error");
    });
  }

  const cerrar = () => void conFichaGuardada(() => (guardarMarcas(), onCerrar()));
  const tab = (v: typeof lado, t: string, Icono: typeof Search) => (
    <button key={v} type="button" role="tab" aria-selected={ladoVisto === v} onClick={() => { setLado(v); void ficha.guardar(); }} className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-1.5 py-1.5 text-xs font-semibold ${ladoVisto === v ? "bg-primario-boton text-white shadow-[0_4px_14px_-6px_rgb(43_89_209/0.7)]" : "text-texto-2 hover:text-primario"}`}>
      <Icono className="h-3.5 w-3.5" /> {t}
    </button>
  );

  return (
    <Modal
      titulo={`Guion · ${nombreLead}`}
      onCerrar={cerrar}
      claseFondo="p-0 sm:p-6"
      claseVentana="flex h-dvh w-full flex-col [--panel:#ffffff]! dark:[--panel:#121c3a]! overflow-hidden rounded-none p-0 sm:h-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-[920px] sm:rounded-[20px]"
      cabecera={
        // Cristian, 10 nov: cualquier botón de arriba (wsp, Recursos, grabar, copiar) también guarda la ficha al pulsarlo
        <header className="flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:gap-y-2 border-b border-borde px-4 py-2 sm:px-5 sm:py-3" onClickCapture={() => void ficha.guardar()}>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[17px] font-semibold">Guion · {nombreLead}</h2>
            <div className="mt-0.5 flex items-center gap-2">
              <b className="whitespace-nowrap text-lg tabular-nums">{telefono ?? "Sin teléfono"}</b>
              {telefono && (
                <button type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-borde bg-panel-2 px-2 py-1 text-xs font-semibold text-texto-2 hover:text-texto" onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(telefono);
                    toast("Número copiado");
                  } catch {
                    toast(`No se pudo copiar el número. Cópialo a mano: ${telefono}`, "error");
                  }
                }} aria-label="Copiar número">
                  <Copy className="h-3.5 w-3.5" /><span className="hidden sm:inline">Copiar número</span>
                </button>
              )}
            </div>
          </div>
          <div className="order-3 flex flex-wrap items-center gap-2 sm:order-none">
            {telWsp && (
              <a href={enlaceWsp(telWsp, nombreLead, miNombre)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-[#25D366] bg-[#25D366]/10 px-3 py-1.5 text-[12.5px] font-bold text-ok-texto hover:bg-[#25D366]/20">
                <LogoWsp /> Abrir en wsp
              </a>
            )}
            <BotonRecursos />
            {grabador}
          </div>
          <button type="button" onClick={cerrar} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-borde bg-panel-2 text-texto-2 hover:text-texto" aria-label="Cerrar el guion"><X className="h-4 w-4" /></button>
        </header>
      }
    >
      <div ref={dentro} className="grid min-h-0 flex-1 items-start gap-4 overflow-y-auto overscroll-contain p-3 sm:p-5 md:grid-cols-[minmax(0,1fr)_330px]">
        {/* Todo el guion en una tarjeta, solo bajar (Cristian, 10 nov: sin pasos que abrir ni cerrar) */}
        <div className="min-w-0 space-y-2">
        {otrosGuiones && (
          <div className="flex gap-1 overflow-x-auto rounded-xl border border-borde bg-panel p-1" role="tablist" aria-label="Qué guion">
            {TIPOS_GUION.map(({ tipo: t, nombre }) => (
              <button key={t} type="button" role="tab" aria-selected={tipo === t} onClick={() => setTipo(t)} className={`flex-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-sm font-semibold ${tipo === t ? "bg-primario-boton text-white" : "text-texto-2 hover:text-primario"}`}>
                {nombre}
              </button>
            ))}
          </div>
        )}
        <article className="rounded-2xl border border-borde bg-panel px-[18px] pb-6 pt-1 shadow-[0_6px_20px_-14px_rgb(15_26_51/0.25)] sm:px-7 sm:pb-7 sm:pt-2">
          {guion.pasos.map((p, i) => (
            <section key={p.id} className={`pt-7 ${i > 0 ? "mt-7 border-t border-borde" : ""}`}>
              <h3 className="mb-[18px] text-[19px] font-extrabold uppercase tracking-[0.01em] sm:text-[22px]">{i + 1}. {p.titulo}</h3>
              {p.texto && <TextoGuion texto={rellenar(p.texto, datos)} />}
              {p.pistas.map((x, j) => (
                <p key={j} className="mt-3 flex gap-1.5 text-xs text-texto-2"><Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-oro-texto" />{x}</p>
              ))}
            </section>
          ))}
        </article>
        </div>

        {/* Cristian (7 nov, tras verlo en la app): todo el lateral (Form · Cualificación · Objeciones) en un recuadro azul
            clarito, y la pestaña elegida remarcada en azul */}
        <div className="space-y-2 rounded-2xl border border-primario/25 bg-primario-suave p-3 md:sticky md:top-0">
          <div className="flex gap-1 rounded-xl border border-primario/20 bg-panel p-1" role="tablist" aria-label="Ayudas del guion">
            {tab("form", "Form", MessageSquare)}
            {tab("ficha", "Cualificación", ClipboardList)}
            {conRegalos ? tab("regalos", "Regalos", Gift) : tab("objeciones", "Objeciones", ShieldQuestion)}
          </div>
          {ladoVisto === "form" && (
            <div role="tabpanel">
              <p className="titulo-seccion mb-2 !text-primario">Lo que respondió en el formulario</p>
              {respuestas.length === 0 ? (
                <p className="py-4 text-center text-xs text-texto-3">Este lead no tiene respuestas de formulario.</p>
              ) : (
                <dl className="space-y-2">
                  {respuestas.map((r) => (
                    <div key={r.pregunta} className="rounded-xl border border-borde bg-panel px-3 py-2">
                      <dt className="text-xs text-texto-3">{r.pregunta}</dt>
                      <dd className="mt-0.5 text-sm font-semibold">{r.respuesta || <span className="font-normal text-texto-3">Sin responder</span>}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
          {ladoVisto === "ficha" && <div role="tabpanel"><PanelFicha ficha={ficha} /></div>}
          {ladoVisto === "regalos" && regalos && (
            <div role="tabpanel" className="space-y-3">
              {regalos.map((g) => (
                <div key={g.titulo} className="space-y-1.5">
                  {regalos.length > 1 && <p className="titulo-seccion !text-primario">{g.titulo}</p>}
                  {g.regalos.map((r) => (
                    <div key={r.url} className="flex items-center gap-2 rounded-xl border border-borde bg-panel px-3 py-2">
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold" title={r.url}>{r.nombre}</span>
                      {!r.soloAbrir && <button type="button" className="inline-flex items-center gap-1 rounded-lg border border-borde bg-panel-2 px-2 py-1 text-xs font-semibold text-texto-2 hover:text-texto" aria-label={`Copiar el link de ${r.nombre}`} onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(r.url);
                          toast(`Link de ${r.nombre} copiado`);
                        } catch {
                          toast(`No se pudo copiar. Cópialo a mano: ${r.url}`, "error");
                        }
                      }}><Copy className="h-3.5 w-3.5" /> Copiar</button>}
                      <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-borde bg-panel-2 px-2 py-1 text-xs font-semibold text-primario hover:underline" aria-label={`Abrir ${r.nombre}`}><ExternalLink className="h-3.5 w-3.5" /> Abrir</a>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
          {ladoVisto === "objeciones" && (
            <div role="tabpanel" className="space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-3" />
                <input value={busca} onChange={(e) => setBusca(e.target.value)} className="campo pl-9" placeholder="Busca lo que te dice…" aria-label="Buscar objeción" />
              </div>
              {objeciones.length === 0 && <p className="py-4 text-center text-xs text-texto-3">No hay ninguna con eso.</p>}
              {objeciones.map((o) => (
                <div key={o.id} className={`rounded-xl border bg-panel ${abierta === o.id ? "border-primario/40" : "border-borde hover:border-borde-fuerte"}`}>
                  <button type="button" className="block w-full px-3 py-2 text-left text-sm font-semibold" onClick={() => { setAbierta(abierta === o.id ? null : o.id); void ficha.guardar(); }} aria-expanded={abierta === o.id}>
                    «{o.objecion}»
                  </button>
                  {abierta === o.id && <div className="px-3 pb-3"><TextoGuion texto={rellenar(o.respuesta, datos)} pequeno /></div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <footer className="border-t border-borde px-2 pb-2 pt-1.5 sm:px-5 sm:pb-3 sm:pt-2.5">
        {aviso && <p className="mb-2 rounded-lg bg-mal-suave px-3 py-2 text-sm text-mal" role="alert">{aviso}</p>}
        <p className="titulo-seccion mb-1 sm:mb-2">¿Cómo ha ido?</p>
        {/* 17 nov (Cristian): en el móvil, una sola fila fina con scroll para que el guion gane alto */}
        <div className="flex gap-1.5 overflow-x-auto overscroll-x-contain sm:grid sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] sm:overflow-visible">
          {resultados.map((r) => {
            // Sin remarcar la columna actual (Cristian, 10 nov: «quita el remarcado»)
            return (
              <button
                key={r.clave}
                type="button"
                aria-current={actual === r.clave ? "true" : undefined}
                className="flex min-h-9 shrink-0 items-center justify-start gap-1.5 whitespace-nowrap rounded-xl border border-borde bg-panel px-2.5 py-1 text-left text-xs font-semibold leading-tight hover:border-borde-fuerte sm:gap-2 sm:whitespace-normal sm:py-1.5"
                onClick={() => void conFichaGuardada(() => { pulsado.current = r.clave; onResultado(r.clave); })}
              >
                {r.icono} {r.texto}
              </button>
            );
          })}
          {onVenta && (
            <button
              type="button"
              className="flex min-h-9 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-[#15924a] bg-[#15924a] px-2.5 text-xs font-semibold text-white hover:brightness-110 sm:whitespace-normal sm:px-2"
              onClick={() => void conFichaGuardada(() => { pulsado.current = "vendido"; onVenta(); })}
            >
              <ShoppingCart className="h-4 w-4" /> Venta
            </button>
          )}
          {onSiguiente && (
            <button
              type="button"
              className="flex min-h-9 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-primario-boton px-2.5 text-xs font-semibold text-white shadow-[0_6px_20px_-8px_rgb(43_89_209/0.6)] hover:bg-primario-2 sm:whitespace-normal sm:px-2"
              title="Guarda los datos de este lead y abre el siguiente de la lista"
              onClick={() => {
                if (!pulsado.current) return setAviso("Antes de pasar al siguiente, marca cómo ha ido con este lead.");
                void conFichaGuardada(() => (guardarMarcas(), onSiguiente()));
              }}
            >
              Siguiente <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </footer>
    </Modal>
  );
}
