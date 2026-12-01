// Cristian, 1 dic 2026: como closers solo salen Facu, Aitzi, Nathalia Botero, Paula, José Gómez y Cristian.
// Estos ya no salen en ninguna lista (desplegables, rotación, KPIs, ranking…). No se borra nada: sus cuentas, leads,
// citas y ventas siguen en la base, y las pantallas Equipo y Finanzas los siguen viendo.
export const CLOSERS_OCULTOS = new Set([
  "9bd9131a-7e91-4e6a-a821-5329fca30eec", // Thiago closer
  "6a892c29-164b-4779-b121-53e3bbaa0a3e", // Natalia Iglesia
  "baf27b82-302a-49cb-a537-e36261eaeaba", // Mariano Molina
  "c8bfcc61-47be-4692-9b5c-869e124df898", // Andrea Vázquez Acosta
  "3b4e02b3-adb6-4913-a2e1-8f2433a0796d", // Christian Bergsneider
  "77b03f79-ebd5-438b-8294-1079e53114f6", // Test Cris Closer Latam
  "e987b60a-d7cc-4fea-b36f-1db1501450ff", // Closer Test
]);

// Callers con «también closer» que ya no salen como closers (siguen saliendo como callers)
const SOLO_CALLERS = new Set([
  "89f80a81-094d-492c-b2fc-9618b5497731", // Estefanía Rodríguez
  "ef0f0ed9-4d24-4d0e-8b89-507ab5aca819", // Yara
]);

export function sinClosersOcultos<T extends { id: string; tambien_closer?: boolean }>(gente: T[]): T[] {
  return gente.filter((p) => !CLOSERS_OCULTOS.has(p.id)).map((p) => (SOLO_CALLERS.has(p.id) && p.tambien_closer ? { ...p, tambien_closer: false } : p));
}
