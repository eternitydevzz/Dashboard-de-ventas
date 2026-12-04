"use client";

import { useEffect, useState } from "react";
import { leerNotas } from "./ficha-acciones";

type Nota = { id: string; nota: string; cuando: string; quien: string };

// Cristian, 4 dic: las notas de las ventanas («→ Interesado · 4★ · lo que dijo») se guardaban en el historial pero
// «Mis leads» no las enseñaba y el equipo creía que se borraban. `clave` cambia al guardar un resultado: se vuelven a leer.
export function NotasLead({ leadId, clave, fecha }: { leadId: string; clave: string; fecha: (iso: string) => string }) {
  const [notas, setNotas] = useState<Nota[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let vivo = true;
    void leerNotas(leadId).then(
      (r) => {
        if (!vivo) return;
        if (r && typeof r === "object" && "error" in r) return setError(String(r.error));
        setError("");
        setNotas(r as Nota[]);
      },
      () => vivo && setError("No se pudieron cargar las notas.")
    );
    return () => {
      vivo = false;
    };
  }, [leadId, clave]);

  return (
    <section className="tarjeta px-4 py-4 sm:px-5">
      <h3 className="mb-3 text-[15px] font-semibold">Notas</h3>
      {error ? (
        <p className="text-sm text-mal">{error}</p>
      ) : notas === null ? (
        <p className="text-sm text-texto-3">Cargando…</p>
      ) : notas.length === 0 ? (
        <p className="text-sm text-texto-3">Todavía no hay notas de este lead.</p>
      ) : (
        <ul className="space-y-2">
          {notas.map((n) => (
            <li key={n.id} className="rounded-xl border border-borde bg-panel-2 px-3 py-2">
              <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-texto-3">
                <b className="text-texto-2">{n.quien}</b>
                <span className="ml-auto">{fecha(n.cuando)}</span>
              </div>
              <p className="mt-0.5 whitespace-pre-wrap break-words text-sm">{n.nota}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
