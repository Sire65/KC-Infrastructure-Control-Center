# Übergabe KC-App-Kern → Stufe 7 (frooters-Pilotmodule)

Stand 20.12.2026, nach Version **5.10.0**. Diesen Text in einen neuen Chat einfügen und mit „Weiter mit Stufe 7“ starten.

---

**Projekt:** KC-App-Kern ist ein wiederverwendbarer Kern aus der Köcheclub-Club-App. Er liegt im privaten Repo `Sire65/KC-App-Kern`, Zweig `main`.
Das Repo mit `add_repo` anhängen und nach `/home/user/kc-app-kern` klonen. Konzept: `docs/kc-app-kern/KONZEPT.md`
(Stufentabelle ab Zeile ~299). Eine Kopie liegt im KICC-Repo, Zweig `claude/optimistic-lovelace-1zbrvq`, Datei
`docs/kc-app-kern/KONZEPT.md`. Diese Kopie bei jeder Konzept-Änderung nachziehen.

**Ich (Hansi)** bin kein Techniker: bitte einfach auf Deutsch erklären. Pilot ist **frooters in Ochtrup, Ende Januar 2027**.
Besprechung am Di 19.01.2027, 09:00 in Ochtrup. Später kommt ein Billard-Verein dazu.

**Fertig (Stufen 0–6):**
- Profile `projekte/<kennung>/projekt.json` (koecheclub, frooters, muster, musterfirma) → `projekt.js`. Module: Katalog `MODULE` in app.js,
  Server-Sperre `MODUL_AKTIONEN`. Organisation (Stufe 5): `supabase/functions/kc-club/org.js`, Befehle `org_*`, Prüfung für Module: `orgPruefen(ich, standort, rolle)`,
  gewählte Filiale in der App: `orgFiliale()`.
- **Stufe 6 (5.10.0), Einrichtung:**
  - Neues Projekt: `node tools/kern/neues-projekt.mjs <kennung> --vorlage verein|filialbetrieb --name "…" --farbe blau|…` (Profil, Logo, App-Symbole).
  - Einrichtung: `node tools/kern/einrichten.mjs <kennung> --admin "Name" [--mit-paket]` → `dist-projekt/<kennung>-einrichtung/` mit `00-LIESMICH.txt` und
    Schritten 01–08 (Grundschema, Organisation + erster Admin, Start-Einstellungen, Tresor, Module, Filialen, Zeitpläne, Server) + KICC-Eintrag.
    Der Ordner enthält den ersten Zugangslink und den privaten Push-Schlüssel: **nie committen, nie in den Chat**.
  - Profil braucht dafür in `technik`: `supabase_url`, `supabase_schluessel_oeffentlich`, **`app_url`** (eigene Adresse der App). Server-Einstellungen `KC_ORG_ID`, `KC_APP_URL`.
  - `tools/kern/grundschema.mjs` baut zusätzlich `supabase/grundschema/zeitplaene.json` (Katalog `tools/kern/schema/zeitplaene.json`, Gruppen kern/neon/dp2/fra)
    und `startdaten.sql` (Positivliste `tools/kern/schema/startdaten.json`). **Neuer cron-Auftrag in einer Migration → im Katalog eintragen**, sonst bricht der Bau ab.
    Nach neuen Migrationen: `node tools/kern/grundschema.mjs` (braucht Probe-Postgres 17) und die drei Dateien committen.
  - Paket je Projekt setzt die App-Adresse ein, schreibt Manifest und App-Symbole aus dem Profil. App-Symbole neu zeichnen: `node tools/kern/symbole.mjs <kennung>`.
  - Abnahmetest `tests/kern-einrichtung.test.mjs`: Musterfirma von null → leere Datenbank → Admin meldet sich an.
- Probe-Postgres 17: `apt.postgresql.org` einbinden und `postgresql-17` installieren. Dann `pg_ctlcluster 17 main start` und in
  `/etc/postgresql/17/main/pg_hba.conf` „local all postgres trust“ setzen.
  Danach mit `PGHOST=/var/run/postgresql PGPORT=5433 PGUSER=postgres` arbeiten. **PGUSER muss postgres sein**, sonst weicht das Grundschema ab (Standard-Rechte).

**Stufe 7, Ziel laut Konzept:** frooters-Pilotmodule (Dienste, Stechuhr, Abwesenheit, Hygiene, Rezepte), jeweils mit `orgPruefen` je Filiale. Vorher im Konzept die
Stufe-7-Zeile und Abschnitt zu frooters lesen und mit mir den Umfang für den Piloten festlegen (was muss am 19.01. zu sehen sein?).

**Offen aus Stufe 6 (bitte mit erledigen oder einplanen):**
- Anmeldeseite in `index.html` (statischer Text, läuft nicht durch den Wortschatz): „Köcheclub als App einrichten“, „von Hansi bekommen“ u. a. – in fremden Paketen
  sichtbar. An der Quelle lösen (Texte über `pjWort`/Profil), nicht im Paket ersetzen.
- Server: `SYSTEM_UPLOADER = "KC-P-002"` und der Advents-Gruß mit festem Namen in `kc-club/index.ts`; `kc-eltern` nimmt ohne Tresor-Eintrag die Köcheclub-Adresse
  als Push-Absender (die Einrichtung setzt `kc_communication_vapid_subject`, der Rückfall bleibt aber).
- Echter Lauf mit einem Kunden-Supabase (frooters): Konten mit frooters anlegen, `technik` eintragen, Einrichtung durchspielen, Zeit stoppen (Ziel: ein Nachmittag).
- Neon und Frankfurt-Sicherung sind in der Einrichtung nur als Zeitplan-Gruppen vorbereitet (`technik.neon_projekt`, `technik.fra_sicherung`) – die Schritte zum
  Anlegen fehlen noch.
- KICC: `kicc-eintrag.js` aus dem Einrichtungs-Ordner in `products/kc-program-registry.js` eintragen, sobald ein Projekt wirklich läuft.

**Arbeitsweise (bitte so beibehalten):**
- Jede Version zählt hoch, die nächste ist **5.11.0**. Dafür an diesen Stellen ändern:
  - `sw.js` VERSION
  - `app.js` APP_VERSION
  - `index.html`: projekt.js?v= und app.js?v=/data-v
  - `dienstwunsch.html`: lader.js?v=
  - `dp2-club/lader.js`
  - `version.json`: **nur** „Kleine Systemanpassung“ (Test prüft das) und ein Eintrag im Verlauf

  Danach `node tools/verlauf-kuerzen.mjs` ausführen. SERVER_VERSION in `supabase/functions/kc-club/index.ts` (Zeile ~205) von Hand ändern.
  Nach jeder Änderung an Teilen `node tools/teile-pruefsumme.mjs` ausführen. Einen CHANGELOG-Eintrag oben einfügen.
- Tests: alle `node …`-Zeilen aus `.github/workflows/tests.yml` (jetzt 360). Eine neue Funktion bekommt Feature-ID, Test und Eintrag in tests.yml.
  Neue Fenster (blattAuf) brauchen einen Namen in `FENSTER_NAMEN`. Speichern-Knöpfe beginnen mit 💾. Neue Tabellen: RLS an, `revoke all` von public/anon/authenticated,
  `grant … to service_role` (Test `migration-rechte`).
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
- Stufe-2-Reste: Texte in Videos und Magazin; Impressum und Datenschutz als Profilfelder
- Entscheidung zu Cloudflare-Dateien über 25 MB
- frooters: Franchisenehmer und die Zuordnung von Pick-Nick klären (`organisation.betreiber`)
