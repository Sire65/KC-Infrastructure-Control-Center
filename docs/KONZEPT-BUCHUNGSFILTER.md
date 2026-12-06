# Konzept: Erweiterte Filter für „Buchungen und Meldungen“

Feature-ID: **KASSE-BUCHUNGSFILTER** · Status: Konzept (DEV) · Stand: 2026-12-06
Zielprogramm: KC PC Manager / KC Bilderkasse (Repo `Kasse`), **nicht** KICC.

## 1. Ausgangslage

Heute gibt es drei Filter: **Alle**, **Verkäufe**, **Auffällig (n)**.
In der Liste stehen aber noch weitere Buchungsarten: Pfandrückgabe, Helfer-Buchung und
Personal-Buchung. Dazu kommen Angaben wie Kasse, Bediener-Pseudonym (z. B. „Maus“, „Team“) und Zahlart.
Danach kann man bisher nicht filtern.

## 2. Ziel

Mit einem Tipp sehen, was gesucht wird, z. B.:
- „Alle Pfandrückgaben an Kasse 2“
- „Was hat ‚Maus‘ heute gebucht?“
- „Alle Helfer- und Personal-Buchungen der letzten Stunde“

Die Summen-Karte (Gesamt) rechnet dabei immer mit, was gerade gefiltert ist.

## 3. Filter-Dimensionen

| Dimension | Werte | Quelle | Auswahl |
|---|---|---|---|
| **Art** | Verkauf · Pfand · Helfer · Personal · Storno/Korrektur* · Auffällig | Buchungstyp im Datensatz | Chips, Mehrfachauswahl |
| **Kasse** | Kasse 1, Kasse 2, … | automatisch aus den vorhandenen Buchungen | Chips |
| **Bediener (Pseudonym)** | Maus, Team, … | automatisch aus den vorhandenen Buchungen | Liste mit Häkchen |
| **Zahlart** | bar · Karte* · Helfer · Personal | Feld Zahlart | Chips |
| **Zeitraum** | 15 min · 1 h · heute · eigener Zeitraum | Zeitstempel | Einzelauswahl |
| **Suche** | Bonnummer | Eingabe nur für Ziffern | Feld |

\* Nur anzeigen, wenn diese Art in den Daten vorkommt. Leere Filter werden ausgeblendet, nicht ausgegraut.

Regel 4 und 13 (AGENTS.md): Keine Liste fest eingebaut. Arten, Kassen und Pseudonyme werden aus den Daten
oder aus der Registry erkannt. Kommt eine neue Kasse oder ein neues Pseudonym dazu, erscheint der Filter von selbst.

**Unbekannt:** Buchungen ohne erkennbare Art landen im Chip **„Unbekannt“**. Sie erscheinen
nie still unter „Verkauf“ (Regel 11).

## 4. Verknüpfung

- **Innerhalb** einer Dimension: ODER (Pfand **oder** Helfer).
- **Zwischen** Dimensionen: UND (Pfand **und** Kasse 2 **und** Maus).
- „Alle“ setzt nur die Dimension **Art** zurück. „Zurücksetzen“ setzt alles zurück.

## 5. Bedienung (Handy zuerst)

```
Gesamt (gefiltert)  412,50 €   · 38 Buchungen · Pfand −96,00 €
──────────────────────────────────────────────
[Alle] [🧾 Verkauf 120] [♻️ Pfand 62] [🤝 Helfer 9] [👤 Personal 7] [⚠️ Auffällig 2]   ← waagerecht wischen
[⚙ Filter (3)]   Kasse 2 ✕   Maus ✕   Letzte Stunde ✕   [Zurücksetzen]
──────────────────────────────────────────────
16:16:33  Kasse 2 · Maus   ♻️ Pfandrückgabe −4,00 € …
```

- **Zeile 1:** Art-Chips mit Anzahl (wie heute „Auffällig (2)“), waagerecht wischbar, damit nichts umbricht.
- **Zeile 2:** Knopf **Filter** öffnet ein Fenster von unten (Bottom-Sheet) mit Kasse, Bediener,
  Zahlart, Zeitraum und Bonsuche. Aktive Filter stehen als Chips mit ✕ darunter.
- **Tipp auf einen Eintrag:** Kasse oder Pseudonym in der Zeile antippen setzt sofort diesen Filter
  (z. B. auf „Maus“ tippen → nur Maus).
- **Summen-Karte:** zeigt „Gesamt (gefiltert)“ und die Werte aufgeteilt nach Art:
  Umsatz, Pfand, Helfer und Personal getrennt.
- **Leere Liste:** „Keine Buchungen für diese Filter“ und ein Knopf „Filter zurücksetzen“.

## 6. Merken und Live-Daten

- Die Filter bleiben beim Neuladen erhalten (sessionStorage, nur Filterwerte, keine Daten, keine Secrets).
- Neue Buchungen kommen live dazu. Passen sie nicht zum Filter, steigt nur die Zahl im Chip.
  Die Liste springt dabei nicht.
- Veraltete Daten (keine Verbindung) bekommen einen sichtbaren Hinweis „Stand hh:mm“ (Regel 11).

## 7. Technik (Vorschlag)

- Die Filterlogik kommt in **eine** reine Funktion: `filterBookings(list, state)` und `summarize(list)`.
  Kein zweiter Kern neben der bestehenden Liste (Regel 3).
- Die Art einer Buchung wird an **einer** Stelle bestimmt: `bookingKind(b)` → `sale|deposit|helper|staff|storno|unknown`.
  Liste, Chips und Summen nutzen alle diese Funktion.
- Gefiltert wird im Browser auf den schon geladenen Buchungen. Es gibt keine neue Abfrage
  und keine kostenpflichtige Abhängigkeit (Regel 6).
- Wenn nötig, wird später nach „heute“ serverseitig gefiltert. Das gilt nur für ältere Zeiträume.

## 8. Tests

1. `bookingKind` ordnet jede Beispielbuchung richtig zu. Unbekannte Daten ergeben `unknown`.
2. ODER innerhalb einer Dimension und UND zwischen Dimensionen liefern die erwartete Liste.
3. Die Summen der gefilterten Liste stimmen. Pfand wird negativ gezählt, Helfer und Personal getrennt.
4. Chip-Zahlen stimmen mit der Liste überein.
5. Neues Pseudonym oder neue Kasse in den Daten erzeugt automatisch einen Filter.
6. Filter bleiben nach Neuladen erhalten. „Zurücksetzen“ leert alles.
7. Visual-Test: 360 px Breite, die Chip-Zeile bricht nicht um, das Bottom-Sheet ist bedienbar.

## 9. Definition of Done

- Alle Filter aus Abschnitt 3 funktionieren einzeln und kombiniert.
- Die Summen-Karte zeigt gefilterte Werte und benennt das auch.
- „Unbekannt“ wird nie als Verkauf gezählt.
- Die bisherigen Filter **Alle, Verkäufe, Auffällig** funktionieren wie vorher (Regel 1).
- Die Tests 1–7 sind grün und die Version ist erhöht (Regel 8).

## 10. Offene Fragen an den Betreiber

1. Gibt es außer Pfand, Helfer und Personal noch Buchungsarten, z. B. Storno, Gutschein, Spende oder Wechselgeld?
2. Soll „Auffällig“ Unterarten bekommen, z. B. hoher Betrag, viele Pfandrückgaben in kurzer Zeit oder Storno?
3. Brauchen Personal- und Helfer-Buchungen eine eigene Summe in der Gesamt-Karte?
