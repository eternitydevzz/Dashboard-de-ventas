"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { useAccion } from "@/components/acciones-lead";
import { confirmar } from "@/components/dialogos";
import { Insignia, Seccion } from "@/components/ui";
import { marcarErroresArreglados } from "./errores-acciones";

// 29 nov 2026 (Cristian): Administración → Errores (solo CEO). Los errores de la campana con su detalle y el botón
// «Arreglado» (se ocultan con quién y cuándo; si vuelven a pasar, salen otra vez). Fechas ya pintadas en el servidor.
export type FilaError = { id: string; sitio: string; texto: string; veces: number; primero: string; ultimo: string; estado: "abierto" | "volvio" | "arreglado"; arreglado: string | null; sinProyecto: boolean };

const ESTADO = { abierto: { t: "Abierto", tono: "mal" }, volvio: { t: "Volvió a pasar", tono: "aviso" }, arreglado: { t: "Arreglado", tono: "ok" } } as const;

export function PantallaErrores({ filas, todos }: { filas: FilaError[]; todos: boolean }) {
  const { pendiente, ejecutar } = useAccion();
  const abiertos = filas.filter((f) => f.estado !== "arreglado");
  const marcar = (ids: string[], msj: string) => ejecutar(() => marcarErroresArreglados(ids), msj);
  return (
    <Seccion
      titulo={`Errores de la app · ${abiertos.length} abierto(s)`}
      acciones={
        <div className="flex flex-wrap items-center gap-2">
          <Link href={todos ? "/admin?tab=errores" : "/admin?tab=errores&todos=1"} className="btn-secundario px-2 py-1 text-xs">{todos ? "Solo los abiertos" : "Ver también los arreglados"}</Link>
          {abiertos.length > 1 && (
            <button type="button" className="btn-secundario inline-flex items-center gap-1 px-2 py-1 text-xs" disabled={pendiente} onClick={async () => (await confirmar(`¿Marcar los ${abiertos.length} errores abiertos como arreglados? Si vuelven a pasar, saldrán otra vez.`, { boton: "Marcar" })) && marcar(abiertos.map((f) => f.id), "Errores marcados como arreglados")}>
              <Check className="h-3.5 w-3.5" />Todos arreglados
            </button>
          )}
        </div>
      }
    >
      <p className="mb-3 text-sm text-texto-2">Los mismos de la campana, con su detalle (se guardan 30 días). «Arreglado» los quita de la campana y del email diario guardando quién y cuándo; si el error vuelve a pasar, sale otra vez. También se pueden ver y marcar con Claude (MCP: herramientas «errores» y «marcar_errores_arreglados»).</p>
      {filas.length ? (
        <div className="-mx-4 overflow-x-auto sm:-mx-5">
          <table className="tabla">
            <thead><tr><th>Estado</th><th>Dónde</th><th>Qué pasó</th><th>Veces</th><th>Primera / última vez</th><th></th></tr></thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.id} className={f.estado === "arreglado" ? "opacity-60" : ""}>
                  <td><Insignia tono={ESTADO[f.estado].tono}>{ESTADO[f.estado].t}</Insignia>{f.arreglado && <div className="mt-1 text-xs text-texto-3">{f.arreglado}</div>}</td>
                  <td className="text-xs">{f.sitio}{f.sinProyecto && <div className="text-texto-3">sin proyecto</div>}</td>
                  <td className="max-w-md break-words text-sm">{f.texto}</td>
                  <td className="tabular-nums">{f.veces}</td>
                  <td className="whitespace-nowrap text-xs text-texto-2">{f.primero}<br />{f.ultimo}</td>
                  <td>{f.estado !== "arreglado" && <button type="button" className="btn-secundario inline-flex items-center gap-1 px-2 py-1 text-xs" disabled={pendiente} aria-label={`Marcar como arreglado: ${f.texto}`} onClick={() => marcar([f.id], "Marcado como arreglado")}><Check className="h-3.5 w-3.5" />Arreglado</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-texto-3">{todos ? "No hay errores en los últimos 30 días." : "Sin errores abiertos."}</p>
      )}
    </Seccion>
  );
}
