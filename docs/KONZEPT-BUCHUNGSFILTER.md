# Konzept: Erweiterte Filter für „Buchungen und Meldungen“

Feature-ID: **KC-CLUB-KASSEN-ARTFILTER** · Status: umgesetzt in Club-App 4.19.0 (eingespielt 06.12.2026, ohne Abschnitt 7) · Stand: 2026-12-06
Zielprogramm: **Club-App**, Register Admin → 🧾 Kassen live, Datei `teile/kassenlive.js` (Repo `kc-clubapp`, Stand 4.13.0).
Datenquelle: Server `kassen_live` (Stand-Brücke des Mini-PCs, Repo `Kasse`). Es wird nur gelesen.

## 1. Was es heute schon gibt (bleibt unverändert, Regel 1)

- Die Art-Filter **Alle · 🧾 Verkäufe · ⚠️ Auffällig (n)** (`KL.filter`).
- Die Filter **Zeitraum** (vom Server, `KL.zeitraum`) und **Kasse** (`KL.kasse`) aus 4.13.0 KC-CLUB-KASSEN-FILTER.
  Diese Filter werden weiterverwendet. Es kommt **kein zweiter** Zeitraum- oder Kassen-Filter dazu (Regel 3).

## 2. Buchungsarten, die die Kasse wirklich meldet

Die Angaben unten stammen aus dem Code von Kasse und Club-App, nicht aus Annahmen.

| Art | Erkennung im Ereignis | Heute angezeigt als |
|---|---|---|
| Verkauf | `art:"sale"`, sonst nichts Besonderes | 🧾 Verkauf |
| Pfandrückgabe | `sorte:"pfand"` | ♻️ Pfandrückgabe |
| Helfer | `typ:"helfer"` / Zahlweg `internal-helfer` | 🤝 Helfer |
| Personal | `typ:"personal"` / Zahlweg `internal-personal` | 🧑‍🍳 Personal |
| Storno (Gegenbon) | `sorte:"storno"` oder `storno` | ↩️ Storno |
| Reklamation | `sorte:"reklamation"` / `complaint-refund` | ↩️ Reklamation |
| Pfand als Trinkgeld / gespendet / behalten / verrechnet | Zahlweg `pfand-trinkgeld`, `pfand-spende`, `pfand-behalten`, `pfand-rab` | ♻️ Pfand + Zahlweg |
| Auf Konto | Zahlweg `account`, `account-charge` | Zahlweg „auf Konto“ |
| Kommen/Gehen | `art:"staff"` | 🟢/⚪ |
| Ausverkauft / wieder da | `art:"sold_out_changed"` | 🚫/✅ |
| Verbindung weg / wieder da | `connection_lost` / `connection_regained` | 🔴/🟢 |
| Bildschirm aus/an | `screen_off` / `screen_on` | 🌙/☀️ |
| Kasse gestartet | `kasse_start` | ▶️ |
| Abschluss | `abschluss_status` | 📒 / ⚠️ fehlt |

Die Kasse kennt noch mehr, schickt das aber bisher **nicht** an `kassen_live`:
Trinkgeld (aufrunden, stimmt so, Wechselgeld), Spende, Gutscheine, Happy Hour und Geldübergaben.
→ Die zugehörigen Filter erscheinen erst, wenn die Kasse diese Ereignisse meldet (siehe Abschnitt 7).

## 3. Neue Filterleiste „Art“

Eine Zeile Chips mit Anzahl. Am Handy lässt sie sich waagerecht wischen und bricht nicht um.
Mehrfachauswahl ist möglich, innerhalb der Zeile gilt **ODER**.

```
[Alle] [🧾 Verkauf 118] [♻️ Pfand 62] [🤝 Helfer 9] [🧑‍🍳 Personal 7] [↩️ Storno 2] [🕒 Kommen/Gehen 6] [📡 Technik 14] [⚠️ Auffällig 2] [❓ Unbekannt 0]
```

- **Verkauf** zeigt nur echte Verkäufe, also **ohne** Helfer, Personal, Pfand und Storno.
  Bisher steckten Helfer- und Personal-Buchungen mit drin.
- **Storno** fasst Storno und Reklamation zusammen.
- **Technik** fasst Verbindung, Bildschirm, Kasse gestartet, Ausverkauft und Abschluss zusammen.
- **Unbekannt**: Ereignisse mit unbekannter `art`. Sie zählen nie als Verkauf (Regel 11).
- Chips mit 0 Treffern werden ausgeblendet. Ausnahme: „Auffällig“ bleibt immer sichtbar.
- Zur Platzersparnis (Wunsch 05.12.) bleibt alles in **einer** Zeile.

Weitere Filter in derselben Zeile wie Zeitraum und Kasse, als Auswahlliste:
- **Bediener** (Pseudonym, z. B. Maus, Team): wird automatisch aus `e.bediener` erkannt.
- **Zahlweg**: bar, Karte, auf Konto, Helfer, Personal, Pfand-Varianten, aus `KL_ZAHLART`.

Zwischen den Filtern gilt **UND**: Art ∧ Zeitraum ∧ Kasse ∧ Bediener ∧ Zahlweg.
Ein Tipp auf „Kasse 2“ oder „Maus“ in einer Zeile setzt diesen Filter sofort.

## 4. „Auffällig“ mit Unterarten (Antwort 2: ja)

Tippt man auf „Auffällig“, erscheint eine zweite, kleine Chip-Zeile:

| Unterart | Regel |
|---|---|
| ↩️ Storno/Reklamation | `klStorno(e)` (wie heute) |
| 🔴 Verbindung weg | `connection_lost` (wie heute) |
| 📒 Abschluss fehlt | `abschluss_status = noch_nicht_gemacht` (wie heute) |
| 💬 Fehlermeldung | `e.meldung` (wie heute) |
| ❓ Unbekannte Art | `!KL_ART[e.art]` (wie heute) |
| 💶 Hoher Betrag *(neu)* | Betrag ≥ Schwelle, Vorschlag 100 € |
| ♻️ Pfand gehäuft *(neu)* | ≥ 5 Pfandrückgaben derselben Kasse in 10 Min. |
| 🧑‍🍳 Personal/Helfer gehäuft *(neu)* | ≥ 3 Buchungen desselben Bedieners in 30 Min. |

Die Schwellen stehen als Konstanten an **einer** Stelle (`KL_AUFF_GRENZEN`), nicht verstreut im Code.
Die bisherige Regel `klAuffaellig` bleibt erhalten. Sie wird nur um die neuen Unterarten erweitert.

## 5. Eigene Summen für Helfer und Personal (Antwort 3: ja)

Die Gesamt-Kachel und die Kassen-Kacheln bekommen getrennte Werte:

```
Gesamt                         2.016,50 €
180 Verkäufe
🤝 9× Helfer          40,50 €
🧑‍🍳 7× Personal       31,00 €
♻️ 62× Pfand        −246,00 €
↩️ 2× Storno
```

- In `klZaehlen` kommen `helfer`, `helferSumme`, `personal` und `personalSumme` dazu.
- **Wichtig:** Dieselbe Regel steht auch auf dem Server (`klZaehlen` in kc-club). Sie steht außerdem
  im Kasse-Repo als Gleichheitstest (`shared/kc-kassen-statistik.js`, `tests/fixtures/clubapp-kassenlive-kst.js`).
  Alle drei Stellen müssen **gleichzeitig** angepasst werden, sonst schlägt der Gleichheitstest fehl.
- Bleiben Helfer und Personal im Umsatz „Gesamt“? **Vorschlag:** Ja. Der Umsatz bleibt wie bisher,
  Helfer und Personal werden zusätzlich ausgewiesen. Dann ändert sich keine bekannte Zahl still (Regel 1).
  Wer will, bekommt zusätzlich die Zeile „davon Kundenumsatz“.
- Alle Summen folgen dem aktiven Filter (wie 4.13.0: „Die Beträge müssen nach Filter anzeigen“).

## 6. Technik

- Die Art einer Buchung wird an **einer** Stelle bestimmt: `klArtGruppe(e)`, Ergebnis `verkauf|pfand|helfer|personal|storno|staff|technik|unbekannt`.
  Liste, Chips, Zeilentext (`klZeileHtml`) und Summen verwenden alle diese Funktion.
- `KL.filter` wird zu einer Menge, z. B. `KL.arten = new Set()`. Leer bedeutet „Alle“.
  Dazu kommen `KL.bediener`, `KL.zahlweg` und `KL.auffArt`. Beim Schließen wird alles zurückgesetzt,
  wie heute in Zeile 251.
- Gefiltert wird nur in der App, auf den schon geladenen Daten (`KL.liste`, max. 600).
  Es gibt **keine** zusätzliche Server-Abfrage. Das ist wichtig für das Datenbank-Kontingent (KC-DB-SPARSAM).
- Die Club-App-Regeln gelten weiter: Neuerungen werden gebündelt um 12:00 oder 23:50 Uhr eingespielt.

## 7. Spätere Stufe (Kasse → Server): weitere Arten melden

Damit auch Trinkgeld, Spende, Gutschein (verkauft/eingelöst), Happy Hour und Geldübergabe gefiltert
werden können, muss die Kasse sie an `kassen_live` schicken. Im Manager sind dafür heute nur
`sale, void, closing, time_clock, voucher, cash_transfer_confirmed` erlaubt.
Die passenden Chips kommen dann von selbst dazu (🎁 Gutschein, 💝 Spende, 🪙 Trinkgeld, 💱 Geldübergabe).

## 8. Tests

1. `klArtGruppe` ordnet jede Beispielbuchung aus Abschnitt 2 richtig zu. Unbekannte Arten ergeben `unbekannt`.
2. „Verkauf“ enthält kein Helfer, Personal, Pfand oder Storno mehr.
3. Mehrfachauswahl liefert ODER, die Kombination mit Kasse, Zeitraum und Bediener liefert UND.
4. Helfer- und Personal-Summen stimmen. Der Gesamtumsatz bleibt gleich wie vorher.
5. Der Gleichheitstest im Kasse-Repo ist grün, nachdem Club-App, Server und `kc-kassen-statistik.js` gemeinsam angepasst wurden.
6. Die neuen Unterarten von „Auffällig“ greifen an den Schwellen (99,99 € nein, 100 € ja).
7. Visual-Test bei 360 px: Die Chip-Zeile bricht nicht um, nichts ist abgeschnitten.

## 9. Definition of Done

- Die Art-Chips, Bediener- und Zahlweg-Filter funktionieren einzeln und kombiniert.
- Helfer und Personal haben eine eigene Summe in der Gesamt-Kachel und in jeder Kassen-Kachel.
- „Auffällig“ hat Unterarten. Die bisherigen Regeln bleiben unverändert.
- Alle, Zeitraum und Kasse funktionieren wie vorher.
- Die Tests 1–7 sind grün und die Version der Club-App ist erhöht.
