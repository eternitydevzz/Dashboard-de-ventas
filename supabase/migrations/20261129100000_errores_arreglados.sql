-- 29 nov 2026 (Cristian): marcar un error como arreglado (desde Admin → Errores o con Claude por el MCP) lo oculta con
-- historial: quién y cuándo. Si el mismo error vuelve a pasar después (ultimo_en > arreglado_en), se ve otra vez.
-- Solo AÑADE columnas; registrar_error_app no cambia.
alter table public.errores_app add column if not exists arreglado_en timestamptz;
alter table public.errores_app add column if not exists arreglado_por text;
