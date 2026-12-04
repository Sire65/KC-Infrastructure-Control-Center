# Konzept: Kasse – Trainingsmodus-Kennzeichnung, Mülleimer im Mengenfenster, Bon-Wächter

Stand: 04.12.2026 · Status: **KONZEPT (vor DEV)** · Zielprogramm: `kc-bilderkasse` (Repo `Sire65/Kasse`, Ordner `pos/`)
Anlass: Markttag 04.12.2026 – Artikel wurden gebucht, aber nicht auf BAR gedrückt; der nächste Kunde hatte die Artikel noch im Warenkorb.

Bezug im Code (gelesen, Stand `pos/` V0.31.3.6 Repair 12, Mengenfenster Build 1.7.0):

| Thema | Heute | Datei |
|---|---|---|
| Trainingsmodus | `body.training-mode`, Hintergrund nur hellblau `#eaf5ff`, BAR-Taste violett, Banner + Flagge am Gesamtbetrag | `pos/app.js` `applyModes()`, `pos/styles.css` Z. 837 ff., 2000 f. |
| Mengenfenster | Unten: `−` · Summe · `+`; `−` bei Menge 1 gesperrt; schließt nach 25 s | `pos/kc-mengenfenster.js` |
| Mülleimer im Warenkorb | Rotes SVG, fragt „Artikel stornieren?“ | `pos/app.js` Z. 1618, SVG in `kc-mengenfenster.js` |
| Offener Bon | **Keine Warnung.** Der Bildschirmschoner wird bei vollem Warenkorb sogar absichtlich unterdrückt (`app.js` Z. 4517) – ein vergessener Bon bleibt unbegrenzt stehen. | — |

Alle drei Punkte werden als **Erweiterung der vorhandenen Module** gebaut (AGENTS.md Regel 1–3): kein neuer Kern, keine Änderung an der Buchungslogik, keine Änderung an Bon-Nummern oder Prüfkette.

---

## 1. Trainingsmodus deutlich markieren — Feature-ID `KASSE-TRAIN-MARK-01`

**Problem:** Hellblau ist vom normalen Betrieb kaum zu unterscheiden. Man merkt nicht sofort, dass man „nur übt“ – oder umgekehrt, dass man echt bucht.

**Lösung:** Eigene Trainingsfarbe **Violett** (passt zur schon violetten BAR-Taste im Training; Grün = verkauft, Rot = Geld raus, Gelb = Rabatt sind schon belegt).

1. **Warenkorb pulsiert violett**
   - Rahmen um den Warenkorb (`.cart-area`) atmet langsam: violetter Leuchtrand, 2,4 s pro Puls, weich (kein Blinken – keine Hektik, kein Flackern).
   - Hintergrund des Warenkorbs hell-violett statt hellblau.
   - Nutzer mit „Bewegung reduzieren“ (Systemeinstellung) bekommen einen festen, dicken violetten Rand statt Puls.
2. **Wasserzeichen „TRAINING“ schräg im Warenkorb**
   - Großer Schriftzug **TRAINING**, ca. −30° gedreht, mittig über der Bon-Liste, halbtransparent (ca. 12–15 % Deckkraft), sodass Artikel, Mengen und Preise lesbar bleiben.
   - Liegt **hinter** den Bon-Zeilen und fängt keine Berührung ab (`pointer-events:none`).
   - Auch bei leerem Warenkorb sichtbar.
3. **Mengenfenster im Training:** violetter Rahmen + kleines Wasserzeichen „TRAINING“, damit auch dort klar ist, dass nicht echt gebucht wird.
4. Bestehende Hinweise (Banner, Flagge am Gesamtbetrag, violette BAR-Taste) bleiben unverändert.

**Umsetzung:** nur CSS + ein Pseudo-Element an `.cart-area` unter `body.training-mode`; Umschaltung läuft weiter über das vorhandene `applyModes()`. Keine Logikänderung.

**Definition of Done:**
- Training an → Warenkorb pulsiert violett, Wasserzeichen sichtbar; Training aus → alles weg, Normalfarben wie vorher.
- Stoßzeiten-Modus schaltet Training wie bisher ab → Markierung verschwindet.
- Bon-Zeilen, Mülleimer, Plus/Minus bleiben voll bedienbar (Wasserzeichen blockiert nichts).
- Visual-TÜV: Screenshots Tablet quer/hoch, PC, mit leerem und vollem Warenkorb.

---

## 2. Mengenfenster: roter Mülleimer — Feature-ID `KASSE-MENGE-DEL-01`

**Wunsch:** Im Mengenfenster unten statt Minus ein roter Mülleimer, wie im Warenkorb. Antippen → Artikel ist gelöscht → Fenster springt zum vorigen Artikel; gibt es keinen mehr, zurück zum (leeren) Warenkorb.

**Ablauf:**
1. Unten links im Mengenfenster: **roter Mülleimer** (gleiche Grafik wie im Warenkorb und bei „Bon verwerfen“).
2. Antippen → die ganze Zeile (alle Stück dieses Artikels) wird aus dem Bon entfernt – über **denselben Löschweg wie der Warenkorb-Mülleimer** (Rabatt-Bezug wird mit bereinigt, Meldung „… wurde aus dem Einkaufswagen entfernt“).
3. Danach:
   - Es gibt noch Artikel → Fenster zeigt den **vorher hinzugefügten Artikel** (die Zeile über der gelöschten im Bon; war es die oberste, dann die neue oberste).
   - Bon ist leer → Mengenfenster schließt, Ansicht ist wieder der leere Warenkorb.
4. **Sicherheitsnetz statt Rückfrage:** Damit es schnell bleibt, wird ohne Ja/Nein-Frage gelöscht. Dafür erscheint 5 s lang unten „🗑 Glühwein gelöscht – **Rückgängig**“. Antippen stellt die Zeile genau so wieder her (Menge, Variante, Pfand, Rabatt).
5. Halbe Portionen, Gutschein- und Reklamationszeilen: Mülleimer verhält sich wie im Warenkorb (bei ½-Portion erst „auflösen“, gesperrte Zeilen bleiben gesperrt).
6. Pfandrückgabe-Zeilen (rotes Fenster): Mülleimer ebenfalls rot, gleiches Verhalten.

**Was passiert mit „Minus“ (eine Stück weniger)?** → siehe Entscheidung E1 unten. Empfehlung: Minus bleibt als Funktion erhalten, Mülleimer kommt dazu – heute kann man mit Minus z. B. von 5 auf 4 gehen; das würde sonst wegfallen (Regel 1: keine freigegebene Funktion stillschweigend entfernen).

**Umsetzung:** `kc-mengenfenster.js` Build 1.8.0 – neuer Knopf `data-km="loeschen"`, ruft den vorhandenen Lösch-Pfad aus `app.js` auf (gemeinsame Funktion `positionEntfernen(key, {ohneRueckfrage:true})` aus dem bestehenden `delete`-Zweig herausgelöst, damit es **eine** Löschlogik gibt). Warenkorb-Mülleimer behält seine Rückfrage (unverändert).

**Definition of Done:**
- 3 Artikel im Bon, Fenster zeigt Artikel 3 → Mülleimer → Fenster zeigt Artikel 2 → Mülleimer → Artikel 1 → Mülleimer → Fenster zu, Warenkorb leer.
- Mittleren Artikel gelöscht → Fenster zeigt den davor.
- „Rückgängig“ innerhalb 5 s stellt Zeile identisch wieder her; nach Kassieren ist Rückgängig nicht mehr möglich.
- Positionsrabatt / Gesamtrabatt werden korrekt bereinigt (gleiches Ergebnis wie Warenkorb-Mülleimer).
- Funktioniert im Training und im Normalbetrieb gleich.

---

## 3. Bon-Wächter: offener, nicht kassierter Bon — Feature-ID `KASSE-BONWACHE-01`

**Problem (04.12.2026):** Artikel gebucht, Kunde bezahlt, aber BAR (bzw. KARTE/KONTO) nicht gedrückt → der nächste Kunde „erbt“ den Bon. Der Bildschirmschoner greift bei vollem Warenkorb absichtlich nicht.

**Lösung:** Neues Modul `pos/kc-bon-waechter.js` (hängt sich wie die anderen `kc-*`-Module an `renderCart`/`completeSale` an, keine neue Buchungslogik).

### 3.1 Wann wird gewarnt?
- Uhr läuft **ab der letzten Änderung am Bon** (Artikel dazu, Menge geändert, gelöscht) – nicht ab Bon-Beginn. Wer gerade eine lange Bestellung eintippt, wird also nie gestört.
- Nach der **einstellbaren Wartezeit** ohne Änderung und ohne Kassieren erscheint das große Fenster.
- Uhr pausiert, solange gerade kassiert wird (`saleInProgress`), der PIN-Sperrbildschirm oder die Startkarte offen ist.
- Bon leer oder kassiert → Uhr aus.

### 3.2 Das große Fenster
Fast bildschirmfüllend, nicht zu übersehen (Aufbau siehe Entwurfsbild):

```
┌──────────────────────────────────────────────────┐
│ ⚠  BON NOCH NICHT KASSIERT!                       │
│    Seit 1:12 min keine Eingabe                    │
│                                                    │
│    3 Positionen · 5 Stück · GESAMT 18,50 €         │
│    (Glühwein ×2, Bratwurst ×2, Kinderpunsch ×1)    │
│                                                    │
│  ███████████████████░░░░░░░░░░░   noch 18 s        │
│                                                    │
│  [ 💶 BAR KASSIEREN ]  [ ✏️ WEITER BEARBEITEN ]     │
│                         [ 🗑 BON VERWERFEN ]        │
└──────────────────────────────────────────────────┘
```

- **Zeitbalken** läuft von voll nach leer, daneben **Restsekunden** groß („noch 18 s“). Gleiche Optik wie der Laufbalken im Mengenfenster, nur größer.
- **BAR KASSIEREN** → löst genau dieselbe Aktion aus wie die BAR-Taste (kein eigener Buchungsweg). Daneben klein KARTE/KONTO, wenn an der Kasse freigeschaltet.
- **WEITER BEARBEITEN** → Fenster zu, Uhr startet neu (z. B. Kunde sucht noch Kleingeld).
- **BON VERWERFEN** → vorhandenes „Offenen Bon verwerfen“ inkl. Protokoll in `kc_voids_v040` (mit Grund `bonwaechter`).

### 3.3 Was passiert, wenn der Balken abläuft?
**Es wird nie automatisch gebucht oder gelöscht** – die Kasse kann nicht wissen, ob das Geld wirklich da ist (Kassenbuch/Prüfkette dürfen nicht geraten werden).
Stattdessen Stufe 2 „Alarm“:
- Fenster wird **rot**, Rand blinkt langsam, Text „Bitte jetzt entscheiden!“.
- Optional Signalton (vorhandene Töne aus `pos/sounds/`), einstellbar.
- Fenster bleibt, bis eine der drei Tasten gedrückt wurde.
- **Neue Artikel-Kacheln sind gesperrt, solange das Fenster offen ist** → der nächste Kunde kann nicht versehentlich auf den alten Bon gebucht werden. Das ist der eigentliche Schutz.

### 3.4 Einstellungen (Auswahl statt Freitext, Regel 13)
Unter „Mehr“ (Schalter wie beim Mengenfenster) und zentral im PC-Manager (über Stammdaten-Sync auf alle Kassen):

| Einstellung | Auswahl | Vorschlag |
|---|---|---|
| Bon-Wächter | AN / AUS | **AN** |
| Warnen nach … ohne Eingabe | 30 s · 45 s · 60 s · 90 s · 2 min · 3 min | **60 s** |
| Zeitbalken (bis Alarm) | 15 s · 20 s · 30 s · 45 s · 60 s | **30 s** |
| Ton bei Alarm | AN / AUS | AN |

Gespeichert in `state.master.bonWaechter = {aktiv, warnenNachSek, balkenSek, ton}` (Teil der Stammdaten, synchronisiert über `kc-sync-master-data.js`).
Gilt auch im **Stoßzeiten-Modus** (dort passiert es am ehesten) und im **Training** (zum Üben).

### 3.5 Zusammenspiel
- Mengenfenster (schließt nach 25 s) kommt vorher: Bon-Wächter nur, wenn die Wartezeit > 25 s; daher kleinste Auswahl 30 s.
- Bildschirmschoner bleibt wie er ist (startet weiter nicht bei vollem Bon).
- Statistik: Zähler „Bon-Wächter ausgelöst / davon BAR / weiter / verworfen“ im Tagesbericht – nur Anzahl, keine Inhalte (hilft zu sehen, ob die Zeit passend eingestellt ist).

**Definition of Done:**
- Artikel buchen, 60 s nichts tun → Fenster erscheint mit korrekter Summe; Balken + Restsekunden laufen sichtbar runter.
- Während der Wartezeit einen Artikel ändern → Uhr beginnt neu, kein Fenster.
- Während Kassieren (`saleInProgress`) → kein Fenster.
- Balken abgelaufen → rot + Ton, Kacheln gesperrt, nichts wird automatisch gebucht/gelöscht.
- BAR im Fenster ergibt denselben Datensatz wie die normale BAR-Taste (Prüfkette, Bon-Nr.).
- Verwerfen erzeugt Void-Eintrag mit Grund `bonwaechter`.
- Einstellungen wirken sofort und überleben Neustart; Sync auf zweite Kasse.

---

## 4. Tests, Version, Freigabe

- **Tests (Playwright, `tests/` im Kasse-Repo):** je Feature ein Szenario wie in den DoD oben; Zeiten im Test über eine Testkonfiguration verkürzt (keine echten 60 s Wartezeit).
- **Version:** POS-Build hochzählen (`pos/version-manifest.json`), Mengenfenster Build 1.8.0, neues Modul `kc-bon-waechter.js` 1.0.0, Service-Worker-Cache-Version erhöhen (atomares Update, Regel 16).
- **Reihenfolge:** DEV → Probe am Stand-PC/Tablet (Training) → RC → FINAL nach Regression + Visual-TÜV.
- **Zero-Cost:** keine neuen Abhängigkeiten, nur CSS/JS im bestehenden Paket.
- **Datenschutz:** Bon-Wächter speichert keine neuen personenbezogenen Daten; Statistik nur als Zähler.

## 5. Offene Entscheidungen (Betreiber)

- **E1 – Minus im Mengenfenster:**
  (a) *Empfehlung:* Mülleimer **zusätzlich** links unten, Minus bleibt daneben (Menge 5 → 4 weiterhin möglich).
  (b) Minus wird zum Mülleimer, sobald die Menge 1 ist (heute ist Minus dort ohnehin gesperrt); darüber normales Minus.
  (c) Minus ganz ersetzen wie gewünscht – dann geht „ein Stück weniger“ nur noch im Warenkorb.
- **E2 – Rückfrage beim Löschen im Mengenfenster:** sofort löschen + 5 s „Rückgängig“ (*Empfehlung*) oder Ja/Nein-Frage wie im Warenkorb.
- **E3 – Standardzeiten Bon-Wächter:** 60 s Warten + 30 s Balken ok?
- **E4 – Kacheln sperren, solange das Bon-Wächter-Fenster offen ist:** ja (*Empfehlung*) / nein.
- **E5 – Trainingsfarbe Violett** ok, oder andere Farbe (z. B. Orange)?

## 6. Umsetzungsort

Die Änderungen gehören in `Sire65/Kasse` (`pos/`). Diese Sitzung hat darauf nur Lesezugriff; für die Umsetzung wird das Repo mit Schreibrecht angebunden. Dieses Dokument liegt im KICC-Repo als Konzept- und Architektur-Nachweis.
