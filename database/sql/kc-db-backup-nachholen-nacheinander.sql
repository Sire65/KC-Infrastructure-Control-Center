-- KC-DB-BACKUP-NACHEINANDER (Nachtrag zu KICC-F-105), eingespielt 2026-12-18
--
-- Anlass: Das Nachholen schickte jede grosse Tabelle (> 2 MB) als eigenes
-- Paket und alle gleichzeitig los (9 Tabellen pro Nacht). Die Pruefsummen-
-- Abfragen bremsten sich gegenseitig aus und liefen in die 60-s-Grenze von
-- service_role (`source_fingerprint_failed`, HTTP 500). Jede Nacht waren
-- 2 bis 4 Nachhol-Versuche noetig.
--
-- Aenderung: `public.kc_db_backup_nachholen()` sendet je Lauf hoechstens
-- `v_max_pakete` Pakete, und `v_max_pakete` steht auf 1 (vorher 3, ohne
-- Wirkung auf die Zahl der gesendeten Pakete).
--
-- Grenze: `v_max_versuche` steht auf 40 (vorher 16). Bei einem Paket je
-- Lauf brauchen 9 grosse Tabellen schon 9 Versuche; das Zeitfenster
-- (alle 10 min, 00-07 UTC) hat 43 Laeufe. Sind die Versuche aufgebraucht,
-- meldet die Funktion `backup_nachholen_aufgegeben`.
--
-- Das Skript aendert die vorhandene Funktion an Ort und Stelle und bricht
-- ab, wenn sie nicht im erwarteten Stand ist.

do $kc$
declare d text; n1 int; n2 int;
begin
  select pg_get_functiondef(p.oid) into d
    from pg_proc p
   where p.proname = 'kc_db_backup_nachholen'
     and p.pronamespace = 'public'::regnamespace;
  select count(*) into n1 from regexp_matches(d, 'v_max_pakete constant int := 3;', 'g');
  select count(*) into n2 from regexp_matches(d, 'v_reqs\s*:=\s*''\[\]''::jsonb;', 'g');
  if n1 <> 1 or n2 <> 1 or d like '%KC-DB-BACKUP-NACHEINANDER%' then
    raise exception 'unerwarteter Funktionsstand (n1=%, n2=%)', n1, n2;
  end if;
  d := replace(d, 'v_max_pakete constant int := 3;', 'v_max_pakete constant int := 1;');
  d := replace(d, 'v_max_versuche constant int := 16;', 'v_max_versuche constant int := 40;');
  d := regexp_replace(d, '(v_reqs\s*:=\s*''\[\]''::jsonb;)',
    E'-- KC-DB-BACKUP-NACHEINANDER: hoechstens v_max_pakete Pakete je Lauf senden\n    v_pakete := (select coalesce(jsonb_agg(q.value order by q.n), ''[]''::jsonb) from (select o.value, o.n from jsonb_array_elements(v_pakete) with ordinality o(value, n) order by o.n limit v_max_pakete) q);\n    \\1');
  execute d;
end $kc$;

-- Ruecknahme (stellt den Stand vor dem 2026-12-18 wieder her):
--
-- do $kc$
-- declare d text;
-- begin
--   select pg_get_functiondef(p.oid) into d from pg_proc p
--    where p.proname = 'kc_db_backup_nachholen' and p.pronamespace = 'public'::regnamespace;
--   d := replace(d, 'v_max_pakete constant int := 1;', 'v_max_pakete constant int := 3;');
--   d := replace(d, 'v_max_versuche constant int := 40;', 'v_max_versuche constant int := 16;');
--   d := regexp_replace(d, '-- KC-DB-BACKUP-NACHEINANDER[^\n]*\n\s*v_pakete := \(select coalesce[^\n]*\n\s*', '');
--   execute d;
-- end $kc$;
