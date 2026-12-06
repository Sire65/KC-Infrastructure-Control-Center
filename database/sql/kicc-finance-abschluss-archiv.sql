-- KICC-F-116 · Kassen-Abschluss-Archiv (Supabase KC Core, ptblnpiroqftcvlsrhac)
--
-- Anlass (06.12.2026, Weihnachtsmarkt): Die einzelnen Kassen-Abschluesse und Wechselgeld-Bestaetigungen
-- liegen zentral nur im Stand-Spiegel (public.kc_stand_spiegel). Der Spiegel wird bei jeder Aenderung
-- UEBERSCHRIEBEN. Die vollstaendige Geschichte lag damit nur auf dem Stand-PC. Fuer die Auswertung
-- nach dem Markt (Soll/Ist je Kasse und Tag) wird jede Fassung hier dauerhaft festgehalten.
--
-- Grundsaetze:
--  * Nur lesend am Datenweg: kein Trigger auf kc_stand_spiegel, nur ein eigener Zeitplan (pg_cron).
--    Faellt das Archiv aus, laeuft der Stand unveraendert weiter (Regel 12).
--  * Nichts wird geloescht oder ueberschrieben: aendert sich ein Abschluss (gleiche closingId,
--    anderer Inhalt), entsteht eine weitere Zeile (Fassung). Zeitstempel erstmals/zuletzt gesehen.
--  * Liegt in kc_internal: nicht ueber die API erreichbar, kein Browserzugriff (Regel 15).
--  * Keine Mitglieder-Nachrichten/Chats (Regel 19) - nur Kassen- und Bargelddaten.
--
-- STAND 2026-12-06: eingespielt als Migration kicc_finance_abschluss_archiv_f116.

create table if not exists kc_internal.kc_finance_abschluss_archiv(
  id bigserial primary key,
  quelle text not null check (quelle in ('abschluss','wechselgeld_bestaetigung')),
  schluessel text not null,                 -- closingId bzw. eventId/transferId
  register_id text,
  business_date date,
  inhalt jsonb not null,
  inhalt_hash text not null,
  erstmals_gesehen timestamptz not null default now(),
  zuletzt_gesehen timestamptz not null default now(),
  spiegel_stand timestamptz,                -- stand_zeit des Spiegels beim ersten Sehen
  unique (quelle, schluessel, inhalt_hash)
);
create index if not exists kc_finance_abschluss_archiv_tag on kc_internal.kc_finance_abschluss_archiv(business_date, register_id);
alter table kc_internal.kc_finance_abschluss_archiv enable row level security;
comment on table kc_internal.kc_finance_abschluss_archiv is
  'KICC-F-116: dauerhafte Kopie aller Kassen-Abschluesse und Wechselgeld-Bestaetigungen aus dem Stand-Spiegel. Nie loeschen; nur service_role.';

create or replace function kc_internal.kc_finance_abschluss_archiv_sichern()
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public, kc_internal
as $$
declare
  neu integer := 0;
  n integer;
begin
  -- Kassen-Abschluesse (KC_CASH_CLOSING)
  insert into kc_internal.kc_finance_abschluss_archiv(quelle, schluessel, register_id, business_date, inhalt, inhalt_hash, spiegel_stand)
  select 'abschluss', a->>'closingId', a->>'registerId',
         case when (a->>'businessDate') ~ '^\d{4}-\d{2}-\d{2}$' then (a->>'businessDate')::date end,
         a, md5(a::text), s.stand_zeit
    from public.kc_stand_spiegel s, jsonb_array_elements(coalesce(s.inhalt->'abschluesse','[]'::jsonb)) a
   where s.pfad = '/abschluesse/liste' and coalesce(a->>'closingId','') <> ''
  on conflict (quelle, schluessel, inhalt_hash) do update set zuletzt_gesehen = now();
  get diagnostics n = row_count; neu := neu + n;

  -- Wechselgeld-Bestaetigungen der Kassen
  insert into kc_internal.kc_finance_abschluss_archiv(quelle, schluessel, register_id, business_date, inhalt, inhalt_hash, spiegel_stand)
  select 'wechselgeld_bestaetigung', coalesce(nullif(b->>'eventId',''), b->>'transferId'), b->>'registerId',
         case when (b->>'businessDate') ~ '^\d{4}-\d{2}-\d{2}$' then (b->>'businessDate')::date end,
         b, md5(b::text), s.stand_zeit
    from public.kc_stand_spiegel s, jsonb_array_elements(coalesce(s.inhalt->'bestaetigungen','[]'::jsonb)) b
   where s.pfad = '/cash-transfer-confirmations' and coalesce(b->>'eventId', b->>'transferId', '') <> ''
  on conflict (quelle, schluessel, inhalt_hash) do update set zuletzt_gesehen = now();
  get diagnostics n = row_count; neu := neu + n;

  return neu;
end;
$$;
revoke all on function kc_internal.kc_finance_abschluss_archiv_sichern() from public, anon, authenticated;

-- Alle 10 Minuten (versetzt auf :08, :18, ... damit es nicht mit anderen Jobs kollidiert).
select cron.schedule('kicc-finance-abschluss-archiv', '8-58/10 * * * *',
  'select kc_internal.kc_finance_abschluss_archiv_sichern()');

-- Erstbefuellung
select kc_internal.kc_finance_abschluss_archiv_sichern();
