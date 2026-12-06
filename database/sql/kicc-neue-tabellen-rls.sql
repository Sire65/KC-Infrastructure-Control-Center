-- KICC-F-117 · Neue Tabellen bekommen automatisch Row Level Security (Supabase KC Core, ptblnpiroqftcvlsrhac)
-- Anlass 2026-12-06: Sicherungskopien in kc_marktstart_sicherung (*_20261204, per CREATE TABLE AS)
-- lagen ohne RLS offen fuer anon/authenticated. Nachtraeglich geschlossen mit Migration
-- kc_marktstart_sicherung_20261204_rls_an.
--
-- Wirkung: Jede neu angelegte Tabelle (CREATE TABLE, CREATE TABLE AS, SELECT INTO) in public
-- oder einem Schema kc_* bekommt sofort RLS. Ohne Policy kommen danach nur service_role und
-- der Eigentuemer an die Daten (fail-closed). Bestehender Trigger kc_neue_objekte_freigeben
-- (service_role-Grants) bleibt unveraendert.
--
-- STAND 2026-12-06: eingespielt als Migration kicc_neue_tabellen_rls_automatisch.
-- Test (in Transaktion mit Rollback): neue Tabelle in kc_marktstart_sicherung und public -> relrowsecurity = true.
-- Rueckweg: drop event trigger kc_neue_tabellen_rls_an;

create or replace function kc_internal.kc_neue_tabellen_rls_an()
returns event_trigger
language plpgsql
security definer
set search_path to ''
as $$
declare r record;
begin
  for r in
    select d.objid, d.object_identity
    from pg_event_trigger_ddl_commands() d
    join pg_class c on c.oid = d.objid
    join pg_namespace n on n.oid = c.relnamespace
    where d.object_type = 'table'
      and c.relkind in ('r', 'p')
      and not c.relrowsecurity
      and (n.nspname = 'public' or n.nspname like 'kc\_%')
  loop
    execute format('alter table %s enable row level security', r.object_identity);
  end loop;
end $$;

comment on function kc_internal.kc_neue_tabellen_rls_an() is
  'KICC-F-117: schaltet RLS fuer jede neu angelegte Tabelle in public und kc_* ein (auch Sicherungskopien per CREATE TABLE AS).';

revoke all on function kc_internal.kc_neue_tabellen_rls_an() from public, anon, authenticated;

drop event trigger if exists kc_neue_tabellen_rls_an;
create event trigger kc_neue_tabellen_rls_an
  on ddl_command_end
  when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
  execute function kc_internal.kc_neue_tabellen_rls_an();

-- Pruefung: muss leer sein
-- select n.nspname, c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
--  where c.relkind in ('r','p') and not c.relrowsecurity and (n.nspname = 'public' or n.nspname like 'kc\_%');
