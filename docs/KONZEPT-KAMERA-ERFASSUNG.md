# Konzept: Kamera-Erfassung an der Theke

Status: **Konzept / Entscheidungsvorlage** · Stand 2026-12-14 · Betrifft: KC Bilderkasse (Erfassung), KICC (Überwachung)

## 1. Ausgangslage

Die Erfassung über Finger-Barcode-Reader hat sich nicht bewährt: Die Mitglieder nutzen ihn nicht.
Idee: Eine Kamera über der Theke erkennt, welche Artikel abgelegt sind, und legt sie automatisch in den Warenkorb der Bilderkasse.

Ziel: **Kein Gerät mehr in der Hand der Mitglieder.** Artikel hinlegen → Warenkorb füllt sich → bestätigen.

## 2. Ehrliche Einschätzung vorab

Kamera-Erfassung ist machbar, aber die Art der Erkennung entscheidet über Erfolg oder Frust:

| Verfahren | Wie | Zuverlässigkeit | Aufwand |
|---|---|---|---|
| **A. Reine Bilderkennung (KI)** | Kamera erkennt den Artikel am Aussehen | Gut bei klar unterschiedlichen Verpackungen. **Schlecht** bei gleichen Dosen/Tüten mit nur anderem Etikett, bei Stapeln, Verdeckung durch Hände, wechselndem Licht | Hoch: eigene Trainingsfotos je Artikel, Nachtraining bei jedem neuen Artikel |
| **B. Kamera liest Markierung** | Jeder Artikel trägt oben einen großen Code (AprilTag/QR, ca. 3–4 cm). Die Kamera liest **alle Codes im Bild gleichzeitig** | Sehr hoch (> 99 % erreichbar), unabhängig vom Aussehen | Gering: Etikett drucken, einmal einrichten |
| **C. Kombination B + A** | Code ist führend, Bilderkennung prüft nur auf Plausibilität („Code sagt Artikel X, sieht aber aus wie Y“) | Am höchsten | Mittel, in Stufe 2 |

**Empfehlung: mit B starten, A nur als spätere Ergänzung.** Für das Mitglied fühlt sich B genauso an wie „die Kamera erkennt es“ – es muss nichts scannen, nur hinlegen.

Ergänzend sinnvoll: eine **Waage in der Ablagezone**. Sie prüft, ob das erkannte Gesamtgewicht passt (fehlt ein Artikel, liegt einer doppelt?). Wird lose Ware abgewogen, liefert sie ohnehin den Wert.

## 3. Ablauf an der Theke

1. Auf der Theke ist eine **markierte Ablagezone** (Matte, ca. 40 × 30 cm). Nur was dort liegt, zählt.
2. Artikel werden in die Zone gelegt (Etikett nach oben).
3. Die Kamera erkennt die Artikel; nach ca. 1 s ruhigem Bild erscheinen sie in der Bilderkasse als **Vorschlag** (z. B. gelb markiert).
4. Wird ein Artikel entfernt, verschwindet er wieder aus dem Vorschlag.
5. Mitglied oder Thekenpersonal prüft und tippt **„Bestätigen“** → erst jetzt wird gebucht.
6. Nicht erkannte Gegenstände: Hinweis „1 Gegenstand nicht erkannt – bitte manuell wählen“. Manuelles Antippen in der Bilderkasse bleibt **immer** möglich.

Grundsatz: **Die Kamera schlägt vor, ein Mensch bestätigt.** Es wird nie ohne Bestätigung gebucht.

Die Kamera identifiziert **keine Mitglieder**. Die Mitgliedsanmeldung bleibt wie bisher. Gesichtserkennung ist ausdrücklich ausgeschlossen.

## 4. Architektur

```
[Kamera über Theke] --USB/RTSP--> [Lokaler Erkennungsdienst auf Kassen-PC / Mini-PC]
                                         |  nur Ergebnis: {artikelId, menge, sicherheit}
                                         v
                              [KC Bilderkasse: Warenkorb-Vorschlag] --Bestätigen--> Buchung (Supabase)
                                         |
                       Heartbeat (technisch) v
                                      [KICC]
```

- **Alles läuft lokal** an der Theke. Kein Cloud-Dienst, keine Bilder verlassen den Rechner.
- Der Erkennungsdienst schickt der Bilderkasse **nur Artikel-IDs**, keine Bilder (lokaler WebSocket).
- **Adapter-Prinzip** (Entwicklervertrag Regel 4/18): In der Bilderkasse gibt es eine Schnittstelle „Erfassungsquelle“ mit austauschbaren Adaptern:
  - `touch` (bestehend, manuell)
  - `barcode-hand` (bestehend, Finger-Reader – bleibt erhalten, Regel 1)
  - `kamera-marker` (neu, Verfahren B)
  - `kamera-vision` (später, Verfahren A)
  - `waage` (optional, Plausibilität)
  Jeder Adapter meldet seine Fähigkeiten (Capabilities) und welche Artikel er erkennt. Welche Adapter an welcher Theke aktiv sind, wird konfiguriert, nicht hart codiert.
- **Kein Single Point of Failure** (Regel 12): Fällt Kamera oder Dienst aus, arbeitet die Bilderkasse per Touch normal weiter. Die Kasse zeigt dann „Kamera-Erfassung nicht verfügbar“.
- **KICC** überwacht den Kamera-Knoten als Gerät: Heartbeat, Bildalter, Bildrate, Erkennungsquote. Kein Signal = **UNKNOWN** (nie OK), veraltete Werte werden markiert (Regel 11). KICC erhält nur technische Zustände, keine Bilder und keine Kassendaten.

## 5. Technik (kostenfrei, Open Source)

Software (Zero-Cost-Check, Regel 6 – keine kostenpflichtigen APIs):

| Zweck | Kandidat | Lizenz |
|---|---|---|
| Kamerabild, Bildverarbeitung | OpenCV | Apache-2.0 |
| Marker lesen (Verfahren B) | AprilTag 3 (oder OpenCV ArUco) | BSD-2 / Apache-2.0 |
| QR-Alternative | ZXing-C++ | Apache-2.0 |
| Bilderkennung (Verfahren A, später) | YOLOX oder RT-DETR, Ausführung mit ONNX Runtime | Apache-2.0 / MIT |

Hinweis: Die verbreitete „Ultralytics YOLO“-Familie steht unter **AGPL-3.0** bzw. kommerzieller Lizenz – vor Einsatz rechtlich prüfen oder Apache-lizenzierte Alternative nehmen.

Hardware (einmalig, grobe Richtwerte):

| Teil | Hinweis | ca. Kosten |
|---|---|---|
| Kamera | USB-UVC, 4K (oder min. 1080p bei kleiner Zone), feste Brennweite, **ohne Cloud-Zwang** | 80–150 € |
| Beleuchtung | LED-Flächenleuchte, blendfrei, direkt neben der Kamera – **wichtigster Faktor für Zuverlässigkeit** | 30–60 € |
| Halterung | Deckenarm / Galgen, ca. 80–120 cm über der Zone | 20–50 € |
| Rechner | Vorhandener Kassen-PC reicht für Verfahren B; für A ggf. Mini-PC | 0–300 € |
| Etiketten | Vorhandener Etikettendrucker, wetter-/abriebfest | laufend gering |
| Waage (optional) | mit USB/seriell-Schnittstelle | 60–200 € |

## 6. Datenschutz

Eine Kamera an der Theke erfasst zwangsläufig Hände und ggf. Personen. Deshalb:

- **Bildausschnitt nur Ablagezone** (Kamera senkrecht nach unten, alles außerhalb wird softwareseitig geschwärzt).
- **Keine Speicherung** von Bildern oder Video im Betrieb. Verarbeitung nur im Arbeitsspeicher, nur Erkennungsergebnis wird weitergegeben.
- **Keine Gesichtserkennung, keine Personenerkennung.**
- Hinweisschild an der Theke (Art. 13 DSGVO), Eintrag ins Verarbeitungsverzeichnis, Prüfung ob eine Datenschutz-Folgenabschätzung nötig ist – mit dem Vorstand / Datenschutzbeauftragten klären.
- Trainingsfotos (nur für Verfahren A) werden gezielt **ohne Personen** aufgenommen (nur Artikel auf leerer Matte).
- Keine Zugangsdaten oder Schlüssel im Browsercode (Regel 15).

## 7. Stufenplan

| Stufe | Inhalt | Dauer (grob) | Ergebnis |
|---|---|---|---|
| **0 – Machbarkeitstest** | Handy/Webcam über die Theke, 10 Artikel mit Testetiketten, Prototyp-Skript | 1–2 Wochen | Erkennungsquote, Lichtprobleme, Etikettgröße bekannt |
| **1 – Pilot Verfahren B** | Feste Kamera + Licht, Adapter `kamera-marker` in Bilderkasse (Vorschlag + Bestätigen), KICC-Heartbeat | 3–4 Wochen | Eine Theke im Echtbetrieb, Touch als Rückfall |
| **2 – Ausbau** | Waage-Plausibilität, ggf. Bilderkennung als Gegenprüfung, weitere Theken | nach Pilot | Entscheidung anhand Pilotzahlen |

Abnahmekriterien Pilot (Vorschlag):
- ≥ 99 % korrekte Warenkörbe ohne manuelle Korrektur
- Erfassung ≤ 2 s nach Ablegen
- Keine Fehlbuchung (dank Bestätigung)
- Kassenbetrieb bei Kameraausfall ohne Unterbrechung
- Rückmeldung Mitglieder/Thekenpersonal positiv

## 8. Feature-IDs (Vorschlag)

| ID | Inhalt | Repo |
|---|---|---|
| KICC-F-118 | Kamera-Erfassungsknoten als überwachtes Gerät (Heartbeat, Bildalter, Erkennungsquote, UNKNOWN/veraltet) | KICC |
| KASSE-KAM-01 | Erfassungsquellen-Schnittstelle + Adapter-Registry | Bilderkasse |
| KASSE-KAM-02 | Adapter `kamera-marker` mit Warenkorb-Vorschlag und Bestätigen | Bilderkasse |
| KASSE-KAM-03 | Etikettendruck mit Artikelcode aus Artikelstamm | Bilderkasse |
| KASSE-KAM-04 | Adapter `waage` (Plausibilität) | Bilderkasse |

Jede ID erhält bei Umsetzung Tests und Definition-of-Done (Regel 7). Die Präfixe der Bilderkasse sind Platzhalter, bis dort das Schema feststeht.

## 9. Günstige Alternative zum Vergleich

Falls die Mitglieder vor allem das **Halten eines Geräts** gestört hat: Ein fest montierter **Präsentationsscanner** (wie an Selbstbedienungskassen, ca. 80–150 €) liest die vorhandenen Barcodes, wenn der Artikel kurz darunter gehalten wird. Kein Gerät in der Hand, keine Software-Neuentwicklung, sofort einsetzbar. Lohnt sich als Vergleich in Stufe 0.

## 10. Offene Fragen

1. Warum genau wurde der Finger-Reader abgelehnt? (Hygiene, Umständlichkeit, Technik-Scheu, Geschwindigkeit?)
2. Wie viele verschiedene Artikel gibt es, und sehen sich Verpackungen ähnlich (gleiche Dosen/Tüten)? → Entscheidet, ob Verfahren A überhaupt infrage kommt.
3. Sind die Artikel vorverpackt mit festem Inhalt, oder wird an der Theke abgewogen?
4. Wer legt die Artikel hin – Mitglied oder Thekenpersonal?
5. Wie viele Theken/Kassenplätze sollen ausgestattet werden?
6. Läuft die Bilderkasse an der Theke auf einem PC (USB-Kamera möglich) oder auf einem Tablet?
