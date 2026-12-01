-- 1 dic 2026 (Cristian): el caller tiene 2 guiones, en pestañas: «Biblioteca» (el de siempre) y «Webinars».
-- Solo AÑADE: la columna `tipo` (las filas de hoy pasan a «biblioteca») y la clave con el tipo.
alter table public.guiones add column if not exists tipo text not null default 'biblioteca' check (tipo in ('biblioteca', 'webinar'));
alter table public.guiones drop constraint guiones_pkey;
alter table public.guiones add primary key (proyecto_id, rol, mercado, tipo);
