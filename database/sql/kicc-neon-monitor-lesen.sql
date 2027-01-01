-- KICC-F-117 · Ergaenzung: eingeschraenkter Lesezugang fuer den KC System Check im Neon-Spiegel
-- (Projekt „KC Core Mirror“, purple-hat-23047492). Eingespielt am 2027-01-01, vorher auf einem Test-Branch geprueft.
--
-- Anlass: kc_monitor war ueber die Neon-API angelegt und damit Mitglied von neon_superuser (alles lesen und schreiben,
-- BYPASSRLS). Das laesst sich per SQL nicht entziehen, deshalb ersetzt kc_monitor_lesen diese Rolle.
-- Nutzer: Supabase Edge Function kc-system-check, Zugang public.kc_external_credentials / neon_mirror.
--
-- Passwort: nie hier eintragen. Rolle mit Wegwerf-Passwort und NOLOGIN anlegen, danach in Neon das Passwort neu
-- erzeugen (Konsole/API) und erst dann: alter role kc_monitor_lesen login;
-- Erneutes Einspielen: nur noetig, wenn die Rolle fehlt (create role/create policy brechen sonst ab).

begin;
set local lock_timeout = '3s';

-- Loescht Backups nach Aufbewahrungsregel und laeuft als Eigentuemer: nicht fuer jede Rolle ausfuehrbar lassen.
revoke execute on function public.kc_backup_retention_anwenden(boolean) from public;

create role kc_monitor_lesen nologin password '<Wegwerf-Passwort>' connection limit 10;
grant connect on database neondb to kc_monitor_lesen;
grant usage on schema public, db_monitor to kc_monitor_lesen;
grant execute on function db_monitor.report(text, text[]) to kc_monitor_lesen;

-- Nur Backup-Kopfdaten, keine Inhalte (kc_backup_snapshots bleibt gesperrt)
grant select on public.kc_backup_sets, public.kc_backup_verifications to kc_monitor_lesen;
create policy kc_monitor_lesen_select on public.kc_backup_sets for select to kc_monitor_lesen using (true);
create policy kc_monitor_lesen_select on public.kc_backup_verifications for select to kc_monitor_lesen using (true);
commit;

-- Pruefung: lesbar = 2, schreibbar = 0
-- select count(*) filter (where has_table_privilege('kc_monitor_lesen', oid, 'select')) as lesbar,
--        count(*) filter (where has_table_privilege('kc_monitor_lesen', oid, 'insert,update,delete,truncate')) as schreibbar
--   from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p');
