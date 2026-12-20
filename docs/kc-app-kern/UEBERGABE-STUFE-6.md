# Übergabe KC-App-Kern → Stufe 6 (Einrichtungs-Assistent)

Stand 20.12.2026, nach Version **5.9.0**. Diesen Text in einen neuen Chat einfügen und mit „Weiter mit Stufe 6“ starten.

---

**Projekt:** KC-App-Kern ist ein wiederverwendbarer Kern aus der Köcheclub-Club-App. Er liegt im privaten Repo `Sire65/KC-App-Kern`, Zweig `main`.
Das Repo mit `add_repo` anhängen und nach `/home/user/kc-app-kern` klonen. Konzept: `docs/kc-app-kern/KONZEPT.md`
(Stufentabelle ab Zeile ~299, Einrichtung in Abschnitt 5.6). Eine Kopie liegt im KICC-Repo, Zweig `claude/optimistic-lovelace-1zbrvq`, Datei
`docs/kc-app-kern/KONZEPT.md`. Diese Kopie bei jeder Konzept-Änderung nachziehen.

**Ich (Hansi)** bin kein Techniker: bitte einfach auf Deutsch erklären. Pilot ist **frooters in Ochtrup, Ende Januar 2027**.
Besprechung am Di 19.01.2027, 09:00 in Ochtrup. Später kommt ein Billard-Verein dazu.

**Fertig (Stufen 0–5):**
- Profile `projekte/<kennung>/projekt.json` (koecheclub, frooters, muster, **musterfirma**) → `projekt.js`. Der Modul-Katalog `MODULE` steht in app.js,
  die Server-Sperre in `MODUL_AKTIONEN`. Paket je Projekt: `tools/kern/paket-projekt.mjs`. Grundschema: `tools/kern/grundschema.mjs`
  → `supabase/grundschema/grundschema.sql` (346 von 347 Migrationen, 298 Tabellen, alle mit RLS).
- **Stufe 5 (5.9.0), Organisation:**
  - Tabellen `kc_org_einheiten`, `kc_org_einsatzorte`, `kc_org_zuordnung`, `kc_org_rollen`, `kc_org_personen`.
  - Die Regeln stehen in `supabase/functions/kc-club/org.js`; der Server bietet 10 Befehle `org_*`. Module ab Stufe 7 prüfen mit `orgPruefen(ich, standort, rolle)`.
  - In der App gibt es die Kachel „📍 Meine Filiale“ und „🏢 Organisation verwalten“, aber nur bei Profilen mit Standorten. Die gewählte Filiale liefert `orgFiliale()`.
  - Ein Verein hat keine Einheiten-Zeilen und bleibt deshalb unverändert.
  - `KC_WERNE` kommt jetzt aus der Server-Einstellung **`KC_ORG_ID`** (= `organisation.org_id` im Profil). Im Grundschema steht ein Platzhalter.
  - Startdaten erzeugt `tools/kern/org-sql.mjs <kennung>`.
- Probe-Postgres 17: `apt.postgresql.org` einbinden und `postgresql-17` installieren. Dann `pg_ctlcluster 17 main start` und in
  `/etc/postgresql/17/main/pg_hba.conf` „local all postgres trust“ setzen.
  Danach mit `PGHOST=/var/run/postgresql PGPORT=5433 PGUSER=postgres` arbeiten. **PGUSER muss postgres sein**, sonst weicht das Grundschema ab (Standard-Rechte).

**Stufe 6, Ziel laut Konzept:** Einrichtungs-Assistent, Paketbau je Projekt, KICC-Registrierung. Abnahme: **Musterprojekt an einem Nachmittag aufgesetzt.**
- Offen aus Stufe 4/5:
  - Zeitpläne (cron) und Start-Einstellungen je Projekt
  - erster Admin-Zugang
  - Manifest und App-Symbol je Projekt
  - eigene Adresse, inklusive der festen Adresse `sire65.github.io` (APP_URL im Server, `CLUB_APP` in kc-termine)
  - Server-Einstellung `KC_ORG_ID` beim Einrichten setzen
- Ablauf laut Konzept 5.6, mit Auswahl statt Freitext:
  1. Paket wählen.
  2. Name, Logo, Farben und Helfer festlegen.
  3. Module ankreuzen.
  4. Supabase und Neon anlegen (die Konten gehören dem Kunden).
  5. Grundschema, `module-sql`, `org-sql`, Server, Zeitpläne und Secrets einspielen.
  6. Paket bauen.
  7. Ersten Admin-Zugang erzeugen.
  8. Klick-Rundgang machen, Sicherung prüfen und im KICC registrieren.

**Arbeitsweise (bitte so beibehalten):**
- Jede Version zählt hoch, die nächste ist **5.10.0**. Dafür an diesen Stellen ändern:
  - `sw.js` VERSION
  - `app.js` APP_VERSION
  - `index.html`: projekt.js?v= und app.js?v=/data-v
  - `dienstwunsch.html`: lader.js?v=
  - `dp2-club/lader.js`
  - `version.json`: „Kleine Systemanpassung“ und ein Eintrag im Verlauf

  Danach `node tools/verlauf-kuerzen.mjs` ausführen. SERVER_VERSION in `supabase/functions/kc-club/index.ts` (Zeile ~205) von Hand ändern.
  Nach jeder Änderung an Teilen `node tools/teile-pruefsumme.mjs` ausführen. Einen CHANGELOG-Eintrag oben einfügen.
- Tests: alle `node …`-Zeilen aus `.github/workflows/tests.yml` (jetzt 359). Eine neue Funktion bekommt Feature-ID, Test und Eintrag in tests.yml.
  Neue Fenster (blattAuf) brauchen einen Namen in `FENSTER_NAMEN`. Speichern-Knöpfe beginnen mit 💾.
  Browser-Proben: z. B. `node tools/kern/org-browser.mjs`. Davor `node tools/kern/paket-projekt.mjs musterfirma` ausführen.
- Push auf KC-App-Kern `main` ist erlaubt. Die **Original-Club-App nicht anfassen.** Keine Pull Requests ohne Auftrag.

**Regeln, die immer gelten (AGENTS.md):**
- Regel 19: Mitglieder-Nachrichten, Chats und Anlagen niemals lesen, durchsuchen oder zählen, auch nicht per SQL, Sicherung oder Spiegel.
- Regel 20: Jede Tabelle hat RLS, nie abschalten.
- Regel 15: Keine Geheimnisse ins Repo, in Browser-Code oder in den Chat. Profile enthalten nur die öffentliche Adresse und den öffentlichen Schlüssel.
- Die Köcheclub-Datenbank (`ptblnpiroqftcvlsrhac`) nur mit meiner ausdrücklichen Freigabe lesen, und dann nur ihre Struktur.
  Die 17 Migrationen mit der Köcheclub-Adresse nie auf ein neues Projekt anwenden; dafür ist das Grundschema da.
- KC-App-Kern bleibt privat; frooters bekommt keinen Zugriff aufs Repo.

**Später offen:**
- Stufe 7: frooters-Pilotmodule (Dienste, Stechuhr, Abwesenheit, Hygiene, Rezepte), mit `orgPruefen` je Filiale
- Stufe-2-Reste: Texte in Videos und Magazin; Impressum und Datenschutz als Profilfelder
- Entscheidung zu Cloudflare-Dateien über 25 MB
- frooters: Franchisenehmer und die Zuordnung von Pick-Nick klären (`organisation.betreiber`)
