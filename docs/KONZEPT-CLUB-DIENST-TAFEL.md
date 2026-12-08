# Konzept: Anwesenheitstafel „Wer ist am Stand?“ (Club-App)

Feature-ID: **KC-CLUB-DIENST-TAFEL** · Stand 07.12.2026 · Stufe: **gebaut, Club-App 4.27.0** (eingespielt 07.12.2026 auf Wunsch Hansi „sofort“)
Ziel-Repository: `Sire65/KC-Clubapp` (aktuell 4.26.0). Dieses Dokument liegt nur zur Abstimmung im KICC.

## 1. Worum geht es?

Eine Tafel in der Club-App, die auf einen Blick zeigt, **wer gerade am Stand im Dienst ist**:

- Wer sich angemeldet (eingestempelt) hat, ist **grün**.
- Abgleich mit dem **Dienstplan**: Wer fehlt, wer ist früh, wer ist über der Zeit.
- Pro Person ein **Zeitbalken**, der während des Dienstes langsam abläuft: **grün → gelb → rot**.
- Dazu ein **Lämpchen (LED)** in denselben drei Farben.
- **LED grau**, wenn die Person abwesend ist.
- **Komplett rot** (Balken und LED), wenn die geplante Zeit abgelaufen ist und die Person immer noch da ist (Überzeit).
- Ein **Laufbalken bis zur nächsten Ankunft**: Wie lange dauert es noch, bis der Nächste laut Plan kommt (Ablöse)?
- Sichtbar, **wie** jemand da ist: über die **Stechuhr** (QR an der Kasse), über **„Dienst anmelden“ in der App** oder **nur laut Dienstplan** (nicht gestempelt).

## 2. Was es schon gibt (darauf bauen wir auf, kein zweiter Kern)

| Baustein | Wo | Nutzen für die Tafel |
|---|---|---|
| Stempelbuch `kc_dp_stempel` (Kommen/Gehen, `quelle` = `kasse` / `app` / `planer`, `vor_ort`, `spontan`, `grund`) | Migration `20261022_kc_club_v2590_dienst_stempel.sql` | Die Einloggzeiten. `quelle` unterscheidet Stechuhr und App. |
| Kassen-Stechuhr meldet ins selbe Buch (`kc_dp_stempel_kasse_melden`, `kasse_event_id`) | seit 18.11.2026 | Stechuhr-Buchungen sind schon drin. |
| Dienstplan `kc_dp_plan_published` (`work_date`, `start_time`, `end_time`, `break_minutes`, `area`, `zone`) | DP2 | Soll-Zeiten für den Abgleich. |
| Server-Regeln `dsStand`, `dsDienstJetzt`, `dsPaare` | `supabase/functions/kc-club/dienst-stempel.js` | Wer ist angemeldet, welcher Dienst gehört dazu. |
| Admin-Aktion **`dienst_heute`** (heute: Ampel rot/gelb/grün/grau je Person) | `kc-club/index.ts` | **Fast die ganze Datengrundlage** – wird erweitert statt neu gebaut. |
| Diensttausch (`dtPlanZeilen` / `dtUebergaben`) | `kc-club/index.ts` | Getauschte Dienste stehen richtig auf der Tafel. |
| Freigabe-System `frei("…")` | App | Erst nur Admin, später weiter. |

Wichtig: Die vorhandene **„📋 Anwesenheitstafel“** bei 👥 Mitglieder (KC-CLUB-ANWESENHEIT) zeigt nur, wer **online in der App** ist. Sie bleibt unverändert. Die neue Tafel heißt deshalb **„🧑‍🍳 Wer ist am Stand?“**, damit es keine Verwechslung gibt.

## 3. So sieht die Tafel aus

```
🧑‍🍳 Wer ist am Stand?                    Sa 12.12. · Stand 14:32 (vor 1 Min.) 🔄
───────────────────────────────────────────────────────────────────────────
● Anne        ⏱️ Stechuhr   seit 12:58  Plan 13–17   [██████████░░░░░] grün   noch 2 Std. 28
● Klaus       📱 App 📍     seit 13:10  Plan 13–15   [██░░░░░░░░░░░░░] rot    noch 28 Min.  (+10 Min. später)
● Hansi       ⏱️ Stechuhr   seit 10:00  Plan 10–14   [███████████████] ROT    +32 Min. über der Zeit
◌ Wilfried    🗓️ nur Plan   –           Plan 14–18   [┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄] nicht gestempelt
● Maria       ✋ spontan    seit 14:05  ohne Plan    [               ] ohne Balken
❗ Peter       fehlt         –           Plan 14–18   seit 14:00 erwartet (32 Min.)
───────────────────────────────────────────────────────────────────────────
⏳ Als Nächstes kommt:
○ Sabine      Plan 15–19    [████████░░░░░░░] noch 28 Min.   löst Klaus ab
○ Tom         Plan 16–20    [██░░░░░░░░░░░░░] noch 1 Std. 28
▸ Schon gegangen (3)
```

### 3.1 Zeilen-Arten (Reihenfolge von oben nach unten)

| Art | LED | Balken | Wann |
|---|---|---|---|
| **Über der Zeit** | 🔴 rot, blinkt langsam | **komplett rot** | gestempelt, Dienstende vorbei, noch kein Gehen |
| **Fehlt** | ❗ grau + Warnzeichen | kein Balken | Plan begonnen + 15 Min., kein Kommen (wie heutige Ampel „rot“) |
| **Anwesend** | 🟢 / 🟡 / 🔴 nach Restzeit | läuft ab | gestempelt (Stechuhr oder App) |
| **Spontan** | 🟢 | kein Balken (kein Plan) | Kommen mit `spontan = true` |
| **Nur laut Plan** | ◌ grau, hohl | gestrichelt, **nie grün** | Dienst läuft, aber keine Buchung – nicht bestätigt |
| **Kommt noch** | ○ grau | Ankunfts-Balken (siehe 3.6) | nächste Dienstbeginne heute, immer sichtbar |
| **Gegangen** | – | – | heute Kommen + Gehen vorhanden (eingeklappt, mit Zeiten) |

Regel aus dem KC-Vertrag (Punkt 11): **„Nur laut Plan“ ist nie grün.** Wer nicht gestempelt hat, gilt als *unbestätigt*, nicht als anwesend.

### 3.2 Herkunft (wie ist jemand gekommen?)

| Symbol | Quelle in `kc_dp_stempel.quelle` | Bedeutung |
|---|---|---|
| ⏱️ **Stechuhr** | `kasse` | QR-Stechuhr an der Kasse – zuverlässigste Quelle |
| 📱 **App** | `app` | „Dienst anmelden“ in der Club-App; 📍 dazu, wenn `vor_ort = true` (300-m-Prüfung), ❔ wenn nicht geprüft |
| ✍️ **Nachgetragen** | `planer` oder `nachgetragen = true` | vom Admin/Planer nachgetragen |
| 🗓️ **nur Plan** | keine Buchung | steht im Dienstplan, hat sich nicht angemeldet |

Kommen und Gehen können verschiedene Quellen haben (z. B. Kommen per Stechuhr, Gehen per App) – angezeigt wird die Quelle des **Kommens**, im Detail beide.

### 3.3 Zeitbalken und LED

Der Balken zeigt die **verbleibende Dienstzeit** laut Plan (Beginn bis Ende des geplanten Dienstes). Er wird **in der App selbst** jede Minute neu gezeichnet – ohne neue Abfrage an die Datenbank.

| Restzeit | Farbe Balken + LED |
|---|---|
| mehr als 50 % übrig | 🟢 grün |
| 50 % bis 20 % übrig | 🟡 gelb |
| weniger als 20 % übrig | 🔴 rot |
| Dienstende vorbei, noch da | 🔴 **komplett rot**, LED blinkt langsam, Text „+32 Min. über der Zeit“ |
| vor Dienstbeginn gestempelt | 🟢 voller Balken, Text „früh da, Dienst ab 13:00“ |

Die Farbe geht **fließend** über (Farbverlauf), damit man das Ablaufen sieht. Grenzen 50 % / 20 % – **so entschieden (Hansi, 07.12.2026)**.

**LED-Regel (Hansi, 07.12.2026):** anwesend → LED in Balkenfarbe (grün/gelb/rot) · abwesend → **grau** · über der geplanten Zeit → **rot** (dauerhaft, blinkt langsam).

Der Balken ist **reine Uhr-Rechnung**, keine Datenleitung. Er sagt nichts über „Verkehr“ aus (Vertrag Punkt 5).

### 3.4 Abgleich mit dem Dienstplan

Pro Zeile:
- **Kommen** gegenüber Plan: „pünktlich“ (±5 Min.), „+10 Min. später“, „−20 Min. früher“.
- **Ohne Plan** gestempelt → ✋ spontan (Planer bestätigt wie heute).
- **Diensttausch** wird berücksichtigt (`dtUebergaben`).
- **Mehrere Dienste** am Tag → der laufende bzw. nächste Dienst (`dsDienstJetzt`).
- Dienst über Mitternacht → wie heute über `dsDienstJetzt` (Kommen bis 24 Std. zurück).

### 3.5 Laufbalken „Wie lange noch, bis der Nächste kommt?“ (Wunsch Hansi, 07.12.2026)

Unter den Anwesenden steht der Block **„⏳ Als Nächstes kommt“** – die nächsten Dienstbeginne von heute (bis zu 3, Rest eingeklappt):

- Pro Person ein **Ankunfts-Balken**, der sich **füllt**, je näher der Dienstbeginn rückt (Zeitraum: die letzten 2 Std. vor Beginn; ist es weiter weg, nur Uhrzeit ohne Balken).
- Text „noch 28 Min.“, ab Beginn wechselt die Zeile nach oben: gestempelt → **Anwesend**, nicht gestempelt → **nur Plan**, nach 15 Min. → **fehlt**.
- **Ablöse:** Endet bei einer anwesenden Person der Dienst und beginnt im selben Bereich (`area`/`zone`) ein neuer, steht dort „löst Klaus ab“ – und bei Klaus im Balken „Ablöse: Sabine in 28 Min.“. Ohne passenden Bereich steht nur die Ankunftszeit.
- **Lücke:** Endet ein Dienst und kommt danach in diesem Bereich niemand mehr, zeigt die Tafel „⚠️ ab 17:00 niemand eingeplant“.
- Auch dieser Balken rechnet nur mit der Uhr der App – keine zusätzliche Abfrage.

### 3.6 Aktualität (Vertrag Punkt 11)

- Oben steht immer **„Stand 14:32 (vor 1 Min.)“**.
- Älter als 5 Min. → Hinweis **„⚠️ veraltet – 🔄 neu laden“**, LEDs werden blass.
- Kein Netz → letzte Daten bleiben sichtbar, deutlich als **veraltet** markiert.

## 4. Technik

### 4.1 Server (`kc-club/index.ts`)

- **Kein neuer Kern:** die vorhandene Aktion `dienst_heute` bekommt die fehlenden Felder:
  - `quelle` (Kommen/Gehen), `nachgetragen`, `spontan`, `vor_ort`
  - `planStart`, `planEnde`, `pause` des passenden Dienstes
  - `abweichungMin` beim Kommen
  - `art`: `ueberzeit` / `fehlt` / `anwesend` / `spontan` / `nur_plan` / `kommt` / `gegangen`
  - `stand` (Serverzeit der Abfrage)
- Die Einordnung `art` kommt als **reine Funktion** in `dienst-stempel.js`: `dsTafelZeile(stand, dienst, t)` → gleich prüfbar im Test.
- Die heutige Ampel (`rot/gelb/gruen/grau`) bleibt für die bisherige Admin-Ansicht erhalten (Vertrag Punkt 1).
- Neues Feld `naechste`: kommende Dienstbeginne heute (Person, Beginn, Bereich, `loestAb` = Person, deren Dienst im selben Bereich endet).
- **Wer darf sehen (Hansi, 07.12.2026): nur Admin, mit Freigabe für weitere Personen.** Wie bei `dienst_stempel_wer`: Konfig-Eintrag `dienst_tafel_wer` in `kc_club_konfig` (Personen und Gruppen anhaken), Admin-Aktionen `dienst_tafel_wer` / `dienst_tafel_wer_setzen`, Protokoll-Eintrag bei jeder Änderung. Freigegebene Personen bekommen eine schlanke Variante ohne `grund` und ohne Paare.

### 4.2 App

- Neues Blatt `teile/dienst-tafel.js` (wie `teile/istzeit.js`), Knopf bei 🗓️ Dienst und auf der Admin-Seite.
- Die Balken rechnet die App aus `planStart`/`planEnde` und der Uhr – **eine** Server-Abfrage beim Öffnen, danach höchstens **alle 2 Min.**, nur solange die Tafel offen und sichtbar ist.
- **Kein Realtime** auf `kc_dp_stempel` (`realtime_allowed = false` bleibt).
- Hilfe-Eintrag in `teile/hilfe.js`, Farben barrierearm (LED hat zusätzlich Symbol/Text, nicht nur Farbe).
- **Vollbild-Modus für ein Tablet am Stand (Hansi, 07.12.2026: ja):** Knopf ⛶ auf der Tafel → Vollbild (Fullscreen-API), große Schrift, Bildschirm bleibt an (Wake-Lock, wenn das Gerät es kann), dunkler Hintergrund. Beenden mit ✕ oder Zurück. Läuft das Tablet stundenlang, gilt weiter: Abfrage höchstens alle 2 Min., bei ausgeschaltetem Bildschirm keine.

### 4.3 Datenbank

- **Keine neue Tabelle, keine Migration nötig.** Alles steckt in `kc_dp_stempel` und `kc_dp_plan_published`.
- Datenschutz: Die Tafel zeigt nur Name, Uhrzeiten, Herkunft. **Kein Standort** (wird ohnehin nie gespeichert), **keine Gründe** für Nicht-Admins.

### 4.4 Kosten / Last

- Eine Abfrage beim Öffnen + höchstens alle 2 Min. bei offener Tafel. Kein Dauer-Abruf im Hintergrund.
- Keine kostenpflichtigen Dienste (Zero-Cost-Check).

## 5. Einführung

1. Freigabe `dienst_tafel` nur **Admin** → an einem Markttag ausprobieren.
2. Danach gibt der Admin einzelne Personen/Gruppen frei (`dienst_tafel_wer`).
3. Eingespielt zum nächsten Bündel-Termin (12:00 oder 23:50 Uhr), eine Version, ein CHANGELOG-Eintrag.

## 6. Tests und Definition of Done

`tests/dienst-tafel.test.mjs` (offline, in der CI):
- Stechuhr-Kommen → `anwesend`, Herkunft ⏱️
- App-Kommen mit `vor_ort` → 📱📍
- nur Plan, Dienst läuft, keine Buchung → `nur_plan`, **nie grün**
- Plan begonnen + 15 Min. ohne Buchung → `fehlt`
- Dienstende vorbei, kein Gehen → `ueberzeit`, Balken 100 % rot
- Farbgrenzen 50 % / 20 % genau an den Kanten
- spontan ohne Plan → kein Balken
- stornierte Buchungen zählen nicht
- Diensttausch: übernommener Dienst erscheint bei der neuen Person
- Daten älter als 5 Min. → `veraltet`
- abwesend → LED grau; Überzeit → LED rot
- Ankunfts-Balken: 2 Std. vor Beginn 0 %, bei Beginn 100 %, weiter weg kein Balken
- Ablöse nur im selben Bereich; Lücke ohne Nachfolger wird gemeldet
- nicht freigegebene Person bekommt keine Tafel; freigegebene ohne `grund`
- Vollbild: Abfrage-Takt bleibt 2 Min., bei verstecktem Bildschirm keine Abfrage
- `dienst_heute` liefert die alten Felder unverändert weiter

Fertig, wenn: Tests grün · Hilfe-Eintrag da · Version erhöht · CHANGELOG · am Handy und Tablet geprüft (hell/dunkel) · Admin hat es an einem Markttag gesehen.

## 7. Entscheidungen Hansi (07.12.2026)

1. LED: anwesend → Balkenfarbe, **abwesend → grau**, **über der geplanten Zeit → rot** (Balken komplett rot).
2. Sehen: **nur Admin**, mit Freigabe für weitere Personen.
3. **Vollbild-Modus** fürs Tablet am Stand: ja.
4. Farbgrenzen **50 % / 20 %**: gut.
5. Neu: **Laufbalken bis zur nächsten Ankunft** (Abschnitt 3.5).

Noch offen: „Nur laut Plan“ (Dienst läuft, nicht gestempelt) – Vorschlag bleibt: grau anzeigen, nie grün.

## 8. Umsetzung (Club-App 4.27.0, 07.12.2026)

- Programmteil `teile/diensttafel.js`, Server-Aktionen `dienst_tafel`, `dienst_tafel_wer`, `dienst_tafel_freigabe`, Startfeld `dienstTafelDarf`, Test `tests/dienst-tafel.test.mjs`.
- Abweichungen vom Konzept:
  - „Fehlt“ ist keine eigene Zeile: „nur Plan“ bleibt grau, ab 15 Min. nach Beginn mit ❗ „seit … erwartet“.
  - Kein Hilfe-Eintrag, weil Admin-Funktionen nach Hansis Regel vom 26.11.2026 nicht in die allgemeine Hilfe gehören. Die Erklärung steht auf der Tafel unter „Was bedeuten die Farben?“.
  - Freigabe nur für einzelne Personen, nicht für Gruppen (wie bei „Kassen live“).

## 9. Nachträge (07.12.2026)

- **Club-App 4.28.0:** Ein offenes Kommen ohne Gehen, das älter als die längste Schicht ist (12 Std.) oder vom Vortag stammt, gilt nicht mehr als „spontan anwesend“. Die Tafel zeigt es als „Gehen fehlt“ (Anlass: offenes Kommen vom 06.12., 11:00 Uhr). Stempel werden dabei nicht verändert, das Nachtragen bleibt im Dienstplan.
- **Kasse (Repo Kasse, main `3626f6b`):** Im Dienstplan-Fenster der Kasse gibt es den Knopf „🧑‍🍳 Wer ist da?“, sichtbar für alle, live und in der Schulung.
  - Gleiche Einordnung wie in der Club-App. Statt „spontan“ heißt es dort „ohne Plan“.
  - Daten nur von der Kasse: der Dienstplan aus `KCDienstplanKasse` und die Stempel aus `KCTeamPraesenz` (PC-Manager, sonst nur die Stempel dieser Kasse mit Warnhinweis). Kein eigener Netzabruf, funktioniert ohne Internet.
  - Stempel aus der Club-App sind an der Kasse nicht sichtbar.
  - Dateien `pos/kc-wer-ist-da.js` und `.css`, Test `tests/kasse-wer-ist-da.test.cjs`. Beide Dateien sind im Stand-Paket.
  - Auf die Kassen-PCs kommt das Update wegen der Marktsperre bis 14.12.2026 erst nach Freigabe im PC-Manager.
