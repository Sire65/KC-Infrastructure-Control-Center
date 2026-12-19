# KICC Aufräum-Kachel

Feature-ID: **KICC-F-118** · aktiv seit 2026-12-19 · Quelle: `database/sql/kicc-aufraeumen.sql`, `aufraeumen/aufraeum-ui.js`, `aufraeumen/aufraeum-model.js`

## Zweck
Ballast und Altlasten in KC Core (Supabase `ptblnpiroqftcvlsrhac`) sichtbar machen und auf Knopfdruck leeren – mit Ampel, damit Wichtiges nicht geleert werden kann. Dieselbe Kachel gibt es im KICC (Tab „Admin“) und in der Club App (Admin → „🧹 Aufräumen“). Beide benutzen denselben Kern in der Datenbank.

## Ampel
| Ampel | Bedeutung | Bedienung |
|---|---|---|
| Grün | reine Messwerte und Verläufe, alte Sicherungskopien (> 30 Tage) | „Alle Grünen“ hakt sie an |
| Gelb | Protokolle mit Nachweis-Charakter, Sicherheitslisten, junge Sicherungskopien | einzeln anhaken, Bestätigungswort `LEEREN`, vorher Sicherung (30 Tage) |
| Grau | Tabelle/Spalte nicht gefunden oder nicht lesbar | gesperrt (Regel 11) |
| Gesperrt | alles, was nicht im Register steht – Mitglieder, Nachrichten, Finanzen, Archiv, Dienstpläne, neue Tabellen | nur Anzahl und Größe sichtbar |

Jeder Posten behält die letzten `behalten_tage` (z. B. Messwerte 7, System-Check-Verlauf 31, Fremde Anmeldeversuche 1). Die Zahl richtet sich danach, was Wächter und Auswertungen noch brauchen.

## Funktionsweise
- Register `kc_internal.kc_aufraeum_register`: je Posten Titel, Tabelle, Zeitspalte, optionaler Filter, Ampel, `behalten_tage`. Es wird nur per Migration gepflegt, nie aus der Kachel (Regel 4: kein fest eingebauter Tabellenkatalog im Programmcode).
- Einzige Funktion nach außen: `public.kc_aufraeumen(p_aktion, p_daten)` mit den Aktionen `lage`, `ausfuehren`, `abschluss`, `zurueckholen`. Erlaubt sind der Club-Server (service_role, prüft selbst „nur Admin“) und angemeldete KC-System-Check-Operatoren mit Rolle `superadmin`/`admin`. Eintrag im Prüfregister vorhanden.
- Ablauf (Regel 10): Lagebild (Analyse, Auswirkung) → Auswahl und Bestätigung (Autorisierung) → bei Gelb Sicherung in `kc_internal.<tabelle>_sicherung_<datum>_<lauf>_<nr>` (Recovery-Punkt) → Löschen → Auswertung (Verifikation) → Eintrag in `kc_internal.kc_aufraeum_lauf` und `kc_db_mirror_audit` (`aufraeumen_kachel`).
- Platz wird wirklich frei, wenn die Tabelle neu geschrieben werden kann (keine Trigger, Fremdschlüssel, berechneten Spalten, Veröffentlichung). Sonst wird normal gelöscht; die Auswertung sagt dann „Platz wird von der Datenbank wiederverwendet“.
- Die Gesamtgröße der Datenbank nach dem Lauf misst ein eigener Aufruf (`abschluss`), weil sie erst nach dem Ende der Transaktion stimmt. Fehlt er, zeigt die Auswertung „noch nicht gemessen“ – nie einen Schätzwert.
- Sicherungen des Aufräumens verfallen nach 30 Tagen (pg_cron `kicc-aufraeum-sicherungen`, täglich 03:55 UTC) und lassen sich bis dahin mit „Zurückholen“ wieder einspielen.
- Die Kachel im KICC fragt nur auf Knopfdruck ab, nie ohne KC-Core-Anmeldung und nie im Takt.

## Grenzen
- Mitglieder-Nachrichten, Chats und Anlagen stehen nie im Register (Regel 19). Das Lagebild enthält nur Tabellennamen, Zeilenzahlen und Größen.
- Bei Posten mit Filter (mehrere Posten in einer Tabelle, z. B. Club-Protokoll) ist die Größe vor dem Lauf anteilig geschätzt („ca.“). Die Auswertung nach dem Lauf zeigt gemessene Werte der ganzen Tabelle.
- Sicherungen gelber Posten belegen 30 Tage lang selbst Platz; die Auswertung weist das aus.
- Die automatischen nächtlichen Aufräum-Läufe (`kc_club_db_aufraeumen`, `kc_db_klein_halten`, `kc_protokolle_aufraeumen` …) bleiben unverändert.

## Tests (2026-12-19)
- Datenbank, in zurückgerollter Transaktion mit Testtabelle: ohne Berechtigung abgewiesen; Posten außerhalb des Registers und Nicht-Sicherungen gesperrt; Gelb ohne Bestätigung nicht ausgeführt; Grün 3000 von 3015 Zeilen gelöscht (Zeilen ohne Datum und die letzten Tage bleiben, Zähler der Kennungen bleibt), Größe 1,4 MB → 0,6 MB; Gelb mit Sicherung, danach 2000 Zeilen vollständig zurückgeholt.
- `tests/e2e/aufraeumen.spec.js` (4 Tests, ohne echten Server): keine Abfrage ohne Anmeldung; Grau und Leeres nicht anhakbar; „Alle Grünen“ hakt kein Gelb an; Gelb ohne Bestätigungswort wird nicht gelöscht; Auswertung zeigt gelöscht, vorher/jetzt und Gesamtgröße.
- `tests/runtime-smoke.js`: `BOOT_CLEANUP`.

## Bedienung
- Posten ändern oder ergänzen: Zeile in `kc_internal.kc_aufraeum_register` per Migration (und in `database/sql/kicc-aufraeumen.sql` nachziehen).
- Einen Posten vorübergehend sperren: `update kc_internal.kc_aufraeum_register set aktiv = false where id = '…';`
- Letzte Läufe: `select id, zeit, quelle, db_vorher, db_nachher, bericht -> 'geloescht' from kc_internal.kc_aufraeum_lauf order by id desc limit 10;`
- Rückweg: steht im Kopf von `database/sql/kicc-aufraeumen.sql`.

## Definition of Done
- [x] Ein Kern für KICC und Club App, keine Parallel-Logik (Regel 3); Register statt fest eingebauter Liste (Regel 4).
- [x] Unbekanntes ist gesperrt, nie grün (Regel 11); Chats/Nachrichten ausgeschlossen (Regel 19); neue Tabellen mit RLS (Regel 20).
- [x] Recovery-Punkt, Bestätigung, Verifikation und Audit für Gelb (Regel 10).
- [x] Keine Kosten, keine neuen Abhängigkeiten (Regel 6).
- [x] Tests, Doku, Versionsanhebung auf 0.1.0-dev.101.
