import "server-only";
import { equipo } from "@/lib/datos";
import { ErrorUsuario } from "@/lib/resultado";
import { esCloser } from "@/lib/tipos";

// «Agendar manual» (Cristian, 1 dic): solo en leads ☆ y con un closer de las listas (no uno oculto ni de otro proyecto)
export async function exigirCloserElegible(proyectoId: string, closerId: string, lanzamiento: boolean | null | undefined) {
  if (!lanzamiento) throw new ErrorUsuario("«Agendar manual» solo es para leads de lanzamiento (☆).");
  if (!(await equipo(proyectoId)).some((g) => g.id === closerId && esCloser(g))) throw new ErrorUsuario("Elige un closer de la lista.");
}
