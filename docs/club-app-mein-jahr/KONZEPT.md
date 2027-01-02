# Club-App: Mein Club-Jahr – Konzept

**Status:** eingespielt am 31.12.2026 (App 4.222.0, Server 4.120.0), zuletzt ergänzt am 02.01.2027 (App 4.245.0) · **Stand:** 31.12.2026
**Feature-ID:** `KC-CLUB-MEIN-JAHR` (Repo KC-Clubapp)
**Wunsch Hansi 31.12.:** „Eine personalisierte Statistik. Hallo Manfred, so war dein Jahr 2026 mit der Köcheclub-App … auf Kopfbogen mit Logo und CD.“

## 1. Idee

Jedes Mitglied bekommt im Januar seinen persönlichen Jahresrückblick: erst kurz am Handy, auf Wunsch als eine A4-Seite auf dem Club-Kopfbogen.

![Das Blatt](blatt.png)
![Am Handy](app.png)

Alle Zahlen in den Bildern sind ausgedacht. PDF: [`Mein-Club-Jahr-Entwurf.pdf`](Mein-Club-Jahr-Entwurf.pdf)

Gebaute Fassung mit Musterzahlen: [Einzelblatt](Muster-Einzelblatt.pdf), [Übersicht aller](Muster-Uebersicht-alle.pdf), [Handy](Muster-Handy.png)

**Ergänzung Hansi 31.12.:** „Als Vergleich will ich die Blätter der anderen sehen als Statistik. Alle gesamten auf ein Blatt oder mehrere Blätter.“
Dafür gibt es unter Technik „Club-Jahr: alle im Vergleich“ (nur Admin): Liste nach neun Werten sortierbar, jedes Blatt einzeln, Druck als Übersicht, Einzelblätter oder beides.

## 2. Ablauf

1. Ab 2. Januar erscheint einmal die Karte „Dein Club-Jahr ist fertig“, nach dem Neujahrsgruß und nie gleichzeitig mit ihm. Bis 31. Januar.
2. „Mein Jahr ansehen“ zeigt die vier Hauptzahlen, darunter Monate, Lieblingsplätze und den Rest.
3. Knöpfe: PDF oder Drucken, Ablegen im eigenen Ordner, Vorlesen.
4. Dauerhaft unter Meins → „Mein Club-Jahr“, später mit Jahresauswahl.

## 3. Zahlen und Herkunft

| Zahl | Quelle | Vorhanden seit |
|---|---|---|
| Online-Stunden, eigene und alle | `kc_club_nutzung_person.sichtbar_s` (nur sichtbare App) | **08.11.2026** |
| Geschrieben, eigene und alle | `kc_communication_messages`, nur Anzahl | Start der App, Ende 09/2026 |
| Bekommen | **neu:** Anzahl fremder Nachrichten in den eigenen Chats seit Beitritt (`joined_at`) | Start der App |
| Menüpunkte | `kc_club_nutzung_person.bereiche`, nur Hauptbereiche (`NZ_NAMEN`, `nzOber`) | **08.11.2026** |
| Lieblingszeit | `kc_club_nutzung_person.stunden` | **08.11.2026** |
| Tage, Termine, Abstimmungen, Fotos, Anrufe | `kc_club_nutzung_bericht` | Start der jeweiligen Funktion |
| Blumen im Clubgarten, „x von 11“, auch 0 (Wunsch Hansi 02.01.2027, App 4.244.0) | `kc_club_garten.pflanzen`, nach Saatdatum, alle Arten | Start des Gartens, 11/2026 |

- **2026 ist kein volles Jahr.** Die Fußnoten auf dem Blatt sagen das. Fehlende Zeiten werden nicht hochgerechnet.
- „Von x Menüpunkten“ zählt nur Bereiche, die das Mitglied öffnen darf (Büro und Sicherheits-Check sieht nicht jeder).
- Gelöschte und selbstlöschende Nachrichten sind nicht mehr zählbar. Das Blatt nennt also die Nachrichten, die am Stichtag noch da sind.
- Ist ein Wert 0, entfällt das Feld („0 Anrufe“ wirkt wie ein Vorwurf). Bei sehr wenig Nutzung kommt eine kurze, freundliche Fassung.
- Mitglieder sehen nur ihr eigenes Blatt. Den Vergleich mit Namen sieht nur der Admin; das steht für die Mitglieder in der Hilfe (unter dem Blatt entfernt, Wunsch Hansi 02.01.2027, App 4.245.0).

## 4. Technik

- Neues Teil `teile/meinjahr.js` (lädt erst beim Öffnen), Druckart `DRUCKARTEN.mein_jahr` über das vorhandene Druck-System. Kopf und Fuß nur aus `cdKopf()`/`cdFuss()`.
- Neue Server-Aktion `mein_jahr`: liefert die eigenen Zahlen und die Club-Summen, mit `alle` (nur Admin) die Zahlen aller. Vor dem Festschreiben bekommt nur der Admin vorläufige Zahlen.
- Neue Tabelle `kc_club_jahresrueckblick` (Mitglied, Jahr, Zahlen): Einmal nach dem Jahreswechsel berechnet und festgeschrieben, damit das Blatt immer gleich bleibt, auch wenn Nachrichten gelöscht werden. RLS an, Rechte nur für `service_role`, in Spiegel und Sicherung.
- Festschreiben am 2. Januar um 4 Uhr in der vorhandenen Wartung (bei Ausfall an den folgenden Januartagen). Kein neuer Dienst, keine Kosten.
- Nur Anzahlen und Dauer, nie Inhalte (AGENTS Regel 19). Entwicklung und Tests nur mit Beispieldaten.
- Nicht dabei: Probephase, Gäste, Aushilfen, Testkonten (dort wird auch heute nicht gezählt).
- Die Karte kommt einmal je Gerät, „Später“ schließt sie. Ein eigener Schalter für alle wurde nicht gebaut.

## 5. Tests

1. 1.1.: keine Karte. 2.1.: Karte erst nach dem Neujahrsgruß. 1.2.: keine Karte mehr.
2. Mitglied A kann die Zahlen von B nicht abrufen.
3. Summe der eigenen Nachrichten je Monat = Hauptzahl; geschrieben + Nachrichten der anderen = alle.
4. Nachricht nach dem Festschreiben gelöscht: Blatt unverändert.
5. Nullwerte, sehr wenig Nutzung, langer Vorname, Eintritt mitten im Jahr.
6. Druck bleibt auf einer A4-Seite, auch im Nachtmodus der App; CD-Vertragstest grün.

## 6. Definition of Done

- [x] Entwurf und offene Punkte freigegeben
- [x] Tests aus Abschnitt 5 und vorhandene Tests grün, Sichtprüfung im abgeschirmten Browser
- [x] Hilfetext, `CHANGELOG.md`, Version nach Versionsvertrag
- [x] Eingespielt zum regulären Termin oder auf „Einspielen“

## 7. Entscheidungen

1. 2026 wird ausgegeben, mit Fußnoten (Hansi 31.12.2026).
2. Der Admin sieht die Zahlen aller im Vergleich (Hansi 31.12.2026).
