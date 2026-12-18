-- KC-CLUB-TECHNIK-MESSWERTE-35-TAGE, eingespielt 2026-12-18
--
-- Anlass: `public.kc_club_technik_messwerte` hatte keine Aufraeumregel und
-- war mit 24,5 MB je Nacht der groesste Einzelposten der Sicherung nach
-- Neon (Supabase-Egress, Free-Grenze 5 GB im Monat).
--
-- Aenderung: `kc_internal.kc_db_klein_halten()` (Job 96, taeglich 03:45 UTC)
-- loescht zusaetzlich Technik-Messwerte, die aelter als 35 Tage sind, und
-- meldet die Zahl als `club_technik_messwerte`. Die Tabelle bleibt in
-- Spiegel und Sicherung.
--
-- Das Skript aendert die vorhandene Funktion an Ort und Stelle und bricht
-- ab, wenn die Regel schon enthalten ist.

do $kc$
declare d text; d0 text;
begin
  select pg_get_functiondef(p.oid) into d
    from pg_proc p
   where p.proname = 'kc_db_klein_halten'
     and p.pronamespace = 'kc_internal'::regnamespace;
  d0 := d;
  if d like '%kc_club_technik_messwerte%' then raise exception 'Regel schon vorhanden'; end if;
  d := replace(d, 'v_health int := 0;', 'v_health int := 0; v_technik int := 0;');
  d := replace(d, E'  return jsonb_build_object(',
    E'  -- KC-CLUB-TECHNIK-MESSWERTE-35-TAGE: Technik-Messwerte der Club-App wie die anderen Messwerte 35 Tage aufbewahren\n  delete from public.kc_club_technik_messwerte where id in (select id from public.kc_club_technik_messwerte where zeit < now() - interval ''35 days'' limit 20000);\n  get diagnostics v_technik = row_count;\n  return jsonb_build_object(');
  d := replace(d, '''kommunikation_messwerte'', v_health,', '''kommunikation_messwerte'', v_health, ''club_technik_messwerte'', v_technik,');
  if length(d) - length(d0) < 300
     or d not like '%''club_technik_messwerte'', v_technik%'
     or d not like '%v_technik int := 0%' then
    raise exception 'Ersetzung unvollstaendig';
  end if;
  execute d;
end $kc$;
