# KICC 0.1.0-dev.101 – Aufräum-Kachel

Feature-ID: **KICC-F-118** · 2026-12-19 (Wunsch Hansi „Kachel Aufräumen … Ampel … anhaken … danach immer Auswertung“, Freigabe „Ja, aber auch in die Club App“)

## Anlass
In KC Core sammeln sich Messwerte, Protokolle und Sicherungskopien. Bisher ließ sich das nur über einzelne nächtliche Läufe oder von Hand leeren – ohne Überblick, was gefahrlos ist.

## Änderung
- Neue Kachel „Aufräumen · Ballast und Altlasten“ im Tab „Admin“ (`aufraeumen/aufraeum-ui.js`, Logik in `aufraeumen/aufraeum-model.js`): Listen, Protokolle und Sicherungskopien mit Ampel, „Alle Grünen“ / „Keine“, Bestätigung, danach Auswertung (gelöscht, vorher/jetzt je Posten, gesamte Datenbank vorher/jetzt).
- Datenbank-Kern `database/sql/kicc-aufraeumen.sql` (Migration `kicc_f118_aufraeumen`, eingespielt 19.12.2026): Register, Lagebild, Ausführen mit Sicherung für Gelb, Abschluss-Messung, Zurückholen, Verfall der Sicherungen nach 30 Tagen.
- Die Club App benutzt denselben Kern (Admin-Kachel „🧹 Aufräumen“, eigener Zweig im Repository KC-Clubapp).
- Tests: `tests/e2e/aufraeumen.spec.js`, `BOOT_CLEANUP` in `tests/runtime-smoke.js`. Doku: `docs/AUFRAEUMEN.md`.
- Version auf 0.1.0-dev.101 (VERSION, `runtime/build-version.js`, `index.html`, Service-Worker-Cache).
