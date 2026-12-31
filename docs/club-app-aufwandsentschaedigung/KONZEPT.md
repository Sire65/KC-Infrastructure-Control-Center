# Club-App: Abrechnung Aufwandsentschädigung je Person – Konzept

**Status:** Stufe 1 (Vorschuss, nur Admin) live seit Club-App 4.206.0 · Stufe 2a (Blatt als Entwurf, Betrag je Stunde) live seit 4.208.0 · Stufe 2b (Festschreiben, Ausgezahlt, Doppelt-Sperre) gebaut und getestet, noch nicht eingespielt · Rest Entwurf · **Stand:** 31.12.2026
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
| Satz je Stunde | **neu**, Abschnitt 4a | je Veranstaltung aus dem Überschuss ermittelt, ein Satz für alle |
| 2. Fahrtkosten | Fahrten in den Anträgen `kc_club_erstattung` | km und Satz wie im Antrag (Satz aus der Club-App); gelten zwei Sätze, stehen zwei Zeilen da |
| 3. Auslagen | dieselben Anträge: Einkauf, Parken, Kraftstoff, Sonstiges | je Auslage eine Zeile, abgelehnte Anträge zählen nicht |
| Vorschuss | **neu:** Vorschuss-Liste je Person, Abschnitt 4b | je Vorschuss eine Zeile mit Datum |
| Bereits erstattet | Anträge mit Stand „erstattet“ | wird abgezogen, damit nichts doppelt ausgezahlt wird |

## 4. Rechenregeln

    Gesamt     = Stunden × Satz + Kilometer × km-Satz + Auslagen
    Auszahlung = Gesamt − Vorschuss − bereits ausgezahlt

- Stunden werden in Minuten addiert und auf zwei Stellen gerundet. Gerechnet wird mit der gedruckten Zahl, damit jeder nachrechnen kann.
- **Keine Zeit doppelt (Entscheidung 30.12.):** Zeit aus Erstattungen zählt mit, jede Minute aber nur einmal:
  - Gehört eine DP2-Zeile zu einer gemeldeten Zeit (`hour_report_id`), zählt nur die DP2-Zeile. So rechnet das Stundenkonto schon heute.
  - Überschneiden sich zwei Zeiten einer Person am selben Tag (Stand, Sondereinsatz, Erstattung), zählt die gemeinsame Zeit einmal. Die Prüfansicht
    zeigt die Stelle. Heute prüft die App beim Antrag nur gegen andere Meldungen, nicht gegen den Dienst am Stand.
  - Fehlt bei einer Zeile Von/Bis und liegt am selben Tag eine andere, wird nicht geraten: Der Admin muss sie vor dem Festschreiben klären.
  - Zeit aus abgelehnten Anträgen zählt nicht. Zeit, die schon in einer gültigen Abrechnung steht, wird nicht noch einmal übernommen.
- „Bereits ausgezahlt“ ist bei erstatteten Anträgen die Summe **minus** deren Vorschuss. So wird kein Vorschuss zweimal abgezogen.
- Ergebnis unter 0 €: Dann steht „Rückzahlung an den Club“ da, und der Quittungstext wechselt auf „Betrag zurückgezahlt“.
- Offene Kautionen zählen nicht zur Summe, sie stehen als Hinweis darunter (Regel wie bisher).
- Ein Antrag geht immer ganz in eine Abrechnung ein, nie geteilt. Maßgeblich ist das Datum seiner ersten Position.
- Leere Blöcke bleiben mit 0,00 € stehen. Können Daten nicht geladen werden, gibt es **kein Blatt** statt einer falschen Null.

## 4a. Satz aus dem Überschuss ermitteln

> **Zurückgestellt (Hansi 29.12.):** keine weiteren Betragseingaben in der App. Der Satz wird außerhalb ermittelt und von Hansi bekannt gegeben.
> **Neu (30.12.):** ein Eingabefeld „Betrag je Stunde“, jederzeit änderbar, gilt für alle (`kc_club_aufwand_satz`, jede Änderung bleibt nachlesbar).
> Die folgende Seite wird deshalb vorerst **nicht** gebaut.

Neue Seite **„🧮 Satz ermitteln“**, je Veranstaltung, für Kassenwart und Admin. Beispiel mit erfundenen Zahlen:

| Zeile | Woher | Beispiel |
|---|---|---|
| Einnahmen | Finanzbericht der App (Kassenabschlüsse), änderbar mit Vermerk | 15.000 € |
| − Ausgaben (Ware, Standmiete, …) | **trägt der Kassenwart ein** – die App kennt sie bisher nicht | 8.500 € |
| − Fahrtkosten und Auslagen aller | rechnet die App aus den Anträgen | 700 € |
| = Überschuss | | 5.800 € |
| − bleibt im Club | legt die Clubleitung fest | 1.800 € |
| = zu verteilen | | 4.000 € |
| ÷ bestätigte Stunden aller | aus DP2 | 500 Std. |
| **= Satz je Stunde** | auf volle Cent abgerundet | **8,00 €** |

- Der Satz lässt sich **von Hand überschreiben**, z. B. auf einen glatten Betrag. Die App zeigt sofort, was das insgesamt kostet und was im Club bleibt.
- Auslagen dürfen nicht doppelt zählen: Was ein Mitglied vorgestreckt hat, gehört nicht noch einmal in „Ausgaben“. Darauf weist die Seite hin.
- Vorschüsse mindern den Überschuss nicht. Sie sind nur vorgezogene Auszahlung.
- **„Satz freigeben“** erst, wenn alle Kassenabschlüsse da und keine Stunden mehr offen sind; sonst Warnung. Bei Überschuss 0 oder weniger gibt es keinen Satz.
- Bis zur Freigabe steht auf jedem Blatt „Satz noch offen“, und es kann nicht festgeschrieben werden.
- Der Satz bleibt änderbar (Wunsch Hansi 30.12.). Festgeschriebene Blätter behalten ihren Satz; die App warnt beim Ändern und nennt danach alle mit anderem Betrag.

## 4b. Vorschuss zwischendurch eingeben

**Büro → 🎄 Weihnachtsmarkt → „2026 › Aufwandsentschädigungen“ → „➕ Vorschuss“** (Ort entschieden 29.12.), jederzeit, auch lange vor der Abrechnung:

- Mitglied wählen, Betrag, Datum (heute vorbelegt), bar oder Überweisung, Veranstaltung, kurze Notiz. Beliebig viele je Person, jeder Betrag frei.
- Liste je Person mit Summe; später auf Wunsch ein kleiner Vorschuss-Beleg im Club-Design zum Unterschreiben.
- Später, nicht in Stufe 1: Das Mitglied bekommt eine Mitteilung und sieht seine Vorschüsse. So fallen Tippfehler früh auf.
- Bei der Abrechnung zieht die App alle noch nicht verrechneten Vorschüsse der Person ab. Jeder wird nur einmal verrechnet.
- Falsch eingegeben: stornieren mit Grund, nicht löschen.
- Das alte Vorschuss-Feld im Erstattungsantrag füllt das Mitglied selbst aus. Es wird nur als Hinweis gezeigt („Mitglied gibt 50 € an, in der Liste fehlt er“)
  und nicht zusätzlich abgezogen.

## 5. Ablauf

0. Während der Saison: Vorschüsse eintragen. Nach der Veranstaltung: Hansi gibt den Satz bekannt.

1. **Büro → 🎄 Weihnachtsmarkt → „2026 › Aufwandsentschädigungen“**: ein Mitglied oder „alle“.
2. **Prüfansicht** mit den drei Blöcken; ein Tipp auf einen Block zeigt die Einzelposten. Warnungen vor dem Druck:
   noch nicht bestätigte Stunden, noch nicht entschiedene Anträge, fehlende Anrede, Beleg fehlt.
3. Vorschüsse der Person prüfen, fehlende ergänzen.
4. **Festschreiben:** Das Blatt bekommt eine Nummer (AE-2026-001), die Zahlen ändern sich danach nicht mehr. Vorher steht „Entwurf“ darauf.
5. **Drucken / PDF**, unterschreiben lassen, ablegen. Das Mitglied bekommt sein Blatt über den Eingangskorb in den eigenen Ordner.
6. **„Ausgezahlt“** (bar oder Überweisung, Datum): Die enthaltenen Anträge werden in einem Schritt auf „erstattet“ gesetzt.

Korrektur nach dem Festschreiben: stornieren mit Grund und neu erstellen. Nichts wird überschrieben.

**Rechte:** Erstellen und auszahlen dürfen Kassenwart, Clubsprecher und Admin; jedes Mitglied sieht nur die eigene Abrechnung. Der Server prüft und protokolliert.

## 6. Technik (Repo KC-Clubapp)

- **Kein Parallelbau:** Blatt über das Druck-System (`DRUCKARTEN`, `cdKopf()`, `cdFuss()`), Stunden über `stundenkontoLaden()`, Anträge über
  die Logik der Buchungsliste. Neue Datei `teile/aufwand.js`.
- Die vorhandene „📄 Abrechnung je Person“ (Buchungsliste) bleibt unverändert. Sie zeigt Anträge im Einzelnen, kennt aber weder Stunden noch Vorschuss.
- **Abgleich mit „🧾 Stunden, km & Auslagen“ (KC-CLUB-EIN-WEG, seit 4.86.0, nur Admin-Test):** Dort reicht das Mitglied Fahrten und Auslagen gesammelt als
  *einen* Antrag ein. Das Abrechnungsblatt nimmt diesen Antrag als Quelle, es berechnet Fahrten nicht ein zweites Mal selbst.
- **Drei neue Tabellen**, alle mit RLS, Zugriff nur über den Server (`service_role`):
  - `kc_club_aufwand_satz`: je Veranstaltung Einnahmen, Ausgaben, Betrag für den Club, Stunden, Satz, freigegeben von/am
  - `kc_club_vorschuss`: Person, Betrag, Datum, bar/Überweisung, Veranstaltung, Notiz, eingetragen von, verrechnet in, Storno
  - `kc_club_abrechnung`: Nummer, Person, Zeitraum, eingefrorene Positionen und Summen, Stand, ausgezahlt am/wie, Storno
- **Doppelt-Sperre:** Jede Stundenzeile, jeder Antrag und jeder Vorschuss kann nur in einer gültigen Abrechnung stehen. Solange ein Antrag darin steht, ist
  die Einzel-Auszahlung im Eingangskorb gesperrt.
- Server-Aktionen: `aufwand_laden`, `aufwand_festschreiben`, `aufwand_auszahlen`, `aufwand_stornieren`, `aufwand_satz_speichern`,
  `aufwand_satz_freigeben`, `vorschuss_speichern`, `vorschuss_stornieren`.
- Keine fremden Dienste, keine Kosten. IBAN erscheint nicht auf dem Blatt.

## 7. Vor dem ersten Einsatz klären: Steuer und Vereinsrecht

Entscheidung Hansi: Es ist eine **Aufwandsentschädigung, kein Stundenlohn**. So heißt es auch auf dem Blatt. Der Name allein entscheidet rechtlich
aber nicht, es zählt, wie gezahlt wird. Deshalb bitte vorher mit Steuerberater oder Finanzamt klären:

**Der Club ist nicht als gemeinnützig anerkannt (Hansi, 30.12.).** Daraus folgt nach unserem Stand, bitte bestätigen lassen:

- **Freibetrag:** Die Ehrenamtspauschale (§ 3 Nr. 26a EStG, 960 € seit 2026) setzt eine gemeinnützige oder ähnlich begünstigte Einrichtung voraus.
  Sie gilt hier also voraussichtlich **nicht**. Die geplante Warnung ab 960 € entfällt, das Blatt nennt keinen Freibetrag und nirgends „steuerfrei“.
- **Versteuerung:** Der Betrag für die Stunden kann beim Mitglied steuerpflichtig sein. Zu klären: ab welchem Betrag, und ob der Club etwas melden muss.
- **Überschuss an Mitglieder:** Das Verbot für gemeinnützige Vereine (§ 55 AO) greift nicht. Es bleibt zu prüfen, was die eigene Satzung erlaubt.
- **Mindestlohn:** Eine Zahlung nach Stunden kann als Arbeitsverhältnis gewertet werden.

Quellen: [Sparkasse](https://www.sparkasse.de/aktuelles/ehrenamtspauschale.html) ·
[KKH-Informationsportal](https://www.informationsportal.de/kkh/ehrenamtspauschale-fuer-2026-angehoben/) ·
[Haufe](https://www.haufe.de/personal/arbeitsrecht/ehrenamtliche-mitarbeiter-arbeitsrechtliche-einschaetzung_76_378832.html) ·
[IWW, Mindestlohn im Ehrenamt (2015)](https://www.iww.de/vb/vereinsmanagement/mindestlohn-mindestlohn-im-ehrenamt-das-bundes-arbeitsministerium-hat-stellung-bezogen-f85164)

## 8. Entscheidungen

| Frage | Stand |
|---|---|
| Stundensatz | **Entschieden (29.12.):** wird aus Einnahmen und Überschuss ermittelt, außerhalb der App; Hansi gibt ihn noch bekannt |
| Art der Zahlung | **Entschieden (29.12.):** Aufwandsentschädigung, kein Stundenlohn |
| km-Satz | **Entschieden (29.12.):** der in der Club-App gepflegte Satz (`kc_club_km_satz`, zurzeit 0,30 €) |
| Vorschuss | **Entschieden (29.12.):** jederzeit zwischendurch eingebbar, je Person unterschiedlich, siehe Abschnitt 4b |
| Welcher Teil des Überschusses wird verteilt? | offen – Vorschlag: Die Clubleitung legt vorher einen Betrag fest, der im Club bleibt |
| Welche Stunden zählen? | **Entschieden (29.12.):** Sondereinsätze zählen genauso wie Standstunden, gleicher Satz; nur bestätigte Stunden. Zeit aus Erstattungen zählt mit, aber nie doppelt (30.12., Regeln in Abschnitt 4) |
| Gemeinnützig? | **Beantwortet (30.12.):** nein, nicht anerkannt, siehe Abschnitt 7 |
| Unterschrift | offen – Vorschlag: auf Papier; auf dem Handy später |

## 9. Umsetzung und Definition of Done

1. **Stufe 1:** Vorschuss-Liste, weil sie sofort gebraucht wird – nur Admin-Test.
2. **Stufe 2a (gebaut 30.12.):** Betrag je Stunde, Prüfansicht mit Hinweisen, Blatt als Entwurf – nur Admin.
   **Stufe 2b (KC-CLUB-AUFWAND-ABSCHLUSS, gebaut 31.12.2026, noch nicht eingespielt):** Festschreiben mit Nummer, Auszahlen, Storno, Doppelt-Sperre.
   Die Sperre sitzt in der Datenbank: je Person und Jahr eine gültige Abrechnung; Anträge darin und Vorschüsse der Person sind bis zum Storno gesperrt.
   „Ausgezahlt“ setzt die Anträge im selben Schritt auf erstattet, ein Storno nimmt genau diese zurück. Spätere Anträge laufen einzeln. Nur Admin, keine Nachricht an Mitglieder.
   Ablage im Ordner des Mitglieds ist noch offen.
3. **Stufe 3:** Sammeldruck für alle, Ansicht für Mitglieder, Hilfetext.

Fertig ist es, wenn Tests abdecken: Satz-Ermittlung (auch ohne Überschuss oder ohne Stunden), Rechnung und Rundung, zwei km-Sätze, mehrere Vorschüsse, Vorschuss höher als Gesamt, schon erstattete Anträge, abgelehnte Anträge,
Kaution, unbestätigte Stunden, überschneidende Zeiten, Doppelt-Sperre, Rechte, Ladefehler. Dazu CD-Vertragstest grün, Blatt auf einer A4-Seite (bei vielen Auslagen mit
sauberem Umbruch) und eine Probe-Abrechnung, die der Kassenwart von Hand nachgerechnet hat.
