# Konzept: Kamera-Erfassung an der Theke

Status: **Konzept / Entscheidungsvorlage** · Stand 2026-12-14 (Rev. 4) · Betrifft: KC Bilderkasse (Erfassung), KICC (Überwachung)

## 1. Ausgangslage

- Bisher: Ring-/Finger-Barcode-Reader. Die Barcode-Etiketten hingen **am Kessel oder an der Wand**, nicht am Artikel. Der Reader wurde nicht angenommen.
- Artikel:
  - **Getränke**: verschiedene Sorten, alle in **gleichen Gläsern**, nur an der **Farbe** unterscheidbar.
  - **Essen**: z. B. Grünkohl mit / ohne Wurst, Sauerkraut mit / ohne Wurst – auf gleichen Tellern bzw. Schalen.
  - **An keinem Artikel ist ein Code**, und es soll auch keiner angebracht werden müssen.
- Idee: Kamera über der Theke erkennt, was ausgegeben wird, und legt es automatisch in den Warenkorb der Bilderkasse.

Ziel: **Kein Gerät in der Hand, nichts scannen.** Glas/Teller hinstellen → Warenkorb füllt sich → bestätigen.

### 1.1 Erkenntnis aus der Rückmeldung (Rev. 4)

Grund für die Ablehnung des Ring-Scanners: **zu klobig und unhandlich am Finger.** Die Thekenkräfte möchten **lieber auf dem Touchscreen antippen**.

Folgerung für die Priorität:
1. **Zuerst die Touch-Bedienung der Bilderkasse an der Ausgabe optimieren** (Abschnitt 1.2). Das ist das, was die Nutzer selbst wollen, kostet fast nichts und ist sofort einsetzbar.
2. Die Kamera-Erfassung (Abschnitte 2–8) ist erst sinnvoll, wenn es darüber hinaus ein konkretes Problem gibt, z. B. zu langsam bei Andrang, vergessene Buchungen oder häufige Falschbuchungen. Bis dahin bleibt sie als Ausbauoption beschrieben.

### 1.2 Touch-Optimierung an der Ausgabe (Empfehlung Stufe 0)

- **Großer Touchscreen direkt an der Ausgabe**, in Griffhöhe, so dass beim Hinstellen getippt werden kann, ohne Weg.
- **Eine Taste je Artikel inkl. Variante**: „Grünkohl mit Wurst“ und „Grünkohl ohne Wurst“ als eigene große Bildtasten statt Untermenü – ein Tipp pro Artikel.
- **Feste Anordnung nach Theke**: Getränke links, Essen rechts, Reihenfolge wie die Kessel stehen. Tasten in der Getränkefarbe (Eierpunsch gelb, Glühwein rot, Kinderpunsch mit deutlichem „alkoholfrei“-Kennzeichen).
- **Mehrfach tippen = Menge** („3× Glühwein“ durch dreimal tippen), sichtbarer Zähler auf der Taste, Minus-Taste daneben.
- **Bedienbar mit nassen/fettigen Fingern und Handschuhen** (kapazitiver Bildschirm mit Handschuhmodus oder Stifte an der Kette); abwischbare Schutzfolie.
- **Großer „Fertig“-Knopf**, Warenkorb immer sichtbar.
- Diese Punkte betreffen die Ausgabe-Ansicht der Bilderkasse und werden dort als eigene Feature-IDs geführt.

## 2. Einschätzung

Ohne Codes bleibt nur **Bilderkennung am Aussehen**. Das ist für diese Artikel grundsätzlich machbar – Farbe und Inhalt von oben gesehen sind gut auswertbar –, hat aber klare Grenzen:

| Unterscheidung | Erwartung | Risiko |
|---|---|---|
| Grünkohl ↔ Sauerkraut | **Sehr gut** (dunkelgrün ↔ hellgelb) | gering |
| mit Wurst ↔ ohne Wurst | **Gut**, solange die Wurst **sichtbar obenauf** liegt | Wurst unter Kohl verdeckt, Teller halb verdeckt durch Hand |
| Getränke mit deutlich anderer Farbe (z. B. rot ↔ gelb ↔ braun) | **Gut** | Licht, Spiegelung, Dampf |
| Getränke mit **ähnlicher** Farbe (z. B. zwei rote Sorten) | **Unsicher bis unmöglich** | Verwechslung |
| Mehrere gleiche Gläser nebeneinander zählen | Gut | Gläser berühren/verdecken sich |

**Folgerung:** Die Kamera wird als **Vorschlag mit Bestätigung** gebaut, nie als automatische Buchung. Wo zwei Artikel optisch zu ähnlich sind, braucht es ein kleines **Hilfsmerkmal** (Abschnitt 3.3) – sonst kann keine Kamera sie sicher trennen.

## 3. Lösung

### 3.1 Ablauf an der Theke

1. Auf der Theke ist eine **markierte Ausgabezone** (helle, einfarbige Matte, ca. 50 × 35 cm).
2. Die Thekenkraft stellt Gläser/Teller dort ab, bevor sie übergeben werden.
3. Nach ca. 1 s ruhigem Bild erscheinen die erkannten Artikel in der Bilderkasse als **Vorschlag** (gelb markiert), mit Anzahl.
4. Unsichere Erkennung wird angezeigt („Glühwein oder Kinderpunsch?“ → zwei große Tasten zur Auswahl) statt geraten.
5. **„Bestätigen“** tippen → erst jetzt wird gebucht. Korrektur jederzeit per Antippen der Bilderkasse.

Grundsatz: **Die Kamera schlägt vor, ein Mensch bestätigt.** Die Bilderkasse funktioniert ohne Kamera unverändert weiter.

### 3.2 Erkennung

Zwei Schritte, beide lokal:

1. **Finden**: Wo stehen Gläser und Teller in der Zone? (Objekterkennung, trainiert auf „Glas“, „Teller“, „Schale“.)
2. **Bestimmen**: Was ist drin? Für jedes gefundene Gefäß wird nur die Innenfläche ausgewertet:
   - Getränke: Farbe der Flüssigkeitsoberfläche (Farbwert unter fester Beleuchtung, gegen Weißabgleich-Referenz auf der Matte).
   - Essen: kleiner Bildklassifikator „Grünkohl / Grünkohl+Wurst / Sauerkraut / Sauerkraut+Wurst / …“.

Jedes Ergebnis hat eine **Sicherheit**. Unter einer einstellbaren Schwelle → Rückfrage statt Vorschlag.

Training: Pro Artikel ca. 100–200 Fotos **auf der Matte, ohne Personen**, bei der ersten Veranstaltung aufgenommen. Neue Artikel (neue Sorte) brauchen neue Fotos – die Bilderkasse bekommt dafür einen einfachen **Anlernmodus** („Artikel wählen → 30 Fotos aufnehmen“).

### 3.3 Hilfsmerkmale für nicht unterscheidbare Artikel

Nur dort, wo der Test (Stufe 0) zeigt, dass Artikel optisch zu ähnlich sind:

| Problem | Hilfsmerkmal (günstig, nichts am Artikel kleben) |
|---|---|
| Zwei Getränke gleicher Farbe | farbiger **Glasmarker-Ring** (Silikon, wiederverwendbar) oder farbiger **Untersetzer** für eine der Sorten |
| Wurst nicht sicher sichtbar | Arbeitsregel „Wurst obenauf“ **oder** Variante mit Wurst auf Teller mit **farbigem Rand** / anderer Schalenfarbe |
| Alkoholisch ↔ alkoholfrei gleicher Farbe | zwingend Hilfsmerkmal (Verwechslung hier nicht akzeptabel), z. B. andere Tassen-/Glasform für alkoholfrei |

Das ist die eigentliche Stellschraube: Mit einem einzigen unterscheidbaren Merkmal pro Artikel wird die Erkennung von „unsicher“ zu „zuverlässig“.

### 3.4 Getränkesortiment (Stand 2026-12-14)

| Getränk | Aussehen von oben | Erkennung | Maßnahme |
|---|---|---|---|
| Eierpunsch | gelb, deckend/cremig | gut | keine |
| Glühwein rot | dunkelrot, klar | **nicht trennbar von Kinderpunsch** | Kinderpunsch bekommt Merkmal |
| Kinderpunsch (alkoholfrei) | rot, klar | **nicht trennbar von Glühwein rot** | **eigenes Gefäß** (s. u.) |
| Glühwein weiß | hellgelb/golden, **klar** | im Fototest prüfen | ggf. Muster-Matte (s. u.) |
| Apfelpunsch naturtrüb | hellgelb/bernstein, **trüb** | im Fototest prüfen | ggf. Muster-Matte (s. u.) |

**Merkmal für Kinderpunsch – Empfehlung: eigene Tasse statt Glas**, farbig (z. B. grün oder blau) und mit Henkel.
- Von oben eindeutig: andere Randfarbe, andere Form, Henkel sichtbar.
- Kein zusätzlicher Handgriff und nichts, das verloren geht (anders als Glasmarker-Ringe oder Untersetzer).
- Spülmaschinenfest, Kosten ca. 2–4 € je Tasse.
- Nutzen über die Kasse hinaus: Auch das Thekenpersonal und Eltern sehen sofort, welches Getränk **alkoholfrei** ist – das senkt das Risiko, dass ein Kind versehentlich Glühwein bekommt (Jugendschutz).
- Warum das alkoholfreie Getränk markieren und nicht den Glühwein: Es ist das schutzbedürftige Getränk, und es wird in kleinerer Menge ausgegeben (weniger Tassen nötig).

Erkennungsregel: Tasse mit Merkmal + rot → Kinderpunsch. Glas + rot → Glühwein rot. Rotes Getränk in falschem Gefäß oder unklar → Rückfrage in der Kasse.

Rückfall, falls keine eigenen Tassen gewünscht: farbiger Silikon-Glasmarker **oben am Rand** (von oben sichtbar) für Kinderpunsch.

**Glühwein weiß ↔ Apfelpunsch:** Farbton ähnlich, Unterschied ist klar ↔ trüb. Idee für den Fototest: Matte unter der Zone mit **feinem Raster/Muster**. Durch klaren Glühwein scheint das Muster durch, durch naturtrüben Apfelpunsch nicht. Reicht das nicht, bekommt auch eines dieser beiden ein Gefäßmerkmal.

## 4. Architektur

```
[Kamera über Ausgabezone] --USB--> [Lokaler Erkennungsdienst auf Kassen-PC / Mini-PC]
                                        |  nur Ergebnis: {artikelId, menge, sicherheit}
                                        v
                             [KC Bilderkasse: Warenkorb-Vorschlag] --Bestätigen--> Buchung
                                        |
                      Heartbeat (technisch) v
                                     [KICC]
```

- **Alles läuft lokal**. Kein Cloud-Dienst, keine Bilder verlassen den Rechner. Der Dienst gibt nur Artikel-IDs weiter (lokaler WebSocket).
- **Adapter-Prinzip** (Entwicklervertrag Regel 4/18): Schnittstelle „Erfassungsquelle“ in der Bilderkasse mit austauschbaren Adaptern:
  - `touch` (bestehend)
  - `barcode-ring` (bestehend – bleibt erhalten, Regel 1)
  - `kamera-vision` (neu)
  - `waage` (optional, später)
  Zuordnung „Erkennungsklasse → Artikel“ kommt aus dem Artikelstamm, nicht aus dem Code.
- **Kein Single Point of Failure** (Regel 12): Fällt Kamera oder Dienst aus, läuft die Kasse per Touch weiter, Hinweis „Kamera-Erfassung nicht verfügbar“.
- **KICC** überwacht den Kamera-Knoten als Gerät: Heartbeat, Bildalter, Bildrate, Anteil unsicherer Erkennungen. Kein Signal = **UNKNOWN** (nie OK), veraltete Werte markiert (Regel 11). KICC erhält keine Bilder und keine Kassendaten.

## 5. Technik

Software (Zero-Cost-Check, Regel 6):

| Zweck | Kandidat | Lizenz |
|---|---|---|
| Kamerabild, Farbauswertung | OpenCV | Apache-2.0 |
| Gefäße finden | YOLOX oder RT-DETR, Ausführung mit ONNX Runtime | Apache-2.0 / MIT |
| Inhalt klassifizieren | kleines MobileNet/EfficientNet-Modell, ONNX Runtime | Apache-2.0 |
| Training | PyTorch (einmalig auf normalem PC, keine GPU zwingend bei kleinen Modellen) | BSD |

Hinweis: „Ultralytics YOLO“ steht unter **AGPL-3.0** bzw. kommerzieller Lizenz – nicht ungeprüft verwenden.

Hardware (einmalig, Richtwerte):

| Teil | Hinweis | ca. Kosten |
|---|---|---|
| Kamera | USB-UVC, 1080p–4K, **manuell fixierbarer Weißabgleich und Belichtung** (wichtig für Farberkennung), ohne Cloud-Zwang | 60–150 € |
| Beleuchtung | blendfreie LED-Fläche, feste Farbtemperatur – **wichtigster Faktor** | 30–60 € |
| Halterung | Galgen ca. 80–100 cm über der Zone, **seitlich versetzt von Kesseln** (Dampf beschlägt sonst die Linse) | 20–50 € |
| Matte | hell, matt, einfarbig, mit Farbreferenzfeld | 10–20 € |
| Rechner | vorhandener Kassen-PC prüfen; sonst Mini-PC | 0–300 € |
| Hilfsmerkmale | Glasmarker-Ringe / farbige Untersetzer, nur falls nötig | 10–30 € |

## 6. Datenschutz

- Kamera senkrecht nach unten, **Bildausschnitt nur Ausgabezone**, alles außerhalb softwareseitig geschwärzt.
- **Keine Speicherung** von Bildern/Video im Betrieb, nur das Erkennungsergebnis.
- **Keine Gesichts- oder Personenerkennung.** Die Kamera identifiziert niemanden.
- Trainings- und Anlernfotos nur von Artikeln auf leerer Matte, ohne Personen.
- Hinweisschild (Art. 13 DSGVO), Verarbeitungsverzeichnis, Bedarf einer Datenschutz-Folgenabschätzung mit Vorstand/Datenschutzbeauftragtem klären.

## 7. Stufenplan

| Stufe | Inhalt | Dauer | Ergebnis |
|---|---|---|---|
| **0 – Fototest** | Handy/Webcam fest über einer Matte, alle Artikel je ~50× fotografieren (auch mehrere nebeneinander, mit Hand im Bild), einfacher Prototyp | 1–2 Wochen | Welche Artikel sicher unterscheidbar sind, wo Hilfsmerkmale nötig sind |
| **1 – Pilot** | Feste Kamera + Licht + Matte, Adapter `kamera-vision` mit Vorschlag/Rückfrage/Bestätigen, Anlernmodus, KICC-Heartbeat | 4–6 Wochen | Eine Theke im Echtbetrieb, Touch als Rückfall |
| **2 – Ausbau** | weitere Theken, ggf. Waage | nach Pilot | Entscheidung anhand Pilotzahlen |

Abnahmekriterien Pilot:
- ≥ 95 % der Artikel ohne Korrektur richtig vorgeschlagen, Rest per Rückfrage aufgelöst
- **0 Fehlbuchungen** (Bestätigung)
- Vorschlag ≤ 2 s nach Abstellen
- Kasse läuft bei Kameraausfall ohne Unterbrechung weiter
- Thekenpersonal empfindet es als schneller als Antippen

## 8. Feature-IDs (Vorschlag)

| ID | Inhalt | Repo |
|---|---|---|
| KICC-F-118 | Kamera-Erfassungsknoten als überwachtes Gerät | KICC |
| KASSE-KAM-01 | Erfassungsquellen-Schnittstelle + Adapter-Registry | Bilderkasse |
| KASSE-KAM-02 | Adapter `kamera-vision` mit Vorschlag, Rückfrage, Bestätigen | Bilderkasse |
| KASSE-KAM-03 | Anlernmodus (Fotos je Artikel, Zuordnung Klasse → Artikel) | Bilderkasse |
| KASSE-KAM-04 | Adapter `waage` (optional) | Bilderkasse |

Bilderkassen-Präfixe sind Platzhalter. Jede ID erhält bei Umsetzung Tests und Definition-of-Done (Regel 7).

## 9. Alternativen zum Vergleich

| Alternative | Pro | Contra |
|---|---|---|
| **Große Bildtasten in der Bilderkasse** (vorhanden), ggf. auf großem Touchscreen direkt an der Ausgabe | keine neue Technik, sofort | Thekenkraft muss tippen (hat ggf. Hände voll) |
| **Fußtaster / Tastenleiste** pro Kessel (USB-Tastatur-Emulation) | Hände frei, sehr robust, billig (< 50 €) | ein Taster je Artikel, Einbau am Kessel |
| **Spracheingabe lokal** („zwei Glühwein, einmal Grünkohl mit Wurst“), z. B. Vosk/Whisper | Hände frei | laute Umgebung, Fehlerquote |
| **Kamera am Kessel statt an der Theke** (erkennt, an welchem Kessel ausgeschenkt wird) | Getränkefarbe egal, Kessel = Artikel | eine Kamera/Zone je Kessel, mit/ohne Wurst nicht erkennbar |

## 10. Offene Fragen

1. ~~Welche Getränke, welche ähnlich?~~ Geklärt, siehe 3.4. Offen: Tasse oder Glasmarker für Kinderpunsch?
2. Wer bedient – Mitglieder als Thekenkräfte? Was genau hat am Ring-Scanner gestört (Hygiene, Tempo, Ring tragen, Weg zur Wand)?
3. Werden Glas/Teller vor der Übergabe ohnehin auf der Theke abgestellt, oder direkt über die Theke gereicht?
4. Wie viele Ausgabestellen/Theken? Drinnen oder draußen (Licht)?
5. Läuft die Bilderkasse dort auf PC oder Tablet?
