# KC-App-Kern: aus der Club-App eine Grundlage für viele Apps – Konzept

**Status:** Entwurf, erste Entscheidungen getroffen (nichts gebaut) · **Stand:** 20.12.2026 (2. Fassung, Frooters als Unternehmen eingearbeitet)
**Feature-ID:** wird im Repo KC-Clubapp vergeben (Platzhalter `KC-KERN`)
**Arbeitsrepo:** `Sire65/KC-App-Kern` (vollständige Kopie der Club-App 4.98.0 mit Historie, Original-Änderungen bis 4.99.0 übernommen; das Original wird nicht verändert).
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

Externe Programme werden über Adapter angebunden (AGENTS Regel 18), z. B. Kasse (`kc-kasse` ↔ `gastronovi`).
**Die Dienstplanung ist davon ausdrücklich ausgenommen:** Sie gehört **in** die App – siehe Abschnitt 6a.
Der Adapter `dp2` bleibt nur als Übergang, solange der Köcheclub noch mit DP2 arbeitet.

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

## 6a. Dienstplanung ohne Umweg (Lehre aus DP2 + Club-App)

### Wie es heute beim Köcheclub ist

DP2 kam zuerst. Den Mitgliedern war es zu kompliziert, deshalb kam die Club-App als einfacher Zugang dazu. Seitdem gibt es
**zwei Programme mit zwei Datenbeständen**, die über rund 20 Übergabe-Tabellen miteinander reden:

```
Mitglied (App) ──Wunsch──► Posteingang (kc_dp_wish_inbox) ──► Planer übernimmt in DP2
DP2 ──„veröffentlichen“──► Kopie Plan (kc_dp_plan_published, …days_published) ──► App zeigt Dienste
App/Stechuhr ──► Ist-Zeiten (kc_dp_stempel, …hour_reports) ──► Planer prüft in DP2
DP2 ──„veröffentlichen“──► Kopie Konto (kc_dp_konto_published) ──► App zeigt Kontoauszug („⏳ vorläufig“ bis dahin)
```

Folge: Für fast alles, was ein Mitglied sehen soll, muss der Planer **erst in DP2 etwas tun und dann freischalten**.
Vergisst er das, ist die App veraltet. Jede neue Funktion braucht eine weitere Übergabe-Tabelle. Fehler entstehen an den Übergängen.

### Wie es bei Frooters (und im Kern) sein wird

**Grundsatz: Ein Programm, ein Datenbestand, keine Kopien.** Mitarbeiter, Shopleitung und Zentrale arbeiten in **derselben App**
(Handy oder PC-Ansicht) auf **denselben Daten**. Es gibt keine Veröffentlichungs-Kopien und keinen Posteingang.

| Vorgang | heute Köcheclub (DP2 + App) | Frooters / Kern |
|---|---|---|
| Wunsch eintragen | App → Posteingang → Planer übernimmt in DP2 | Wunsch steht **sofort** beim Planer in der Planung |
| Plan erstellen | in DP2, separates Programm | in der App (PC-Ansicht), Vorschlag automatisch aus Wünschen, Besetzung, Springern |
| Plan sichtbar machen | „veröffentlichen“ in DP2 → Kopie → App | **ein Knopf „Woche freigeben“** in der App; der Plan selbst bekommt nur den Zustand *Entwurf → freigegeben* |
| Änderung nach Freigabe | in DP2 ändern, erneut veröffentlichen | ändern – Betroffene sehen es **sofort** und bekommen eine Mitteilung |
| Ist-Zeit | Stechuhr/Rückmeldung → Planer prüft in DP2 | Stempel **ist** die Ist-Zeit; Abweichungen landen bei der Shopleitung in einer Liste „✓ passt / ✏️ ändern“ |
| Kontoauszug / Stundenkonto | erst nach Veröffentlichung aus DP2, vorher „⏳ vorläufig“ | **immer live** aus Plan + Stempel berechnet; je Tag sichtbar *gestempelt / bestätigt / geändert*, ohne Freischalten |
| Steuerberater | – | Monatsliste auf Knopfdruck aus denselben Daten |

**Regeln, damit es einfach bleibt:**

1. **Kein Freischalten von Daten, nur Zustände.** Freigegeben wird höchstens der Wochenplan (eine Entscheidung, ein Knopf), nie einzelne Kopien.
2. **Was automatisch geht, geht automatisch:** Wunschphase öffnet und schließt nach Kalender, Erinnerungen an fehlende Wünsche,
   Planvorschlag, Lückenliste, Stundenkonto, Mitteilungen bei Änderungen.
3. **Bestätigen in Sammelschritten:** Die Shopleitung sieht nur Abweichungen (vergessen zu stempeln, zu lange Pause, Überstunden)
   und bestätigt den Rest mit einem Tipp „Woche passt“. Was nicht bestätigt ist, wird deutlich als *nicht bestätigt* gezeigt – nie als OK (AGENTS Regel 11).
4. **Eine Bedienoberfläche für alle Rollen.** Der Planer braucht kein zweites Programm; die PC-Ansicht ist dieselbe App mit mehr Platz.
5. **Keine Übergabe-Tabellen** zwischen Programmteilen. Neue Funktionen lesen die gleichen Tabellen (Dienste, Wünsche, Stempel, Abwesenheiten).

Grundlage ist die schon fertige Planungslogik der Frooters-Testversion (`logik.js`: Vorschlag aus Wünschen, Besetzungsmatrix,
Springer, Urlaubskonto, Stechuhr-Regeln, mit Tests). Sie wird das Modul **„Dienste“** im Paket Filialbetrieb – gebaut so, dass auch ein Verein es nutzen kann.

### Und der Köcheclub?

Erst einmal bleibt alles, wie es ist (AGENTS Regel 1) – DP2 läuft über den Adapter `dp2` weiter.
**Entschieden (20.12.2026):** Der Köcheclub zieht **später ebenfalls** auf das Modul „Dienste“ um (Stufe 12): DP2-Daten einmalig übernehmen,
eine Saison parallel prüfen, dann DP2 abschalten. Danach entfällt auch beim Köcheclub das „erst DP2, dann freischalten“.
Dafür muss das Modul vorher alles können, was der Köcheclub heute in DP2 nutzt (Stand/Markt, Sondereinsätze, km, Fahrgemeinschaften,
Aufbau-Istzeiten) – das wird bei der Inventur (Stufe 0) aufgelistet.

## 6b. Frooters-Fachmodule für den Pilot (Wunsch 20.12.2026)

### Filialen (Modul `standorte`, Kern)

- Filiale mit Marke (frooters, Pick-Nick, Bowls & Smoothie …), Adresse, Öffnungszeiten je Wochentag, Besetzung je Tageszeit, Geräte, Sortiment.
- Art **fest** oder **mobil** (Road Runner): mobil hat Einsatzorte und Einsatztage statt fester Öffnungszeiten.
- Filialen gehören einem **Betreiber** (eigene Filialen oder später Franchisenehmer).
- Anlegen/Ändern nur Zentrale; Shopleitung pflegt ihre Öffnungszeiten und Geräte selbst (mit Verlauf).

### Zugangskonzept: wer darf was wo (Modul `zugang`, Kern)

Jede Berechtigung hat drei Teile: **Rolle** (was) × **Bereich** (wo) × **Zeitraum** (wann).

| Bereich | Bedeutung | Beispiele |
|---|---|---|
| **eigene Filiale** | nur die Filiale(n), denen die Person zugeordnet ist | Mitarbeiter, Aushilfe, Shopleitung, Stellvertretung |
| **Einsatz-Filiale** | eine andere Filiale, **nur** solange dort ein Dienst geplant ist (Tag des Einsatzes) | Springer, Aushilfe im Wechsel |
| **mehrere Filialen** | eine feste Liste von Filialen | Bezirksleitung, Hygieneberater (nur lesen) |
| **Betreiber** | alle Filialen eines Betreibers | Franchisenehmer (später) |
| **Unternehmen** | alle Filialen | Inhaber/Zentrale, Qualität & Pflege |

| Rolle | sieht | darf ändern |
|---|---|---|
| Mitarbeiter / Aushilfe | eigener Plan, Team der eigenen Filiale, Rezepte, Hygiene-Aufgaben der Filiale | eigene Wünsche, Stempel, Abwesenheiten, Aufgaben abhaken |
| Stellvertretung | wie Shopleitung, ohne Personalakte | Plan, Tausch, Aufgaben zuweisen |
| Shopleitung | alles der eigenen Filiale | Plan, Anträge, Hygiene-Zuständigkeiten, Filial-Einstellungen |
| Bezirksleitung | ihre Filialen | wie Shopleitung, filialübergreifend |
| Qualität & Pflege | alle Filialen | Rezepte, Hygienevorgaben (global) |
| Hygieneberater (extern) | Hygiene der zugewiesenen Filialen | **nichts** (nur lesen) |
| Inhaber / Zentrale | alles | alles, inkl. Zugänge vergeben |

Regeln: Die Prüfung passiert **auf dem Server** (Edge Function + RLS), nie nur in der App. Jede Änderung an Zugängen wird protokolliert
(wer, wann, was). Personalakte und Stundenlisten anderer sieht nur, wer es wirklich braucht.

### Mitarbeiter einer Filiale zuordnen – mit Wechsel (Modul `personal`, Paket Filialbetrieb)

- Jede Person hat eine **Stammfiliale** und optional **weitere Einsatzfilialen** (Haken „Springer“).
- **Wechsel (Versetzung)** mit Datum „ab wann“: Bis zum Stichtag gilt die alte Filiale, ab dann die neue. Pläne, Stunden, Urlaub
  bleiben vollständig erhalten; der Verlauf zeigt, wann jemand wo war (wichtig für Stundenlisten und Steuerberater).
- **Kurzer Einsatz** in einer anderen Filiale (Aushilfe für einen Tag) ohne Versetzung: über die Einsatzplanung, Zugang nur für diesen Tag.
- Überschneidungen (zwei Dienste zur selben Zeit in zwei Filialen) werden erkannt und verhindert.
- Wer wechselt, bekommt automatisch die Gruppen-Chats, Pinnwand und Hygiene-Aufgaben der neuen Filiale; die alten fallen zum Stichtag weg.

### Rezepte nach Kategorien (Modul `rezepte`, Paket Filialbetrieb)

- Kategorien (Warengruppen) je Marke, z. B. Smoothies, Bowls, Obstsalate, Saucen, Getränke – frei anlegbar, sortierbar, mit Symbol.
- Rezept: Zutaten mit Mengen **je Größe**, Zubereitungsschritte (mit Foto), **Allergene und Zusatzstoffe** (Pflichtangaben), Haltbarkeit/Standzeit.
- Zustand: Entwurf → freigegeben (Qualität & Pflege) → gilt in den Filialen, deren Sortiment es enthält.
- Mitarbeiter sehen nur freigegebene Rezepte ihrer Filiale; Suche, Vorlesen, Rezept-Quiz.
- Grundlage: Rezepte, Warengruppen, Allergene und Quiz aus der Frooters-Testversion.

### Hygienevorgaben mit Verantwortlichkeiten, zuweisen und abhaken (Modul `hygiene`, Paket Filialbetrieb)

```
Vorgabe (zentral)  →  gilt für Filiale/Gerät  →  zuständig: Rolle oder Person  →  Aufgabe heute  →  abhaken  →  Kontrolle
```

1. **Vorgabe:** Was, wie oft (täglich, je Schicht, wöchentlich …), Uhrzeit, Grenzwerte, ob Messwert/Foto Pflicht, Pflicht oder abschaltbar.
   Gepflegt von Qualität & Pflege (global); Shopleitung kann für ihre Filiale ergänzen oder „trifft nicht zu“ setzen (nur bei Nicht-Pflichtregeln).
2. **Verantwortlichkeit:** je Vorgabe und Filiale eine **zuständige Rolle** (z. B. Frühschicht, Shopleitung) oder **Person**, dazu eine Vertretung.
   Standard: wer laut Einsatzplan zu der Zeit Dienst hat.
3. **Zuweisen:** Die App erzeugt jeden Tag die Aufgabenliste aus Vorgaben, Geräten, Öffnungszeit und Einsatzplan und weist sie zu.
   Die Shopleitung kann umverteilen („heute macht Lisa die Kühlschrank-Temperatur“).
4. **Abhaken:** am Handy oder Shop-Tablet, mit Messwert/Foto, wer und wann wird gespeichert. Abweichung → Maßnahme auswählen → automatische Nachkontrolle.
5. **Kontrolle:** Ampel je Filiale (⚪ noch nicht fällig, 🟡 fällig, 🔴 überfällig, 🟢 erledigt). Überfällig → Mitteilung an Zuständige,
   dann an Shopleitung. Nicht erledigt ist **nie grün** (AGENTS Regel 11). Bericht zum Drucken für Kontrollen und den externen Berater.
6. Grundlage: Hygiene-Konzept und -Logik der Frooters-Testversion (`FROOTERS-HYGIENE-KONZEPT.md`, FR-HYG-02 bis 10).

## 7. Kosten (Zero-Cost-Check)

| Punkt | Bewertung |
|---|---|
| Supabase Free | nur **2 aktive kostenlose Projekte je Konto** → jedes Projekt (und jeder Franchisenehmer) eigenes Konto. Kostenlose Projekte werden bei Inaktivität pausiert → KICC überwacht. |
| **Frooters ist eine Firma** | Arbeitszeiten (Stechuhr) und Hygiene-Nachweise sind **Pflicht-Aufzeichnungen**. Kostenloser Tarif hat keine Zusage zur Verfügbarkeit. **Entschieden (20.12.2026): Start mit den kostenlosen Tarifen.** Ein Wechsel auf einen bezahlten Tarif ist später allein Sache von Frooters für **sein eigenes** Konto. Die App selbst bleibt ohne kostenpflichtige Abhängigkeit (AGENTS Regel 6). Spiegel in Neon + Notbetrieb mildern das Risiko. |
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
| 0 | Inventur: jede Funktion einem Modul zuordnen, Fundstellen-Liste, Abgleich mit Frooters-Modulauswahl | ✅ 20.12.2026: `docs/kc-app-kern/BESTANDSAUFNAHME.md` (Werkzeug `tools/kern/bestandsaufnahme.mjs`), Profile `projekte/koecheclub`, `projekte/frooters` |
| 1 | Projekt-Profil einführen, Köcheclub-Profil = heutige Werte (Name, Logo, Farben, Druck, Manifest) | ✅ 20.12.2026 (App 5.0.0): `projekt.js` aus dem Profil (Name, Logo, Farben, Schriften, Druckbild); Köcheclub pixelgleich (7 von 7 Bildern, `tools/kern/profil-bilder.mjs`), frooters als zweite Ansicht. Offen: Manifest/App-Symbol je Projekt → mit dem Paketbau (Stufe 6) |
| 2 | Texte über Platzhalter + Wortschatz + Textkatalog; kochgebundene Texte in Textpakete | 🔶 Teil 1 ✅ 20.12.2026 (App 5.1.0): Wortschatz-Mechanik `W`/`KC_W` (feste Texte + Regeln im Profil, nur Programmtexte), Verzeichnisse und Hauptseiten umgestellt – Rest-Zähler frooters auf 21 Hauptseiten: 0 × Köcheclub/Club/Mitglied. Teil 2 ✅ (5.2.0): 177 feste „Köcheclub“-Textstücke über `pjWort`. Offen: Videos/Magazin (Textpakete bzw. Modul aus), allgemeine „Club“-Wörter außerhalb der Verzeichnisse, Impressum/Datenschutz als Profilfelder |
| 3 | Modul-Schalter (Profil + Admin), Aus = komplett unsichtbar | ✅ Teil 1 ✅ 20.12.2026 (App 5.3.0): Modul-Katalog `MODULE` (19 Module), `module_aus` im Profil, Aus = unsichtbar (Kacheln, Teile, Hilfe, Advent); frooters 18 Module aus, läuft fehlerfrei. · Teil 2 ✅ 20.12.2026 (App 5.4.0): Admin-Schalter ⚙️ Freigaben → 🧩 Module (für alle / nur Admin / aus, bestehende Freigabe-Tabelle), „braucht“ zwischen Modulen, Installationshilfe unabhängig von den Erklärvideos, Musterprojekt `projekte/muster` „nur Kern“. · Teil 3 ✅ 20.12.2026 (App 5.5.0): 7 Grundfunktionen abschaltbar (Pinnwand, Vorschläge, Protokolle, Feedback, Rezeptbuch, Runder Tisch, Clubabend Live), Seiten-Sperre in `zeige()`, Server-Sperre `MODUL_AKTIONEN` (403 modulAus), Einrichtungs-SQL `tools/kern/module-sql.mjs`. Fest im Kern (nicht abschaltbar): Start, Termine, Nachrichten, Mitglieder, Einstellungen, Hilfe, SOS/Notruf, Büro/Archiv, Dokumente. **Stufe 3 abgeschlossen.** |
| 4 | Technik aus Profil, Adapter „nicht vorhanden“ für DP2/Kasse/KC Manager | App läuft gegen leeres Supabase · ✅ Teil 1 ✅ 20.12.2026 (5.6.0): Server-Adresse + öffentlicher Schlüssel im Profil (`technik`), Paket je Projekt `tools/kern/paket-projekt.mjs` (setzt Adresse in Programm, Seiten, CSP, Service Worker ein; CSP-Prüfsummen neu; lehnt geheime Schlüssel und die Köcheclub-Adresse ab) – im Browser mit Test-Adresse geprüft. · Teil 2 ✅ 20.12.2026 (5.7.0): Anschlüsse DP2, Kasse, KC Manager im Katalog (`adapter`), „nicht vorhanden“ über das Profil – Kacheln/Seiten/Teile/Hilfe weg, Server sperrt Befehle und lässt DP2-Hintergrund-Läufe ruhen, „braucht“ auch auf dem Server. · Teil 3 ✅ 20.12.2026 (5.8.0): Grundschema `supabase/grundschema/grundschema.sql` (nur Struktur, 293 Tabellen alle mit RLS, RLS-Wächter, Platzhalter-Adresse) – gebaut mit `tools/kern/grundschema.mjs` aus 99 Grundtabellen (Struktur aus dem Köcheclub-Katalog, keine Daten) + 345 von 347 Migrationen (2 begründete Ausnahmen); `--projekt <kennung>` setzt die eigene Adresse ein. Noch nicht drin (Stufe 6): Zeitpläne, Start-Einstellungen, erster Admin (Organisation statt `KC_WERNE`: ✅ Stufe 5). |
| 5 | **Kern-Erweiterung Organisation**: Einheiten, Standorte, Personenarten, Rollen je Einheit (Verein = 1 Einheit) | Köcheclub unverändert, Musterfirma mit 3 Standorten läuft · ✅ 20.12.2026 (5.9.0): 5 Tabellen `kc_org_*` (Einheiten, Einsatzorte, Zuordnung, Rollen, Personenarten; RLS, nur Server), Regeln `supabase/functions/kc-club/org.js` (Ebenen Unternehmen → Betreiber eigen/Franchise → Standorte fest/mobil, Marken am Unternehmen; Zugang Stammfiliale / weitere / Einsatz nur am Tag / ganzer Betreiber / Unternehmen; Stammfiliale wechseln mit „alte behalten“; Rollen je Einheit und darunter, Katalog mit Stufen – Leitung vergibt nur kleinere Rollen in ihrer Einheit), 10 Server-Befehle `org_*`, `orgPruefen()` für Module ab Stufe 7. App: Kachel „📍 Meine Filiale“ + „🏢 Organisation verwalten“ nur bei Profilen mit Standorten. `KC_WERNE` kommt jetzt aus der Server-Einstellung `KC_ORG_ID` (= `organisation.org_id` im Profil), im Grundschema als Platzhalter (`--projekt` setzt die Kennung ein). Startdaten `tools/kern/org-sql.mjs`, Profil `projekte/musterfirma` (3 Standorte, ein Franchise, einer mobil). Test `kern-org` (mit Postgres 17: Musterfirma in leerer Datenbank), Browser `tools/kern/org-browser.mjs`. **Stufe 5 abgeschlossen.** |
| 6 | Einrichtungs-Assistent, Paketbau je Projekt, KICC-Registrierung | Musterprojekt an einem Nachmittag aufgesetzt · ✅ 20.12.2026 (5.10.0): `tools/kern/neues-projekt.mjs` (Profil aus Vorlage verein/filialbetrieb, Farbe aus Auswahl, Logo + App-Symbole), `tools/kern/einrichten.mjs` (Ordner mit Anleitung und Schritten 01–08: Grundschema, Organisation + erster Admin, Start-Einstellungen, Tresor, Module, Filialen, Zeitpläne, Server-Einstellungen; KICC-Eintrag), Zeitpläne/Start-Einstellungen aus dem Grundschema-Bau (Katalog mit Gruppen kern/neon/dp2/fra, Positivliste), eigene App-Adresse `technik.app_url`/`KC_APP_URL`, Manifest + Symbole je Paket. Abnahmetest: Musterfirma von null → leere Datenbank → Admin meldet sich an. Offen: Texte der Anmeldeseite (Köcheclub/Hansi) im Wortschatz, echter Lauf mit einem Kunden-Supabase. |
| 7 | **Frooters Pilot Ochtrup**: Paket Filialbetrieb – Modul „Dienste“ direkt in der App (ohne Freischalt-Kopien, Abschnitt 6a), Stechuhr, Abwesenheit, Hygiene, Rezepte; Logik aus der Testversion übernommen | Pilot im Echtbetrieb, nur eigene Filialen · 🔶 Umfang bis 19.01.2027 festgelegt (21.12.2026, Hansi „Ja, so bauen“): Dienste, Stechuhr, Abwesenheit, Hygiene-Tagesliste, Rezepte, Anmeldeseite; nach der Besprechung: Steuerberater-Format, Versetzung mit Stichtag, Maßnahmen/Nachkontrolle, Quiz. · ✅ 5.11.0 Anmeldeseite über das Profil (`kopf.ansprechpartner`). · ✅ 5.12.0 Fachregeln der Testversion als `fb-logik.js` (+ 43 Tests), Befehle `fb_*` (`fb-aktionen.js`, Rechte je Filiale aus `org.js`, neue Kern-Rolle `qualitaet`), eine Tabelle `kc_fb_daten`, Modul „📅 Dienstplan“ (Wünsche, Vorschlag, Freigabe, Tausch), **Vorführung im Browser** (Profil `vorfuehrung: true`, gleiche Befehle, Speicher im Gerät, keine Anfrage nach außen; Probe `tools/kern/fb-browser.mjs`). · ✅ 5.13.0 ⏱️ Stechuhr (Stundenkonto live, „Woche passt“, Korrektur mit Grund, Monatsliste-Vorschau), 🏖️ Abwesenheit (Urlaubskonto, Krankmeldung nur Zeitraum, Anträge), 🧼 Hygiene (Ampel, Nachkontrolle, Bericht, Berater nur lesen). · ✅ 5.14.0 📖 Rezepte & Allergene (Sortiment je Filiale, Mengen je Größe, 4-Augen-Freigabe, Quiz), Pilot-Kacheln in der einfachen Ansicht. **Vorführstand für den 19.01. komplett** (offen: Adresse für die Vorführung, echte frooters-Konten). |
| 8 | **Billard-Verein**: Profil + Paket Verein + Fach Billard (Tische, Spielbetrieb, Turniere, Rangliste) | Billard-App im Probebetrieb |
| 9 | Frooters weitere Filialen, PC-Version, Englisch | alle Frooters-Filialen |
| 10 | **Franchise**: Datenquellen-Registry, je Franchisenehmer eigene Datenbanken | erster Franchisenehmer angeschlossen |
| 11 | Öffentliche Leseseite (Frooters-Kunden: Produkte, Allergene) | später, nach Freigabe |
| 12 | **Köcheclub zieht von DP2 auf das Modul „Dienste“ um** (entschieden 20.12.2026): Daten übernehmen, eine Saison parallel, dann DP2 abschalten | kein „erst DP2, dann freischalten“ mehr |

Ehrlich zum Aufwand: Stufen 0–6 sind der große Brocken (viele tausend gleichartige Stellen, gut automatisch prüfbar).
Danach ist ein neues Projekt überwiegend Konfiguration; Arbeit macht nur, was es fachlich wirklich neu gibt.

**Regel für alles Neue:** Neue oder umgebaute Funktionen für ein Projekt werden **immer als Modul oder Modul-Einstellung** gebaut –
nie als Sonderweg im Code eines Projekts. Dann kann jedes andere Projekt sie später mitbenutzen.

## 9a. Zeitplan bis zum Pilot Ochtrup

**Entschieden (20.12.2026):** Name **KC-App-Kern**. Pilot in **Ochtrup Ende Januar 2027**, wenn fertig auch früher.
Erste Besprechung: **Dienstag, 19.01.2027, ab 09:00 Uhr in Ochtrup.**

Ehrlich: Bis Ende Januar sind es rund sechs Wochen inklusive Feiertagen. Die Stufen 0–7 vollständig sind dafür zu viel.
Deshalb ein **Pilot-Schnitt**: Der Kern wird zuerst nur so weit vereinsneutral gemacht, wie Frooters es braucht.
Alles andere folgt nach dem Pilotstart, ohne den Pilot zu stören.

| Zeitraum | Inhalt | Ergebnis |
|---|---|---|
| bis 29.12.2026 | Vorrang: Jahreswechsel-Gruß der Club-App (Termin steht). Parallel Stufe 0: Inventur, Modul-Katalog, Abgleich mit Frooters-Modulauswahl | Modul-Katalog Entwurf |
| 30.12.–10.01. | Stufen 1–4 im Pilot-Umfang: Projekt-Profil (Köcheclub unverändert), Texte/Wortschatz für alle Pilot-Bereiche, Modul-Schalter, Technik aus Profil | Musterprojekt läuft ohne „Köcheclub“ |
| 11.01.–17.01. | Stufe 5 (Standorte, Rollen je Standort) und Modul „Dienste“ (Abschnitt 6a) mit Stechuhr und Abwesenheit; Hygiene-Tagesliste und Rezepte aus der Testversion übernehmen | **Vorführstand „frooters Ochtrup“** mit Beispieldaten (auf dem Frooters-Projekt, falls schon angelegt, sonst im Browser) |
| **19.01.2027** | **Besprechung in Ochtrup** (siehe unten) | Abläufe abgenommen, Daten und Konten geklärt |
| 20.01.–29.01. | Änderungen aus der Besprechung; Frooters-Konten fertig einrichten (Supabase/Neon/Cloudflare, kostenlos, siehe unten); echte Daten einspielen (Mitarbeiter aus Excel, Öffnungszeiten, Geräte, Hygieneregeln, Rezepte); Einweisung Shopleitung | Pilot startklar |
| **Ende Januar 2027** | **Pilotstart Ochtrup** | Echtbetrieb |
| Februar | Pilot begleiten; Stufe 6 (Einrichtungs-Assistent) und Rest der Stufen 1–5 | – |
| danach | weitere Filialen, PC-Version voll, Englisch, Billard-Verein, Franchise, Köcheclub-Umzug von DP2 | nach Abschnitt 9 |

**Pilot-Umfang (Mindestumfang, laut Fragebogen „am wichtigsten“: Einsatzplanung, Hygiene, Rezepte):**
Anmeldung per Link/Kurzcode, Rollen (Mitarbeiter, Aushilfe, Shopleitung, Stellvertretung, Inhaber, Hygieneberater lesend),
Dienste (Wünsche, Plan, Freigabe, Tausch), Stechuhr + Shop-Tablet, Abwesenheit/Urlaubskonto, Stundenliste für den Steuerberater,
Hygiene-Tagesliste mit Kontrolle, Rezepte mit Allergenen, Nachrichten, Pinnwand, Termine, Push, Sicherung + Spiegel.

**Sicherheitsnetz im Pilot:** Die ersten 2–4 Wochen laufen Excel-Plan und Stundenzettel **parallel** weiter.
Erst wenn die Zahlen übereinstimmen, wird umgestellt (Arbeitszeit-Aufzeichnung ist Pflicht – es darf keine Lücke entstehen).

### Konten für Frooters (gemeinsam anlegen, kostenlos)

| Punkt | Festlegung |
|---|---|
| Wer legt an | Hansi **gemeinsam mit Frooters** |
| Inhaber der Konten | **Frooters** (Firmen-E-Mail, nicht privat) – Hansi wird als Mitglied/Entwickler eingeladen. So gehören die Daten der Firma, und bei einem Wechsel des Betreuers bleibt alles dort |
| Tarif | Supabase Free, Neon Free (später Cloudflare Pages Free für die Adresse) |
| Region | Frankfurt (Supabase eu-central-1, Neon aws-eu-central-1) – Daten bleiben in Deutschland |
| Absicherung | Zwei-Faktor-Anmeldung bei beiden Konten; Zugangsdaten nur im Passwort-Manager, nie im Repo, Chat oder in der App (AGENTS Regel 15) |
| Danach | Einrichtung wie Abschnitt 5.6: Migrationen, Edge Function, Zeitplaner, Secrets im Vault, erste Sicherung und Spiegel prüfen, im KICC registrieren |
| Grenzen beachten | kostenloses Supabase-Projekt pausiert bei längerer Inaktivität → KICC überwacht; Speicher-/Rechenzeit-Grenzen bei Neon im Blick behalten |

Wann: am besten **vor** der Besprechung (dann zeigt die Vorführung schon auf dem echten Frooters-Projekt mit Beispieldaten),
spätestens **bei** der Besprechung am 19.01. Bis dahin läuft die Vorführversion mit Beispieldaten im Browser (wie die heutige Testversion) –
dafür wird kein zusätzliches Supabase-Projekt gebraucht.

### Besprechung 19.01.2027, 09:00, Ochtrup – Vorschlag Tagesordnung

1. Vorführung des Pilotstands am Handy, Tablet und PC – je Rolle (Mitarbeiter, Aushilfe, Shopleitung, Inhaber)
2. Ablauf Dienstplanung: Wunschphase, Freigabe, Tausch, Stechuhr, Bestätigung „Woche passt“
3. Hygiene: Tagesliste, Geräte in Ochtrup, Rolle des externen Beraters
4. Rezepte und Allergene: wer pflegt, was gibt es schon
5. Konten: Supabase und Neon **gemeinsam anlegen** (kostenlose Tarife), falls nicht schon vorher geschehen
6. Datenschutz: AV-Vertrag, Datenschutzinformation für Mitarbeiter
7. Pilotstart: Termin, Einweisung, Parallelbetrieb, Ansprechpartner vor Ort
8. Frootie „mit Änderungen“ – welche?

**Bitte von Frooters mitbringen bzw. vorher schicken:** Mitarbeiterliste Ochtrup (Excel: Name, Beschäftigungsart, Stunden, Urlaubsanspruch),
Öffnungszeiten und gewünschte Besetzung je Tageszeit, aktuelle Hygiene-Papierlisten und Geräteliste, vorhandene Rezepte,
Name der Shopleitung/Stellvertretung, gewünschtes Format des Steuerberaters (CSV/DATEV), Ansprechpartner für Technik und Datenschutz.

## 10. Definition of Done (Gesamtvorhaben)

- [ ] Kein Projektname, Ort, Helfer, Logo oder Supabase-Projektname fest im Kern-Code (Vertragstest je Profil).
- [ ] Köcheclub nach dem Umbau optisch und funktional unverändert.
- [ ] Musterprojekt (Verein) und Musterfirma (Filialbetrieb) laufen mit nur Kern und mit allen Modulen, alle Tests grün.
- [ ] Neues Projekt ohne Code-Änderung mit dem Einrichtungs-Assistenten aufsetzbar.
- [ ] Jede Instanz: eigene Datenbanken, RLS überall, Sicherung + Spiegel geprüft, im KICC sichtbar, Zero-Cost-Check bestanden.
- [ ] Köcheclub von DP2 auf das Modul „Dienste“ umgezogen, DP2 abgeschaltet, keine Übergabe-Tabellen `kc_dp_*_published` mehr in Gebrauch.
- [ ] Frooters-Testversion abgelöst, ihre Fachlogik mit Tests im Paket Filialbetrieb.
- [ ] Doku: Modul-Katalog, Profil-Beschreibung, Einrichtungs-Anleitung, Rückweg.

## 11. Offene Fragen

1. ~~Name des Kerns~~ **entschieden 20.12.2026: KC-App-Kern.** Offen: ob das Repo KC-Clubapp später umbenannt wird.
2. ~~Frooters Pilot~~ **entschieden 20.12.2026:** Pilot Ochtrup Ende Januar 2027 auf dem KC-App-Kern (früher, wenn fertig); Besprechung 19.01.2027, 09:00, Ochtrup (Abschnitt 9a).
3. ~~Dienstplanung~~ **entschieden 20.12.2026:** Frooters plant direkt in der App (Abschnitt 6a); der Köcheclub zieht später ebenfalls von DP2 um (Stufe 12).
4. ~~Frooters-Konten~~ **entschieden 20.12.2026:** Supabase und Neon werden **gemeinsam mit Frooters** angelegt. Offen: wer bei Frooters technischer Ansprechpartner ist.
5. ~~Tarif~~ **entschieden 20.12.2026:** erst einmal die kostenlosen Tarife.
6. **Billard-Verein:** Welche Funktionen zuerst (Tische, Liga, Turniere, Training, Beiträge)? Gibt es ein Liga-Portal zum Anbinden?
7. **Frootie „mit Änderungen“** (Fragebogen Nr. 14): Welche Änderungen?
