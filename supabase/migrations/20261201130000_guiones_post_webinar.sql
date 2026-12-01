-- 1 dic 2026 (Cristian): tercer guion del caller, «Post webinar» (agendar con el closer a quien vio la masterclass).
-- Solo amplía los tipos permitidos; las filas de hoy no cambian.
alter table public.guiones drop constraint if exists guiones_tipo_check;
alter table public.guiones add constraint guiones_tipo_check check (tipo in ('biblioteca', 'webinar', 'post_webinar'));
