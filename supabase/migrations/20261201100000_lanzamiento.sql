-- 1 dic 2026 (Cristian): estrella blanca ☆ en los leads de lanzamiento (ads), para que todo el equipo los vea.
-- Lead de lanzamiento = estuvo alguna vez en un pipeline cuyo nombre lleva «webinar ads» o «lanzamiento»
-- (también los próximos lanzamientos). La marca NO se quita aunque el lead salga del pipeline.
-- Solo AÑADE: una columna, 3 triggers y la marca a los que ya están.

alter table public.leads add column if not exists lanzamiento boolean not null default false;

create or replace function public.es_pipeline_lanzamiento(nombre text) returns boolean
language sql immutable as $$
  select coalesce(nombre ilike '%webinar ads%' or nombre ilike '%lanzamiento%', false)
$$;

-- 1) Al entrar el lead o cambiarle el pipeline principal
create or replace function public.lead_marca_lanzamiento() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not new.lanzamiento and new.pipeline_id is not null
     and exists (select 1 from pipelines p where p.id = new.pipeline_id and es_pipeline_lanzamiento(p.nombre)) then
    new.lanzamiento := true;
  end if;
  return new;
end;
$$;

drop trigger if exists leads_marca_lanzamiento on public.leads;
create trigger leads_marca_lanzamiento
  before insert or update of pipeline_id on public.leads
  for each row execute function public.lead_marca_lanzamiento();

-- 2) Al ponerle una tarjeta extra en un pipeline de lanzamiento
create or replace function public.tarjeta_marca_lanzamiento() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from pipelines p where p.id = new.pipeline_id and es_pipeline_lanzamiento(p.nombre)) then
    update leads set lanzamiento = true where id = new.lead_id and not lanzamiento;
  end if;
  return new;
end;
$$;

drop trigger if exists tarjetas_marca_lanzamiento on public.tarjetas_extra;
create trigger tarjetas_marca_lanzamiento
  after insert or update of pipeline_id on public.tarjetas_extra
  for each row execute function public.tarjeta_marca_lanzamiento();

-- 3) Si a un pipeline se le pone un nombre de lanzamiento, sus leads pasan a serlo
create or replace function public.pipeline_marca_lanzamiento() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if es_pipeline_lanzamiento(new.nombre) then
    update leads l set lanzamiento = true
    where not l.lanzamiento
      and (l.pipeline_id = new.id or exists (select 1 from tarjetas_extra x where x.lead_id = l.id and x.pipeline_id = new.id));
  end if;
  return new;
end;
$$;

drop trigger if exists pipelines_marca_lanzamiento on public.pipelines;
create trigger pipelines_marca_lanzamiento
  after insert or update of nombre on public.pipelines
  for each row execute function public.pipeline_marca_lanzamiento();

-- 4) Los que ya están (1 dic: 147 + 85 por pipeline principal y 3 solo por tarjeta extra)
update public.leads l set lanzamiento = true
where not l.lanzamiento and (
  exists (select 1 from public.pipelines p where p.id = l.pipeline_id and public.es_pipeline_lanzamiento(p.nombre))
  or exists (select 1 from public.tarjetas_extra x join public.pipelines p on p.id = x.pipeline_id
             where x.lead_id = l.id and public.es_pipeline_lanzamiento(p.nombre))
);

-- 5) Cristian, 1 dic: «2. Webinar Ads» pasa a llamarse «2. Webinar Ads USA» (sigue llevando «webinar ads»)
update public.pipelines set nombre = '2. Webinar Ads USA' where nombre = '2. Webinar Ads';
