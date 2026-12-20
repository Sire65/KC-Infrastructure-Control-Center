# KC-App-Kern: aus der Club-App eine Grundlage für viele Apps – Konzept

**Status:** Entwurf zur Freigabe (nichts gebaut) · **Stand:** 20.12.2026 (2. Fassung, Frooters als Unternehmen eingearbeitet)
**Feature-ID:** wird im Repo KC-Clubapp vergeben (Platzhalter `KC-KERN`)
**Grundlage:** KC-Clubapp `main` vom 20.12.2026 (app.js ~42.000 Zeilen, 31 nachladbare Teile, Edge Function `kc-club` ~27.000 Zeilen,
345 Migrationen) und frooters-team-app 0.19.1 vom 16.11.2026 (Testversion mit Beispieldaten, ohne Server, ~5.700 Zeilen,
Modulauswahl für den CEO, Antworten aus dem Fragebogen).

## 1. Kurzantwort

**Ja – und der Gedanke „aus der Club-App heraus, Kern für alle weiteren Projekte“ ist der richtige Weg.**

- Die Club-App wird zum **KC-App-Kern**: alles, was jede App braucht (Anmeldung, Personen, Rollen, Nachrichten, Termine, Pinnwand,
  Push, Update, Sicherheit, Sicherung, Notbetrieb, Hilfe, Druck, Einstellungen …).
- Darauf sitzen **Branchen-Pakete** (Verein, Filialbetrieb) mit Fach-Modulen.
- Jede einzelne App (Köcheclub, Frooters, Billard-Verein, später weitere) ist nur noch ein **Projekt-Profil**: Name, Logo, Farben,
  Helfer-Figur, Wortschatz, Modulauswahl, eigene Datenbanken.
- **Keine 100-%-Kopie.** Eine Kopie wäre nach wenigen Wochen eine zweite App, die man doppelt pflegen muss (genau das passiert heute schon:
  Die Frooters-Testversion hat Club-App-Funktionen nachgebaut und muss laufend „abgeglichen“ werden – siehe `ABGLEICH-CLUB-APP.md`).

**Belegt durch die Frooters-Modulauswahl:** Von den 92 Modulen, die dem CEO vorgelegt wurden, sind **54 in der Club-App schon vorhanden**
(Spalte „Club“). Die müssen für Frooters nicht neu gebaut werden, sondern nur vereins-neutral gemacht werden.

## 2. Drei Ebenen

```
┌──────────────────────────────────────────────────────────────────────┐
│ KC-APP-KERN (aus der Club-App)                                       │
│ Anmeldung · Personen · Rollen · Organisation · Nachrichten · Termine │
│ Pinnwand · Push · Update · Sicherheit · Sicherung/Spiegel · Notbetrieb│
│ Hilfe/Helfer-Figur/Videos · Suche · Druck-Design · Einstellungen     │
│ Modul-Katalog · Projekt-Profil · Adapter · Datenquellen-Registry     │
└───────────────┬──────────────────────────────────┬───────────────────┘
                │                                  │
   ┌────────────▼────────────┐        ┌────────────▼───────────────┐
   │ Paket VEREIN            │        │ Paket FILIALBETRIEB         │
   │ Sitzungen, Abstimmungen,│        │ Standorte, Einsatzplanung,  │
   │ Protokolle, Ämter,      │        │ Stechuhr, Abwesenheit,      │
   │ Beiträge, Vereins-Spaß  │        │ Hygiene, Rezepte/Allergene, │
   │ (Spiele, Rätsel …)      │        │ Personalakte, Steuerberater │
   └──┬───────────────┬──────┘        └──────────────┬──────────────┘
      │               │                              │
 ┌────▼─────┐  ┌──────▼──────┐               ┌───────▼───────┐
 │Köcheclub │  │Billard-     │               │ frooters      │
 │+ Fach    │  │Verein       │               │ (Firma, Fran- │
 │ Kochen   │  │+ Fach Billard│              │  chise später)│
 └──────────┘  └─────────────┘               └───────────────┘
```

Ein Modul aus einem Paket kann jedes Projekt einschalten (z. B. Frooters nutzt „Abstimmungen“ aus dem Vereinspaket für Sortimentswünsche,
der Köcheclub könnte die „Hygiene-Tagesliste“ aus dem Filialpaket für seine Küche nutzen).

## 3. Ist-Stand: Was heute fest auf den Köcheclub zugeschnitten ist

| Was | app.js | teile/ | index.html | Server |
|---|---:|---:|---:|---:|
| „Köcheclub“ | 182 | 136 | 15 | 424 |
| „Werne“ | 124 | 143 | 12 | 355 |
| Helfer „Twinkey“ | 121 | 197 | 26 | 71 |
| „Hansi“ (meist Kommentare „Wunsch Hansi“) | 1.275 | 531 | 210 | 798 |
| Weinrot / Kochmütze | 134 | 77 | 45 | 3 |
| Supabase-Projektadresse fest | 2 | – | 4 | – |
| Adresse `sire65.github.io` | 15 | 1 | 2 | 8 |

Dazu Verbindungen zu anderen KC-Programmen (Personen-Kern, KC Communicator, Dienstplan DP2, KC Manager, Stand/Markt, Kasse, PC-Manager,
Money Butler) – allein im Server über 110 Stellen.

**Schon vorhanden und brauchbar:** nachladbare Teile mit Registry und Fingerabdruck (`TEILE_LISTE` – fast schon ein Modul-System),
zentrales Druck-Design `KC_CD`, Designs/Themen als Listen, Paketbau für Cloudflare Pages, Tabellen mit RLS nur über die Edge Function.

## 4. Was der Kern dazulernen muss (weil Frooters ein Unternehmen ist)

Die Club-App kennt einen Verein mit Mitgliedern. Frooters braucht mehr. Diese Dinge werden **im Kern** gebaut (nicht im Frooters-Paket),
weil sie später auch andere Projekte brauchen:

| Kern-Fähigkeit | Club heute | Neu im Kern | Verein nutzt es so |
|---|---|---|---|
| **Organisation** | ein Verein | Unternehmen → Betreiber (eigene Filialen / Franchisenehmer) → Marken → Standorte (fest oder **mobil** mit Einsatzorten) | eine einzige Einheit „Verein“ – nichts ändert sich |
| **Personenarten** | Mitglied, Aushilfe, Gast | Mitarbeiter, Aushilfe, Springer, Leitung, Extern (z. B. Hygieneberater, nur lesen), später Kunde | Mitglied, Aushilfe, Gast |
| **Rollen je Einheit** | Ämter, Admin | Rolle gilt pro Standort/Betreiber (Shopleitung Ochtrup ≠ Shopleitung Oberhausen), Bezirksleitung über mehrere | Rolle gilt für den ganzen Verein |
| **Mehrere Datenbanken in einer App** | eine | **Datenquellen-Registry**: je Betreiber eigenes Supabase/Neon (Franchise: jeder Franchisenehmer seine Daten – Konzept liegt schon vor: `ADMIN-MANDANTEN-KONZEPT.md`) | ein Eintrag |
| **PC-Version** | Handy-zentriert, PC geht | Verwaltungsansicht mit Seitenleiste und Tabellen | optional für Vorstand |
| **Mehrsprachig** | nur Deutsch | Texte über Textkatalog, zuerst Deutsch + Englisch | bleibt Deutsch |
| **Geräte-Modus** | – | Shop-Tablet mit PIN, meldet sich selbst ab | optional (Vereinsheim-Tablet) |
| **Öffentliche Leseseite** | – | später: Seite ohne Anmeldung, nur freigegebene Inhalte (Frooters: Produkte, Allergene, Hygiene-Infos für Kunden) | später z. B. Vereins-Termine öffentlich |

## 5. Bausteine

### 5.1 Projekt-Profil (`projekte/<kennung>/projekt.json`)

| Gruppe | Inhalt |
|---|---|
| Name & Bild | Name, Kurzname, Spruch, Logo, App-Symbole, Startbild |
| Farben | Haupt-/Zweitfarbe → App-Design, Druck-Design (`KC_CD`), Manifest |
| Helfer-Figur | Twinkey 🧑‍🍳 (Köcheclub), Frootie 🍓 (Frooters), eigene oder **keine** |
| Wortschatz | Mitglied ↔ Mitarbeiter · Sitzung ↔ Teamsitzung/Training · Dienst ↔ Schicht · Clubsprecher ↔ Inhaber/Vorsitz · Verein ↔ Firma |
| Paket + Module | Branchen-Paket(e) und welche Module an sind |
| Organisation | Vorlage für die Ebenen (Verein: 1 Einheit; Frooters: Firma/Betreiber/Marken/Standorte) |
| Technik | Supabase-Adresse + öffentlicher Schlüssel, App-Adresse, Zeitzone, Sprachen |

Geheimnisse **nie** im Profil, nur in Secrets/Vault des jeweiligen Projekts (AGENTS Regel 15). Personen stehen als Rolle, nicht mit Namen.

### 5.2 Modul-Katalog

Jedes Modul hat einen Steckbrief: `id`, `paket` (Kern/Verein/Filialbetrieb/Fach), `braucht` (andere Module), `braucht_system`
(externes Programm über Adapter), `tabellen`, `teil` (Nachlade-Datei), `push`, `hilfe`, `videos`, `wartung` (Zeitplaner-Aufgaben), `rollen`.

**Aus heißt komplett weg:** kein Menüpunkt, keine Kachel, nichts geladen, keine Push-Auswahl, keine Hilfe, keine Suchtreffer, keine Zeitplaner-Aufgabe.
Zwei Schalter: **Profil** (was das Projekt bekommen kann) und **Admin in der App** (was gerade an ist, Tabelle `kc_app_module`).

### 5.3 Ein Modul – mehrere Quellen (Adapter)

Beispiel **Dienstplanung**: Der Köcheclub bekommt seine Dienste aus dem externen Programm DP2 (`kc_dp_plan_published`).
Frooters plant direkt in der App (Wünsche, Besetzungsmatrix, Springer – fertige Logik mit Tests in `frooters-team-app/logik.js`).
Daraus wird **ein** Modul „Dienste“ mit zwei Adaptern: `dp2` (extern) und `intern`. Gleiche Anzeige, gleiche Erinnerungen, gleicher Tausch,
gleiche Stechuhr – keine zwei Dienstplan-Welten (AGENTS Regel 3 und 18). Genauso später: Kasse (`kc-kasse` ↔ `gastronovi`).

### 5.4 Datenbanken je Projekt

- Jedes Projekt eigenes Supabase + Neon + Sicherung; Frooters-Franchisenehmer zusätzlich je eigenes (über die Datenquellen-Registry).
- Gleiche Migrationen für alle (Kern + Pakete + gewählte Fach-Module), RLS überall (AGENTS Regel 20).
- Tabellennamen bleiben `kc_*` – Umbenennen wäre riskant und bringt nichts.

### 5.5 Auslieferung und Updates

- **Ein Repo** (das heutige KC-Clubapp, später umbenennbar), darin `projekte/koecheclub`, `projekte/frooters`, `projekte/billard-…`, `projekte/muster`.
- Paketbau je Projekt (Erweiterung von `tools/cloudflare/paket-bauen.mjs`): eigene Adresse, eigenes Manifest, eigene installierte App.
- Gemeinsame Version (z. B. 3.100.0) + Projektkennung (`3.100.0+frooters`), atomares Update wie heute.
- Gestaffelte Freigabe: Musterprojekt → Köcheclub → übrige Projekte.
- Vertragstests **je Profil**: „Im Frooters-Paket steht nirgends Köcheclub/Twinkey“, „ausgeschaltetes Modul hat keinen Menüpunkt“,
  „kein Supabase-Projektname außerhalb der Profile“.

### 5.6 Neues Projekt einrichten

Einrichtungs-Assistent (Auswahl statt Freitext, AGENTS Regel 13): Paket wählen → Name/Logo/Farben/Helfer → Module ankreuzen →
Supabase + Neon anlegen (Konten gehören dem Kunden) → Migrationen, Server, Zeitplaner, Secrets einspielen → Paket bauen, Adresse →
ersten Admin-Zugang erzeugen → Klick-Rundgang, Sicherung und Spiegel prüfen → im KICC registrieren.

## 6. Frooters: was aus der Club-App kommt, was neu ist

| Bereich (Modulauswahl) | aus der Club-App (Kern/Paket) | neu im Paket Filialbetrieb |
|---|---|---|
| A Grundlagen | Kacheln, Einstellungen, Hilfe mit Helfer-Figur, Suche, Vorlesen, Rundgang, Videos, Push, Anmeldung, Notbetrieb | PC-Version, Mehrsprachigkeit (→ Kern) |
| B Kommunikation | Nachrichten, Pinnwand, Termine, Terminanfragen, Abstimmungen, Magazin, Protokoll, Anrufe/Video | Filial-Chat als Gruppen-Vorlage |
| C Personal | Dienstwünsche, Tausch, Stechuhr, Stundenkonto, Geburtstage, Erstattung, Daten aktualisieren lassen | Stammdaten, Einsatzplan mit Besetzungsmatrix und Springern, Abwesenheit/Urlaubskonto, Steuerberater-Export, Personalakte, Einarbeitung, Bewerbungen, Shop-Tablet |
| D Hygiene | Foto-Nachweis, Etiketten | Hygiene-Tagesliste, Regeln/Geräte, Kontrolle/Berichte, Schulungen/Belehrungen, Mängel |
| E–G Rezepte, Ware, Kasse | Rezepte-Grundlage, Etiketten, Kassen-Anzeige | Rezepte mit Allergenen und Mengen je Größe, Quiz, Bestellung, Adapter Gastronovi (später) |
| I Filialen/Franchise | – | Standorte, Marken, mobiler Stand, Betreiber + eigene Datenbanken (→ Kern) |
| K Kunden | – | öffentliche Leseseite: Produkte, Allergene, Hygiene-Infos (später, → Kern) |
| Nicht für Frooters | Spiele, Garten, Rätsel, Szenen, Adventskalender, Vereins-Spaß | – |

**Was mit der bisherigen Frooters-Testversion passiert:**
- Sie wird **nicht weitergebaut**. Sie bleibt als Anschauung online, bis die Kern-Version sie ablöst.
- Was gut ist, wird übernommen statt neu erfunden: die **Fachlogik** (`logik.js`, ~1.300 Zeilen, mit ~700 Zeilen Tests: Einsatzplan-Vorschlag,
  Springer, Hygiene-Regeln je Gerät, Urlaubskonto, Stechuhr-Regeln), alle **Konzepte** (Hygiene, Oberflächen, PC-Verwaltung, Mandanten),
  die **Modulauswahl des CEO**, die **Antworten aus dem Fragebogen**, Frootie und Logo.
- Ihr Repo wird nach der Ablösung archiviert (nicht gelöscht).

## 7. Kosten (Zero-Cost-Check)

| Punkt | Bewertung |
|---|---|
| Supabase Free | nur **2 aktive kostenlose Projekte je Konto** → jedes Projekt (und jeder Franchisenehmer) eigenes Konto. Kostenlose Projekte werden bei Inaktivität pausiert → KICC überwacht. |
| **Frooters ist eine Firma** | Arbeitszeiten (Stechuhr) und Hygiene-Nachweise sind **Pflicht-Aufzeichnungen**. Kostenloser Tarif hat keine Zusage zur Verfügbarkeit. Vorschlag: Start kostenlos (Pilot Ochtrup), vor dem Echtbetrieb entscheidet Frooters, ob es für **sein eigenes** Konto einen bezahlten Tarif will. Die App selbst bleibt ohne kostenpflichtige Abhängigkeit (AGENTS Regel 6). Spiegel in Neon + Notbetrieb mildern das Risiko. |
| Neon, Cloudflare Pages, B2, Mail | kostenlos je Konto; Grenzen vor dem Start neu prüfen |

## 8. Datenschutz und Zuständigkeit

- Jedes Projekt (bei Frooters jeder Betreiber) ist selbst Verantwortlicher; wer entwickelt/betreut, braucht einen **AV-Vertrag**.
- Bei Frooters: Mitarbeiterdaten, Arbeitszeiten, Krankmeldungen → Datenschutzinformation für Mitarbeiter Pflicht; Krankmeldung nur Zeitraum, nie Diagnose.
- AGENTS Regel 19 (Nachrichten nie lesen) und Regel 20 (RLS überall) gelten für **jedes** Projekt.

## 9. Umsetzung in Stufen

Vorher Sicherungszweig, nach jeder Stufe alle Tests + Klick-Rundgang, Rückweg wie in `docs/AUFTEILEN.md`.
**Für die Köcheclub-Mitglieder ändert sich in keiner Stufe etwas Sichtbares** (AGENTS Regel 1).

| Stufe | Inhalt | Ergebnis |
|---|---|---|
| 0 | Inventur: jede Funktion einem Modul zuordnen, Fundstellen-Liste, Abgleich mit Frooters-Modulauswahl | Modul-Katalog (Entwurf) |
| 1 | Projekt-Profil einführen, Köcheclub-Profil = heutige Werte (Name, Logo, Farben, Druck, Manifest) | Köcheclub pixelgleich (Bildschirmfoto-Vergleich) |
| 2 | Texte über Platzhalter + Wortschatz + Textkatalog; kochgebundene Texte in Textpakete | Musterprojekt zeigt nirgends „Köcheclub“ |
| 3 | Modul-Schalter (Profil + Admin), Aus = komplett unsichtbar | Musterprojekt nur mit Kern läuft |
| 4 | Technik aus Profil, Adapter „nicht vorhanden“ für DP2/Kasse/KC Manager | App läuft gegen leeres Supabase |
| 5 | **Kern-Erweiterung Organisation**: Einheiten, Standorte, Personenarten, Rollen je Einheit (Verein = 1 Einheit) | Köcheclub unverändert, Musterfirma mit 3 Standorten läuft |
| 6 | Einrichtungs-Assistent, Paketbau je Projekt, KICC-Registrierung | Musterprojekt an einem Nachmittag aufgesetzt |
| 7 | **Frooters Pilot Ochtrup**: Paket Filialbetrieb (Einsatzplanung mit Adapter `intern`, Stechuhr, Abwesenheit, Hygiene, Rezepte) aus der Testversion übernommen | Pilot im Echtbetrieb, nur eigene Filialen |
| 8 | **Billard-Verein**: Profil + Paket Verein + Fach Billard (Tische, Spielbetrieb, Turniere, Rangliste) | Billard-App im Probebetrieb |
| 9 | Frooters weitere Filialen, PC-Version, Englisch | alle Frooters-Filialen |
| 10 | **Franchise**: Datenquellen-Registry, je Franchisenehmer eigene Datenbanken | erster Franchisenehmer angeschlossen |
| 11 | Öffentliche Leseseite (Frooters-Kunden: Produkte, Allergene) | später, nach Freigabe |

Ehrlich zum Aufwand: Stufen 0–6 sind der große Brocken (viele tausend gleichartige Stellen, gut automatisch prüfbar).
Danach ist ein neues Projekt überwiegend Konfiguration; Arbeit macht nur, was es fachlich wirklich neu gibt.

**Regel für alles Neue:** Neue oder umgebaute Funktionen für ein Projekt werden **immer als Modul oder Modul-Einstellung** gebaut –
nie als Sonderweg im Code eines Projekts. Dann kann jedes andere Projekt sie später mitbenutzen.

## 10. Definition of Done (Gesamtvorhaben)

- [ ] Kein Projektname, Ort, Helfer, Logo oder Supabase-Projektname fest im Kern-Code (Vertragstest je Profil).
- [ ] Köcheclub nach dem Umbau optisch und funktional unverändert.
- [ ] Musterprojekt (Verein) und Musterfirma (Filialbetrieb) laufen mit nur Kern und mit allen Modulen, alle Tests grün.
- [ ] Neues Projekt ohne Code-Änderung mit dem Einrichtungs-Assistenten aufsetzbar.
- [ ] Jede Instanz: eigene Datenbanken, RLS überall, Sicherung + Spiegel geprüft, im KICC sichtbar, Zero-Cost-Check bestanden.
- [ ] Frooters-Testversion abgelöst, ihre Fachlogik mit Tests im Paket Filialbetrieb.
- [ ] Doku: Modul-Katalog, Profil-Beschreibung, Einrichtungs-Anleitung, Rückweg.

## 11. Offene Fragen

1. **Name des Kerns** (z. B. „KC-App-Kern“) und ob das Repo KC-Clubapp später umbenannt wird – oder Name egal, Hauptsache ein Repo.
2. **Frooters Pilot:** Soll Ochtrup zuerst mit dem Kern starten (Stufe 7 nach 0–6) – oder eilt es so, dass der Pilot vorher noch auf der Testversion laufen muss?
3. **Dienstplanung:** Einverstanden, dass DP2 (Köcheclub) und die Frooters-Planung **ein** Modul mit zwei Adaptern werden?
4. **Frooters-Konten:** Legt Frooters Supabase/Neon/Cloudflare selbst an (empfohlen), und wer ist dort technischer Ansprechpartner?
5. **Bezahlter Tarif für Frooters** vor dem Echtbetrieb: Entscheidung von Frooters (siehe Abschnitt 7)?
6. **Billard-Verein:** Welche Funktionen zuerst (Tische, Liga, Turniere, Training, Beiträge)? Gibt es ein Liga-Portal zum Anbinden?
7. **Frootie „mit Änderungen“** (Fragebogen Nr. 14): Welche Änderungen?
