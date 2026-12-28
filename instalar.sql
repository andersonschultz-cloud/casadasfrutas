-- Execute uma vez no SQL Editor de um projeto dedicado.
-- Substitua as TRÊS ocorrências de UID_DO_DONO pelo UUID de Authentication > Users.
begin;
create table public.feira (
 id integer primary key check(id=1),
 versao integer not null default 0,
 dados jsonb
);
insert into public.feira(id) values(1);
alter table public.feira enable row level security;
revoke all on public.feira from public,anon,authenticated;
grant select,update(dados,versao) on public.feira to authenticated;
create policy ler_dono on public.feira for select to authenticated
 using ((select auth.uid())='UID_DO_DONO'::uuid);
create policy publicar_dono on public.feira for update to authenticated
 using ((select auth.uid())='UID_DO_DONO'::uuid)
 with check ((select auth.uid())='UID_DO_DONO'::uuid);
-- A view usa as permissões de seu criador para fornecer só a projeção pública.
create view public.vitrine with (security_barrier=true,security_invoker=false) as
select versao, case when dados is null then null else jsonb_build_object(
 'start',dados->'start','end',dados->'end','phone',dados->'phone',
 'products',coalesce((select jsonb_agg(item order by pos)
 from jsonb_array_elements(dados->'products') with ordinality as t(item,pos)
 where item->'visible'='true'::jsonb),'[]'::jsonb)) end as dados
from public.feira where id=1;
revoke all on public.vitrine from public, anon, authenticated;
grant select on public.vitrine to anon,authenticated;
notify pgrst,'reload schema';
commit;
