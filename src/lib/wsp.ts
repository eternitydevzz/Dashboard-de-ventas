// 1 dic 2026 (Cristian): al pulsar «Wsp» / «Abrir en wsp», WhatsApp se abre con este mensaje ya escrito.
// Solo el primer nombre de cada uno, como en el guion. wa.me quiere el teléfono solo con dígitos.
export function mensajeWsp(nombreLead: string, miNombre: string) {
  const lead = nombreLead.trim().split(/\s+/)[0] ?? "";
  const yo = miNombre.trim().split(/\s+/)[0] ?? "";
  if (!yo) return "";
  return `Hola${lead ? ` ${lead}` : ""} soy ${yo}, de Código Maestria!`;
}

export function enlaceWsp(telefono: string | null | undefined, nombreLead: string, miNombre: string) {
  const tel = (telefono ?? "").replace(/[^\d]/g, "");
  if (!tel) return "";
  const texto = mensajeWsp(nombreLead, miNombre);
  return `https://wa.me/${tel}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
}
