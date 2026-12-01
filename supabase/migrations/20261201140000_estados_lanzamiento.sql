-- Cristian, 1 dic 2026: los leads de lanzamiento (☆) tienen su propia vista en la cola del caller («Lanzamientos»)
-- con 4 columnas nuevas de temperatura: Frío, Curioso, Interesado y Oportunidad (cada botón mueve a la suya).
-- Solo AÑADE estados; los 11 de siempre siguen igual. Las 15 columnas de «Callers» quedan:
--   Leads → Wsp enviado → Frío → Curioso → Interesado → Oportunidad → No interesa → Seguimiento → Llamar luego →
--   Link enviado → Agendado → Confirma Agenda → Reagendado → Descartado → Cerrados
-- Además, los ☆ que estaban en «Descartado» (columna que no sale en Lanzamientos) pasan a «No interesa».

alter table public.leads drop constraint leads_estado_caller_check;
alter table public.etapas drop constraint etapas_estado_caller_check;
alter table public.leads add constraint leads_estado_caller_check check (estado_caller in (
  'nuevo', 'wsp_enviado', 'frio', 'curioso', 'interesado', 'oportunidad', 'no_interesa', 'seguimiento', 'llamar_luego',
  'link_enviado', 'agendado', 'confirma_agenda', 'reagendado', 'descartado', 'vendido'));
alter table public.etapas add constraint etapas_estado_caller_check check (estado_caller in (
  'nuevo', 'wsp_enviado', 'frio', 'curioso', 'interesado', 'oportunidad', 'no_interesa', 'seguimiento', 'llamar_luego',
  'link_enviado', 'agendado', 'confirma_agenda', 'reagendado', 'descartado', 'vendido'));

-- 1) Las 4 columnas nuevas en cada «Callers» y el orden de las 15
insert into public.etapas (pipeline_id, nombre, orden, color, estado_caller)
select p.id, x.nombre, x.orden, x.color, x.estado
from public.pipelines p
cross join (values
  ('frio', 'Frío', 2, '#5b8def'), ('curioso', 'Curioso', 3, '#9b6bdb'),
  ('interesado', 'Interesado', 4, '#d9930d'), ('oportunidad', 'Oportunidad', 5, '#e0457b')
) as x (estado, nombre, orden, color)
where p.tipo = 'callers'
  and not exists (select 1 from public.etapas e where e.pipeline_id = p.id and e.estado_caller = x.estado);

update public.etapas e set orden = x.orden
from public.pipelines p,
  (values
    ('nuevo', 0), ('wsp_enviado', 1), ('frio', 2), ('curioso', 3), ('interesado', 4), ('oportunidad', 5), ('no_interesa', 6),
    ('seguimiento', 7), ('llamar_luego', 8), ('link_enviado', 9), ('agendado', 10), ('confirma_agenda', 11), ('reagendado', 12),
    ('descartado', 13), ('vendido', 14)
  ) as x (estado, orden)
where p.id = e.pipeline_id and p.tipo = 'callers' and e.estado_caller = x.estado;

-- 2) ☆ en «Descartado» → «No interesa» (el trigger leads_columna_callers los cambia de columna)
update public.leads set estado_caller = 'no_interesa' where lanzamiento and estado_caller = 'descartado';

-- 3) Los proyectos nuevos nacen con las 15 columnas (última versión: 20261119100000; «Closers» igual)
create or replace function public.crear_pipelines_equipo(p_proyecto uuid) returns void
language plpgsql set search_path = public as $$
declare
  pc uuid;
begin
  if not exists (select 1 from pipelines where proyecto_id = p_proyecto and tipo = 'callers') then
    insert into pipelines (proyecto_id, nombre, orden, tipo) values (p_proyecto, 'Callers', 1000, 'callers') returning id into pc;
    insert into etapas (pipeline_id, nombre, orden, color, estado_caller) values
      (pc, 'Leads', 0, '#64748b', 'nuevo'),
      (pc, 'Wsp enviado', 1, '#15924a', 'wsp_enviado'),
      (pc, 'Frío', 2, '#5b8def', 'frio'),
      (pc, 'Curioso', 3, '#9b6bdb', 'curioso'),
      (pc, 'Interesado', 4, '#d9930d', 'interesado'),
      (pc, 'Oportunidad', 5, '#e0457b', 'oportunidad'),
      (pc, 'No interesa', 6, '#d0303f', 'no_interesa'),
      (pc, 'Seguimiento', 7, '#c98a12', 'seguimiento'),
      (pc, 'Llamar luego', 8, '#c46a08', 'llamar_luego'),
      (pc, 'Link enviado', 9, '#0d9488', 'link_enviado'),
      (pc, 'Agendado', 10, '#3f6ee6', 'agendado'),
      (pc, 'Confirma Agenda', 11, '#0891b2', 'confirma_agenda'),
      (pc, 'Reagendado', 12, '#7c4ddb', 'reagendado'),
      (pc, 'Descartado', 13, '#7b1a22', 'descartado'),
      (pc, 'Cerrados', 14, '#16a34a', 'vendido');
  end if;
  if not exists (select 1 from pipelines where proyecto_id = p_proyecto and tipo = 'closers') then
    insert into pipelines (proyecto_id, nombre, orden, tipo) values (p_proyecto, 'Closers', 1001, 'closers') returning id into pc;
    insert into etapas (pipeline_id, nombre, orden, color, columna_cita) values
      (pc, 'Pendiente', 0, 'var(--aviso)', 'pendiente'),
      (pc, 'Confirmación pendiente', 1, 'var(--oro)', 'confirmacion_pendiente'),
      (pc, 'Confirmado', 2, 'var(--ok)', 'confirmada'),
      (pc, 'No califica', 3, 'var(--mal)', 'no_califica'),
      (pc, 'Pendientes (ya pasaron)', 4, 'var(--aviso)', 'pendientes'),
      (pc, 'Reagendadas', 5, 'var(--oro)', 'reagendadas'),
      (pc, 'Reserva', 6, 'var(--primario)', 'reserva'),
      (pc, 'Cuotas', 7, 'var(--morado)', 'cuotas'),
      (pc, 'Cerradas', 8, 'var(--ok)', 'cerradas'),
      (pc, 'En seguimiento', 9, 'var(--oro)', 'seguimiento'),
      (pc, 'No-show', 10, 'var(--mal)', 'no_show'),
      (pc, 'Canceladas', 11, 'var(--texto-3)', 'cancelada'),
      (pc, 'Perdidas', 12, 'var(--mal)', 'perdida');
  end if;
end $$;

revoke execute on function public.crear_pipelines_equipo(uuid) from public, anon, authenticated;
grant execute on function public.crear_pipelines_equipo(uuid) to service_role;
