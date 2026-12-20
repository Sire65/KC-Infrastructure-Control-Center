# Club-App für mehrere Vereine (Köcheclub, Frooters, Billard-Verein) – Konzept

**Status:** Entwurf zur Freigabe (nichts gebaut) · **Stand:** 20.12.2026
**Feature-ID:** wird im Repo KC-Clubapp vergeben (Platzhalter `CLUB-F-MANDANT`)
**Grundlage:** Ist-Stand KC-Clubapp `main` vom 20.12.2026 (app.js ~42.000 Zeilen, 31 nachladbare Teile, Edge Function `kc-club` ~27.000 Zeilen, 345 Migrationen).

## 1. Kurzantwort

**Ja, das geht.** Es gibt aber zwei Wege – und nur einer davon erfüllt den Wunsch
„ohne großen Aufwand sofort für einen anderen Club einsetzbar“:

| | Weg A: 100-%-Kopie je Verein | Weg B (Empfehlung): **ein** Club-App-Kern + Vereins-Paket je Verein |
|---|---|---|
| Was passiert | Repo wird kopiert, „Köcheclub“ wird überall ersetzt, Funktionen werden herausgelöscht | Ein gemeinsamer Programmcode. Name, Logo, Farben, Texte, Datenbank-Adressen und Funktions-Auswahl kommen aus einem Vereins-Profil |
| Erster Verein (Frooters) | schnell (Tage) | langsamer – erst muss die App einmal „vereinsneutral“ gemacht werden |
| Jeder weitere Verein | wieder Tage, und jedes Mal mehr Abweichung | **Stunden**: Profil ausfüllen, Module ankreuzen, Einrichtung laufen lassen |
| Fehler beheben / neue Funktion | **3× bauen, 3× testen** – die Kopien laufen nach wenigen Wochen auseinander | **1× bauen**, alle Vereine bekommen es mit dem nächsten Update |
| Passt zu KICC-Regeln | nein (Regel 3: keine Parallel-Cores; Regel 4: nichts hart codieren) | ja (Registry + Adapter + Capabilities) |

Empfehlung: **Weg B.** Eine einmalige Kopie für Frooters ist nur als Notlösung sinnvoll, wenn es sehr eilig ist –
und dann mit festem Termin, an dem sie wieder in den gemeinsamen Kern zurückgeführt wird.

## 2. Ist-Stand: Was heute fest auf den Köcheclub zugeschnitten ist

Zählung im Code (Fundstellen, inkl. Kommentare):

| Was | app.js | teile/ | index.html | Server (Edge Functions) |
|---|---:|---:|---:|---:|
| „Köcheclub“ | 182 | 136 | 15 | 424 |
| „Werne“ | 124 | 143 | 12 | 355 |
| Maskottchen „Twinkey“ | 121 | 197 | 26 | 71 |
| „Hansi“ (viele davon nur Kommentare „Wunsch Hansi“) | 1.275 | 531 | 210 | 798 |
| Weinrot / Kochmütze (Design) | 134 | 77 | 45 | 3 |
| Supabase-Projektadresse fest im Code | 2 | – | 4 | (Server liest Umgebung) |
| Adresse `sire65.github.io` | 15 | 1 | 2 | 8 |

Dazu kommen Verbindungen zu **anderen KC-Programmen**, die ein anderer Verein nicht hat:

- Personen-Kern `kc_core_people`, KC Communicator (Nachrichten, Anlagen, Push → Mail)
- Dienstplan DP2 (`kc_dp_*`), KC Manager (`kc_manager_*`, Ausflüge/Reisen), Stand/Markt (`kc_stand_*`), Kasse, PC-Manager, Money Butler
- Im Server allein über 110 Stellen, die auf diese Tabellen zugreifen
- Neon als Spiegel-Datenbank und Dateispeicher, B2-Sicherung, Notbetrieb, Notfall-Tresor

**Gute Nachricht – vieles ist schon vorbereitet:**

- Nachladbare Teile mit Registry (`TEILE_LISTE`, Fingerabdruck, kein Mischstand) → das ist schon fast ein Modul-System.
- Druck-Design zentral in `KC_CD` (`cdKopf()`/`cdFuss()`), vom Vertragstest erzwungen → Logo/Name dort nur einmal tauschen.
- Designs und Themen als Listen (`DESIGNS`, `THEMEN`) → Vereinsfarben sind nur ein weiteres Design.
- Paketbau für Cloudflare Pages (`tools/cloudflare/paket-bauen.mjs`) → lässt sich zu „Paket für Verein X“ erweitern.
- Alle Tabellen `kc_club_*` mit RLS, Zugriff nur über die Edge Function → lässt sich 1:1 in ein neues Supabase-Projekt einspielen.

## 3. Zielbild

```
                    ┌────────────────────────────────────┐
                    │   Club-App-KERN  (ein Repo)        │
                    │   Code, Tests, Migrationen, Server │
                    │   Modul-Katalog                    │
                    └───────────┬────────────────────────┘
          Vereins-Paket         │  Paketbau je Verein (automatisch)
   ┌──────────────┬─────────────┼───────────────┐
   ▼              ▼             ▼               ▼
 Köcheclub     Frooters      Billard-Verein   Musterverein (Test)
 Profil+Logo   Profil+Logo   Profil+Logo      neutrales Profil
 Module: alle  Module: Auswahl Module: Auswahl  Module: alle
   │              │             │
 eigene Adresse, eigenes Supabase-Projekt, eigenes Neon-Projekt, eigene Sicherung
```

**Grundsatz:** Jeder Verein bekommt **eigene Datenbanken** (Supabase + Neon) und eine **eigene Adresse**.
Keine gemeinsame Datenbank für mehrere Vereine. Gründe: Datenschutz (jeder Verein ist selbst verantwortlich für seine Daten),
ein Fehler oder Ausfall bei einem Verein trifft die anderen nicht, und jeder Verein kann später ohne Aufwand „ausziehen“.

## 4. Bausteine

### 4.1 Vereins-Profil (`vereine/<kennung>/verein.json`)

Alles, was einen Verein ausmacht, steht an **einer** Stelle – nirgends sonst im Code:

| Gruppe | Inhalt (Beispiele) |
|---|---|
| Name | Langname „Köcheclub Werne“, Kurzname „KC“, Ort, Spruch „Gemeinsam kochen, gemeinsam helfen“ |
| Bild | Logo (Kreis + weiß), App-Symbole 192/512, Startbild, Favicon |
| Farben | Hauptfarbe, Zweitfarbe, Standard-Design; daraus werden Druck-Design, Manifest-Farbe und App-Design abgeleitet |
| Maskottchen | Name + Bild (Köcheclub: Twinkey 🧑‍🍳) **oder „keins“** → Hilfe-Texte sprechen dann neutral („Die App“) |
| Wortschatz | Vereinseigene Wörter: „Sitzung“ ↔ „Training“, „Dienst“ ↔ „Thekendienst“, „Clubsprecher“ ↔ „1. Vorsitzender“ |
| Ämter | Liste der Ämter (Vorsitz, Kasse, Schriftführung, Sportwart …) |
| Technik | Supabase-Adresse + öffentlicher Schlüssel (der ist ohnehin öffentlich), App-Adresse, Zeitzone, Sprache |
| Module | Welche Module an/aus sind (siehe 4.2) |
| Absender | Absender-Name und Absender-Mail für Benachrichtigungen |

Geheimnisse (Datenbank-Passwörter, Neon-Zugang, Mail-Zugang, B2) stehen **nie** im Profil, sondern nur in den Secrets/Vault
des jeweiligen Supabase-Projekts (AGENTS Regel 15).

Personen (z. B. „Hansi“) stehen nicht im Profil, sondern als **Rolle**: „App-Betreuer“, „Admin“. Wer das ist, steht in der Datenbank des Vereins.

### 4.2 Modul-Katalog

Jeder Bereich der App wird ein Modul mit Steckbrief:

| Feld | Bedeutung |
|---|---|
| `id` | z. B. `dienstplan`, `kasse`, `spiele`, `kraeutergarten` |
| `art` | **Kern** (immer an), **Standard** (für jeden Verein sinnvoll), **Fach** (nur für bestimmte Vereinsarten) |
| `braucht` | andere Module (z. B. Videos → Rückseite) |
| `braucht_system` | externes Programm über Adapter (DP2, Kasse, KC Manager …). Fehlt der Adapter → Modul automatisch aus |
| `tabellen` / `migrationen` | was in der Datenbank dazugehört |
| `teil` | welche Datei unter `teile/` (Nachlade-Teil) |
| `push`, `hilfe`, `video`, `wartung` | Benachrichtigungs-Arten, Hilfetexte, Erklärvideos, Zeitplaner-Aufgaben des Moduls |

**Ausgeschaltet heißt komplett weg:** kein Menüpunkt, keine Kachel, kein Teil wird geladen, keine Push-Auswahl,
kein Hilfetext, kein Video, keine Zeitplaner-Aufgabe, keine Suchtreffer. Die Tabellen dürfen trotzdem angelegt sein (leer, RLS an) –
so kann man ein Modul später ohne Datenbank-Umbau einschalten.

**Zwei Schalter-Ebenen:**

1. **Profil** (beim Paketbau): Was dieser Verein überhaupt bekommen kann. Nicht enthaltene Fach-Module sind nicht im Paket.
2. **Admin in der App** (laufend): Was davon gerade an ist (z. B. „Spiele erst ab März“). Gespeichert in einer Tabelle `kc_club_module`.

Grobe Einteilung (genaue Liste entsteht bei der Inventur, Stufe 0):

| Kern (immer) | Standard (wählbar) | Fach Köcheclub | Fach Billard (neu) |
|---|---|---|---|
| Zugang per Link, Mitglieder, Status, Termine + Zusagen, Nachrichten, Einstellungen, Update, Sicherheit, Sicherung/Spiegel, Notbetrieb, Hilfe | Abstimmungen/Vorschläge, Protokolle + Aufgaben, Pinnwand, Geburtstage, Spiele, Rätsel, Videos, Themen/Szenen, Magazin, Fahrten, Tippspiel, Wichteln, Jahreswechsel-Gruß | Dienstplan (DP2), Kasse/Kassenlive, Kundenpreisliste, Etiketten, Garten/Kräuter, Stand/Markt, Aufbau-Check, Istzeiten | Tisch-Belegung/Reservierung, Spielbetrieb (Liga, Mannschaften, Spieltage), Turniere mit Turnierbaum, Rangliste, Trainingszeiten, Ergebnisse eintragen |

### 4.3 Texte und Wortschatz

- Alle sichtbaren Texte holen Name, Maskottchen und Fachwörter aus dem Profil (`{verein}`, `{maskottchen}`, `{wort.sitzung}`).
- Texte, die inhaltlich ans Kochen gebunden sind (z. B. Jahreswechsel-Sprüche „Das Jahr ist fast gar“), werden **Textpakete**:
  Köcheclub behält seine, jeder Verein kann eigene haben; sonst gibt es ein **neutrales** Textpaket.
- Kommentare im Code („Wunsch Hansi …“) bleiben – sie sind für Entwickler und für Mitglieder unsichtbar.

### 4.4 Design und Logo

- Logo, App-Symbole und Farben aus dem Profil; `KC_CD` (Druck), `manifest.webmanifest` und Start-Design werden daraus erzeugt.
- Die vorhandenen Designs (Küchengrün, Nordsee, Lagune, Nachtmodus, große Schrift) bleiben für alle Vereine verfügbar;
  zusätzlich gibt es je Verein ein **Vereinsdesign** in seinen Farben als Standard.
- Kopf-Szenen, die Köcheclub-Motive zeigen (Kochmützen …), werden je Verein ein-/ausschaltbar; für Billard z. B. eigene Szene „Kugeln/Queue“ später.

### 4.5 Datenbank und Server je Verein

| Teil | Je Verein |
|---|---|
| Supabase-Projekt | eigenes Projekt; **alle** Kern- und Standard-Migrationen + Migrationen der gewählten Fach-Module einspielen |
| Edge Function `kc-club` | gleicher Code; Vereins-Werte aus Secrets/Umgebung (Name, Absender, Adresse) |
| Zeitplaner (pg_cron) | gleiche Aufgaben, Geheimnis im Vault des Vereins |
| Neon | eigenes Projekt für Spiegel + Dateispeicher |
| Sicherung (B2) | eigener Bucket bzw. eigener Ordner mit eigenem Schlüssel |
| Personen / Nachrichten | Heute über KC-Kerne (`kc_core_people`, KC Communicator). Für andere Vereine werden diese Kerne **mit eingespielt** (gleiche Tabellen, leer) – kein Nachbau (AGENTS Regel 3) |
| Externe KC-Programme (DP2, Kasse, KC Manager …) | Adapter mit Stufe „nicht vorhanden“ → zugehörige Module aus. Hat ein Verein später ein eigenes Programm, kommt ein Adapter dazu |

Tabellennamen `kc_club_*` bleiben für alle Vereine gleich (Umbenennen wäre riskant und bringt nichts – Mitglieder sehen sie nie).
Für jede neue Tabelle gilt weiter: RLS an, Freigabe nur über Policies/service_role (AGENTS Regel 20).

### 4.6 Auslieferung und Updates

- **Ein Repo, ein Versionsstand.** Der Paketbau erzeugt aus Kern + Vereins-Profil je Verein ein fertiges Paket
  (Erweiterung von `tools/cloudflare/paket-bauen.mjs`), mit eigenem Manifest, eigenen Symbolen und eigener Adresse
  (z. B. `koecheclub.pages.dev`, `frooters.pages.dev`, `billard-xyz.pages.dev`).
- Jede Adresse ist eine eigene installierte App auf dem Handy – Service Worker und Speicher mischen sich nicht.
- Version gemeinsam (z. B. 3.100.0), dazu Kennung des Vereinspakets im Build (`3.100.0+frooters`). Atomares Update bleibt wie heute.
- **Gestaffelte Freigabe:** erst Musterverein (Test), dann ein Verein als Vorreiter, dann die anderen. Geht beim Vorreiter etwas schief,
  bekommen die anderen die Version nicht (Release-Artefakte bleiben unveränderlich, Korrektur mit neuer Version).
- Vertragstests laufen **für jedes Profil**: z. B. „Im Frooters-Paket kommt das Wort Köcheclub nicht vor“, „ausgeschaltetes Modul hat keinen Menüpunkt“,
  „kein fest eingetragener Supabase-Projektname außerhalb der Profile“.

### 4.7 Neuen Verein einrichten (Ziel: an einem Nachmittag)

Ein **Einrichtungs-Assistent** (Werkzeug im Repo, später auch im KICC) führt Schritt für Schritt – Auswahl statt Freitext (AGENTS Regel 13):

1. Vereinsart wählen (Köche, Billard, Sport allgemein, sonstiger Verein) → schlägt passende Module vor.
2. Name, Ort, Spruch, Farben eingeben, Logo hochladen → Symbole werden automatisch erzeugt, Vorschau der App.
3. Module ankreuzen.
4. Supabase-Projekt + Neon-Projekt anlegen (der Verein bzw. sein Verantwortlicher legt die Konten an, siehe 5) → Migrationen, Edge Functions, Zeitplaner, Secrets einspielen.
5. Paket bauen, Adresse anlegen, ersten Admin-Link erzeugen.
6. Prüfung: Klick-Rundgang, Sicherung einmal testen, Spiegel einmal testen.
7. Instanz im KICC registrieren (Produkt-Registry), damit Status, Sicherung und Updates überwacht werden.

## 5. Kosten (Zero-Cost-Check)

| Punkt | Bewertung |
|---|---|
| Supabase Free | Kostenlos, aber **nur 2 aktive kostenlose Projekte je Konto**. Köcheclub + Frooters + Billard passen nicht in ein Konto. Lösung: **jeder Verein eigenes Supabase-Konto** (gehört dann auch dem Verein – gut für Datenschutz). Außerdem: kostenlose Projekte werden bei längerer Inaktivität pausiert → im KICC überwachen. |
| Neon Free | mehrere Projekte kostenlos möglich; Speicher-/Rechenzeit-Grenzen je Projekt beachten |
| Cloudflare Pages | kostenlos, mehrere Projekte je Konto |
| B2 | kostenlose 10 GB gelten je Konto – bei mehreren Vereinen zusammengerechnet oder je Verein eigenes Konto |
| Mail-Versand | je Verein eigenes kostenloses Absender-Postfach |
| Ergebnis | Machbar ohne Kosten, **wenn jeder Verein seine eigenen kostenlosen Konten** bekommt. Genaue Grenzen vor Umsetzung neu prüfen (ändern sich). |

## 6. Datenschutz und Zuständigkeit

- Jeder Verein ist für seine Mitgliederdaten selbst verantwortlich (eigene Datenschutzerklärung, eigene Mitglieder-Info).
- Wer die App für andere Vereine betreut (Entwicklung, Updates, Fernhilfe), braucht eine **Vereinbarung zur Auftragsverarbeitung** mit dem Verein.
- AGENTS Regel 19 (keine Mitglieder-Nachrichten lesen) und Regel 20 (RLS überall) gelten für **jede** Vereins-Instanz.
- Die Sicherheits-PDF (`docs/club-app-sicherheit/`) wird aus dem Profil erzeugt, damit jeder Verein seine eigene Fassung bekommt.

## 7. Umsetzung in Stufen (ohne die laufende Köcheclub-App zu gefährden)

Wie beim Aufteilen (`docs/AUFTEILEN.md`): vorher Sicherungszweig, nach jeder Stufe alle Tests + Klick-Rundgang, Rückweg dokumentiert.
**Für die Köcheclub-Mitglieder ändert sich in keiner Stufe etwas Sichtbares** (AGENTS Regel 1).

| Stufe | Inhalt | Ergebnis |
|---|---|---|
| 0 | Inventur: jede Funktion einem Modul zuordnen, jede feste Köcheclub-Stelle erfassen (Liste mit Ort + Art) | Modul-Katalog als Entwurf, Fundstellen-Liste |
| 1 | Vereins-Profil einführen, Köcheclub-Profil = heutige Werte. Name, Logo, Farben, Druck-Design, Manifest lesen aus dem Profil | Köcheclub sieht exakt gleich aus (Test vergleicht Bildschirmfotos) |
| 2 | Texte: Name, Ort, Maskottchen, Fachwörter über Platzhalter; kochgebundene Texte in Textpakete | Musterverein-Profil zeigt nirgends „Köcheclub“ (Test) |
| 3 | Modul-Schalter (Profil + Admin), ausgeschaltete Module komplett unsichtbar | Musterverein mit nur Kern-Modulen läuft |
| 4 | Technik-Werte aus Profil (Supabase-Adresse, App-Adresse, Absender); Adapter „nicht vorhanden“ für DP2, Kasse, KC Manager … | App läuft gegen ein leeres Test-Supabase-Projekt |
| 5 | Einrichtungs-Assistent + Paketbau je Verein + KICC-Registrierung | Musterverein in einem Nachmittag aufgesetzt |
| 6 | **Billard-Verein**: Profil, Logo, Modulauswahl, Einrichtung; danach neue Fach-Module (Tische, Spielbetrieb, Turniere, Rangliste) | Billard-App im Probebetrieb |
| 7 | **Frooters**: Profil, Logo, Modulauswahl, Einrichtung, Umbauten/Erweiterungen als Module | Frooters-App im Probebetrieb |

Aufwand ehrlich: Stufen 0–5 sind der große Brocken (viele tausend Fundstellen, die meisten aber gleichartig und gut automatisch prüfbar).
Danach ist jeder weitere Verein überwiegend Konfiguration; Arbeit macht nur noch, was es wirklich neu gibt (Fach-Module).

**Neue oder umgebaute Funktionen für einen Verein** werden immer als Modul (oder als Einstellung eines Moduls) gebaut – nie als
„Sonderweg nur im Frooters-Code“. So kann später auch der Köcheclub eine Billard- oder Frooters-Funktion einschalten, wenn er sie will.

## 8. Definition of Done (für das Gesamtvorhaben)

- [ ] Kein Vereinsname, Ort, Maskottchen, Logo oder Supabase-Projektname mehr fest im Kern-Code (Vertragstest).
- [ ] Köcheclub-App nach dem Umbau optisch und funktional unverändert (Bildschirmfoto-Vergleich + Klick-Rundgang).
- [ ] Musterverein mit nur Kern-Modulen und mit allen Modulen läuft, alle Tests grün je Profil.
- [ ] Ein neuer Verein lässt sich mit dem Einrichtungs-Assistenten ohne Code-Änderung aufsetzen.
- [ ] Jede Instanz: eigene Datenbanken, RLS überall, Sicherung + Spiegel geprüft, im KICC sichtbar.
- [ ] Zero-Cost-Check je Instanz bestanden.
- [ ] Dokumentation: Modul-Katalog, Profil-Beschreibung, Einrichtungs-Anleitung, Rückweg.

## 9. Offene Fragen (vor dem Start zu klären)

1. **Was ist „Frooters“** (Vereinsart, Größe, wofür die App gebraucht wird)? Welche Funktionen sollen raus, welche umgebaut/erweitert werden?
2. **Billard-Verein:** Welche Funktionen sind am wichtigsten (Tische, Liga, Turniere, Training, Beiträge)? Gibt es schon Software (z. B. Liga-Portal), an die angebunden werden soll?
3. **Wer betreibt die Apps?** Hansi für alle Vereine – oder bekommt jeder Verein einen eigenen Admin, der nur seine App sieht?
4. **Wem gehören die Konten** (Supabase, Neon, Cloudflare, Mail)? Empfehlung: dem jeweiligen Verein.
5. **Maskottchen:** Bekommt jeder Verein ein eigenes (mit Bild und Stimme) oder neutral ohne?
6. **Eilt Frooters?** Falls ja: Notlösung Kopie (Weg A) mit Rückführungs-Termin – oder lieber warten, bis Stufe 5 fertig ist?
7. Sollen Vereine sich **untereinander** etwas teilen dürfen (z. B. gemeinsame Termine, Einladungen zu Turnieren) – oder strikt getrennt?
