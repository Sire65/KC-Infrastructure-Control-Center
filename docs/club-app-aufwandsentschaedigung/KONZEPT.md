# Club-App: Abrechnung Aufwandsentschädigung je Person – Konzept

**Status:** Entwurf, wartet auf Entscheidungen (Abschnitt 8) · **Stand:** 29.12.2026
**Feature-ID:** `KC-CLUB-AUFWANDSENTSCHAEDIGUNG` (Repo KC-Clubapp)
**Wunsch Hansi:** Abrechnung pro Person mit Anrede, Kopfbogen im CD, Betreff „Aufwandsentschädigung“, 1. Stunden (nur Summe × Satz),
2. Fahrtkosten (Gesamt-km × 0,30 €), 3. Auslagen aus der App, ggf. abzüglich Vorschuss, unten Datum und Unterschrift „Betrag erhalten“.

## 1. Idee in einem Satz

Mitglied und Zeitraum wählen – die App sucht Stunden, Kilometer, Auslagen und Vorschuss selbst zusammen, rechnet und druckt **ein A4-Blatt** zum Unterschreiben.

## 2. So sieht das Blatt aus

![Musterblatt mit erfundenen Beispieldaten](vorschau.jpg)

Zum Ausdrucken: [`vorschau.html`](vorschau.html). Alle Namen und Zahlen sind erfunden.

## 3. Woher die Werte kommen

| Auf dem Blatt | Quelle (vorhanden) | Regel |
|---|---|---|
| Anrede „Lieber/Liebe …“ | `kc_besuche_anrede` | fehlt sie: „Hallo …“ und Hinweis vor dem Druck |
| Anschrift | Mitglieder-Stammdaten `kc_core_people` | fehlt sie: nur der Name |
| 1. Stunden | geprüfte Stunden aus DP2, `kc_dp_konto_published` | Dienst am Stand, Sondereinsätze und Zeit aus Erstattungen; **nur bestätigte Stunden** |
| Stundensatz | **neu** | mit „gilt ab“-Datum, vom Admin gepflegt |
| 2. Fahrtkosten | Fahrten in den Anträgen `kc_club_erstattung` | km und Satz wie im Antrag; gelten zwei Sätze, stehen zwei Zeilen da |
| 3. Auslagen | dieselben Anträge: Einkauf, Parken, Kraftstoff, Sonstiges | je Auslage eine Zeile, abgelehnte Anträge zählen nicht |
| Vorschuss | Feld `vorschuss` im Antrag, **neu:** Nachtrag durch den Kassenwart | siehe Abschnitt 4 |
| Bereits erstattet | Anträge mit Stand „erstattet“ | wird abgezogen, damit nichts doppelt ausgezahlt wird |

## 4. Rechenregeln

    Gesamt     = Stunden × Satz + Kilometer × km-Satz + Auslagen
    Auszahlung = Gesamt − Vorschuss − bereits ausgezahlt

- Stunden werden in Minuten addiert und auf zwei Stellen gerundet. Gerechnet wird mit der gedruckten Zahl, damit jeder nachrechnen kann.
- „Bereits ausgezahlt“ ist bei erstatteten Anträgen die Summe **minus** deren Vorschuss. So wird kein Vorschuss zweimal abgezogen.
- Ergebnis unter 0 €: Dann steht „Rückzahlung an den Club“ da, und der Quittungstext wechselt auf „Betrag zurückgezahlt“.
- Offene Kautionen zählen nicht zur Summe, sie stehen als Hinweis darunter (Regel wie bisher).
- Ein Antrag geht immer ganz in eine Abrechnung ein, nie geteilt. Maßgeblich ist das Datum seiner ersten Position.
- Leere Blöcke bleiben mit 0,00 € stehen. Können Daten nicht geladen werden, gibt es **kein Blatt** statt einer falschen Null.

## 5. Ablauf

1. **Büro → 💶 Aufwandsentschädigung**: Veranstaltung, Jahr oder von–bis wählen, dann ein Mitglied oder „alle“.
2. **Prüfansicht** mit den drei Blöcken; ein Tipp auf einen Block zeigt die Einzelposten. Warnungen vor dem Druck:
   noch nicht bestätigte Stunden, noch nicht entschiedene Anträge, fehlende Anrede, Beleg fehlt.
3. Kassenwart trägt bei Bedarf einen **Vorschuss mit Datum** nach.
4. **Festschreiben:** Das Blatt bekommt eine Nummer (AE-2026-001), die Zahlen ändern sich danach nicht mehr. Vorher steht „Entwurf“ darauf.
5. **Drucken / PDF**, unterschreiben lassen, ablegen. Das Mitglied bekommt sein Blatt über den Eingangskorb in den eigenen Ordner.
6. **„Ausgezahlt“** (bar oder Überweisung, Datum): Die enthaltenen Anträge werden in einem Schritt auf „erstattet“ gesetzt.

Korrektur nach dem Festschreiben: stornieren mit Grund und neu erstellen. Nichts wird überschrieben.

**Rechte:** Erstellen und auszahlen dürfen Kassenwart, Clubsprecher und Admin; jedes Mitglied sieht nur die eigene Abrechnung. Der Server prüft und protokolliert.

## 6. Technik (Repo KC-Clubapp)

- **Kein Parallelbau:** Blatt über das Druck-System (`DRUCKARTEN`, `cdKopf()`, `cdFuss()`), Stunden über `stundenkontoLaden()`, Anträge über
  die Logik der Buchungsliste. Neue Datei `teile/aufwand.js`.
- Die vorhandene „📄 Abrechnung je Person“ (Buchungsliste) bleibt unverändert. Sie zeigt Anträge im Einzelnen, kennt aber weder Stunden noch Vorschuss.
- **Zwei neue Tabellen**, beide mit RLS, Zugriff nur über den Server (`service_role`):
  - `kc_club_stundensatz`: Satz, gilt ab (aufgebaut wie `kc_club_km_satz`)
  - `kc_club_abrechnung`: Nummer, Person, Zeitraum, eingefrorene Positionen und Summen, Vorschuss, Stand, ausgezahlt am/wie, Storno
- **Doppelt-Sperre:** Jede Stundenzeile und jeder Antrag kann nur in einer gültigen Abrechnung stehen. Solange ein Antrag darin steht, ist
  die Einzel-Auszahlung im Eingangskorb gesperrt.
- Server-Aktionen: `aufwand_laden`, `aufwand_festschreiben`, `aufwand_auszahlen`, `aufwand_stornieren`, `stundensatz_setzen`.
- Keine fremden Dienste, keine Kosten. IBAN erscheint nicht auf dem Blatt.

## 7. Vor dem ersten Einsatz klären: Steuer und Mindestlohn

Fahrtkosten und Auslagen ersetzen Kosten. Das **Stundengeld** ist etwas anderes, deshalb bitte vorher mit Steuerberater oder Finanzamt klären:

- Die Ehrenamtspauschale (§ 3 Nr. 26a EStG) beträgt seit 2026 **960 € je Person und Jahr**, über alle Vereine zusammen. Bei 8 € sind das 120 Stunden.
  Sie setzt eine Tätigkeit für eine gemeinnützige oder ähnlich begünstigte Einrichtung voraus. Ob das auf den Club und den Weihnachtsmarkt zutrifft, ist offen.
- Bezahlung nach Stunden kann als Arbeitsverhältnis gewertet werden, dann gälte der Mindestlohn.
- Vorschlag: Die Prüfansicht zeigt das Stundengeld je Person und Jahr und warnt ab 960 €. Die Grenze ist einstellbar.

Quellen: [Sparkasse](https://www.sparkasse.de/aktuelles/ehrenamtspauschale.html) ·
[KKH-Informationsportal](https://www.informationsportal.de/kkh/ehrenamtspauschale-fuer-2026-angehoben/) ·
[Haufe](https://www.haufe.de/personal/arbeitsrecht/ehrenamtliche-mitarbeiter-arbeitsrechtliche-einschaetzung_76_378832.html) ·
[IWW, Mindestlohn im Ehrenamt (2015)](https://www.iww.de/vb/vereinsmanagement/mindestlohn-mindestlohn-im-ehrenamt-das-bundes-arbeitsministerium-hat-stellung-bezogen-f85164)

## 8. Offene Entscheidungen

| Nr. | Frage | Vorschlag |
|---|---|---|
| 1 | Stundensatz: 8 € fest, ein Satz für alle? Gibt es einen Clubbeschluss? | 8 €, ein Satz für alle |
| 2 | Welche Stunden zählen? | alle bestätigten: Stand, Sondereinsätze und Zeit aus Erstattungen |
| 3 | Zeitraum | je Veranstaltung, beginnend mit dem Weihnachtsmarkt 2026 |
| 4 | Unterschrift | auf Papier; Unterschrift auf dem Handy später |

## 9. Umsetzung und Definition of Done

1. **Stufe 1:** Stundensatz, Prüfansicht, Blatt als „Entwurf“ – nur Admin-Test.
2. **Stufe 2:** Festschreiben, Vorschuss-Nachtrag, Auszahlen, Storno, Doppelt-Sperre.
3. **Stufe 3:** Sammeldruck für alle, Ansicht für Mitglieder, Hilfetext.

Fertig ist es, wenn Tests abdecken: Rechnung und Rundung, zwei km-Sätze, Vorschuss höher als Gesamt, schon erstattete Anträge, abgelehnte Anträge,
Kaution, unbestätigte Stunden, Doppelt-Sperre, Rechte, Ladefehler. Dazu CD-Vertragstest grün, Blatt auf einer A4-Seite (bei vielen Auslagen mit
sauberem Umbruch) und eine Probe-Abrechnung, die der Kassenwart von Hand nachgerechnet hat.
