# Übergabe KC-App-Kern → Stufe 5 (Organisation)

Stand 20.12.2026, nach Version **5.8.0**. Diesen Text in einen neuen Chat einfügen und mit „Weiter mit Stufe 5“ starten.

---

**Projekt:** KC-App-Kern ist ein wiederverwendbarer Kern aus der Köcheclub-Club-App. Er liegt im privaten Repo `Sire65/KC-App-Kern`, Zweig `main`,
lokal unter `/home/user/KC-App-Kern`. Das Repo musst du mit `add_repo` anhängen und klonen. Konzept: `docs/kc-app-kern/KONZEPT.md` (Stufentabelle ab Zeile ~300,
Organisation in Abschnitt 4/5: Filialen, Zugang, Rollen je Einheit). Kopie davon im KICC-Repo, Zweig `claude/upbeat-pascal-i6lefs`, Datei `docs/kc-app-kern/KONZEPT.md`.
Diese Kopie bei jeder Konzept-Änderung nachziehen.

**Ich (Hansi)** bin kein Techniker: bitte einfach auf Deutsch erklären. Pilot ist **frooters in Ochtrup, Ende Januar 2027**. Besprechung am Di 19.01.2027, 09:00 in Ochtrup.
frooters ist ein Unternehmen mit Filialen, Marken, Kunden, Franchise, Mitarbeitern und Aushilfen. Später kommt ein Billard-Verein dazu.

**Fertig (Stufen 0–4):**
- Profile `projekte/<kennung>/projekt.json` (koecheclub, frooters, muster) → `projekt.js` mit Name, Logo, Farben, Wortschatz (`pjWort`) und `module_aus`.
- Modul-Katalog `MODULE` in app.js. Der Admin-Schalter steht unter Freigaben → Module. Der Server sperrt ausgeschaltete Module (`MODUL_AKTIONEN`, `modulSperre`).
  DP2, Kasse und KC Manager sind Anschlüsse, die nur über das Profil abgeschaltet werden.
- Werkzeuge: Paket je Projekt `tools/kern/paket-projekt.mjs` (Adresse und öffentlicher Schlüssel aus `technik`), `tools/kern/module-sql.mjs` und
  **Grundschema** `tools/kern/grundschema.mjs` → `supabase/grundschema/grundschema.sql`. Das Grundschema hat nur Struktur: 293 Tabellen mit RLS und den RLS-Wächter.
  Es entsteht aus `tools/kern/schema/grundtabellen.sql` plus 345 von 347 Migrationen; die 2 Ausnahmen stehen in `ausnahmen.json`.
  Zum Neubau braucht man ein Probe-Postgres 17 (PGHOST/PGPORT/PGUSER). Wenn Migrationen dazukommen, Grundschema neu erzeugen, sonst meldet der Test es als veraltet.

**Stufe 5 – Ziel laut Konzept:** Kern-Erweiterung Organisation: Einheiten, Standorte, Personenarten, Rollen je Einheit (ein Verein = 1 Einheit).
Abnahme: **Köcheclub unverändert, Musterfirma mit 3 Standorten läuft.**
- Ebenen: Unternehmen → Betreiber (eigene Filialen oder Franchise) → Marken → Standorte (fest oder mobil mit Einsatzorten).
- Zugang je Person: eigene Filiale / Einsatz-Filiale (nur am Einsatztag) / mehrere Filialen / Betreiber / Unternehmen.
- Mitarbeiter haben eine Stammfiliale und weitere Einsatzfilialen (Springer); ein Wechsel muss möglich sein. Rollen gelten je Einheit (Shopleitung Ochtrup ≠ Oberhausen).
- Bekannte Altlast: Die Organisations-Kennung `KC_WERNE` ist fest eingebaut, unter anderem als Standardwert in Tabellen des Grundschemas und einmal im Server.
  Sie muss aus dem Profil bzw. aus der Organisation kommen.
- Diese Stufe baut **die Grundlage im Kern** (Tabellen, Server-Prüfung, Auswahl in der App). Dienste, Stechuhr, Hygiene und Rezepte kommen erst in Stufe 7.

**Arbeitsweise (bitte so beibehalten):**
- Jede Version zählt hoch, nächste ist 5.9.0. Helfer `hebe.py <alt> <neu>` (im alten Scratchpad, bei Bedarf neu schreiben) ändert diese Stellen:
  - `sw.js` VERSION
  - `app.js` APP_VERSION
  - `index.html` projekt.js?v= und app.js?v=/data-v
  - `dienstwunsch.html` lader.js?v=
  - `dp2-club/lader.js`
  - `version.json` („Kleine Systemanpassung“ und Eintrag im Verlauf)

  Danach `node tools/verlauf-kuerzen.mjs`. SERVER_VERSION in `supabase/functions/kc-club/index.ts` (Zeile ~203) von Hand ändern.
  Nach jeder Änderung an Teilen: `node tools/teile-pruefsumme.mjs`. CHANGELOG-Eintrag oben einfügen.
- Tests: alle `node …`-Zeilen aus `.github/workflows/tests.yml` (358). Neue Funktion = Feature-ID + Test + Eintrag in tests.yml. Ältere Tests prüfen teils exakte
  Programmzeilen: eigene Prüfzeilen deshalb nicht in die erste Zeile von Funktionen setzen, sondern dahinter.
- Push auf KC-App-Kern `main` ist erlaubt. Die **Original-Club-App nicht anfassen.** Keine Pull Requests ohne Auftrag.

**Regeln, die immer gelten (AGENTS.md):**
- Regel 19: Mitglieder-Nachrichten, Chats und Anlagen niemals lesen, durchsuchen oder zählen. Das gilt auch per SQL, Sicherung oder Spiegel.
- Regel 20: Jede Tabelle hat RLS, nie abschalten.
- Regel 15: Keine Geheimnisse ins Repo, in Browser-Code oder in den Chat. Profile enthalten nur die öffentliche Adresse und den öffentlichen Schlüssel.
- Die Köcheclub-Datenbank (`ptblnpiroqftcvlsrhac`) nur mit meiner ausdrücklichen Freigabe lesen, und dann nur ihre Struktur.
  Die 17 Migrationen mit der Köcheclub-Adresse nie auf ein neues Projekt anwenden; dafür ist das Grundschema da.
- KC-App-Kern bleibt privat; frooters bekommt keinen Zugriff aufs Repo.

**Später offen:** Stufe 6 (Einrichtungs-Assistent: Zeitpläne, Start-Einstellungen, erster Admin, Manifest und Adresse je Projekt inkl. `sire65.github.io`),
Stufe 7 (frooters-Pilotmodule), Stufe-2-Reste (Texte in Videos und Magazin, Impressum und Datenschutz als Profilfelder), Entscheidung zu Cloudflare-Dateien über 25 MB.
