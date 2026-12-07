# Konzept: Anwesenheitstafel „Wer ist am Stand?“ (Club-App)

Feature-ID: **KC-CLUB-DIENST-TAFEL** · Stand 07.12.2026 · Stufe: Konzept (noch nichts gebaut)
Ziel-Repository: `Sire65/KC-Clubapp` (aktuell 4.26.0). Dieses Dokument liegt nur zur Abstimmung im KICC.

## 1. Worum geht es?

Eine Tafel in der Club-App, die auf einen Blick zeigt, **wer gerade am Stand im Dienst ist**:

- Wer sich angemeldet (eingestempelt) hat, ist **grün**.
- Abgleich mit dem **Dienstplan**: Wer fehlt, wer ist früh, wer ist über der Zeit.
- Pro Person ein **Zeitbalken**, der während des Dienstes langsam abläuft: **grün → gelb → rot**.
- Dazu ein **Lämpchen (LED)** in denselben drei Farben.
- **Komplett rot**, wenn die Dienstzeit abgelaufen ist und die Person immer noch da ist (Überzeit). Siehe offene Frage 1.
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
▸ Schon gegangen (3) · ▸ Kommt noch heute (2)
```

### 3.1 Zeilen-Arten (Reihenfolge von oben nach unten)

| Art | LED | Balken | Wann |
|---|---|---|---|
| **Über der Zeit** | 🔴 rot, blinkt langsam | **komplett rot** | gestempelt, Dienstende vorbei, noch kein Gehen |
| **Fehlt** | ❗ rot, hohl | kein Balken | Plan begonnen + 15 Min., kein Kommen (wie heutige Ampel „rot“) |
| **Anwesend** | 🟢 / 🟡 / 🔴 nach Restzeit | läuft ab | gestempelt (Stechuhr oder App) |
| **Spontan** | 🟢 | kein Balken (kein Plan) | Kommen mit `spontan = true` |
| **Nur laut Plan** | ◌ grau, hohl | gestrichelt, **nie grün** | Dienst läuft, aber keine Buchung – nicht bestätigt |
| **Kommt noch** | – | – | Dienst beginnt in den nächsten 2 Std. (eingeklappt) |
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

Die Farbe geht **fließend** über (Farbverlauf), damit man das Ablaufen sieht. Die Grenzen 50 % / 20 % sind Vorschläge (offene Frage 4).

Der Balken ist **reine Uhr-Rechnung**, keine Datenleitung. Er sagt nichts über „Verkehr“ aus (Vertrag Punkt 5).

### 3.4 Abgleich mit dem Dienstplan

Pro Zeile:
- **Kommen** gegenüber Plan: „pünktlich“ (±5 Min.), „+10 Min. später“, „−20 Min. früher“.
- **Ohne Plan** gestempelt → ✋ spontan (Planer bestätigt wie heute).
- **Diensttausch** wird berücksichtigt (`dtUebergaben`).
- **Mehrere Dienste** am Tag → der laufende bzw. nächste Dienst (`dsDienstJetzt`).
- Dienst über Mitternacht → wie heute über `dsDienstJetzt` (Kommen bis 24 Std. zurück).

### 3.5 Aktualität (Vertrag Punkt 11)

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
- Für Nicht-Admins (falls freigegeben, Frage 2) eine schlanke Variante ohne `grund` und ohne Paare.

### 4.2 App

- Neues Blatt `teile/dienst-tafel.js` (wie `teile/istzeit.js`), Knopf bei 🗓️ Dienst und auf der Admin-Seite.
- Die Balken rechnet die App aus `planStart`/`planEnde` und der Uhr – **eine** Server-Abfrage beim Öffnen, danach höchstens **alle 2 Min.**, nur solange die Tafel offen und sichtbar ist.
- **Kein Realtime** auf `kc_dp_stempel` (`realtime_allowed = false` bleibt).
- Hilfe-Eintrag in `teile/hilfe.js`, Farben barrierearm (LED hat zusätzlich Symbol/Text, nicht nur Farbe).
- Optional (Frage 3): **Tafel-Modus** für ein Tablet am Stand – Vollbild, große Schrift, bleibt an.

### 4.3 Datenbank

- **Keine neue Tabelle, keine Migration nötig.** Alles steckt in `kc_dp_stempel` und `kc_dp_plan_published`.
- Datenschutz: Die Tafel zeigt nur Name, Uhrzeiten, Herkunft. **Kein Standort** (wird ohnehin nie gespeichert), **keine Gründe** für Nicht-Admins.

### 4.4 Kosten / Last

- Eine Abfrage beim Öffnen + höchstens alle 2 Min. bei offener Tafel. Kein Dauer-Abruf im Hintergrund.
- Keine kostenpflichtigen Dienste (Zero-Cost-Check).

## 5. Einführung

1. Freigabe `dienst_tafel` zuerst nur **Admin** → an einem Markttag ausprobieren.
2. Danach je nach Antwort auf Frage 2 weiter freigeben.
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
- `dienst_heute` liefert die alten Felder unverändert weiter

Fertig, wenn: Tests grün · Hilfe-Eintrag da · Version erhöht · CHANGELOG · am Handy und Tablet geprüft (hell/dunkel) · Admin hat es an einem Markttag gesehen.

## 7. Offene Fragen an Hansi

1. **„Komplett rot, wenn anwesend“** – gemeint ist: *Dienstzeit ist um, aber die Person ist noch da (Überzeit)*? Oder: *steht im Plan, ist aber **nicht** da*? (Im Konzept: Überzeit = komplett rot, Fehlen = eigenes ❗.)
2. **Wer darf die Tafel sehen?** Nur Admin/Planer · alle, die heute Dienst haben · alle Mitglieder?
3. **Tablet am Stand** im Vollbild als feste Anzeige – ja oder nein?
4. **Farbgrenzen** 50 % / 20 % in Ordnung, oder lieber feste Minuten (z. B. gelb ab 60 Min., rot ab 15 Min. vor Ende)?
5. **„Nur laut Plan“** anzeigen oder ausblenden? (Vorschlag: anzeigen, grau – damit man sieht, wer sich noch nicht gestempelt hat.)
