begin;
create or replace view public.vitrine with (security_barrier=true,security_invoker=false) as
select versao, case when dados is null then null else jsonb_build_object(
 'start',dados->'start','end',dados->'end','phone',dados->'phone','community',dados->'community',
 'products',coalesce((select jsonb_agg(item order by pos)
 from jsonb_array_elements(dados->'products') with ordinality as t(item,pos)
 where item->'visible'='true'::jsonb),'[]'::jsonb)) end as dados
from public.feira where id=1;
revoke all on public.vitrine from public, anon, authenticated;
grant select on public.vitrine to anon,authenticated;
notify pgrst,'reload schema';
commit;
