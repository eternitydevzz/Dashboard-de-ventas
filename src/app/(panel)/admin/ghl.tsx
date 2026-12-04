"use client";

import { useState } from "react";
import { sinVaciar } from "@/components/sin-vaciar";
import { PlugZap, Save, Search } from "lucide-react";
import { useAccion, Mensajes } from "@/components/acciones-lead";
import { exigirOk } from "@/lib/resultado-cliente";
import { buscarEnGhl, copiarCalendario, igualarCalendario, verCalendarioGhl, guardarCalendarioCloser, guardarCalendariosProyecto, guardarConexionGhl, guardarUsuarioGhl, probarConexionGhl } from "./acciones";
import type { CalendarioGhl, UsuarioGhl as UsuarioDeGhl } from "@/lib/ghl";

// Conexión con la API de GHL (token privado + subcuenta). El token nunca vuelve al navegador.
export function ConexionGhl({ locationId, tieneToken }: { locationId: string; tieneToken: boolean }) {
  const { pendiente, error, ejecutar } = useAccion();
  const [ok, setOk] = useState("");
  return (
    <form
      className="space-y-3"
      onSubmit={sinVaciar((fd) => {
        setOk("");
        ejecutar(() => guardarConexionGhl(String(fd.get("token") ?? ""), String(fd.get("location") ?? "")), "Conexión con GHL guardada");
      })}
    >
      <div>
        <label className="etiqueta-campo" htmlFor="ghl-private-integration-token-ajus">Private Integration Token (Ajustes → Private Integrations en GHL)</label>
        <input id="ghl-private-integration-token-ajus" name="token" type="password" autoComplete="off" className="campo" placeholder={tieneToken ? "•••••••• guardado (déjalo vacío para no cambiarlo)" : "pit-…"} />
        <p className="mt-1 text-xs text-texto-3">Qué usa la app — lectura: calendarios y citas (<code>calendars.readonly</code>, <code>calendars/events.readonly</code>), contactos (<code>contacts.readonly</code>), conversaciones (<code>conversations/message.readonly</code>), oportunidades (<code>opportunities.readonly</code>), campos (<code>locations/customFields.readonly</code>); escritura: <code>contacts.write</code>, <code>opportunities.write</code>, <code>calendars/events.write</code>. La integración «App Eternity (dashboard)» tiene todos los permisos por decisión de Cristian (8 nov 2026).</p>
      </div>
      <label className="block"><span className="etiqueta-campo">Id de la subcuenta (Location ID)</span><input name="location" required defaultValue={locationId} className="campo" /></label>
      <div className="flex flex-wrap gap-2">
        <button className="btn-primario" disabled={pendiente}><Save className="h-4 w-4" /> Guardar</button>
        <button
          type="button"
          className="btn-secundario"
          disabled={pendiente}
          onClick={() =>
            ejecutar(async () => {
              const r = (await exigirOk(probarConexionGhl())) as { ok: string };
              setOk(r.ok);
            })
          }
        >
          <PlugZap className="h-4 w-4" /> Probar conexión
        </button>
      </div>
      <Mensajes error={error} ok={ok} />
    </form>
  );
}

// Calendarios de GHL del proyecto: un id por línea. Vacío = por closer, como antes.
export function CalendariosProyecto({ ids }: { ids: string[] }) {
  const { pendiente, error, ejecutar } = useAccion();
  return (
    <form className="space-y-2" onSubmit={sinVaciar((fd) => ejecutar(() => guardarCalendariosProyecto(String(fd.get("ids") ?? "").split("\n")), "Calendarios del proyecto guardados"))}>
      <label className="block">
        <span className="etiqueta-campo">Calendarios de GHL del proyecto (un id por línea)</span>
        <textarea name="ids" rows={4} defaultValue={ids.join("\n")} className="campo font-mono text-xs" placeholder="Calendar ID" />
      </label>
      <p className="text-xs text-texto-3">Si lo dejas vacío, la app lee el calendario de cada closer.</p>
      <button className="btn-secundario" disabled={pendiente}><Save className="h-4 w-4" /> Guardar</button>
      {error && <p className="text-xs text-mal">{error}</p>}
    </form>
  );
}

export function CalendarioCloser({ perfilId, nombre, calendarId, userId }: { perfilId: string; nombre: string; calendarId: string; userId: string }) {
  const { pendiente, error, ejecutar } = useAccion();
  return (
    <form className="grid gap-2 rounded-lg border border-borde bg-panel-2 p-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end" onSubmit={sinVaciar((fd) => ejecutar(() => guardarCalendarioCloser(perfilId, String(fd.get("cal") ?? ""), String(fd.get("user") ?? "")), `Calendario de ${nombre} guardado`))}>
      <div className="text-sm font-medium sm:pb-2">{nombre}</div>
      <label className="block"><span className="etiqueta-campo">Id del calendario</span><input name="cal" defaultValue={calendarId} className="campo" placeholder="Calendar ID" /></label>
      <label className="block"><span className="etiqueta-campo">o id de usuario de GHL</span><input name="user" defaultValue={userId} className="campo" placeholder="User ID" /></label>
      <button className="btn-secundario" disabled={pendiente}><Save className="h-4 w-4" /> Guardar</button>
      {error && <p className="text-xs text-mal sm:col-span-4">{error}</p>}
    </form>
  );
}

// Usuario de GHL de alguien que no es closer (callers, directores): para saber quién hizo cada llamada (V2-11)
export function UsuarioGhl({ perfilId, nombre, rol, userId }: { perfilId: string; nombre: string; rol: string; userId: string }) {
  const { pendiente, error, ejecutar } = useAccion();
  return (
    <form className="flex flex-wrap items-center gap-2 rounded-lg border border-borde bg-panel-2 px-3 py-2 text-sm" onSubmit={sinVaciar((fd) => ejecutar(() => guardarUsuarioGhl(perfilId, String(fd.get("user") ?? "")), `Usuario de GHL de ${nombre} guardado`))}>
      <span className="w-40 truncate font-medium">{nombre} <span className="text-xs text-texto-3">{rol}</span></span>
      <input name="user" defaultValue={userId} className="campo w-56 py-1" placeholder="User ID de GHL" aria-label={`Usuario de GHL de ${nombre}`} />
      <button className="btn-secundario px-2 py-1 text-xs" disabled={pendiente}>Guardar</button>
      {error && <span className="w-full text-xs text-mal">{error}</span>}
    </form>
  );
}

// Cristian, 3 dic: «Buscar en GHL»: los calendarios y usuarios de la subcuenta, con su id, para copiarlos en cada closer
export function BuscarEnGhl() {
  const { pendiente, error, ejecutar } = useAccion();
  const [datos, setDatos] = useState<{ usuarios: UsuarioDeGhl[] | null; calendarios: CalendarioGhl[] | null; errores: string[] } | null>(null);
  const nombre = new Map((datos?.usuarios ?? []).map((u) => [u.id, u.nombre]));
  const id = "font-mono text-xs text-texto-2 select-all";
  return (
    <div className="space-y-3">
      <button type="button" className="btn-secundario" disabled={pendiente} onClick={() => ejecutar(async () => setDatos((await exigirOk(buscarEnGhl())) as NonNullable<typeof datos>))}>
        <Search className="h-4 w-4" /> {pendiente ? "Buscando…" : "Buscar en GHL"}
      </button>
      {error && <p className="text-xs text-mal">{error}</p>}
      {datos?.errores.map((e) => <p key={e} className="text-xs text-mal">{e}</p>)}
      {datos?.calendarios && datos.usuarios && <CopiarCalendario calendarios={datos.calendarios} usuarios={datos.usuarios} />}
      {datos?.calendarios && <IgualarCalendario calendarios={datos.calendarios} />}
      {datos && (
        <div className="grid gap-4 lg:grid-cols-2">
          {datos.calendarios && (
            <div>
              <div className="etiqueta-campo">Calendarios ({datos.calendarios.length})</div>
              <ul className="space-y-1.5 text-sm">
                {datos.calendarios.map((c) => (
                  <li key={c.id} className="rounded-lg border border-borde bg-panel-2 px-3 py-2">
                    <div className="font-medium">{c.nombre}</div>
                    <div className={id}>{c.id}</div>
                    {c.usuarios.length > 0 && <div className="text-xs text-texto-3">{c.usuarios.map((u) => nombre.get(u) ?? u).join(" · ")}</div>}
                    <VerAjustes id={c.id} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {datos.usuarios && (
            <div>
              <div className="etiqueta-campo">Usuarios ({datos.usuarios.length})</div>
              <ul className="space-y-1.5 text-sm">
                {datos.usuarios.map((u) => (
                  <li key={u.id} className="rounded-lg border border-borde bg-panel-2 px-3 py-2">
                    <div className="font-medium">{u.nombre}{u.email && <span className="ml-2 text-xs font-normal text-texto-3">{u.email}</span>}</div>
                    <div className={id}>{u.id}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Cristian, 3 dic: crea en GHL un calendario igual que otro (p. ej. «0. Calendar Paula») para otro closer
function CopiarCalendario({ calendarios, usuarios }: { calendarios: CalendarioGhl[]; usuarios: UsuarioDeGhl[] }) {
  const { pendiente, error, ejecutar } = useAccion();
  const [ok, setOk] = useState("");
  return (
    <form
      className="grid gap-2 rounded-lg border border-borde bg-panel-2 p-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
      onSubmit={sinVaciar((fd) => {
        setOk("");
        ejecutar(async () => setOk(((await exigirOk(copiarCalendario(String(fd.get("origen") ?? ""), String(fd.get("nombre") ?? ""), String(fd.get("usuario") ?? "")))) as { ok: string }).ok));
      })}
    >
      <label className="block"><span className="etiqueta-campo">Copiar calendario</span>
        <select name="origen" required className="campo">{calendarios.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
      </label>
      <label className="block"><span className="etiqueta-campo">Nombre del nuevo</span><input name="nombre" required className="campo" placeholder="0. Calendar …" /></label>
      <label className="block"><span className="etiqueta-campo">Para el usuario</span>
        <select name="usuario" required className="campo">{usuarios.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</select>
      </label>
      <button className="btn-secundario" disabled={pendiente}>{pendiente ? "Creando…" : "Crear en GHL"}</button>
      {(error || ok) && <p className={`text-xs sm:col-span-4 ${error ? "text-mal" : "text-ok-texto"}`}>{error || ok}</p>}
    </form>
  );
}

// Cristian, 4 dic: los ajustes del calendario tal cual los da GHL (solo lectura), para revisar su horario
function VerAjustes({ id }: { id: string }) {
  const { pendiente, error, ejecutar } = useAccion();
  const [json, setJson] = useState("");
  return (
    <div className="mt-1">
      <button type="button" className="text-xs text-texto-2 underline" disabled={pendiente} onClick={() => ejecutar(async () => setJson(JSON.stringify(((await exigirOk(verCalendarioGhl(id))) as { calendario: unknown }).calendario, null, 2)))}>
        {pendiente ? "Leyendo…" : "Ver ajustes"}
      </button>
      {error && <p className="text-xs text-mal">{error}</p>}
      {json && <pre data-ajustes={id} className="mt-1 max-h-80 overflow-auto rounded bg-panel p-2 text-[11px]">{json}</pre>}
    </div>
  );
}

// Cristian, 4 dic: un calendario toma de otro la página de gracias y el margen antes de la cita
function IgualarCalendario({ calendarios }: { calendarios: CalendarioGhl[] }) {
  const { pendiente, error, ejecutar } = useAccion();
  const [ok, setOk] = useState("");
  return (
    <form
      className="grid gap-2 rounded-lg border border-borde bg-panel-2 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      onSubmit={sinVaciar((fd) => {
        setOk("");
        ejecutar(async () => setOk(((await exigirOk(igualarCalendario(String(fd.get("origen") ?? ""), String(fd.get("destino") ?? "")))) as { ok: string }).ok));
      })}
    >
      <label className="block"><span className="etiqueta-campo">Igualar ajustes (página de gracias y margen) desde</span>
        <select name="origen" required className="campo">{calendarios.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
      </label>
      <label className="block"><span className="etiqueta-campo">al calendario</span>
        <select name="destino" required className="campo">{calendarios.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
      </label>
      <button className="btn-secundario" disabled={pendiente}>{pendiente ? "Guardando…" : "Igualar en GHL"}</button>
      {(error || ok) && <p className={`text-xs sm:col-span-3 ${error ? "text-mal" : "text-ok-texto"}`}>{error || ok}</p>}
    </form>
  );
}
