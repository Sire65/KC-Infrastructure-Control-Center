# Konzept: Tagesabschluss per QR-Code – einfach an der Kasse, gezählt beim Kassenwart

Feature-ID: **KC-KASSE-ABSCHLUSS-QR** · Stand 29.11.2026 · Status: **Stufe 1 gebaut** (Kasse, Zweig `claude/abschluss-qr`), Stufe 2–3 offen

**Entscheidungen Hansi 29.11.2026:** „Ja bauen, eine Karte für alle, Vorschläge so übernehmen. Punkt 5 nicht, keine Meldung. Alles
bedienerfreundlich, logisch teilweise ausgegraut wenn nicht relevant, alles ordentlich untereinander, übersichtlich.“
→ F1 eine Karte · F2 ohne PIN · F3 alle vier Arten, „Beim Kassenwart“ vorgewählt · F4 vorhandene Abschluss-Berichte erweitern · F5 keine Meldung.

**Umsetzung Stufe 1:** Karte heißt `CMD-TAGESABSCHLUSS` (gleiches Muster wie der heutige Kassenfunktionen-QR `CMD-KASSENFUNKTIONEN`, statt des
oben skizzierten `KCDAY1:`). Der Kassenfunktionen-QR mit PIN (KC-KASSE-KASSENFUNKTIONEN-QR, ebenfalls 29.11.) bleibt unverändert.

**Befund für Stufe 2–3:** Die Edge Function `kc-finance-bridge` (nur im Supabase-Projekt, Quelle nicht in Kasse/Club-App/KICC) nimmt
`closing_report_upsert` nur mit Ist-Betrag und Differenz an und gibt `closing_report_list` nur Admins heraus; die KC Verwaltung importiert
diese Berichte. Offene Abschlüsse dort abzulegen braucht also eine Änderung an der produktiven Edge Function und eine Prüfung der KC Verwaltung
(Regel 10: Analyse → Auswirkung → Recovery-Punkt → Autorisierung). Bis dahin läuft der heutige Weg weiter: Abschluss über den Mini-PC an den
PC-Manager, der Kassenwart zählt im Money Butler.
Betrifft: Repository `Kasse` (POS, PC-Manager, Money Butler). Nur Konzept, noch kein Code.

Wunsch Hansi 29.11.2026: „Der Ablauf scheint mir zu kompliziert zu sein. Erst lange drücken, viele Funktionen. Besser einen
QR-Code erstellen, der genau nur den Tagesabschluss aufmacht. Dort dann anklicken, was man machen will: zählen, wiegen, nur
Scheine eingeben. Oder Abschluss beim Kassenwart. Dann per Mini-PC in die Datenbank schicken, und der Money Butler greift am
nächsten Tag darauf zu.“

---

## 1. Wie es heute ist (geprüft im Code, Stand Kasse 29.11.2026)

| Schritt | Heute |
|---|---|
| Hinkommen | „Mehr“ → Fenster **„Weitere Funktionen“** mit **über 20 Knöpfen** (Letzter Bon, X-Bericht, Trinkgeld, Pfand, Entnahme, Gutschein, Helfer, Wertmarke, Eröffnung, **Tagesabschluss**, Bargeldübergabe, Stoßbetrieb, Training, Währungsrechner …). Der Service-Bereich braucht zusätzlich **5 Sekunden langes Drücken** aufs Logo. |
| Fenster „Tagesabschluss“ | Oben 10 Kennzahlen (Anfangsbestand, Barverkäufe, Trinkgeld, Entnahmen, Soll, Personal, Helfer, Belege, Konto, Umsatz), darunter die Detail-Blöcke des X-Berichts, dann erst **„Ist-Bestand erfassen“**. |
| Zählarten | Gibt es schon: **Später im Money Butler** · **💶 Nur Scheine zählen** (Kästchen „Münzen/Rollen später“) · **🔢 Zählen** · **⚖ Wiegen** (`shared/kc-closing-count-ui.js`). |
| Abschluss | „Abschlusscode erzeugen“ → `KCLOSE1:`-Code + QR, still gesichert über den Companion auf dem Mini-PC (`meldeAbschluss`, nur `status:"fertig"`). |
| Weiter | Mini-PC (`127.0.0.1:47392/abschluesse`) → PC-Manager → KC Verwaltung (`closing_report_*`). Gezählt wird bisher entweder an der Kasse **oder** im Money Butler, der seine Zählung (`KCOUNT1`, `cash_count_create`) **an den PC-Manager schickt**. |
| Money Butler | Liest die Abschlüsse der Kasse **nicht** selbst – der Kassenwart muss Kasse und Markttag von Hand wählen und weiß dabei den Soll-Betrag nicht. |

**Was also schon da ist und bleibt:** alle vier Zählarten, KCLOSE1, der stille Weg über den Mini-PC, die Kassetten-Nachzählung
(KC-MB-KASSETTE-NACHZAEHLUNG), die Regel „UNKNOWN nie als OK“. **Neu ist nur der Weg dahin und der Rückweg zum Money Butler.**

---

## 2. Neuer Ablauf in einem Bild

```
 Abends am Stand                       Mini-PC                 Datenbank                  Am nächsten Tag
 ───────────────                       ───────                 ─────────                  ───────────────
 🔳 Abschluss-Karte scannen  ──►  Kasse öffnet NUR den Abschluss
      │
      ▼
 „Wie willst du abschließen?“
  [🔢 Zählen] [⚖ Wiegen] [💶 Nur Scheine] [👜 Beim Kassenwart]
      │
      ▼
 ✅ Abschließen  ──►  KCLOSE1 (+ Zählung)  ──►  Companion  ──►  kc_finance_closings  ──►  Money Butler:
                                                                                         „Offene Abschlüsse“
                                                                                         Soll steht schon da,
                                                                                         nur noch zählen/bestätigen
```

---

## 3. An der Kasse

### 3.1 Die Abschluss-Karte (QR-Code)

- Eine **Scheckkarte „🔒 Tagesabschluss“** – gedruckt wie die Kassen-Codes (Pfand, Rückgabe, BAR) über den **Druckordner** der
  Club-App bzw. den PC-Manager, gleiches Format, eigene Farbe (dunkelrot), liegt in der Geldkassette.
- Inhalt: `KCDAY1:<Stand-ID>:<Kartenkennung>:<Prüfteil>` – **kein Geheimnis, keine Personendaten**. Die Kasse prüft Prüfteil und
  Stand-ID gegen ihre Stammdaten (vom PC-Manager gesendet). Eine fremde oder alte Karte sagt klar „Diese Karte gehört nicht zu
  diesem Stand“.
- Gescannt mit dem **Bluetooth-Scanner** wie Bediener-Ausweis und Bargeld-QR (`KCASH1:`) – die Kasse hört auf der ganzen Oberfläche
  mit (Erkennung in derselben Scan-Weiche in `pos/app.js`, unabhängig von Groß-/Kleinschreibung und Tastaturlayout, wie beim Ausweis).
- **Ohne Karte bleibt der heutige Weg** (Mehr → Tagesabschluss) – nichts Freigegebenes fällt weg (Regel 1).

**Frage an Hansi (F1):** Soll die Karte auch **Kasse-gebunden** sein (je Kasse eine eigene Karte) oder **eine Karte für alle Kassen**
des Stands? Vorschlag: **eine Karte für alle** – die Kasse weiß selbst, wer sie ist.

### 3.2 Das Abschluss-Fenster (neu, schlicht)

Nach dem Scan öffnet sich **nur** der Abschluss, bildschirmfüllend, große Knöpfe:

```
 🔒 Tagesabschluss · KASSE-01 · Fr., 04.12.2026
 Soll in der Kasse: 1.284,50 €            (klein: „Einzelheiten ▸“ klappt die heutigen Kennzahlen auf)

 Wie willst du abschließen?

  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌───────────────────────┐
  │ 🔢 Zählen     │ │ ⚖ Wiegen      │ │ 💶 Nur Scheine │ │ 👜 Beim Kassenwart     │
  │ Scheine und  │ │ Münzen wiegen │ │ Münzen zählt  │ │ Hier nichts zählen –  │
  │ Münzen       │ │ Scheine zählen│ │ der Kassenwart│ │ alles in die Kassette │
  └──────────────┘ └──────────────┘ └──────────────┘ └───────────────────────┘
```

- **🔢 Zählen / ⚖ Wiegen / 💶 Nur Scheine:** die vorhandenen Eingabezeilen aus `kc-closing-count-ui.js` (Bilder der Scheine und
  Münzen, Anzahl bzw. Gramm), unten laufend „Gezählt: … · Soll: … · Differenz: …“. Bei „Nur Scheine“ ist „Münzen und Rollen zählt der
  Kassenwart“ fest an (keine falsche Differenz).
- **👜 Beim Kassenwart:** entspricht dem heutigen „Später im Money Butler“ – ein Tipp, fertig.
- Darunter nur noch: **Notiz (freiwillig)** und der große Knopf **„✅ Abschließen“**. Keine X-Bericht-Blöcke, keine zehn Kennzahlen
  (die stehen hinter „Einzelheiten ▸“).
- Danach: „✅ Abschluss gespeichert – geht über den Mini-PC an den Kassenwart. Geld in die Kassette.“ Der QR-Code des Abschlusses
  erscheint nur noch als **Notweg**, wenn der Mini-PC nicht erreichbar ist („📄 Abschluss-Zettel drucken“).

**Frage an Hansi (F2):** Wer darf abschließen? Vorschlag: **wer die Karte hat und als Bediener angemeldet ist** – der Name steht
im Abschluss. Kein zusätzliches Passwort (die Karte liegt in der Kassette).

**Frage an Hansi (F3):** Soll „🔢 Zählen“ und „⚖ Wiegen“ am Stand überhaupt angeboten werden – oder abends nur **„Nur Scheine“** und
**„Beim Kassenwart“**? (Abends hat keiner Lust zu zählen, Hansi 20.11.) Vorschlag: alle vier zeigen, „Beim Kassenwart“ vorausgewählt.

### 3.3 Sicherheit an der Kasse

- Doppelter Abschluss am selben Tag: Hinweis „Diese Kasse wurde heute um 21:14 schon abgeschlossen – nochmal?“ (der PC-Manager kennt
  „mehrere Abschlüsse – kein Vergleich“ schon).
- Abschluss mit offenem Warenkorb geht nicht („Erst den Bon abschließen oder leeren“).
- Kein Netz/kein Mini-PC: Abschluss bleibt auf dem Tablet und geht von selbst, sobald der Mini-PC wieder da ist (heutiges Verhalten
  von `meldeAbschluss`). Statuszeile „⏳ Abschluss wartet auf den Mini-PC“ – nie „✅ übertragen“, bevor der Mini-PC es bestätigt (Regel 11).

---

## 4. Mini-PC → Datenbank

- Der Companion nimmt den Abschluss wie heute an. **Neu:** der PC-Manager schiebt jeden fertigen Abschluss (KCLOSE1, mit oder ohne
  Zählung) über die vorhandene Edge Function **`kc-finance-bridge`** mit einer neuen Aktion **`closing_create`** in die Datenbank.
- **Tabelle:** Vorschlag `public.kc_finance_closings` (eine Zeile je Abschluss: `closing_id` UNIQUE, `register_id`, `business_date`,
  `soll`, `ist` (oder leer), `zaehlart` defer/notes/count/weigh, `muenzen_spaeter`, `operator`, `payload` jsonb mit Prüfsumme,
  `status` `offen` → `gezaehlt` → `bestaetigt`, `received_at`). Migration mit RLS, `revoke … from public, anon, authenticated`,
  `grant … to service_role` (KC-SUPABASE-GRANTS). Kein direkter Zugriff aus den Apps – nur über `kc-finance-bridge`.
  - Alternative ohne neue Tabelle: die vorhandene Ablage der KC Verwaltung (`closing_report_create`/`closing_report_list`) nutzen.
    **Frage an Hansi (F4):** Neue eigene Tabelle (klarer, eigener Status je Abschluss) oder die vorhandenen Tagesabschluss-Berichte
    der KC Verwaltung? Vorschlag: **vorhandene `closing_report_*` nutzen** und nur um Status und Zählart erweitern – kein Parallel-Core (Regel 3).
- Doppelt geschickt = egal: `closing_id` ist eindeutig.
- KICC: Herzschlag/Status „Abschlüsse heute: 2 von 2 angekommen“ – nur aus echten Daten, sonst „unbekannt“ (Regel 5/11).

---

## 5. Am nächsten Tag im Money Butler

Neue Startkarte **„📥 Offene Abschlüsse“** (lädt über `kc-finance-bridge`, nur für Kassenwart/berechtigte Personen):

```
 📥 Offene Abschlüsse
 Fr., 04.12.  KASSE-01  Soll 1.284,50 €  👜 beim Kassenwart          [Zählen ▸]
 Fr., 04.12.  KASSE-02  Soll   912,00 €  💶 Scheine gezählt: 880 €, Münzen offen   [Münzen zählen ▸]
 Do., 03.12.  KASSE-01  Soll   640,20 €  🔢 an der Kasse gezählt: 640,20 € ✓      [Bestätigen ▸]
```

- **Zählen ▸** öffnet die vorhandene Zählung (Scheine, Münzen, Rollen – zählen oder wiegen), **Kasse und Markttag sind schon
  eingetragen**, der Soll-Betrag steht daneben. Bei „Kassette gemeinsam“ (beide Kassen in einer Kassette) wird das wie heute als
  eine Zählung für beide Kassen gebucht (KC-MB-KASSETTE-NACHZAEHLUNG).
- **Münzen zählen ▸** übernimmt die Scheine von der Kasse, nur Münzen/Rollen fehlen noch.
- **Bestätigen ▸** – an der Kasse vollständig gezählt: Kassenwart prüft nur noch und bestätigt (Vier-Augen).
- Fertig → `status = gezaehlt/bestaetigt`, die Zählung geht wie heute an den PC-Manager (KCOUNT1). Die Zeile verschwindet aus „offen“.
- Fehlt ein Abschluss (eine Kasse hat nicht abgeschlossen): „⚠️ KASSE-02 – kein Abschluss für 04.12.“ statt einer leeren Liste.

---

## 6. Was sich NICHT ändert

- Der heutige Weg über „Mehr → Tagesabschluss“ bleibt (Notweg, Schulung).
- KCLOSE1-Format, Prüfsumme, Hash-Kette, stilles Sichern über den Companion.
- Money Butler bleibt bedienbar wie heute (Kasse/Tag von Hand wählen), falls die Liste nicht lädt.
- Kein neues Gerät, kein Dienst mit Kosten (Zero-Cost): Scanner, Mini-PC, Supabase und Edge Function sind schon da.

---

## 7. Umsetzung in Stufen

| Stufe | Inhalt | Wo |
|---|---|---|
| 1 | Abschluss-Karte `KCDAY1` (Erzeugen im PC-Manager, Drucken mit den Kassen-Codes) + Scan öffnet das neue schlichte Abschluss-Fenster mit den 4 Knöpfen | `pos/app.js` (Scan-Weiche), neues `pos/kc-abschluss-schnell.js`, PC-Manager Druck |
| 2 | PC-Manager → `kc-finance-bridge` `closing_create`, Status je Abschluss, Anzeige „angekommen“ | `pc-manager/`, Edge Function, ggf. Migration |
| 3 | Money Butler „📥 Offene Abschlüsse“, vorbelegte Zählung, Bestätigen | `money-butler/app.js` |
| 4 | Erklär-Video und Hilfe (Kasse-Schulung, Club-App „Abschluss“), Probe am Stand vor dem 04.12. | `schulung/`, Club-App |

Jede Stufe mit Test (Feature-ID, DoD), Version erhöht, Schulungsmodus (`schulung/`) gleichgezogen.
**Zeitplan:** Der Weihnachtsmarkt beginnt am **04.12.2026** – Stufe 1 und 2 sind bis dahin machbar, wenn Hansi bald „Ja bauen“
sagt; Stufe 3 notfalls in der ersten Marktwoche (bis dahin zählt der Kassenwart wie heute im Money Butler).

## 8. Offene Fragen an Hansi

1. **F1** Eine Abschluss-Karte für alle Kassen oder je Kasse eine?
2. **F2** Abschließen darf, wer die Karte hat und angemeldet ist – ohne Passwort?
3. **F3** Am Stand alle vier Arten zeigen (Vorauswahl „Beim Kassenwart“) – oder nur „Nur Scheine“ und „Beim Kassenwart“?
4. **F4** Datenbank: vorhandene Tagesabschluss-Berichte der KC Verwaltung erweitern (Vorschlag) oder eigene Tabelle?
5. **F5** Soll der Kassenwart nach dem Bestätigen eine Nachricht bekommen (Club-App/E-Mail), wenn eine Differenz über z. B. 5 € liegt?
