# Club-App: Ordner einfach machen – Konzept

**Status:** Entschieden. Etappe 1 ist **eingespielt** (4.238.0, 01.01.2027: Club-Server, App und Umzug der privaten Ordner). Etappe 2 ist **eingespielt** (4.240.0, 01.01.2027: Jahr-Feld, Club-Server, App und Umzug der Club-Ordner). Etappe 3 ist **eingespielt** (4.241.0, 01.01.2027: nur App). Etappe 4 ist **eingespielt** (4.242.0, 01.01.2027: Datenbank, Club-Server und App) · **Stand:** 01.01.2027
**Feature-ID:** `KC-CLUB-ORDNER-EINFACH` (Repo KC-Clubapp)
**Grundlage:** KC-Clubapp 4.235.0 (`app.js`, `teile/buero.js`, Club-Server `kc-club`) und der Bestand in der Datenbank (nur gelesen)
**Wunsch Hansi 01.01.2027:** alle Ordner im Büro und die privaten nach demselben Muster ordnen, zusammenfassen, Dubletten und unnötige Versionen finden

**So wurde geprüft:** Bei Club-Ordnern Namen, Register, Dokumenttitel, Datum, Größe und Prüfsumme, im Ordner „Personal“ nur Anzahlen.
Bei privaten Ordnern nur Anzahlen, keine Mitgliedernamen, Titel oder selbst angelegten Registernamen. Kein Dokument wurde geöffnet.

## 1. Das Ergebnis in Kürze

![Vorher und nachher](vorschau.jpg)

| | Heute | Neu |
|---|---|---|
| Club-Ordner | 11, jedes Jahr bis zu 4 mehr | **7** (dazu „Protokolle“, sobald ein Jahr abgeschlossen wird) |
| Register in Club-Ordnern | 42, davon 26 leer | je Ordner höchstens 6, leere werden ausgeblendet |
| Rücken im Büro-Aktenschrank (Admin) | 18, Ordner und Werkzeuge gemischt | **7 Ordner**, daneben **7 Werkzeuge** |
| Privater Ordner | je Mitglied und Jahr einer, 5–11 Register | je Mitglied **einer für alle Jahre**, 6 Register |

**Das Muster, überall gleich:** Der **Ordner** sagt, *worum* es geht. Das **Register** sagt, *was für ein Papier* es ist.
Das **Jahr** ist nur ein Filter und steht nie mehr im Namen. „Sonstiges“ ist immer das letzte Register.

**Eilig ist ein Punkt:** Alle 16 privaten Ordner gehören zum Jahr 2026. Seit heute legt die App beim ersten Öffnen des Archivs
je Mitglied einen zweiten Ordner „2027“ an. Jetzt hat noch niemand zwei Ordner, die Umstellung ist also gerade besonders einfach.

## 2. Was heute stört

1. **Vier Muster nebeneinander:** Ordner je Jahr (Admin, Personal, Dienstpläne, Protokolle, privat), Dauerordner (Verträge, Schilder …),
   Jahr im Register („2026 › Checklisten“) und Jahr im Registernamen („Wunschplan 2026“).
2. **Der Aktenschrank enthält kaum Akten.** Nur 5 der 18 Rücken führen zu einem Club-Ordner. Der Rest sind Werkzeuge wie Termine
   oder Briefe und zwei Wege ins Archiv. Umgekehrt fehlen dort Verträge, Personal, Admin, Rezepte und Veranstaltungen & Fahrten.
3. **Fast leere Ordner:** 4 der 11 Club-Ordner haben genau ein Dokument, die Clubchronik hat keins.
4. **„Art“ hilft nicht:** 10 von 11 Ordnern haben die Art „Sonstiges“. Die Filterknöpfe Satzung, Versammlungen, Verträge, Finanzen
   und Presse zeigen heute nichts an.
5. **Drei Register für dieselbe Sache:** Dienstzeiten landen privat je nach Weg in „Dienstplan“, „Dienstpläne“ oder „Wunschplan 2026“.
6. **Privat liegt viel unsortiert:** 36 von 98 Dokumenten stehen in „Sonstiges“.

## 3. Club-Ordner neu: aus 11 werden 7

| Neuer Ordner | Wer sieht ihn | Kommt aus | Register |
|---|---|---|---|
| 🎄 **Weihnachtsmarkt** | Clubleitung | Weihnachtsmarkt, künftig auch „Dienstpläne“ | Planung & Dienste · Checklisten · Verträge & Genehmigungen · Einkauf & Kasse · Preise & Werbung · Sonstiges |
| 🚌 **Feste & Fahrten** | Clubleitung | Veranstaltungen & Fahrten | Planung · Buchungen · Teilnehmer · Sonstiges |
| 🤝 **Sitzungen** | Clubleitung | Besprechungen | Einladungen · Unterlagen (mit Entwürfen) · Protokolle · Sonstiges |
| 📜 **Verträge & Finanzen** | Clubleitung | Verträge | Satzung & Recht · Verträge · Versicherungen · Kasse · Sonstiges |
| 👥 **Mitglieder** | Clubleitung | Personal + Admin | Meldungen · Ausleihe · Freud & Leid · Sicherheit · Sonstiges |
| 📚 **Anleitungen & Vorlagen** | Clubleitung | Anleitungen + Schilder | Geräte · App & Anmelden · Schilder · Sonstiges |
| 📖 **Chronik & Presse** | alle Mitglieder | Clubchronik + Zeitungsartikel | Geschichte · Feste & Ehrungen · In Gedenken · Zeitungsartikel · Sonstiges |

- **Rezepte entfällt.** Darin liegt nur ein Dokument, und das ist eine Preisliste vom Weihnachtsmarkt.
- **Protokolle bleibt ein eigener Ordner für alle Mitglieder.** Er entsteht erst beim Jahresabschluss. Mit „Sitzungen“ lässt er sich
  nicht zusammenlegen, weil dort interne Entwürfe der Clubleitung liegen.
- **Regel:** Es werden nur Ordner zusammengelegt, die dieselben Leute sehen. So wird nichts Internes versehentlich öffentlich.
- In „Chronik & Presse“ dürfen Mitglieder wie bisher Beiträge einreichen, sichtbar erst nach Prüfung.

## 4. Privater Ordner neu

Ein Ordner „Mein Ordner“ für alle Jahre, oben ein Jahresfilter.

| Neues Register | Ersetzt | Dokumente heute |
|---|---|---|
| Urkunden & Schulungen | Urkunden, Schulungen | 0 |
| Rechnungen | Rechnungen | 17 |
| Dienste | Dienstplan, Dienstpläne, Wunschplan 2026, Stundenkonto | 25 |
| Meldungen | Meldungen | 11 |
| Fotos | Fotos | 2 |
| Sonstiges | Sonstiges | 36 |

Dazu kommen 7 Dokumente in selbst angelegten Registern. **Selbst angelegte Register bleiben unverändert.**

- Privat bleibt privat: Auch der Admin sieht weiterhin nur Anzahl und Größe.
- Die App schlägt beim Ablegen das passende Register vor. „Sonstiges“ wird nur vorgeschlagen, wenn nichts anderes passt.
- Die Grenze von 50 MB je Mitglied bleibt.

## 5. Dubletten und Versionen

**In den Club-Ordnern gibt es keine zwei völlig gleichen Dateien**, aber mehrere Fassungen derselben Sache.
Ob eine ältere Fassung noch gebraucht wird, zeigt erst ein Blick hinein. Die Empfehlungen stützen sich nur auf Titel und Datum.

| Fund | Wo | Müssen es mehrere sein? |
|---|---|---|
| **Dienstplan Weihnachtsmarkt 2026: 5 Fassungen** (2× 21.11., 2× 23.11., 25.11.) | Weihnachtsmarkt | **Nein.** Die vom 25.11. behalten, die vier älteren belegen 14,6 MB |
| **Preislisten: 4 Stück in 3 Ordnern** (2× 30.10., 02.11., 25.11.) | Weihnachtsmarkt, Schilder, Rezepte | **Nein.** Alle nach Weihnachtsmarkt › Preise & Werbung, die vom 25.11. gilt |
| **„Dienst tauschen“: 2 Fassungen vom selben Tag** | Weihnachtsmarkt | **Nein.** Eine behalten |
| Sicherheits-Check: 2 Berichte (01.10., 02.10.) | Admin | Der neueste genügt |
| Ausleihe: Anfrage und Bescheid | Admin | Ja, zwei verschiedene Schritte |
| Winterhalter: Kurzanleitung und „ohne Enthärter“ | Anleitungen | Vermutlich ja, zwei Ausführungen |
| BRITA: Original und Kurzanleitung | Anleitungen | Ja |
| Werbeplakat: Einzelseite und Doppelseite | Weihnachtsmarkt | Ja, zwei Formate |

**In den privaten Ordnern:**

- 9 überzählige Dokumente mit gleichem Titel im selben Ordner, davon **3 völlig gleiche Dateien**. Das entscheidet jedes Mitglied selbst,
  die App weist nur darauf hin. Fünf davon sind Rechnungen, und zwei gleiche Titel können zwei echte Anträge sein.
- 11 Änderungsmeldungen liegen doppelt, beim Mitglied und im Club-Ordner „Personal“. **Das ist richtig so:** Beide Seiten brauchen ihren Beleg.
- 6 Dateien liegen bei mehreren Mitgliedern (20 Kopien). Auch das bleibt, denn jeder darf seine Kopie behalten oder löschen.

**Damit es künftig nicht wieder passiert:**

1. **„Neue Fassung“ statt neuem Dokument.** Gibt es im Ordner schon eins mit gleichem Namen, fragt die App: „Ersetzt das die alte Fassung?“
   Im Ordner steht nur die aktuelle, darunter „Frühere Fassungen (2)“.
2. **Höchstens 3 Fassungen** bei Plänen, Preislisten und Anleitungen. Ältere schlägt die App für den Papierkorb vor, gelöscht wird nie von selbst.
   Verträge, Protokolle und Rechnungen behalten alle Fassungen.
3. **Gleiche Datei erkannt:** „Liegt schon in Weihnachtsmarkt › Preise & Werbung“, mit dem Knopf „Dorthin“. Geprüft wird nur, was man selbst sehen darf.

## 6. So sieht es in der App aus

**Archiv**, drei Blöcke statt Jahresreihen: 👤 *Mein Ordner*, 🗄️ *Für alle*, 🔒 *Nur Clubleitung*. Oben Suche und Jahr, die Art-Knöpfe entfallen.
Clubleben wird **ein** Ordner mit Jahresfilter und steht mit den Fotoalben unter „Für alle“.

**Büro-Aktenschrank:** genau dieselben 7 Ordner mit denselben Namen, Farben und Zeichen. Der Rücken **„🗂️ Inhaltsverzeichnis“ bleibt** dort als
eigener Ordner (Wunsch Hansi 01.01.2027). Das Verzeichnis ist neu: eine Suche über alles, Filter für Jahr und Art, Ansichten Ordner, Neueste und A–Z,
dazu eine Vorschau beim Antippen (`KC-CLUB-INHALTSVERZEICHNIS-NEU`).

**Büro-Werkzeuge**, getrennt daneben. Keine Funktion fällt weg:

| Werkzeug | Enthält |
|---|---|
| 🗂️ Sitzung | Sitzung, Nachbereitung, Protokolle |
| 📇 Kontakte | Mitglieder, Adressbuch |
| 📅 Termine | Termine |
| 🤍 Freud & Leid | Freud & Leid, Geburtstage |
| ✉️ Schreiben & Drucken | Briefe, Schilder-Druckerei, Druckordner; für den Admin auch „Sprüche“ und „Dienstplan zum Drucken“ aus dem Archiv |
| 💶 Erstattung | Erstattung |
| 🔐 Freigaben | Freigaben (nur Admin) |

**Ablegen in zwei Schritten:** Vorschlag bestätigen („Weihnachtsmarkt › Preise & Werbung?“) oder Ordner und Register antippen.
Neue Ordner und Register gehen weiterhin. Vor einem neuen Club-Ordner zeigt die App aber erst die 7 vorhandenen („Passt es hier hinein?“),
damit es bei wenigen bleibt.

## 7. Umsetzung in KC-Clubapp

| Etappe | Inhalt | Risiko |
|---|---|---|
| **1. Privat** | Ein Ordner je Mitglied statt je Jahr, 6 Register, die drei Dienst-Wege schreiben in „Dienste“ | klein, solange es je Mitglied nur einen Ordner gibt |
| **2. Club-Ordner** | Zusammenlegen auf 7, Jahr als Feld am Dokument | mittel, viele Stellen in App und Server |
| **3. Büro & Archiv** | Aktenschrank und Werkzeuge trennen, drei Blöcke im Archiv | klein, nur Oberfläche |
| **4. Fassungen** | „Neue Fassung“, Hinweis auf gleiche Dateien, Aufräumvorschlag | klein |

**Technik**

- **Eine Registry statt fünf Listen.** Ordner und Register stehen heute in `FESTE_ORDNER`, `ARCHIV_ARTEN` und `ABLAGE_REGISTER` (Server) sowie in
  `ARCHIV_ABLAGE_ARTEN` und `AR_VORSCHLAG` (App). Neu: eine Liste im Server, die App bekommt sie mit `archiv_liste`.
- **Alte Kennungen bleiben gültig:** `besprechungen` zeigt auf „Sitzungen“, `schilder` auf „Anleitungen & Vorlagen“ und so weiter.
  Schilder-Druckerei, Druckordner und Magazin finden ihren Ordner damit weiter.
- **Neue Spalten an `kc_club_archiv_dokumente`:** `jahr` (Vorgabe aus dem Datum, beim Weihnachtsmarkt das Veranstaltungsjahr) und `ersetzt_durch` (Fassungen).
  Der eindeutige Index „Besitzer + Jahr“ wird zu „Besitzer“.
- **Gleiche Dateien** erkennt der Server an der Prüfsumme `sha256`, die jetzt schon bei jeder Datei gespeichert ist.
- **Freigaben:** Ein freigegebener Jahresordner darf durch das Zusammenlegen nicht mehr zeigen als vorher. Die Migration prüft das vor dem Umzug.

**Rückweg:** Vor jedem Umzug merkt sich eine Sicherungstabelle (RLS an, nur `service_role`) den alten Ordner und das alte Register jedes Dokuments.
Leere alte Ordner gehen in den Papierkorb (30 Tage), Dateien werden nicht angefasst.

**Fertig, wenn:**

- die Zahl der Dokumente und alle Prüfsummen vor und nach dem Umzug gleich sind,
- niemand ein Dokument sieht, das er vorher nicht sehen durfte (Test mit Mitglied, Clubleitung und Admin). Einzige gewollte Änderung:
  Die Preisliste aus „Rezepte“ sehen danach nur noch Mitglieder der Clubleitung,
- jeder heutige Weg (Erstattung, Dienstwunsch, Ausleihe, Meldung, Schild, Kontoauszug) im richtigen Register ablegt,
- die vorhandenen Ordner-, Register- und Ablagetests angepasst und grün sind,
- `docs/ORDNER_REGISTER.md`, Hilfetexte und Anleitung stimmen.

Keine neuen Dienste, keine Kosten.

## 8. Entscheidungen (Hansi, 01.01.2027)

| Nr. | Frage | Antwort | Etappe |
|---|---|---|---|
| 1 | Ein privater Ordner für alle Jahre statt jedes Jahr ein neuer? | **Ja** | 1 |
| 2 | „Personal“ und „Admin“ zu „Mitglieder“ zusammenlegen? | **Ja** | 2 |
| 3 | „Rezepte“ auflösen? | **Ja** | 2 |
| 4 | Ältere Fassungen in den Papierkorb? | **Ja, nach Durchsicht.** Hansi schaut erst hinein und bestätigt | nach Durchsicht |
| + | Inhaltsverzeichnis | Rücken behalten, neu machen, „damit man alles findet“, mit Vorschau | vorgezogen |

## 9. Stand Etappe 1

- **Einspielen in dieser Reihenfolge:** Club-Server und App, **danach** die Migration `20270102_kc_club_ordner_einfach_privat.sql`.
  Der neue Server kommt mit altem und neuem Stand zurecht, der alte nicht mit dem neuen. Rückweg: `supabase/rueckweg/` (gleicher Name).
- Von der App abgelegte Schulungsnachweise gehen nach „Urkunden & Schulungen“. „Ausleihe“ entsteht weiter erst, wenn es gebraucht wird.
- Umfasst eine Freigabe durch das Zusammenlegen mehr als vorher, wird sie auf die bisherigen Dokumente eingegrenzt. Zurzeit gibt es keine aktive.
- Migration, zweiter Lauf und Rückweg sind in einer leeren lokalen Datenbank geprüft, an der echten wurde nichts geändert.
- **Einspielen:** freigegeben von Hansi am 01.01.2027 („Ja einspielen“).

## 10. Stand Etappe 2

- **Eine Registry:** `FESTE_ORDNER` im Club-Server. Die App bekommt sie mit `archiv_liste`, ein Test hält Server, App und Migration gleich.
- **Jahr am Dokument** (neue Spalte `jahr`): leer heißt Jahr aus dem Datum. Im Ordner wählt man oben das Jahr, beim Ablegen und Ändern gibt es ein Jahr-Feld.
- **Kennungen bleiben:** `personal` heißt jetzt „Mitglieder“, `besprechungen` „Sitzungen“. Neu sind `fahrten` und `chronik`.
- **Selbst angelegte Register** in Club-Ordnern behalten ihren Namen. „Fotos & Presse“ geht nach „Preise & Werbung“, „Kreuzfahrt“ nach „Planung“ (bleibt als Stichwort).
- **Einspielen in dieser Reihenfolge:** `20270103_kc_club_archiv_jahr.sql` → Club-Server und App → `20270104_kc_club_ordner_zusammen.sql`.
  Der Umzug verschiebt nur, sichert den alten Stand, prüft Anzahl, Dateien und Sichtbarkeit und bricht sonst ab. Geprüft in einer lokalen Datenbank mit
  Umzug, zweitem Lauf, Rückweg und Abbruch.
- **Ältere Fassungen** bleiben alle liegen, bis Hansi sie durchgesehen hat.
- **Einspielen:** freigegeben von Hansi am 01.01.2027 („Ja, Etappe 2 einspielen“).
- **Merke:** `db-einspielen.yml` nimmt nur Aufträge vom Hauptzweig an. Muss eine Migration vor dem Server laufen, kommt sie vorab allein mit `[skip ci]` auf `main`.
- **Offen:** Durchsicht der älteren Fassungen mit Hansi.

## 11. Stand Etappe 3

- **Eingespielt** am 01.01.2027 (KC-Clubapp, 4.241.0). Nur die App ändert sich, keine Migration, Server unverändert.
- **Aktenschrank:** 7 Ordner und das Inhaltsverzeichnis. **Werkzeuge:** 7, darunter. Jeder bisherige Weg und jedes Recht ist geprüft (`tests/ordner-buero.test.mjs`).
- **Ergänzt gegenüber Abschnitt 6:** „Anleitungen ansehen und weitergeben“ steht unter „Schreiben & Drucken“. Es war ein Rücken im alten Schrank und fehlte in der Tabelle.
- **Archiv:** drei Blöcke, ein Ordner „Clubleben“, Jahresfilter. Das Jahr aus dem Regal gilt im geöffneten Ordner weiter.
- **Ablegen in zwei Schritten** gab es schon („Wohin damit? Mein Vorschlag“), dort wurde nichts geändert.
- **Hinweis:** Der Ordner „Protokolle“ erscheint nach dem ersten Jahresabschluss im Archiv, nicht im Aktenschrank. Im Büro stehen Protokolle beim Werkzeug „Sitzung“.
- **Einspielen:** freigegeben von Hansi am 01.01.2027.
- **Offen:** Durchsicht der älteren Fassungen.

## 12. Stand Etappe 4

- **Eingespielt** am 01.01.2027 (KC-Clubapp, 4.242.0), freigegeben von Hansi: Migration `20270105_kc_club_archiv_fassungen.sql`, Club-Server, App.
- **Wie in Abschnitt 5:** „Ersetzt das die alte Fassung?“, „Frühere Fassungen (n)“, Hinweis auf gleiche Dateien mit „Dorthin“, Vorschlag ab der 4. Fassung.
- **Ergänzt:** „🧹 Aufräumen“ je Ordner zeigt auch gleiche Namen („Gehört das zusammen?“). So macht Hansi die Durchsicht der älteren Fassungen selbst in der App.
- **Schutz:** Wird ein Dokument aus „nur Clubleitung“ in einen Ordner für alle verschoben, bleiben seine früheren Fassungen zurück.
- **Reihenfolge beim Einspielen:** Migration zuerst, dann Server und App. Ohne die neue Spalte gingen Blättern und Verschieben im Archiv nicht.
- **Offen:** Durchsicht der älteren Fassungen durch Hansi über „🧹 Aufräumen“.

## 13. Prüfung der Inhalte und Dokument-Suche

- **Geprüft** am 01.01.2027: alle Club-Ordner nach Titel, Ordner und Register, kein Dokument geöffnet. Private Ordner nur nach Anzahl je Register.
- **Ergebnis:** 8 Dokumente liegen nach dem Titel im falschen Register oder Ordner, 7 davon unter „Weihnachtsmarkt“. Der Rest passt.
- **Gebaut** (4.243.0, nur App, noch nicht eingespielt): Live-Suche im Archiv, in jedem Ordner und im Büro; „Liegt vielleicht falsch“ in „🧹 Aufräumen“.
- **Privat:** 35 von 97 Dokumenten stehen in „Sonstiges“. Jedes Mitglied bekommt die Vorschläge nur im eigenen Ordner.

**Druckstudio (4.243.0, Freigabe Hansi 01.01.2027):** „Schreiben & Drucken“ und der Drucker auf dem Schreibtisch sind jetzt ein Werkzeug „🖨️ Druckstudio“ mit vier Gruppen (Weihnachtsmarkt · Schilder & Gestaltung · Briefe & Karten · Listen & Vorlagen). Kein Weg und kein Recht ist weggefallen.

**Umgelegt am 01.01.2027 (Auftrag Hansi):** die 8 falsch einsortierten Dokumente liegen jetzt am richtigen Platz. Sichtbarkeit unverändert (nur Clubleitung), nichts gelöscht, keine Datei geöffnet. Alter Platz für den Rückweg: `kc_club_archiv_umzug`, Etappe `umlegen-2027-01-01`.

**Fassungen zusammengefasst am 01.01.2027 (Auftrag Hansi):** Dienstplan Weihnachtsmarkt Werne 2026 (aktuell 25.11.2026, 4 frühere) und „Dienst tauschen Club App“ (aktuell 04.12.2026, 1 frühere). Nichts gelöscht; Rückweg: `kc_club_archiv_umzug`, Etappe `fassungen-2027-01-01`.
