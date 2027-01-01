# KICC Security Baseline 1.0

## Principles
Least privilege, explicit trust boundaries, no secrets in repository, auditable changes, separation of monitoring from administration, safe defaults and fail-closed authorization.

## Action risk classes
GREEN: read/search/analyse/test/report.
YELLOW: reversible operational/configuration action requiring confirmation where appropriate.
RED: destructive or high-impact action such as delete, restore, failover, schema/provider/security change; explicit approval and audit record required.

## Credentials
Secrets are referenced through environment/secret stores and never committed. UI must never expose full credentials. Provider adapters receive only required scope.

## Assistant boundary
AI never receives unrestricted SQL/admin access. It can request only allow-listed KICC tools. KICC authorization decides whether a tool call is permitted and whether approval is required.

## Telemetry privacy
Prefer counts, timings, identifiers/hashes and health metadata. Business payload inspection is exceptional, permission-controlled and journaled.

## Audit
Security-sensitive configuration, approvals, releases, restore/failover, user/role changes and destructive actions generate immutable audit events according to retention policy.

## Row Level Security fuer neue Tabellen (KICC-F-117)
Jede Tabelle in `public` und in Schemas `kc_*` hat RLS eingeschaltet – auch Sicherungskopien, Test- und Hilfstabellen. Die Datenbank erzwingt das selbst: Der Event-Trigger `kc_neue_tabellen_rls_an` schaltet RLS bei jedem `CREATE TABLE`, `CREATE TABLE AS` und `SELECT INTO` sofort ein (fail-closed: ohne Policy nur service_role/Eigentuemer). Wer bewusst Client-Zugriff braucht, legt eine passende Policy an – RLS wird nie ausgeschaltet. Quelle und Pruefabfrage: `database/sql/kicc-neue-tabellen-rls.sql`.

Seit 2026-12-31 gilt dasselbe im Neon-Spiegel („KC Core Mirror“): RLS fuer alle Tabellen in `public`, gleichnamiger Event-Trigger fuer neue Tabellen, Policies nur fuer `kc_gateway_runtime` entsprechend seinen Grants. Quelle: `database/sql/kicc-neon-spiegel-rls.sql`. Grenze: `neondb_owner` hat BYPASSRLS; RLS schraenkt ihn nicht ein. Dasselbe gilt fuer `kc_monitor`, bis die Rolle geloescht ist.

Seit 2027-01-01 nutzt der KC System Check im Neon-Spiegel die Leserolle `kc_monitor_lesen`: nur `db_monitor.report()` sowie `kc_backup_sets` und `kc_backup_verifications`, kein Schreiben, kein BYPASSRLS. Der alte Zugang `kc_monitor` ist stillgelegt (Passwort geaendert) und soll nach einer Beobachtungszeit geloescht werden. Quelle: `database/sql/kicc-neon-monitor-lesen.sql`.
