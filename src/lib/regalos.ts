// 1 dic 2026 (Cristian): links que el caller manda en los guiones «Webinars» y «Post webinar» (pestaña «Regalos»,
// en lugar de «Objeciones»), con «Copiar» y «Abrir». Cada caller ve los de su equipo; jefes y sin equipo, los dos.
import type { Mercado } from "@/lib/mercado";

export type Regalo = { nombre: string; url: string; soloAbrir?: boolean }; // soloAbrir: sin «Copiar» (Cristian, 1 dic: los vídeos)
export type GrupoRegalos = { titulo: string; regalos: Regalo[] };

const regalos = (pais: "esp" | "usa") => Array.from({ length: 7 }, (_, i) => ({ nombre: `Regalo ${i + 1}`, url: `https://clase.codigomaestria.com/regalo-${pais}-${i + 1}` }));

// Cristian, 1 dic: la carpeta de vídeos, la misma para los dos equipos, solo con «Abrir»
const VIDEOS: Regalo = { nombre: "Videos", url: "https://drive.google.com/drive/folders/115wxjVGImY7hOw4aXpiyeIcFCuO5soOc", soloAbrir: true };

const ESPANA: GrupoRegalos = { titulo: "España", regalos: [...regalos("esp"), { nombre: "Grupo WhatsApp", url: "https://chat.whatsapp.com/BxvlRB444imEHSdGqWnP5p" }, VIDEOS] };
const USA: GrupoRegalos = { titulo: "USA", regalos: [...regalos("usa"), { nombre: "Grupo WhatsApp", url: "https://chat.whatsapp.com/E4QoYZS6TA20fgTFUobR2F" }, VIDEOS] };

export function regalosPara(mercado: Mercado | null, jefe: boolean): GrupoRegalos[] {
  if (jefe || !mercado) return [ESPANA, USA];
  return [mercado === "es" ? ESPANA : USA];
}
