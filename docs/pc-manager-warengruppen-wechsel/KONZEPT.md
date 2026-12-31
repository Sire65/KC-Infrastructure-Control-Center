# PC-Manager: Wechsel der Warengruppe – Grafik, Tabelle, Ursachen (Konzept)

**Status:** beide Stufen gebaut im Repo Kasse (r202, Branch `claude/nifty-knuth-rrlgu8`), noch nicht eingespielt · **Stand:** 31.12.2026
**Feature-ID:** `KC-PCM-WECHSEL-ANALYSE` (Umsetzung im Repo Kasse, geprüfter Stand r201)
**Wunsch:** Grafik zur Dauer des Warengruppen-Wechsels, darunter eine Tabelle mit Filtern (Tag, Uhrzeit usw.), dazu die Gründe,
warum ein Wechsel gerade lange dauert.

![Vorschau mit erfundenen Beispieldaten](vorschau.jpg)

Bedienbare Vorschau: [`vorschau.html`](vorschau.html) im Browser öffnen. Die Filter und das Sortieren funktionieren, **die Daten sind erfunden**.

## 1. Das Wichtigste

1. **Die Kasse misst heute nur einen Teil der Wartezeit.** Sie stoppt, sobald die Artikelfläche gezeichnet ist. Ob die Bilder schon da sind, sieht sie nicht.
2. **Mit den vorhandenen Werten geht die Grafik schon,** aber nur grob: je 5 Minuten die Anzahl und der längste Wechsel.
3. **Für echte Ursachen muss die Kasse etwas mehr mitschreiben.** Deshalb zwei Stufen (Abschnitt 6).

## 2. Was es schon gibt

- Die Messung läuft seit dem 15.12.2026 (`pos/kc-haenger-messung.js` 1.1.0).
- Der PC-Manager zeigt sie unter **Live-Monitor → 📈 Statistik → „Bedienung am Tablet“** als Tabelle für einen Tag. Es fehlen Grafik, Uhrzeit-Filter und Ursachen.
- **Bisherige Werte (Supabase, 16. bis 18.12.):** 37 Wechsel, der längste dauerte 116 ms. Kein einziger war langsam.
- **Diese Werte sagen wenig aus:** Es sind drei Tage mit zusammen 18 Buchungen. Für die Markttage bis 13.12. gibt es keine Wechsel-Messung, weil sie erst danach eingebaut wurde.
  Die Beobachtung der Mitglieder ist damit weder bestätigt noch widerlegt.

## 3. Was den Wechsel bremst: Versuch mit der echten Kassenseite

Kasse r201 im Testbrowser, Rechenleistung auf ein Sechstel gedrosselt, je 13 bis 14 Wechsel. Das ist kein Ersatz für ein echtes Tablet, zeigt aber, was wirkt und was nicht.

| Versuch | typische Dauer |
|---|---|
| normal | 53 ms |
| 3.000 Bons gespeichert | 71 ms |
| WLAN ganz weg | 60 ms |
| WLAN mit 3 s Verzögerung | 54 ms |
| Tablet stark überlastet (ein Zwanzigstel der Leistung) | 272 ms |
| **andere Arbeit blockiert das Tablet 1,5 s** | **1.588 ms** |

**Bilder** (Rechenleistung ungedrosselt, „Speisen“ zum ersten Mal geöffnet, 8 Bilder):

| Leitung | Bilder sichtbar nach | die Kasse misst heute |
|---|---|---|
| schnell | 58 ms | 17 ms |
| 20 Mbit/s | 192 ms | 18 ms |
| **5 Mbit/s** | **603 ms** | **18 ms** |

Daraus folgt:

- **Der Wechsel selbst braucht kein WLAN.** Die Artikel liegen auf dem Tablet.
- **Die Bilder können WLAN brauchen.** Die Tablets öffnen die Kasse über `http://Mini-PC`. Dort steht der Zwischenspeicher der App (Service Worker) nicht zur Verfügung, und
  der Mini-PC liefert Dateien mit „nicht speichern“ (`no-store`) aus. Nach jedem Neuladen kommt jedes Bild beim ersten Anzeigen neu über das WLAN.
- **Am stärksten bremst andere Arbeit auf dem Tablet.** Der Tipp wartet, bis sie fertig ist.

## 4. Mögliche Gründe und wie wir sie erkennen

| Grund | Wirkung auf den Wechsel | Erkennbar an | Stufe |
|---|---|---|---|
| **Überlastung des Tablets** | direkt, stark | Hänger im selben Zeitfenster; ab Stufe 2 die Wartezeit vor dem Wechsel | 1 grob, 2 genau |
| **Bon wird gerade gespeichert** | direkt | Dauer „Bon speichern“; ab Stufe 2 „Bon lief gerade“ | 1 grob, 2 genau |
| **Lange Warteschlange** (nicht gesicherte Bons) | indirekt, beim Nachreichen | Anzahl offener Bons (schickt die Kasse schon, der Mini-PC speichert sie noch nicht in der Statistik) | 2 |
| **Schlechtes WLAN** | Bilder kommen spät; außerdem wächst die Warteschlange | Antwortzeit des Mini-PCs plus Ladezeit der Bilder | 1 nur Hinweis, 2 genau |
| **Viel Betrieb** | verstärkt die anderen Gründe | Buchungen je 5 Minuten | 1 |
| **Tablet gerade aufgewacht** | direkt, kurz | „Bildschirm wieder an“ kurz davor | 1 grob, 2 genau |
| **Neue Artikeldaten oder Update** kamen an | direkt, kurz | Ereignis kurz davor | 2 |
| **Viele Artikel in der Gruppe** | direkt, meist klein | Artikelzahl und Zeichenzeit | 2 |
| **Viele Bons auf dem Tablet** | im Versuch klein | Bon-Anzahl | 2 |
| **Altes oder heißes Tablet, Stromsparmodus** | alles langsamer | Rechenzeit dauerhaft höher als bei den anderen Kassen; Akkustand | 2, nur Vermutung |

Nicht messbar im Browser: WLAN-Signalstärke, Temperatur und andere Apps auf dem Tablet. Das steht dann auch so da.

**So wird die Ursache bestimmt (ab Stufe 2):** Jeder Wechsel wird in vier Abschnitte zerlegt: **Warten → Rechnen → Zeichnen → Bilder**. Der längste Abschnitt zeigt die Richtung,
das Ereignis kurz davor nennt den Auslöser. Beispiel: 2,8 s, davon 2,6 s Warten, währenddessen Nachreichen von 32 Bons → „Warteschlange wird nachgereicht“.

**Ehrlich bleiben (Regel 11):** Es heißt immer „wahrscheinliche Ursache“. Passt nichts, steht „unbekannt“ da. In Stufe 1 heißt es nur „gleichzeitig war …“, weil 5-Minuten-Werte
keine Ursache beweisen.

## 5. So sieht es aus

**Überholt, siehe Abschnitt 8:** Ort: der vorhandene Reiter **📈 Statistik** im Live-Monitor (Festlegung vom 05.12.: kein eigener Menüpunkt). Der neue Abschnitt ersetzt dort die Wechsel-Spalten; Hänger und Bon-Speicherung bleiben.

1. **Filterzeile:** Tag von/bis, Uhrzeit von/bis, Kasse, Warengruppe, Dauer (alle, ab 1 s, ab 3 s), Ursache. Sie gilt für alles darunter.
2. **Fazit in einem Satz:** wie viele Wechsel, wie viele langsam, häufigste Ursache.
3. **Grafik:** ein Punkt je Wechsel über der Uhrzeit, Farbe je Kasse, Linien bei 1 s und 3 s (die Schwellen der Statistik). In Stufe 1 ist ein Punkt der längste Wechsel in 5 Minuten.
   Bei mehreren Tagen liegen die Uhrzeiten übereinander. So sieht man, ob es immer um 18 Uhr klemmt.
4. **Was war zur selben Zeit los:** Buchungen, WLAN-Antwortzeit und Warteschlange auf derselben Zeitachse.
5. **Ursachen** als Balken, häufigste oben.
6. **Tabelle** mit allen Werten, jede Spalte sortierbar.

Fehlt eine Messung, steht „unbekannt“ da, nie 0 und nie grün. Alte Werte werden wie bisher als „veraltet“ markiert.

## 6. Umsetzung in zwei Stufen

### Stufe 1: nur PC-Manager, mit den vorhandenen Werten
- `shared/kc-kassen-statistik.js` (unterhalb des kopierten Club-App-Blocks) und `pc-manager/kc-kassen-statistik-manager.js`: Filter, Grafik, Begleitwerte, Tabelle.
- Kasse, Mini-PC-Dienst und Datenbank bleiben unverändert. Funktioniert am Stand und zu Hause.
- Noch nicht dabei: Warengruppe, Warteschlange, einzelne Wechsel, genaue Ursache.

### Stufe 2: Kasse misst genauer
- **Kasse** (`pos/kc-haenger-messung.js`): vier Abschnitte je Wechsel, Artikelzahl, offene Bons und das letzte Ereignis davor. Langsame Wechsel (ab 300 ms) einzeln, höchstens 10 je Lebenszeichen;
  schnelle nur gezählt nach Dauer-Klassen. Das hält die Messung klein. Die Grafik zeigt die schnellen dann als Anzahl, nicht als einzelne Punkte.
  Die bisherigen Werte `g`/`gMax` bleiben unverändert, damit alt und neu vergleichbar sind.
- **Weg:** im vorhandenen Lebenszeichen, kein zusätzlicher Netzverkehr.
- **Mini-PC** (`manager-companion/kassen-statistik.js`): neue Tabelle für langsame Wechsel und eine Spalte für die Warteschlange. 90 Tage Aufbewahrung wie bisher.
- **Supabase** (für zu Hause): gleiche Tabelle mit eingeschalteter RLS (Regel 20), Schreiben und Lesen nur über die vorhandenen geprüften Wege.
- Nur Technik: keine Bons, Beträge, Artikel oder Namen.
- Reihenfolge beim Einspielen: Supabase, Mini-PC, Kasse, PC-Manager. Ältere Kassen zeigen „unbekannt“.

### Danach: die Bremse lösen (eigener Auftrag)
Naheliegend ist, alle Artikelbilder gleich nach dem Start im Hintergrund zu laden. Dann hängt der Wechsel nicht mehr am WLAN. Ob das nötig ist, zeigen die Werte aus Stufe 2.

## 7. Tests und Definition of Done

- [ ] Filter, Sortierung und leere Auswahl im Browser geprüft; Filter wirken auf Grafik, Begleitwerte, Ursachen und Tabelle gleich
- [ ] Fehlende Werte stehen als „unbekannt“ da, nie 0 oder grün
- [ ] Jede Ursachenregel mit einem Beispiel geprüft, auch „unbekannt“
- [ ] Bestehende Tests grün: `kasse-wechsel-messung`, `kasse-haenger-messung`, `kasse-wechsel-anzeige`, `kasse-statistik*`
- [ ] Stufe 2: Messung bremst die Kasse nicht (Vergleich mit und ohne), Fehler in der Messung stören keine Buchung
- [ ] Stand hochgezählt, keine Zusatzkosten, Rückweg beschrieben
- [ ] Mit einem echten Tablet am Stand gesehen

## 8. Entschieden (Betreiber, 31.12.2026)

1. **Beide Stufen bauen.**
2. **Die Kasse darf die Warengruppe mitschreiben** (nur den Namen, ohne Person oder Verkauf).
3. **Ort:** eigenes Register oben im Dashboard, „⏱️ Warengruppen-Wechsel“. Das ersetzt den oben genannten Platz im Live-Monitor; die Tabelle „Bedienung am Tablet“ dort bleibt unverändert.
4. **An der laufenden Kasse nichts verändern, nichts blockieren, sie nicht langsamer machen.** Vergleich r201 gegen r202: kein messbarer Unterschied.

Was gebaut wurde, Regeln für die Ursachen und Rückweg: `WARENGRUPPEN_WECHSEL_ANALYSE.md` im Repo Kasse.
