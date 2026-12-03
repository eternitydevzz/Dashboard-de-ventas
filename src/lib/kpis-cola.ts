import "server-only";
import { db, todas } from "@/lib/datos";
import { leadsLlamados } from "@/lib/metricas";

// Cristian, 14 nov: llamadas de hoy = leads distintos con cualquier botón de resultado (también WhatsApp); «hoy» es un
// solo día, así que 1 por lead y día = leads distintos. Contactados = el mismo número. Igual que KPIs, Mi Funnel y Ranking.
export const llamadasHoyCola = (acts: { lead_id: string; tipo: string; resultado: string | null }[]) => leadsLlamados(acts).size;

// KPIs de hoy de la cola («Mis leads» / «Callers»). F4 (plan Callers, 7 nov): todo filtra por proyecto.
// C11 (7c.1): ya no se cuentan las ventas (F6: el caller no vende); las actividades llevan el lead para contar
// contactos como personas distintas.
// Cristian, 1 dic: cuenta lo que se pulse en los leads de la cola, lo pulse quien lo pulse (Aitzi trabaja su cola con su
// cuenta de directora y salía 0), más lo que pulsó la dueña de la cola en otros leads (como antes).
type Act = { id: string; tipo: string; resultado: string | null; lead_id: string };
export async function kpisHoyCola(proyectoId: string, personaId: string, desdeIso: string, campo: "caller_id" | "closer_id" = "caller_id") {
  // D43: las actividades de hoy pueden pasar de 1.000 filas: todas() paginan (con orden fijo para no saltar filas)
  const [mias, deLaCola, citasMias, citasCola] = await Promise.all([
    todas<Act>((d, h) => db().from("actividades").select("id, tipo, resultado, lead_id").eq("proyecto_id", proyectoId).eq("perfil_id", personaId).gte("creado_en", desdeIso).order("id").range(d, h)),
    todas<Act>((d, h) => db().from("actividades").select(`id, tipo, resultado, lead_id, leads!inner(${campo})`).eq("proyecto_id", proyectoId).eq(`leads.${campo}`, personaId).gte("creado_en", desdeIso).order("id").range(d, h)),
    todas<{ id: string }>((d, h) => db().from("citas").select("id").eq("proyecto_id", proyectoId).eq("agendada_por", personaId).gte("creado_en", desdeIso).order("id").range(d, h)),
    // las que agenda alguien del equipo en un lead de la cola (las que reserva el lead solo, sin `agendada_por`, no)
    todas<{ id: string }>((d, h) => db().from("citas").select(`id, leads!inner(${campo})`).eq("proyecto_id", proyectoId).eq(`leads.${campo}`, personaId).not("agendada_por", "is", null).gte("creado_en", desdeIso).order("id").range(d, h)),
  ]);
  const acts = [...new Map([...mias, ...deLaCola].map((a, i) => [a.id ?? i, { tipo: a.tipo, resultado: a.resultado, lead_id: a.lead_id }])).values()];
  return { acts, citas: new Set([...citasMias, ...citasCola].map((c) => c.id)).size };
}

// Cristian, 3 dic: «Prioridad S» (de Seguimiento) = leads de la cola que ya tuvieron alguna cita y no tienen venta
export async function leadsPrioridadS(proyectoId: string, personaId: string, campo: "caller_id" | "closer_id" = "caller_id") {
  const [citas, ventas] = await Promise.all([
    todas<{ lead_id: string }>((d, h) => db().from("citas").select(`lead_id, leads!inner(${campo})`).eq("proyecto_id", proyectoId).eq(`leads.${campo}`, personaId).order("id").range(d, h)),
    todas<{ lead_id: string }>((d, h) => db().from("ventas").select(`lead_id, leads!inner(${campo})`).eq("proyecto_id", proyectoId).eq(`leads.${campo}`, personaId).order("id").range(d, h)),
  ]);
  const compraron = new Set(ventas.map((v) => v.lead_id));
  return new Set(citas.map((c) => c.lead_id).filter((id) => id && !compraron.has(id)));
}
