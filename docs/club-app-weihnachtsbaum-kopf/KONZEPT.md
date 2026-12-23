# Club-App: Weihnachtsbaum im Kopf – Konzept

**Status:** Umgesetzt – Club-App **4.136.0**, eingespielt 23.12.2026 · **Stand:** 23.12.2026
**Feature-ID:** `KC-CLUB-KOPF-WEIHNACHTSBAUM` (Repo KC-Clubapp)
**Ziel-Release:** 23.12.2026 eingespielt („Einspielen“, Hansi) – die Umschaltung selbst passiert zeitgesteuert in der App.
**Wunsch Hansi 23.12.:** „Mach diese Nacht um 00.01 den Adventskranz oben aus dem Kopf und mache einen kleinen, geschmückten
Weihnachtsbaum dahin mit Lichter und Funkeln.“

## 1. Idee in einem Satz

Am **24.12. um 00:01 Uhr** verschwindet das Adventsgesteck oben rechts im Kopf der Startseite, und an derselben Stelle steht ein
**kleiner, geschmückter Weihnachtsbaum** mit blinkenden Lichtern und funkelnden Sternen.

## 2. So sieht es das Mitglied

![Vorher und nachher im Kopf der Startseite, darunter der Baum vergrößert](vorschau.jpg)

- Bewegte Vorschau: [`vorschau.html`](vorschau.html) im Browser öffnen (dort blinken die Lichter und funkeln die Sterne).
- **Platz:** oben rechts im Kopf, genau dort, wo bisher das Gesteck steht. Der Baum ist etwas schmaler und etwas höher
  (ca. 84 × 100 Bildpunkte statt 110 × 80) und verdeckt keine Knöpfe.
- **Der Baum:** drei Tannen-Etagen mit Schnee, goldener Stern, drei Lichterketten mit 14 bunten Lichtern, sechs rote und goldene
  Kugeln, acht kleine Funkel-Sterne ringsum.
- **Bewegung:** Lichter blinken versetzt (jedes im eigenen Takt), der Stern pulsiert sanft, die Funkel-Sterne leuchten nacheinander auf.
- **Schriftzug darunter:** „Frohe Weihnachten“ vom 24. bis 26.12., danach steht der Baum ohne Schriftzug.
- **Antippen:** macht nichts (wie beim Gesteck) – Tippen geht durch den Baum hindurch.
- Passt zu allen Designs und zum Nachtmodus: Der Baum hat eigene Farben und einen weichen Schatten.

## 3. Zeitregeln

| Zeitraum (Uhrzeit Deutschland, Europe/Berlin) | Im Kopf oben rechts |
|---|---|
| 1. Advent – 24.12. 00:00 | Adventsgesteck wie bisher |
| **24.12. 00:01** – 6.1. 23:59 | **Weihnachtsbaum** |
| sonst | nichts |

- **Geöffnete App:** Ist die App um Mitternacht offen, wechselt das Bild **live** um 00:01 Uhr – ohne Neuladen.
- **Geänderte Regel:** Bisher blieb das Gesteck den ganzen 24.12. stehen. Künftig endet es am 24.12. um 00:01 Uhr.
- Das Jahr wird automatisch berechnet – die Funktion läuft jedes Jahr wieder.
- **Entschieden (Hansi 23.12.):** Der Baum bleibt bis Dreikönig (6.1.).

## 4. Einstellung

- Der vorhandene Schalter ⚙️ → ✨ Effekte → „🕯️ Adventsgesteck“ gilt auch für den Baum und heißt künftig
  **„🕯️ Adventsgesteck und 🎄 Weihnachtsbaum“**. Wer das Gesteck ausgeschaltet hat, sieht auch keinen Baum.
- Hinweistext neu: „Vom 1. Advent bis zum 23.12. oben rechts im Kopf ein Adventsgesteck, ab Heiligabend bis zum 6.1. ein kleiner
  geschmückter Weihnachtsbaum.“
- Neben „▶ Vorschau“ (Gesteck) ein zweiter Knopf **„▶ Vorschau Baum“** – zeigt den Baum 10 Sekunden lang.
- Hilfetext (Suchhilfe, Stichwort Adventsgesteck) entsprechend ergänzen.

## 5. Technik (für die Umsetzung im Repo KC-Clubapp)

- **Nur App, kein Server, keine Datenbank.** Betroffen: `app.js` (Abschnitt `KC-CLUB-ADVENTSGESTECK`), `index.html` (Stil, Schalter),
  dazu Versionsdateien laut Versionsvertrag (`version.json`, `sw.js`, `APP_VERSION`, `app.js?v=`).
- **Grafik:** reine SVG-Zeichnung plus CSS – die fertige Funktion `kbSvg()` und die Stilregeln `.kb-…` stehen in `vorschau.html`
  und können übernommen werden. Kein Bild zum Laden, kein JS-Takt, kein Akku-Fresser.
- **Zeit:** deutsche Zeit (Europe/Berlin) auf Basis von `akJetzt()`, nicht die Handy-Zeitzone. Der vorhandene Helfer `akBerlin()`
  liefert nur Jahr, Monat und Tag – für 00:01 Uhr braucht es zusätzlich Stunde und Minute.
- **Umbau `agZeigen()`:** entscheidet zwischen Gesteck (`agAdvent()`), Baum (neue Prüfung `kbZeit()`) und nichts.
  `agAdvent()` liefert ab 24.12. 00:01 den Wert 0. Der Adventsgruß nutzt `agAdvent()` ebenfalls – er entfällt damit am 24.12.
  (an dem Tag grüßt ohnehin der große Weihnachtsbaum, `wbTag()`).
- **Live-Wechsel:** beim Anzeigen einen einmaligen Zeitgeber bis 24.12. 00:01 setzen, wenn der Zeitpunkt weniger als 24 Std.
  entfernt ist; zusätzlich beim Zurückkehren in die App (`visibilitychange`) neu prüfen.
- **Barrierefreiheit:** `role="img"`, Beschriftung „Geschmückter Weihnachtsbaum mit Lichtern“. Bei „Bewegung reduzieren“ und bei
  ausgeschalteten Animationen (`ohne-anim`) steht der Baum still, Lichter und Sterne bleiben sichtbar.
- **Update:** Wer das Update bis Mitternacht nicht geladen hat, sieht am 24.12. weiter das Gesteck und nach dem Update den Baum.

## 6. Tests

1. Uhrzeit 23.12. 23:59 → Gesteck mit 4 Kerzen.
2. Uhrzeit 24.12. 00:00 → Gesteck; 24.12. 00:01 → Baum mit „Frohe Weihnachten“.
3. App offen über 00:01 hinweg → Wechsel ohne Neuladen.
4. 27.12. → Baum ohne Schriftzug; 6.1. 23:59 → Baum; 7.1. → nichts.
5. Schalter aus → weder Gesteck noch Baum; beide Vorschau-Knöpfe zeigen trotzdem 10 Sekunden.
6. „Bewegung reduzieren“ → Baum steht still.
7. Schmale Handys (320 Bildpunkte), große Schrift, Nachtmodus, alle Designs: Baum verdeckt keinen Knopf und keinen Text.
8. Zusammen mit Jahreszeiten-Effekten im Kopf (Schnee, Silvester) und der Gedenkkerze: keine Überdeckung.
9. Handy-Zeitzone verstellt → Wechsel richtet sich weiter nach deutscher Zeit.

## 7. Definition of Done

- Alle Tests aus Abschnitt 6 bestanden, vorhandene Tests der Club-App grün.
- Schalter-Text, Hinweis und Hilfetext angepasst; Änderungsprotokoll (`CHANGELOG.md`) ergänzt.
- Neue Version nach Versionsvertrag, Update atomar (kein Mischstand).
- Eingespielt am 23.12.2026 vor Mitternacht; dieses Konzept danach auf „Umgesetzt“ mit Versionsnummer gesetzt.

## 8. Abweichungen bei der Umsetzung

- Zusätzlich in 4.136.0: Die Tasten „Clubmitglied“ und „Jemand außerhalb“ im Weihnachtsgruß pulsieren durchgehend
  (`KC-CLUB-WEIHNACHTSGRUSS-PULS-BLEIBT`), Wunsch Hansi 23.12.
- Der Baum ragt – wie bisher das Gesteck – etwas über die Knöpfe 🌙 und ↻ und die Statuszeile; Tippen geht hindurch.
