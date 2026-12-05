# Konzept: Kontoauszug in der Club-App („Mein Stundenkonto“ → 🧾 Kontoauszug)

| | |
|---|---|
| Feature-ID | **KICC-F-115** · Club-App `KC-CLUB-KONTOAUSZUG` · DP2 `DP2-F-KONTO-02` |
| Stand | Konzept, 05.12.2026 (Wunsch Hansi) · Entscheidungen 05.12.2026 eingearbeitet (Abschnitt 8) |
| Betroffen | `KC-Clubapp` (Stundenkonto, Druck-System, kc-club-Server), `dp3` (Kontoauszug-Kern, Veröffentlichung), KICC (Dokumentation, Datenvertrag) |
| Baut auf | KICC-F-113 (Stundenkonto, `kc_dp_konto_published`, Vertrag `KC_DP_KONTO_V1`) |

## 1. Ziel

In der Club-App gibt es unter **Meins → ⏱️ Mein Stundenkonto** einen Knopf **🧾 Kontoauszug**.
Er zeigt den Kontoauszug der Person **so aufgebaut wie in dp3**. Von dort aus kann man ihn:

- als **PDF** ansehen und speichern,
- **drucken**,
- **weiterleiten** (Teilen an WhatsApp, Mail usw. oder „💬 In der Club-App senden“),
- **im eigenen Ordner ablegen** (Archiv, Register „Stundenkonto“).

Grundsatz: **eine Wahrheit.** Die Zahlen rechnet dp3. Die Club-App zeigt sie an und rechnet nichts Eigenes (AGENTS 3, wie schon KICC-F-113).

## 2. Ist-Stand (geprüft im Code)

### 2.1 dp3 – Personenkonto / Kontoauszug (`src/ui/person-account-print.js`, Build 326)

**Blatt:** A4 quer, 12 Zeilen je Blatt (mit Logo-Kopf) bzw. 14 (kleiner Kopf). Je Person eine neue Seite.

**Kopf** (wählbar: „Mit Logo und QR-Code“ / „Kleine Kopfzeile“ / „Ohne“):
- KC-Logo · **„Personenkonto · ‹Name›“** · Zeitraum „Mo., 01.12.2026 bis …“
- rechts „Köcheclub Werne · since 1991“ und persönlicher QR-Code
- Name wahlweise Klarname oder Pseudonym

**Tabelle – eine Zeile je Tag:**

| Spalte | Inhalt |
|---|---|
| Datum | Wochentag + Datum, darunter Marker: *korrigiert* · *Buchung fehlt* · *Meldung ausstehend/offen* · *nicht da* · *Rückmeldung offen* · *keine Antwort* |
| Wunsch | Zeitfenster aus dem Dienstwunsch (Art des Wunsches als Unterzeile) |
| Soll | geplante Dienste (Uhrzeit, Bereich) |
| Ist geprüft | gezählte Ist-Zeiten; Kennzeichen ★ Sondereinsatz, ✅ selbst bestätigt, ✏️ selbst geändert/korrigiert; dazu ⏳-Hinweise (gemeldet, wartet, abgelehnt …) ohne Stunden |
| Ist aus Buchungen | Rohbuchung mit Quelle (Kasse, TimeClock, Datei, Korrektur, Meldung …) |
| Δ W→S | Soll − Wunsch *(nur „Alle Abweichungen“)* |
| Δ S→I | Ist − Soll (grün +, rot −) |
| Δ W→I | Ist − Wunsch *(nur „Alle Abweichungen“)* |
| Tageszeit | Stunden des Tages (Ist, sonst Buchung), fett |

Zeilenfarben: korrigiert = gelblich hinterlegt, Buchung fehlt = roter Rand links.

**Summenblock** (6 Spalten, nach dem letzten Blatt): Einsätze Soll/Ist · Wunsch · Soll · Ist geprüft · Rohbuchungen · Ø je Ist-Einsatz · Buchungen fehlen · Nachbearbeitet · davon Sondereinsätze · *gemeldet, nicht bestätigt (nicht in der Summe)* · *davon selbst bestätigt* · *⏳ Rückmeldung wartet* · *🚫 nicht da* · *keine Antwort* · Δ W→S · Δ S→I · **Gesamtstunden Ist**.

**Grafikseite** (optional): Säulen je Tag (Wunsch links, Ist rechts, Soll als blauer Strich, „fehlt“ schraffiert) · Gesamt-Balken Wunsch/Soll/Ist mit Ist−Soll, Ist−Wunsch, „Einsätze x von y“ · Tagesverlauf 8–24 Uhr als Zeitspuren.

**Fuß:** „Personenkonto · Name“ · „Seite x von y“ · „Internes Dokument“.

**Optionen:** Von/Bis · Namensanzeige · Nur Tage mit Eintrag / alle Kalendertage · Spalten Kompakt/Alle Abweichungen · Kopfzeile · Ausgabe (je Person neue Seite) · Grafikseite · Präsentationsbeispiel.

### 2.2 dp3 → Club-App heute (`src/core/konto-publish.js`, Vertrag `KC_DP_KONTO_V1`)

dp3 veröffentlicht je Ist-Eintrag: Datum, Start/Ende, Pause, **gezählte Minuten**, Art (stand/sonder/erstattung), Anlass, Tätigkeit, Quelle, *korrigiert*, *abgeschlossen*.
**Nicht** veröffentlicht werden: Wunsch, Soll je Tag aus Sicht von dp3, ursprüngliche Rohbuchung (Originalzeiten), Tagesmarker (Buchung fehlt, nicht da, Rückmeldung …), Summenwerte.

### 2.3 Club-App heute (`teile/stundenkonto.js`, Version 4.11.0)

- Mein Stundenkonto mit Filtern (Tag/Monat/Jahr/Alles, Anlass, Art, Stand), Diagrammen und km.
- Knopf **„📄 Als PDF / Drucken“** → Druckart `stundenkonto`: eine **Liste** (ID, Datum, Zeit, Std., Anlass, km, Stand) – **nicht** der Aufbau des dp3-Kontoauszugs.
- Das zentrale Druck-System hat in jeder Vorschau schon: **🖨️ Drucken**, **📄 PDF speichern / teilen** (eigenes PDF, kein fremder Dienst), **💬 In der Club-App senden**, und **🗄️ In meinem Ordner ablegen** – letzteres nur, wenn die Druckart `ablegen` angibt. `stundenkonto` gibt es **nicht** an.

**Fazit:** Drucken, PDF, Weiterleiten und Ablegen sind fertig vorhanden und werden **wiederverwendet**. Neu sind nur der Aufbau wie in dp3 und die dafür fehlenden Daten.

## 3. Lösung

### 3.1 Datenweg: dp3 veröffentlicht die fertigen Tageszeilen (Vertrag `KC_DP_KONTO_V2`)

dp3 hat die Rechnung schon (`buildRows` + `summary`). Statt sie in der Club-App nachzubauen, veröffentlicht dp3 **die Tageszeilen seines Kontoauszugs** mit:

- neue Tabelle **`kc_dp_konto_tage_published`** (rein additiv, gleiches Muster wie `kc_dp_konto_published`: RLS an, keine Rechte für anon/authenticated, Lesen nur kc-club über service_role, Schreiben nur über eine Funktion mit Planungsrolle).
- je Person und Tag eine Zeile:

| Feld | Bedeutung |
|---|---|
| `org_id`, `event_id`, `person_id`, `work_date` | Schlüssel (eindeutig) |
| `wunsch` jsonb | Liste `{von, bis, art}` |
| `soll` jsonb | Liste `{von, bis, bereich}` |
| `ist` jsonb | Liste `{von, bis, kennz}` – kennz z. B. `sonder`, `self_confirm`, `self_change`, `korrigiert` |
| `buchungen` jsonb | Liste `{von, bis, quelle}` (Originalzeiten) |
| `hinweise` jsonb | Codes `wartet`, `nicht_da`, `abgelehnt`, `keine_antwort`, `gemeldet` … mit kurzer Zeitangabe, **ohne** Freitext |
| `w_min`, `s_min`, `i_min`, `b_min`, `sp_min`, `p_min` | Minuten Wunsch/Soll/Ist/Buchung/Sonder/gemeldet |
| `marker` | `korrigiert`, `buchung_fehlt`, `meldung_offen`, `nicht_da`, `rueckmeldung_offen`, `keine_antwort` oder leer |
| `checksum`, `status` (`published`/`removed`), `published_at` | wie V1 |

- dp3 erzeugt die Zeilen mit **`K.personAccountPrint.buildRows`** (keine zweite Rechnung), im selben Auto-Sync-Takt wie heute (höchstens alle 5 Min., nur bei Änderung, Prüfsumme je Zeile).
- **Nicht** veröffentlicht: Stimmungs-Gesicht (nur für die Person in dp3), Gründe als Freitext, Präsentationsbeispiele, Testpersonen.
- V1 bleibt unverändert bestehen (Stundenkonto, Fahrtkosten nutzen sie weiter).

### 3.2 Club-Server (`kc-club`)

Neue Aktion **`kontoauszug`** (`person`, `von`, `bis`, optional `veranstaltung`):
- Rechte wie `stundenkonto`: jeder nur sich selbst; Clubleitung/Planer auch andere (Ansehen wird protokolliert).
- liest `kc_dp_konto_tage_published`, sortiert, gibt Zeilen + `standDp2` zurück.
- Summen werden aus den Minuten der Zeilen **nur addiert** (wie dp3 `summary`), nicht neu berechnet.
- Tage im Zeitraum, für die dp3 noch nichts veröffentlicht hat, aber die Club-App Daten hat (Kasse-Stechuhr, gemeldete Heimarbeit): eigene Zeile **„⏳ noch nicht von DP2 geprüft“**, zählt nicht in die Summe (AGENTS 11: UNKNOWN nie als OK).

### 3.3 Club-App – Bedienung

In **Mein Stundenkonto**, neben „📄 Als PDF / Drucken“:

```
[ 🧾 Kontoauszug ]   [ 📄 Liste als PDF / Drucken ]
```

Antippen → Auswahlfenster (über `druckStarten("kontoauszug")`):

- **Zeitraum:** übernimmt den aktuellen Filter (Monat/Jahr/Veranstaltung), änderbar über Von/Bis; Schnellknöpfe „Diese Veranstaltung“, „Dieser Monat“, „Dieses Jahr“.
- **Spalten:** Alle Abweichungen (Vorgabe, wie DP2) / Kompakt.
- **Tage:** Nur Tage mit Eintrag (Vorgabe) / alle Kalendertage.
- **Grafikseite mitdrucken** (Haken, Vorgabe **an** – Entscheidung 4).

Dann **Vorschau** (A4 quer) mit den vorhandenen Knöpfen:

| Knopf | Was passiert | Status |
|---|---|---|
| 🖨️ Drucken | Druckdialog (dort auch „Als PDF speichern“) | vorhanden |
| 📄 PDF speichern / teilen | echtes A4-PDF auf dem Handy, Teilen an WhatsApp/Mail/Dateien | vorhanden |
| 💬 In der Club-App senden | PDF als Anlage in „Neue Nachricht“ | vorhanden |
| 🗄️ In meinem Ordner ablegen | PDF in den eigenen Archiv-Ordner des Jahres | vorhanden, wird für `kontoauszug` eingeschaltet |

**Ablegen bei anderen (Entscheidung 2):** Erstellt Clubleitung/Planer den Auszug eines Mitglieds, landet das PDF im **Ordner des Mitglieds** (Jahresordner, Register „Stundenkonto“), nicht im eigenen.
Dafür neue Server-Aktion `kontoauszug_ablegen` (`person`, PDF): prüft dieselben Rechte wie `kontoauszug`, sucht den persönlichen Ordner des Mitglieds (Jahr des Zeitraums, sonst aktuelles Jahr), legt dort ab und protokolliert (`kontoauszug_abgelegt`, wer/für wen/Zeitraum). Fehlt der Ordner oder liegt er im Papierkorb, gibt es eine klare Meldung und nichts wird anderswo abgelegt. Das Mitglied bekommt einen kurzen Hinweis „🧾 Dein Kontoauszug liegt in deinem Ordner“. Beim eigenen Auszug bleibt es beim vorhandenen `druckAblegen` (eigener Ordner). Der Knopf heißt dann „🗄️ Im Ordner von ‹Vorname› ablegen“.

Ablage-Einstellung der Druckart:
`ablegen: { register: ["Stundenkonto", "Sonstiges"], stichworte: "Kontoauszug, Stundenkonto, ‹Veranstaltung›" }`
Dateiname: `Kontoauszug_‹Name›_‹Zeitraum›.pdf` (z. B. `Kontoauszug_Hans-Joachim_Koch_Weihnachtsmarkt_2026.pdf`).

### 3.4 Aufbau des PDFs in der Club-App

Wie dp3 (Abschnitt 2.1), angepasst an das Club-Druck-System:

- **Kopf:** Club-Kopfbogen (Kochmütze, Weinrot/Gold, KC-CLUB-CD) · „Kontoauszug · ‹Name›“ · Zeitraum · „Stand DP2: ‹Datum›“ (orange, wenn älter als 7 Tage).
- **Tabelle:** dieselben Spalten und Marker wie dp3 (Datum · Wunsch · Soll · Ist geprüft · Ist aus Buchungen · Δ · Tageszeit); dieselbe Einfärbung (korrigiert, Buchung fehlt); 12 Zeilen je Blatt, „Blatt x von y“.
- **Summenblock:** dieselben Felder wie dp3; „nicht in der Summe“-Werte gelb.
- **Grafikseite:** dieselben drei Grafiken; das SVG-Zeichnen wird als kleiner gemeinsamer Baustein aus dp3 übernommen (gleiche Formeln, KC-CD-Farben) – keine fremde Bibliothek.
- **Fuß:** „Kontoauszug · Name“ · „Seite x von y“ · „Persönliches Dokument – Daten aus DP2“.
- Kein QR-Code in Phase 1 (dp3-QR braucht die personalisierten Formulare von dp3).

### 3.5 Stufen

| Stufe | Inhalt | Ergebnis |
|---|---|---|
| **A – sofort nutzbar** | Club-App: Knopf 🧾 Kontoauszug, Druckart `kontoauszug` mit `ablegen`, Aufbau wie dp3 mit den **heute** vorhandenen Daten (Ist geprüft aus V1, Soll aus `kc_dp_plan_published`). Spalten Wunsch/Buchungen zeigen „– (folgt mit DP2-Update)“, Δ nur S→I. | Button, PDF, Druck, Teilen, Ablegen laufen |
| **B – gleiche Zahlen wie dp3** | dp3 veröffentlicht V2-Tageszeilen (3.1), Migration im Club-App-Repo, Server-Aktion `kontoauszug` liest V2. Alle Spalten, Marker und Summen wie dp3. | 1 : 1 wie dp3 |
| **C – Ausbau** (optional) | Kontoauszug für mehrere Mitglieder auf einmal (Clubleitung), Ablage im Ordner des Mitglieds, QR-Code | nach Rückmeldung |

**Entschieden (3): A und B werden zusammen geliefert.** Die Platzhalter aus Stufe A („folgt mit DP2-Update“) bleiben nur als Rückfall, falls für einen Zeitraum noch keine V2-Zeilen veröffentlicht sind (dann sichtbar markiert). Die Ablage im Ordner des Mitglieds ist aus Stufe C in den Lieferumfang gewandert (Entscheidung 2); offen in C bleiben Sammeldruck mehrerer Mitglieder und QR-Code.

## 4. Sicherheit und Datenschutz

- Jedes Mitglied sieht nur den eigenen Auszug; andere nur Clubleitung/Planer, mit Protokoll (`kontoauszug_angesehen`).
- Neue Tabelle: RLS an, alle Rechte entzogen, nur service_role und die Veröffentlichungsfunktion (Rolle admin/planner/duty_manager); Eintrag im Security-Definer-Register, Datenvertrag, Spiegel/Sicherung (sensitive) – wie V1.
- Keine Chat-/Nachrichteninhalte, keine Freitext-Gründe, keine Stimmung (AGENTS 19, Datensparsamkeit).
- PDF entsteht auf dem Gerät; nichts geht an fremde Dienste (AGENTS 6/15).

## 5. Zero-Cost-Check

Keine neuen Abhängigkeiten. PDF über das vorhandene `druckPdfBlob`, Teilen über `navigator.share`, Ablage über `archiv_hochladen`, Grafiken als eigenes SVG. Supabase im bestehenden Rahmen (eine zusätzliche kleine Tabelle).

## 6. Tests

| Test | Repo |
|---|---|
| `buildRows` → V2-Zeilen: Minuten und Marker identisch zum Kontoauszug, Stimmung/Gründe/Präsentation nicht enthalten | dp3 `tools/test-konto-publish.mjs` (erweitern) |
| Veröffentlichungsfunktion: nur Planungsrolle, Prüfsumme, weiches Entfernen | Club-App Migrationstest |
| Server `kontoauszug`: nur eigene Daten, andere nur mit Recht + Protokoll, „⏳ noch nicht geprüft“-Tage zählen nicht | Club-App `tests/` |
| Gleichheit: dieselben Beispieldaten ergeben in dp3 und Club-App dieselbe Gesamtsumme Ist | Club-App + dp3 (gemeinsame Testdatei) |
| Druckart `kontoauszug`: hat `ablegen`, Dateiname, 12 Zeilen je Blatt, Summenblock nur auf dem letzten Blatt, Grafikseite standardmäßig an | Club-App `tests/stundenkonto.test.mjs` |
| `kontoauszug_ablegen`: Mitglied darf nur in den eigenen Ordner, Clubleitung/Planer in den Ordner des Mitglieds, Protokoll + Hinweis an das Mitglied, kein Ordner → Fehler statt Ersatzablage | Club-App `tests/` |
| Visual-TÜV: Vorschau hell/dunkel, A4 quer, Handy schmal | Playwright-Screenshots |

## 7. Definition of Done

- [ ] Knopf 🧾 Kontoauszug in Mein Stundenkonto (eigenes Konto; Clubleitung/Planer auch für andere).
- [ ] Auszug für ein Mitglied durch Clubleitung/Planer liegt im Ordner des Mitglieds (protokolliert, Mitglied informiert).
- [ ] Vorschau im Aufbau wie dp3 inkl. Wunsch-Spalten und Grafikseite (Vorgabe an); Drucken, PDF teilen, In Club-App senden, Im Ordner ablegen funktionieren auf Android, iPhone und PC.
- [ ] Summe „Gesamtstunden Ist“ in Club-App und dp3 für dieselbe Person und denselben Zeitraum gleich.
- [ ] Veraltete Daten (> 7 Tage) und ungeprüfte Tage sichtbar markiert.
- [ ] Tests grün, Zero-Cost-Check, Security-Review, Versionen erhöht (Club-App 4.12.0, dp3 nächster Build), CHANGELOGs, Hilfetext „Kontoauszug“ in der Club-App.

## 8. Entscheidungen (Hansi, 05.12.2026)

1. **Wunsch-Spalte: ja** – wie dp3 mit Wunsch, Δ W→S und Δ W→I (bei „Alle Abweichungen“; in „Kompakt“ wie dp3 nur Δ S→I).
2. **Ablegen bei anderen: im Ordner des Mitglieds** (siehe 3.3, Server-Aktion `kontoauszug_ablegen`).
3. **Stufen: A + B zusammen** – dp3 wird im selben Zug angepasst (V2-Veröffentlichung).
4. **Grafikseite: standardmäßig an.**

## 9. Umsetzung (05.12.2026, Arbeitszweig `ccr-ca4078c6-xplr2i`, noch nicht eingespielt)

| Repo | Stand | Inhalt |
|---|---|---|
| dp3 | Build 340 RC | `konto-publish.js` 0.2.0: Tageszeilen V2 aus `buildRows`, eigener Takt, Fehler sichtbar in `state.lastTageError`; `supabase-provider.js` `publishKontoTage`; `person-account-print.js` gibt Beschriftungs-Helfer frei. Test `tools/test-konto-publish.mjs` erweitert. |
| KC-Clubapp | 4.12.0 | Migration `20261205_kc_dp_konto_tage_published.sql`; Server `kontoauszug`, `kontoauszug_ablegen`, Kern `archivEingangLegen` (aus `archiv_eingang_senden` herausgelöst, Verhalten gleich); `teile/stundenkonto.js` Knopf 🧾 Kontoauszug + Druckart `kontoauszug`; `druckAblegen` mit `ablegen.fuer`. Test `tests/kontoauszug.test.mjs`. |

Abweichungen vom Konzept:
- **Ablage beim Mitglied** läuft über den vorhandenen **Eingangskorb** (Status „zur Prüfung“): das Mitglied übernimmt den Auszug selbst in seinen Ordner. So bleibt der persönliche Ordner privat (Kern KC-CLUB-EINGANGSKORB, AGENTS 3). Fehlt der Ordner des Jahres, wird er angelegt; liegt er im Papierkorb, gibt es eine Fehlermeldung.
- Register: persönliche Ordner haben kein Register „Stundenkonto“ – der Auszug landet in „Sonstiges“.
- Grafiken in den DP2-Farben (Wunsch hellgrün, Soll blau, Ist grün, fehlt rot schraffiert), damit Club-Auszug und DP2-Auszug gleich aussehen; Kopf/Fuß im Club-CD.

Einspielen: Migration und Server/App der Club-App zum nächsten Termin (12 Uhr / 23:50 Uhr), dp3 Build 340 danach oder zeitgleich. Reihenfolge egal: ohne Migration meldet DP2 den Fehler nur für V2, ohne DP2 340 zeigt die Club-App den Rückfall V1.
