-- KICC-F-117 · Row Level Security auch im Neon-Spiegel (Projekt „KC Core Mirror“, purple-hat-23047492)
-- Anlass 2026-12-31: 361 von 362 Tabellen in public lagen im Spiegel ohne RLS (Regel 20, AGENTS.md).
--
-- Wirkung: RLS fuer alle Tabellen in public; neue Tabellen (auch vom Spiegel-Arbeiter angelegte) bekommen sie per
-- Event-Trigger sofort. kc_gateway_runtime behaelt per Policy genau die Operationen, fuer die es Grants hat.
-- Spiegelung laeuft als neondb_owner (Eigentuemer, BYPASSRLS) und ist nicht betroffen. Kein FORCE ROW LEVEL SECURITY.
-- Mehrfach ausfuehrbar. Laeuft als eine Transaktion.
--
-- Rueckweg: drop event trigger kc_neue_tabellen_rls_an; drop function public.kc_neue_tabellen_rls_an();
--           danach je Tabelle: alter table public.<name> disable row level security; (nur im Notfall, Regel 20)

do $rls$
declare r record;
begin
  perform set_config('lock_timeout', '3s', true);

  -- 1) Policies fuer den Notbetrieb-Zugang, abgeleitet aus seinen vorhandenen Grants
  for r in
    select c.relname, a.privilege_type as p
    from pg_class c, lateral aclexplode(c.relacl) a
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
      and a.grantee = 'kc_gateway_runtime'::regrole
      and a.privilege_type in ('SELECT', 'INSERT', 'UPDATE', 'DELETE')
  loop
    execute format('drop policy if exists %I on public.%I', 'kc_gateway_runtime_' || lower(r.p), r.relname);
    execute format('create policy %I on public.%I for %s to kc_gateway_runtime %s',
      'kc_gateway_runtime_' || lower(r.p), r.relname, r.p,
      case r.p when 'INSERT' then 'with check (true)' when 'UPDATE' then 'using (true) with check (true)' else 'using (true)' end);
  end loop;

  -- 2) RLS fuer alle bestehenden Tabellen
  for r in
    select relname from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity
  loop
    execute format('alter table public.%I enable row level security', r.relname);
  end loop;

  -- 3) Automatik fuer neue Tabellen
  execute $f$
    create or replace function public.kc_neue_tabellen_rls_an()
    returns event_trigger
    language plpgsql
    set search_path to ''
    as $b$
    declare r record;
    begin
      for r in
        select d.object_identity
        from pg_catalog.pg_event_trigger_ddl_commands() d
        join pg_catalog.pg_class c on c.oid = d.objid
        join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        where d.object_type = 'table' and c.relkind in ('r', 'p') and not c.relrowsecurity
          and (n.nspname = 'public' or n.nspname like 'kc\_%')
      loop
        execute pg_catalog.format('alter table %s enable row level security', r.object_identity);
      end loop;
    end $b$
  $f$;
  execute 'drop event trigger if exists kc_neue_tabellen_rls_an';
  execute $f$create event trigger kc_neue_tabellen_rls_an on ddl_command_end
    when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
    execute function public.kc_neue_tabellen_rls_an()$f$;
end $rls$;

-- Pruefung: muss leer sein
-- select relname from pg_class where relnamespace='public'::regnamespace and relkind in ('r','p') and not relrowsecurity;
