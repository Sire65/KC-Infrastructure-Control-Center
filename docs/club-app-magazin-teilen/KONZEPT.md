# Club-App: Club-Magazin teilen (fertiges A5-PDF) – Konzept

**Status:** Umgesetzt – Club-App **4.100.0**, eingespielt 20.12.2026 · **Stand:** 21.12.2026 · alle Entscheidungen vom 20.12. eingearbeitet
**Feature-ID:** `KC-CLUB-MAGAZIN-TEILEN` (Repo KC-Clubapp)
**Grundlage:** KC-Clubapp 4.99.0 RC, `teile/magazin.js` (KC-CLUB-MAGAZIN-HEFT, KC-CLUB-HEFT-PC-DRUCK 1–3, KC-CLUB-MAGAZIN-ARCHIV)

## 1. Idee in einem Satz

Ein Knopf **📤 Teilen** an jeder Ausgabe der Club-Küche: Die App macht daraus das **fertige A5-Heft als PDF**
und bietet an: **per E-Mail senden, im Handy teilen (WhatsApp …), speichern, in der Club-App senden, im Ordner ablegen, drucken.**

## 2. Was es heute schon gibt (wird wiederverwendet, nicht neu gebaut)

| Vorhanden | Wo | Nutzen für „Teilen“ |
|---|---|---|
| „📖 Als Heft drucken“ → **Heft A5** (PDF, Seiten in Lesereihenfolge, Titel + Rückseite) | `magHeft`, `magHeftBauen`, `magHeftPdf(nr,'a5')` | **Das ist schon die fertige A5-Datei** – genau die wird geteilt |
| Druckbögen A4 quer (selbst falten/klammern) | `magHeftBoegen` | bleibt eigener Weg „zum Selbstdrucken“ |
| PC: Anzeigen + Drucken, Öffnen, Speichern | `magHeftPcAktionen`, `magHeftDrucken`, `magHeftSpeichern` | wird ins Teilen-Fenster übernommen |
| Handy: Teilen-Menü mit Datei, Rückfall Download | `teilenMitRueckfall`, `navigator.canShare` | Grundlage für E-Mail/WhatsApp am Handy |
| „💬 In der Club-App senden“, „🗄️ In meinem Ordner ablegen“ | gemeinsame Druckvorschau (`druckStarten`, `druckAblegen`) – heute nur A4-Fassung | gleicher Weg, aber mit der A5-Datei |
| Erschienen/Entwurf-Regel | `magErschienen`, `nurTest("magazin")` | gilt unverändert auch fürs Teilen |

Heute ist das Teilen auf drei Knöpfe verteilt („🖨️ Drucken / Teilen“ = A4, „📖 Als Heft“ = A5, je Gerät anders).
Neu ist **ein** klarer Weg mit **einer** Datei.

## 3. So sieht es das Mitglied

Knopf **📤 Teilen** an drei Stellen: im Club-Küche-Menü (aktuelle Ausgabe), oben in der Leseansicht, auf jeder Kachel unter „📚 Alle Ausgaben“.

```
┌──────────────────────────────────────┐
│ 📤 Club-Küche Nr. 12 teilen          │
│ Dezember 2026 · Heft A5 · 24 Seiten  │
│ ┌──────┐                             │
│ │Titel-│  ✅ Fertig · 3,4 MB           │
│ │ bild │                             │
│ └──────┘                             │
│ [ ✉️ Per E-Mail senden            ]  │
│ [ 📲 Teilen (WhatsApp, Signal …)  ]  │
│ [ 💾 Speichern                     ]  │
│ [ 💬 In der Club-App senden        ]  │
│ [ 🗄️ In meinem Ordner ablegen      ]  │
│ [ 🖨️ Drucken                       ]  │
│                                      │
│ ℹ️ Im Heft stehen Namen und Fotos von │
│ Mitgliedern – bitte nur privat       │
│ weitergeben, nicht öffentlich posten.│
│ [ Schließen ]                        │
└──────────────────────────────────────┘
```

- Beim Öffnen baut die App das Heft (Fortschritt „Seite 7 von 24 …“, wie heute). **Beim zweiten Mal ist es sofort da** (Zwischenspeicher, Abschnitt 5).
- Knöpfe, die das Gerät nicht kann, werden **nicht angezeigt** (kein toter Knopf). Am PC steht „🖨️ Drucken“ oben, am Handy „📲 Teilen“.
- Große Knöpfe (≥ 48 px), alle Designs, große Schrift, Vorlesen der Überschrift wie überall.

## 4. Die Wege im Einzelnen

| Knopf | Handy / Tablet | PC |
|---|---|---|
| **✉️ Per E-Mail senden** | Teilen-Menü des Handys mit der PDF, Betreff und Text vorbereitet → Mitglied wählt sein Mail-Programm | Wenn der Browser Dateien teilen kann (Edge/Chrome unter Windows: „Teilen“ → Outlook/Mail): so. Sonst: **PDF wird gespeichert + Mail-Programm öffnet sich** mit Betreff/Text (`mailto:`), Hinweis „📎 Die Datei liegt in Downloads – bitte anhängen“ |
| **📲 Teilen** | Teilen-Menü (`navigator.share` mit Datei) | nur wenn der Browser es kann, sonst ausgeblendet |
| **💾 Speichern** | Download / „In Dateien sichern“ | Download (`Club-Kueche_Nr12_Dezember_2026_A5.pdf`) |
| **💬 In der Club-App senden** | vorhandener Weg der Druckvorschau: PDF hochladen wie Chat-Anhang → „Neue Nachricht“ öffnet sich, **Senden drückt das Mitglied selbst** | gleich |
| **🗄️ In meinem Ordner ablegen** | vorhandener `druckAblegen`-Weg, Register „Club-Küche“ | gleich |
| **🖨️ Drucken** | Teilen-Menü → „Drucken“ | vorhandene große PDF-Ansicht mit Drucker-Symbol (`magHeftDrucken`) |

**Vorbereiteter E-Mail-/Teilen-Text** (ohne Namen, ohne Links in die App):

> Betreff: Club-Küche Nr. 12 – Dezember 2026
> Hallo! Anbei die neue Club-Küche, das Magazin des Köcheclubs Werne (A5-Heft als PDF). Viel Spaß beim Lesen!

**Warum die App keine E-Mail selbst verschickt:** Ein eigener Mailversand bräuchte einen Mail-Dienst (Kosten, Spam-Risiko,
Adressen der Empfänger auf dem Server). So geht die Mail aus dem eigenen Postfach des Mitglieds – kostenlos, und der Club sieht
nicht, wem jemand das Heft schickt (Regel 6 Zero-Cost, Regel 19).

## 5. Technik (Vorschlag für KC-Clubapp)

**Kein neuer Server-Dienst, keine neue Abhängigkeit, keine Kosten.**

1. **Neuer Baustein `magTeilen(nr)`** in `teile/magazin.js` – nur Oberfläche + Wege-Auswahl.
   Erzeugt wird die Datei mit dem **vorhandenen** `magHeftBauen` / `pdfAusCanvas(…, [419.53, 595.28])` (A5).
   Kein zweiter PDF-Erzeuger (Regel 3).
2. **Wege als Registry** statt `if`-Ketten (Regel 4): `MAG_TEILEN_WEGE = [{ id, sym, text, kann: () => bool, los: (datei) => … }]`.
   `kann` prüft Gerät/Browser (`navigator.canShare({files})`, `magAmPC()`, angemeldet …). Später neue Wege ohne Umbau.
3. **Zwischenspeicher** (IndexedDB, nur auf dem Gerät): Schlüssel `Nr + App-Version + Prüfsumme des Heftinhalts`.
   Ändert die Redaktion etwas oder kommt eine neue App-Version, wird neu gebaut – nie ein altes Heft mit neuem Stand gemischt (Regel 16).
   Höchstens 3 Hefte behalten, älteste zuerst löschen. Schalter „🧹 Zwischenspeicher leeren“ in Einstellungen → Speicher.
4. **Dateigröße**: Ziel **unter 8 MB** (viele Mail-Postfächer erlauben 10–25 MB). Heute JPEG 0,88; neu: beim Teilen Auflösung so
   wählen, dass das Ziel passt (z. B. 200 dpi statt Druckauflösung), Copyshop-Fassung bleibt in voller Qualität.
   Größe wird im Fenster angezeigt; über 8 MB Hinweis „für E-Mail evtl. zu groß – lieber 📲 Teilen oder 💬 Club-App“.
5. **PDF-Angaben**: Titel „Club-Küche Nr. 12 · Dezember 2026“, Verfasser „Köcheclub Werne“, Dateiname ohne Umlaute/Leerzeichen.
6. **Entwürfe**: Mitglieder können nur erschienene Ausgaben teilen (wie Lesen). Admin/Redaktion kann Entwürfe teilen –
   dann steht auf **jeder Seite „ENTWURF“** quer und im Dateinamen `_ENTWURF` (z. B. zum Gegenlesen).
7. **Datenschutz**: Hinweis im Fenster (siehe Bild). Keine Zählung, kein Protokoll, wer was wohin geteilt hat. Nur die vorhandenen
   Wege „In der Club-App senden“/„Ablegen“ speichern etwas – genau wie heute aus der Druckvorschau.
8. **Offline**: Ist das Heft im Zwischenspeicher, klappen Speichern/Teilen/Drucken auch ohne Netz.
   Bauen ohne Netz geht nur, wenn Bilder und Termine der Ausgabe schon geladen sind – sonst klare Meldung statt halbes Heft.
9. **Bestehende Knöpfe**: „📖 Als Heft drucken“ (Copyshop + Druckbögen) und „🖨️ Drucken / Teilen“ (A4) bleiben unverändert (Regel 1).
   In der Archiv-Kachel kommt **📤 Teilen** hinzu; der A4-Knopf heißt dort künftig **„🖨️ A4 drucken“** (nur der Text ändert sich, die Funktion bleibt).
10. **Hilfe**: neues Hilfethema „📤 Club-Küche teilen“ + Eintrag bei „Aus jeder Druckvorschau ein PDF“.

## 6. Tests

| Nr. | Fall | Erwartung |
|---|---|---|
| T1 | Teilen an erschienener Ausgabe | Fenster, Heft wird gebaut, A5-PDF (419,53 × 595,28 pt), Seitenzahl durch 4 teilbar |
| T2 | gleiche Ausgabe zweites Mal | kommt aus dem Zwischenspeicher, kein Neubau |
| T3 | Heftinhalt geändert / neue App-Version | Neubau, alte Datei verworfen |
| T4 | Mitglied, Ausgabe nicht erschienen | kein Teilen-Knopf bzw. Meldung „noch nicht erschienen“ |
| T5 | Admin, Entwurf | „ENTWURF“ auf allen Seiten, Dateiname `_ENTWURF` |
| T6 | Handy mit Datei-Teilen | ✉️ und 📲 öffnen das Teilen-Menü mit PDF + Text |
| T7 | Handy ohne Datei-Teilen | 📲 ausgeblendet, ✉️ = speichern + Mail-Programm + Hinweis |
| T8 | PC ohne Datei-Teilen | ✉️ speichert + `mailto:` mit Betreff/Text; 🖨️ öffnet PDF-Ansicht |
| T9 | Teilen abgebrochen (AbortError) | keine Fehlermeldung, Fenster bleibt offen |
| T10 | 💬 In der Club-App senden | „Neue Nachricht“ mit A5-PDF als Anlage, **nichts gesendet** |
| T11 | 🗄️ Ablegen | Datei im eigenen Ordner, Register „Club-Küche“ |
| T12 | Dateigröße | Teilen-Fassung < 8 MB bei der größten Ausgabe des Jahrgangs |
| T13 | offline, Heft im Speicher | Speichern/Teilen klappt |
| T14 | offline, Heft nicht im Speicher, Bilder fehlen | klare Meldung, kein halbes Heft |
| T15 | Text im Teilen/Mail | ohne Mitgliedsnamen, ohne App-Links |
| T16 | alle Designs + große Schrift | Fenster vollständig lesbar (Visual-TÜV) |
| T17 | bestehende Heft-/Druck-Tests (`magazin-heft`, `heft-pc-druck` …) | unverändert grün |

## 7. Definition of Done

- [x] Feature-ID `KC-CLUB-MAGAZIN-TEILEN`, `magTeilen` + Wege-Registry `MAG_TEILEN_WEGE` + Zwischenspeicher
- [x] Tests T1–T17 grün (`tests/magazin-teilen.test.mjs`), Sichtprüfung im abgeschirmten Browser (Handy und PC)
- [x] Zero-Cost-Check: keine neue Abhängigkeit, kein neuer Dienst
- [x] Hilfethema „📤 Club-Küche teilen: das fertige Heft als PDF“
- [x] Version erhöht (4.100.0) und eingespielt am 20.12.2026
- [ ] Praxistest von Hansi: Android, iPhone/iPad, Windows-PC (Edge), Mail kommt mit Anhang an

## 8. Entscheidungen

### Entschieden (20.12.2026)

1. **Weitergabe nach außen ist erlaubt** (Familie, Freunde, Interessenten) – **mit Datenschutz-Hinweis** im Teilen-Fenster
   („Im Heft stehen Namen und Fotos von Mitgliedern – bitte nur privat weitergeben, nicht öffentlich posten.“).
   Keine eigene Außen-Fassung; geteilt wird dasselbe A5-Heft.
2. **Knopf 📤 Teilen an allen drei Stellen:** Club-Küche-Menü, Leseansicht, jede Kachel unter „📚 Alle Ausgaben“.

3. **Termine bleiben im Heft**, auch beim Teilen nach außen.
4. **E-Mail-/Teilen-Text** wie in Abschnitt 4 freigegeben.
5. **A4-Knopf** in der Archiv-Kachel heißt künftig **„🖨️ A4 drucken“** (Funktion unverändert), damit 📤 Teilen eindeutig ist.
6. **Entwürfe teilen:** Admin/Redaktion dürfen Entwürfe teilen – mit „ENTWURF“ quer auf jeder Seite und `_ENTWURF` im Dateinamen.
   **Geändert 21.12.2026 (Hansi, Variante b):** kein Aufdruck auf den Seiten mehr, nur `_ENTWURF` im Dateinamen (Club-App 4.101.0).

Konzept vollständig freigegeben – bereit zur Umsetzung im Repo KC-Clubapp.

## 9. Umsetzung (Club-App 4.100.0, eingespielt 20.12.2026)

Eingespielt am 20.12.2026 auf Hansis „Einspielen“ (Commit `8ce191c` in KC-Clubapp, Kennung `[Hansi: einspielen]`). Vor dem Push: 0 Mitglieder in der App.
Die Sperre hat die Neon-Spiegelung abgewartet und die Seite um 23:47 Uhr veröffentlicht; „Tests“ und „Seite veröffentlichen“ waren grün, die Live-App lieferte 4.100.0 aus.

**Wie im Konzept:** Knopf 📤 Teilen an allen drei Stellen, A5-Heft aus dem vorhandenen Heftsatz, Wege nur wenn das Gerät sie kann (PC: Drucken oben, Handy: Teilen oben),
kein eigener Mailversand, Datenschutz-Hinweis, Zwischenspeicher je Gerät (höchstens 3 Hefte, Nr. + App-Version + Prüfsumme), Entwürfe mit Aufdruck „ENTWURF“,
Termine bleiben im Heft, freigegebener E-Mail-Text, A4-Knopf heißt „🖨️ A4 drucken“, nichts wird gezählt.

**Abweichungen vom Konzept:**

| Konzept | Umgesetzt | Grund |
|---|---|---|
| „🧹 Zwischenspeicher leeren“ unter Einstellungen → Speicher | Knopf „🧹 Gespeicherte Hefte löschen“ im Teilen-Fenster; „Abmelden“ löscht die Hefte mit | Einen Bereich „Einstellungen → Speicher“ gibt es in der App nicht |
| Größe über die Auflösung regeln (z. B. 200 dpi) | Auflösung wie das Copyshop-Heft (~190 dpi), nur stärkere JPEG-Kompression (0,7 statt 0,88) | Nr. 1 (52 Seiten): 6,7 statt 7,9 MB, Schrift ohne sichtbaren Unterschied |
| Visual-TÜV in allen Designs | Sichtprüfung Handy und PC im Standard-Design | Das Teilen-Fenster nutzt nur vorhandene Fenster- und Knopf-Stile |

**Gemeinsame Bausteine (Kern, ohne Änderung des bisherigen Verhaltens):** `pdfAusCanvas(…, opt)` mit optionaler Qualität, Titel und Verfasser;
`pdfInMeinenOrdner` für Druckvorschau und Teilen; `blOeffnen(…, aktion)` für einen Knopf oben in der Blätter-Leiste.

**Noch offen:** Praxistest von Hansi am echten Gerät (📲 Teilen und 🖨️ Drucken am Handy, Mail mit Anhang) – der Testbrowser kann keine Dateien teilen.

### Nachbesserung Club-App 4.101.0 (21.12.2026)

Beim ersten echten Teilen (Nr. 1 per Gmail) fiel auf: Lange zweispaltige Texte (Nachlese) rutschten im Heft als Block auf die nächste Seite oder wurden quer durch
beide Spalten geschnitten – Leerraum, falsche Lesereihenfolge, verlorene Zeilen. Der Fehler lag im gemeinsamen Heftsatz (auch „📖 Als Heft drucken“). Jetzt laufen
Zweispalter, die höher als ein Drittel Seite sind, im Heft einspaltig; das Inhaltsverzeichnis passt auf eine Seite (Nr. 1: 48 statt 52 Seiten). Entwürfe ohne Aufdruck.
Mit Gmail kam die Mail mit Anhang an; Outlook für Android meldete „Der Entwurf ist nicht mehr vorhanden“ (Fehler in Outlook, nicht in der Club-App).

### Nachbesserung Club-App 4.102.0 (21.12.2026) – Satz wie im Profimagazin (`KC-CLUB-HEFT-THEMEN`)

Wunsch Hansi: „Neues Thema muss auf der Folgeseite beginnen, wenn nur wenig Platz ist … Nur ab 1/2 Seite Platz auf der gleichen Seite anzeigen.“ Satzregeln im Heft:
ein Thema (Rubrik oder Artikel mit Schlagzeile) beginnt nur mit mindestens halber Seite Platz oder wenn es ganz passt; unter Zwischenüberschriften stehen unten
mindestens drei Zeilen; ein kleiner Rest wird eingepasst (Seite höchstens 7 % enger) statt allein auf der nächsten Seite zu stehen. Außerdem werden die Seiten mit
deutscher Silbentrennung gezeichnet wie gemessen (vorher Kästen unten angeschnitten). Test: `tests/heft-themen.test.mjs`.
