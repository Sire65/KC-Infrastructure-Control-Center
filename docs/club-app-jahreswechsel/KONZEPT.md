# Club-App: Jahreswechsel-Gruß – Konzept

**Status:** Umgesetzt – Club-App **4.98.0**, eingespielt 20.12.2026 · **Stand:** 20.12.2026 · Entscheidungen vom 20.12. eingearbeitet
**Feature-ID:** `KC-CLUB-JAHRESWECHSEL` (Repo KC-Clubapp)
**Ziel-Release:** spätestens 29.12.2026 als FINAL ausgeliefert, damit alle Handys das Update vor Silvester haben.

## 1. Idee in einem Satz

Wer am **31.12.** die Club-App öffnet, bekommt von Twinkey 🧑‍🍳 einen persönlichen **„Guten Rutsch“-Spruch**;
wer am **1.1.** die App öffnet, bekommt **„Frohes neues Jahr!“** mit ein paar **aufbauenden Worten** für das neue Jahr.

## 2. So sieht es das Mitglied

```
┌──────────────────────────────────┐
│            🧑‍🍳  🥂                │
│                                  │
│   Hallo Hansi!                   │
│                                  │
│   Das Jahr ist fast gar – jetzt  │
│   nur noch kurz ruhen lassen.    │
│   Komm gut rüber und rutsch gut  │
│   ins neue Jahr!                 │
│                                  │
│   Dein Köcheclub Werne           │
│                                  │
│   [ 🔊 Vorlesen ] [ 📤 Teilen ]  │
│   [   Danke, dir auch! 🥂   ]    │
└──────────────────────────────────┘
```

- Erscheint als **Karte über dem Startbild** direkt nach dem Öffnen bzw. Einloggen – in einfacher und erweiterter Ansicht.
- **Ein großer Knopf** zum Schließen („Danke, dir auch! 🥂“ bzw. „Danke, dir auch! 🎉“), dazu 🔊 Vorlesen (vorhandene Vorlese-Funktion)
  und 📤 **Teilen** (siehe Abschnitt 4a).
- Passt sich den vorhandenen Designs an (Küchengrün, Nordsee, Lagune, Nachtmodus, große Schrift).
- Kleine Animation: an Silvester sanft funkelnde Sterne, an Neujahr Konfetti und hüpfende Kochmützen (wie im Werbefilm).
  **Kein Knall-Feuerwerk** (Rücksicht auf Geräusch-Empfindliche). Bei „Bewegung reduzieren“ im Handy: keine Animation.

## 3. Zeitregeln

| Zeitraum (Uhrzeit Deutschland, Europe/Berlin) | Was erscheint |
|---|---|
| 31.12. 00:00 – 23:59 | Silvester-Gruß „Guten Rutsch“ |
| 31.12. ab 23:00 bei geöffneter App | zusätzlich kleiner Countdown „Noch 42 Minuten bis 2027“ in der Karte |
| genau 00:00, App ist offen | Karte wechselt **live** zum Neujahrs-Gruß (Konfetti) |
| 1.1. 00:00 – 23:59 | Neujahrs-Gruß „Frohes neues Jahr“ + aufbauende Worte |
| 2.1. 00:00 – 6.1. 23:59 | „Nachträglich ein frohes neues Jahr!“ + aufbauende Worte – nur für alle, die den Neujahrs-Gruß noch nicht gesehen haben |
| sonst | nichts |

- **Einmal pro Tag und Gerät**: Wer die Karte geschlossen hat, sieht sie am selben Tag nicht noch einmal.
  Wer Silvester und Neujahr reinschaut, bekommt **beide** Grüße.
- Das Jahr wird **automatisch** berechnet (kein „2027“ fest im Code) – die Funktion läuft jedes Jahr wieder.
- Zeit kommt aus der Zeitzone Europe/Berlin (nicht aus der Handy-Zeitzone im Urlaub).

## 4. Die Sprüche

Pro Tag wird **ein Spruch zufällig** gezogen – aber pro Mitglied fest (gleicher Spruch bei jedem Öffnen an diesem Tag,
damit er nicht „springt“). `{Vorname}` wird durch den Vornamen ersetzt; ist keiner bekannt, steht dort „Hallo du!“.

### Silvester – „Guten Rutsch“

1. Hallo {Vorname}! 🥂 Das Jahr ist fast gar – jetzt nur noch kurz ruhen lassen. Komm gut rüber und rutsch gut ins neue Jahr!
2. Letzter Gang des Jahres, {Vorname}! Wir wünschen dir einen guten Rutsch – und dass du mit einem Lächeln ins neue Jahr stolperst. 🎉
3. Rezept für heute Nacht: eine Prise Ruhe, ein Schuss Freude und gute Leute drumherum. Guten Rutsch, {Vorname}!
4. Danke, dass du dieses Jahr dabei warst, {Vorname}! Ob am Herd, am Stand oder im Chat – ohne dich wär's nur halb so lecker. Guten Rutsch!
5. Der Kochlöffel hat Feierabend. 🥄 Genieß den Abend, pass gut auf dich auf und rutsch gut rüber, {Vorname}!
6. Bevor die Uhr zwölf schlägt: Schön, dass es dich gibt, {Vorname}. Einen guten Rutsch vom ganzen Köcheclub!

### Neujahr – „Frohes neues Jahr“ + aufbauende Worte

Überschrift am 1.1.: **„Frohes neues Jahr, {Vorname}! 🎆“**, vom 2.1. bis 6.1.: **„Nachträglich ein frohes neues Jahr, {Vorname}! 🎆“** –
darunter einer dieser Texte:

1. {Jahr} ist wie ein frisches, leeres Schneidebrett. Was du drauflegst, bestimmst du – und wir sind an deiner Seite.
2. Nicht jedes Rezept gelingt beim ersten Mal. Aber mit Geduld, guten Zutaten und Freunden wird es am Ende richtig gut. Auf ein starkes Jahr!
3. Du musst das neue Jahr nicht perfekt machen. Es reicht, wenn du es mit Herz machst – so wie du kochst.
4. Gemeinsam kochen, gemeinsam helfen: Das bleibt auch {Jahr} unser Rezept. Schön, dass du dazugehörst!
5. Kleine Schritte zählen auch. Eine Zwiebel nach der anderen – und plötzlich steht ein ganzes Menü auf dem Tisch.
6. Was auch kommt: Du bist nicht allein. Im Köcheclub ist immer ein Platz am Tisch für dich frei.
7. Möge dein Jahr gut gewürzt sein: viel Freude, eine Prise Mut – und Sorgen höchstens messerspitzenweise.

Unterschrift unter jedem Gruß: **„Dein Köcheclub Werne“**.

## 4a. Spruch teilen

Unter dem Gruß gibt es den Knopf **📤 Teilen**. Ein Tipp darauf öffnet eine kleine Auswahl:

- **💬 Im Clubchat teilen:** Der Clubchat öffnet sich, der Spruch steht schon im Eingabefeld
  (ohne den Vornamen des Empfängers, z. B. „Guten Rutsch euch allen! 🥂 Rezept für heute Nacht: …“).
  **Abgeschickt wird erst, wenn das Mitglied selbst auf Senden drückt.** Es kann den Text vorher ändern oder löschen.
- **📲 Woanders teilen** (WhatsApp, SMS, E-Mail …): über das normale Teilen-Menü des Handys (Web Share API, kostenlos).
  Gibt es das am Gerät nicht, wird der Text kopiert und es erscheint „Spruch kopiert ✔“.

Beim Teilen wird der Vorname durch eine Gruppen-Anrede ersetzt („euch allen“ / „dir“), damit der Spruch für andere passt.
Die App verschickt **nie** selbst etwas und merkt sich nicht, wer geteilt hat.

## 5. Technik (Vorschlag für KC-Clubapp)

**Kein Server, keine neue Tabelle, keine Kosten.** Alles läuft im Handy.

- **Grußkalender als Registry** statt fest verdrahtetem Silvester-Code (AGENTS Regel 4):
  `teile/anlass-gruesse.json` mit Einträgen `{ id, von, bis, titel, texte[], knopf, animation }`.
  Jahreswechsel ist der erste Eintrag; später lassen sich ohne neuen Code z. B. Ostern, Weihnachtsmarkt-Start
  oder Club-Geburtstag (seit 1991) ergänzen.
- **Baustein** `teile/anlass-gruss.js`: beim Start und einmal pro Minute prüfen „Welcher Anlass gilt jetzt?“
  → Karte zeigen, falls heute noch nicht geschlossen.
- **Merker nur lokal** (`localStorage`, Schlüssel z. B. `kc-gruss-silvester-2026`): Es wird **nichts** an den Server gemeldet,
  niemand sieht, wer wann den Gruß gelesen hat. Vorname kommt aus dem schon geladenen eigenen Profil.
- **Fester Spruch pro Tag:** Auswahl über einfache Prüfsumme aus (Mitglieds-ID + Datum) – kein Speichern nötig.
- **Abschalten:** In Einstellungen ein Schalter „🎉 Grüße zu besonderen Tagen“ (Standard: an) – z. B. für Mitglieder,
  denen gerade nicht nach Feiern ist.
- **Barrierefrei:** Karte als Dialog mit Fokus auf dem Knopf, Vorlesen, große Schrift, Kontrast in allen Designs,
  `prefers-reduced-motion` beachtet.
- **Offline:** Texte liegen im App-Paket (Service-Worker-Cache) – der Gruß kommt auch ohne Netz.
- **Teilen:** Clubchat nur über das vorhandene Eingabefeld (vorausgefüllt, Senden durch das Mitglied);
  sonst `navigator.share`, Ersatz `navigator.clipboard`. Keine neue Chat-Schnittstelle, kein automatisches Senden.
- Keine Änderung an Chat-Inhalten, Nachrichten oder Mitgliederdaten (AGENTS Regel 19 bleibt unberührt).

## 6. Tests (Playwright, mit gestellter Uhr)

| Nr. | Fall | Erwartung |
|---|---|---|
| T1 | 31.12. 10:00 öffnen | Silvester-Karte mit Vorname |
| T2 | Karte schließen, App neu laden | keine Karte mehr am selben Tag |
| T3 | 31.12. 23:59:50 App offen, Uhr läuft weiter | Karte wechselt um 00:00 zu Neujahr |
| T4 | 1.1. 09:00 öffnen | Neujahrs-Karte, Jahr = neues Jahr |
| T5 | 2.1. öffnen, Neujahrs-Gruß noch nicht gesehen | Karte „Nachträglich ein frohes neues Jahr“ |
| T5a | 3.1. öffnen, Neujahrs-Gruß am 1.1. schon geschlossen | keine Karte |
| T5b | 7.1. öffnen | keine Karte |
| T6 | 30.12. öffnen | keine Karte |
| T7 | gleicher Tag, zweimal öffnen | gleicher Spruch |
| T8 | kein Vorname im Profil | „Hallo du!“ |
| T9 | Schalter „Grüße“ aus | keine Karte |
| T10 | Bewegung reduzieren | Karte ohne Animation |
| T11 | Handy-Zeitzone New York, 31.12. 19:00 Ortszeit (= 1.1. 01:00 Berlin) | Neujahrs-Karte |
| T12 | alle Designs + große Schrift | Text vollständig lesbar, nichts abgeschnitten (Visual-TÜV-Screenshots) |
| T13 | offline | Karte erscheint trotzdem |
| T14 | Teilen → Clubchat | Chat offen, Spruch im Eingabefeld, **nichts gesendet** |
| T15 | Teilen → Woanders, Handy kann teilen | Teilen-Menü des Handys mit dem Spruch |
| T16 | Teilen → Woanders, Handy kann nicht teilen | Spruch kopiert, Meldung „Spruch kopiert ✔“ |
| T17 | geteilter Text | ohne eigenen Vornamen, mit Gruppen-Anrede |

## 7. Definition of Done

- [x] Baustein im KC-Clubapp-Repo, Feature-ID `KC-CLUB-JAHRESWECHSEL` (statt Registry-Datei, siehe Abschnitt 9)
- [x] Texte freigegeben (20.12.2026)
- [x] Tests T1–T17 grün, Sichtprüfung im Browser (Standard, Nachtmodus, Bewegung reduzieren)
- [x] Zero-Cost-Check: keine neuen Abhängigkeiten oder Dienste
- [x] Version erhöht (4.98.0) und eingespielt am 20.12.2026
- [x] Hilfethema „Silvester- und Neujahrsgruß“ + Hinweistext am Schalter
- [ ] Nach Neujahr: kurzer Blick, ob Fehlermeldungen kamen (ohne Mitglieder-Auswertung)

## 8. Entscheidungen (20.12.2026)

1. Neujahrs-Gruß am 1.1., „nachträglich“ bis **6.1.**
2. Unterschrift: **„Dein Köcheclub Werne“**
3. **Spruch teilen** kommt gleich mit in die erste Version (Clubchat + Teilen-Menü des Handys).

4. **Sprüche** (6× Silvester, 7× Neujahr) unverändert **freigegeben**.

Konzept vollständig freigegeben – bereit zur Umsetzung im Repo KC-Clubapp.

## 9. Umsetzung (Club-App 4.98.0, eingespielt 20.12.2026)

Eingespielt am 20.12.2026 um 9:40 Uhr auf Hansis „Jetzt einspielen“ (Commit `fe23620` in KC-Clubapp, Kennung `[Hansi: einspielen]`).
Vorher geprüft: 0 Mitglieder in der App, keine Spiegelung und keine Sicherung. Danach waren „Tests“ und „Seite veröffentlichen“ grün.
Die Live-App lieferte 4.98.0 aus; der Gruß ist auch in der danach eingespielten 4.99.0 enthalten.

**Wie im Konzept:** Zeitregeln 31.12. / 1.1. / 2.–6.1. (Berliner Zeit mit Server-Uhr), Countdown ab 23 Uhr, Wechsel live um 0 Uhr,
die 13 freigegebenen Sprüche wörtlich, ein Spruch je Mitglied und Tag, Unterschrift „Dein Köcheclub Werne“, Vorlesen, Teilen
(Clubchat nur als Entwurf, Teilen-Menü des Handys oder Kopieren), Merker nur auf dem Gerät, kein Server und keine Spur, „Bewegung reduzieren“ beachtet.

**Abweichungen vom Konzept** (weil die App dafür schon Bausteine hatte, AGENTS Regel 3):

| Konzept | Umgesetzt | Grund |
|---|---|---|
| Schalter „🎉 Grüße zu besonderen Tagen“ in den Einstellungen | Schalter **„🎆 Silvester- und Neujahrsgruß“** unter ⚙️ → ✨ Effekte (neben dem Adventsgesteck), je Gerät, mit **▶ Vorschau** aller Karten (zählt nicht als gesehen) | Dort stehen schon die anderen Anlass-Effekte; die Vorschau dient Hansi zum Prüfen vor dem Tag |
| eigener Schalter für alle | zusätzlich an der Admin-Meldung **„🕯️ Adventsgruß …“** (`a_advent`) der Meldungen-Tabelle, wie die Weihnachtskarte | eine eigene Zeile hätte ein Server-Update gebraucht |
| Grußkalender als Registry-Datei `teile/anlass-gruesse.json` + Baustein `teile/anlass-gruss.js` | Texttabellen und Logik in `app.js` nach dem Muster der Weihnachtskarte (`dlgOeffnen`, Warten auf freie Startseite) | vorhandener Kern statt Parallelbau; weitere Anlässe können später in eine Registry wandern |
| Text 4 Neujahr mit festem „Gemeinsam kochen, gemeinsam helfen“ | Club-Spruch wird aus `KC_CD.zeile` eingesetzt | der Spruch darf im Programm nur an einer Stelle stehen (Corporate-Design-Vertragstest) |

**Tests:** `tests/jahreswechsel.test.mjs` (deckt T1–T17 ohne Browser ab: Zeitregeln inkl. andere Zeitzone, Countdown, Merker, Texte, Teilen ohne Senden, Sperren),
`tests/meldungen.test.mjs` (Sperre `jwPruefen`). Dazu kam eine Sichtprüfung im abgeschirmten Browser (31.12. 23:59 → 0:00, Teilen, Clubchat-Entwurf, 3.1. Nachtmodus,
Schalter aus, 30.12./7.1. nichts, Vorschau) und der Klick-Rundgang ohne Fehler.

**Definition of Done:** alle Punkte aus Abschnitt 7 erledigt. Offen bleibt nur der Blick nach Neujahr, ob Fehlermeldungen kamen (ohne Mitglieder-Auswertung).
