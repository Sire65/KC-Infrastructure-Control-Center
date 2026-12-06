# Konzept: Club-App „Still-Modus“ (KC-CLUB-STILL)

**Stand:** 06.12.2026 · **Status:** gebaut als Club-App 4.17.0 „Meldungen ankreuzen“ (KC-CLUB-MELDUNGEN, Zweig `meldungen-ankreuzen`), noch nicht eingespielt – die offenen Punkte unten entscheidet Hansi jetzt selbst per Haken in der Tabelle · **Betrifft:** `Sire65/KC-Clubapp` (Club-Server `supabase/functions/kc-club`, `app.js`)

## Anlass

Kritik der Mitglieder: zu viele Meldungen in der App, zu viele Push-Nachrichten, zu viele E-Mails.
Wunsch Hansi (06.12.2026): „Schalte alles aus, was geht. Keine Hilfe anbieten, keine Hinweise.
Nur die Gruß-Nachricht und den Adventskalender melden, sonst nix.“

## Was die Prüfung ergeben hat (Stand `main` der Club-App, App 4.x)

### 1. Push und E-Mail (Club-Server)

| Befund | Zahl |
|---|---|
| Stellen im Club-Server, die Push/Mail auslösen | **rund 265** |
| Automatische Läufe (Wartung alle 15 Min. / stündlich), die von selbst erinnern oder melden | **29** – u. a. Antwort-Erinnerung nach 2 Tagen, Fristen, Dienst-Stempel, Dienst-Tausch offen, Probe, Leihgeräte, Reise-Checkliste, Schulung-Nachfrage, Wichtig-ungelesen, Verlassen-Erinnerung, Gericht-Erinnerung, Zeitumstellung, Wochenbericht, Dienstplan-Morgengruß, Geburtstagsgrüße |
| Sammel-E-Mail | standardmäßig **an für alle**, Takt 9/12/15/18/21 Uhr → bis zu **5 Mails am Tag** |
| Ereignisarten | `club_nachricht` (90 Stellen – nicht nur Chat, auch Systemhinweise), `club_treffen`, `club_erinnerung`, `club_dienst`, `club_vorschlag`, `club_protokoll`, `club_aufgabe`, `club_pinnwand`, `club_online`, `club_geburtstag`, … |

**Wichtigster Befund:** Alle Push- und Mail-Wege laufen durch **eine** Stelle, `routerSendenRoh()` im Club-Server
(geprüft: `routerAufruf` wird nur dort aufgerufen). Dort gibt es schon zwei Sperren:
„gesperrt/stumm“ und die Liste `kc_club_kommunikation_aus` (2.536.0). Ein Still-Modus braucht also **keinen Umbau an 265 Stellen**,
sondern eine weitere Prüfung an dieser einen Stelle.

Jeder Versand hat eine eindeutige **Kennung** (Korrelation), z. B. `club-advent-einladung:2026:…`, `club-startnachricht:…`,
`club-frist:…`, `club-dp-gruss:…`. Daran lässt sich genau unterscheiden, was durchdarf.

### 2. Meldungen in der App (`app.js`)

Was beim Öffnen **von selbst** aufgeht, ohne dass das Mitglied etwas getippt hat:

| Meldung | Funktion |
|---|---|
| 💡 Tipp des Tages | `tippDesTages()` |
| 🎬 Rundgang/Erklärfilm anbieten | `rgHinweisZeigen()`, `filmHinweisPruefen()` |
| Einstieg/Einweisung erklären | `einstiegHinweis()`, Einweisungen (`setEinw`) |
| „Du hast n ungelesene Nachrichten“-Fenster | `startHinweisPruefen()` |
| Lob-/Danke-Frage (Stunden eintragen) | `dankeHinweis()` |
| Pinnwand springt beim Start auf (Hilfe-Aufrufe, Zettel) | `pinnwand`-Start, `pwErinnern()` |
| Spiel-Einladung | Spiel-Einleitung (`setSpielEinl`) |
| „Als App installieren“-Hilfe | `installHilfe()`, Laufband-Eintrag |
| Einkaufs-/Dienstwunsch-Hinweis | `ekHinweisPruefen()` |
| Buch-/Gruß-Frage | `buGrussFragen()` |
| „Was ist neu“, Tagesinfo, Kachel-Vorschläge, Laufband | `setWasNeu`, `setTagesinfo`, `setKachelVorschlag` |
| Geburtstags-Vorschlag (nur Admin) | `gbVorschlagPruefen()` |

Die vorhandene Bremse **KC-CLUB-RUHE** (2.24.13) begrenzt nur auf „ein Info-Fenster je Öffnen“ und „Tipp höchstens einmal je Woche“ –
und gilt nicht für den Admin. Dazu kommen **rund 90 einzelne Schalter** in den Einstellungen. Wer Ruhe will, müsste heute
Dutzende Haken selbst finden. Das ist der Kern der Kritik.

## Lösung: ein zentraler Schalter „Still-Modus“

### Grundsatz

- **Ein Schalter für den ganzen Club** (Admin), Standard nach Einführung: **AN**.
- **Positivliste statt Verbotsliste:** Im Still-Modus geht nur raus bzw. auf, was ausdrücklich erlaubt ist.
  Alles Neue, das später gebaut wird, ist damit automatisch still (kein Wiederaufflammen).
- **Nichts wird gelöscht** (Regel 1): Die bisherigen Funktionen und die 90 Einstellungen bleiben unverändert.
  Schaltet man den Still-Modus aus, ist alles wie vorher.
- **Inhalte bleiben in der App:** Chats, Termine, Pinnwand usw. sind weiter sichtbar, wenn man nachschaut –
  es wird nur nicht mehr von selbst gemeldet.

### Positivliste (Wunsch Hansi)

| Erlaubt | Kennung / Funktion |
|---|---|
| 📣 **Gruß-Nachricht** (Startnachricht von Hansi, Fenster beim App-Start + Push) | `club-startnachricht:*`, `snPruefen()` |
| 🕯️ **Adventskalender** (Einladung, Advents-Gruß, Türchen, Gewinn-Nachricht) | `club-advent-*`, `adventGrussPruefen()`, `akZweiHinweis()`, `adventGadgetGlueckwunsch()` |

Die Liste steht **nicht im Code**, sondern in einer Tabelle (Registry, Regel 4) – so kann später ohne neue Version
z. B. „Weihnachtsessen“ dazugenommen werden.

### Bau (Server)

1. Neue Tabelle `kc_club_still` (eine Zeile): `an boolean`, `erlaubt text[]` (Kennungs-Anfänge), `geaendert_am`, `geaendert_von`.
   Migration mit ausdrücklichem `grant` (KC-SUPABASE-GRANTS) und Rückweg (`drop table`).
2. In `routerSendenRoh()` direkt nach der Stumm-Prüfung: Ist der Still-Modus an und beginnt die Kennung mit keinem
   erlaubten Anfang → **nicht senden**, nur die Zahl zählen (`kc_club_messwerte`, „still_unterdrueckt“ je Ereignisart –
   **ohne Text, ohne Empfänger**, Regel 19).
3. Liste 60 s im Speicher (wie `kommunikationAus()`). **Nicht lesbar → still** (Regel 11: unbekannt ≠ OK; lieber eine Meldung
   zu wenig als wieder eine Flut).
4. Sammel-E-Mail: im Still-Modus wird nichts gesammelt (sonst kommt die Flut gebündelt nach dem Ausschalten).
5. Die 29 automatischen Läufe fragen den Schalter am Anfang ab und laufen gar nicht erst – spart zusätzlich Datenbank-Abfragen.

### Bau (App)

1. Der Start-Abruf liefert `still: { an, erlaubt }` mit (keine zusätzliche Abfrage).
2. Eine Funktion `stillAn()`; jede Selbst-Meldung aus der Tabelle oben fragt sie als Erstes ab und bleibt stumm.
   Ausnahmen: `snPruefen()` (Gruß-Nachricht) und die Advents-Funktionen.
3. Auch der **Admin** bekommt im Still-Modus keine Tipps/Hinweise (heute ist er von KC-CLUB-RUHE ausgenommen) –
   damit Hansi sieht, was die Mitglieder sehen. Technik-Warnungen für den Admin: siehe offene Frage 5.
4. Rückmeldungen auf eigenes Tippen („✅ Gespeichert“, Fehlermeldungen) bleiben – das sind keine ungefragten Meldungen.
5. In den Einstellungen oben ein Hinweis-Kasten nur für den Admin: „🔕 Still-Modus ist an – es kommen nur Gruß-Nachricht und Adventskalender“
   mit dem Schalter. Mitglieder sehen keinen zusätzlichen Hinweis darüber.

## Offene Entscheidungen für Hansi

„Sonst nix“ wörtlich genommen schaltet auch Dinge ab, die Mitglieder vermutlich vermissen würden.
Bitte je Punkt entscheiden – **Empfehlung** jeweils dabei:

| # | Was | Wörtlich „sonst nix“ | Empfehlung |
|---|---|---|---|
| 1 | **Persönliche Chat-Nachricht** an mich (jemand schreibt mir direkt) | aus | **Push an, E-Mail aus.** Sonst merkt niemand mehr, dass ihm jemand geschrieben hat – das wäre die nächste Kritik. |
| 2 | **🚨 Notfall / Alarm** | aus | **an** (Sicherheit; kommt praktisch nie). |
| 3 | **Anruf / Anklopfen** (es klingelt, weil mich jemand anruft) | aus | **an** – sonst funktioniert Telefonieren nicht. |
| 4 | **Anmelde-Link per Mail** („neuer Zugangslink“) | aus | **an** – reine Technik, sonst kommt niemand mehr in die App. |
| 5 | Technik-Warnungen **nur an den Admin** (Wächter, Datensicherung, Morgen-Check) | aus | **an, nur Admin** – Mitglieder merken davon nichts. |
| 6 | Sammel-E-Mail für Gruppen-Chats | aus | **aus** im Still-Modus; danach Standard auf „1× täglich 18 Uhr“ statt 5× am Tag. |
| 7 | Mitglied will selbst mehr bekommen („Ich möchte Erinnerungen“) | nein | **Später** als eigener Schalter je Mitglied (Opt-in), nicht jetzt. |
| 8 | Was ist mit „Gruß-Nachricht“ gemeint? | – | Angenommen: die **📣 Startnachricht von Hansi**. Nicht gemeint: Dienstplan-Morgengruß (`club-dp-gruss`) und automatische Geburtstagsgrüße – die wären aus. Bitte bestätigen. |

## Definition of Done

- [ ] Feature-ID `KC-CLUB-STILL`, Eintrag in `CHANGELOG.md`, neue Versionsnummer.
- [ ] Test Server: erlaubte Kennung geht durch; jede andere wird im Still-Modus nicht gesendet; Liste nicht lesbar → nichts außer Erlaubtem.
- [ ] Test Server: Sammel-E-Mail sammelt im Still-Modus nicht.
- [ ] Test App: bei `still.an` geht beim Start kein Tipp-, Rundgang-, Film-, Ungelesen-, Pinnwand-, Spiel-, Install-Fenster auf; Gruß-Nachricht und Advents-Gruß gehen auf.
- [ ] Test App: Still-Modus aus → Verhalten wie vorher (Regressions-Test der bestehenden Start-Hinweise).
- [ ] Zähler „still_unterdrueckt“ sichtbar im KICC (nur Zahlen, Regel 19).
- [ ] Einspielen zum festen Termin (12 Uhr oder 23:50 Uhr), Ruhe-Prüfung vorher (Club-App `AGENTS.md`).
- [ ] Rückweg dokumentiert: Schalter aus = alter Zustand. Die Tabelle nicht löschen – eine fehlende Tabelle gilt als „nicht lesbar“ und damit als still.

## Aufwand und Kosten

- Server: eine Prüfung an der zentralen Versandstelle + 29 Läufe mit einer Zeile Abfrage, eine kleine Tabelle.
- App: eine Funktion `stillAn()` + eine Zeile in rund 15 Start-Hinweisen.
- Keine neuen Dienste, keine Kosten (Zero-Cost-Check bestanden). Weniger Versand = weniger Datenbank-Abfragen und weniger web.de-Mails.

## Nächster Schritt

Hansi entscheidet die Punkte 1–8 → dann Bau in der Club-App auf einem Arbeitszweig, Tests, Einspielen zum nächsten Termin.
