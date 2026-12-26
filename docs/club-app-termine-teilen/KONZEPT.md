# Club-App: Private Termine teilen – Konzept

**Status:** freigegeben („Ja so bauen“, 26.12.2026, F1–F4 wie vorgeschlagen) · Schritt 1 gebaut und getestet im Zweig `claude/tender-fermat-3mnvg3` von KC-Clubapp (App 4.177.0, Server 4.110.0), **noch nicht eingespielt** · **Stand:** 26.12.2026
**Feature-ID:** `KC-CLUB-TERMIN-TEILEN` (Repo KC-Clubapp)
**Grundlage:** KC-Clubapp 4.176.0 – Programmcode und Migrationen gelesen, keine echten Daten angesehen
**Wunsch Hansi 26.12.:** „Private Termine für alle oder einzelne oder Gruppen freigegeben in Club App. Schreibrecht. Check mal und mach
bedienerfreundlich Konzept.“

## 1. Idee in einem Satz

Beim privaten Termin steht künftig eine einzige Frage: **„Wer sieht den Termin?“** – 🔒 Nur ich · 👥 Alle · 💬 Gruppe · 🙋 Einzelne –
und hinter jedem Namen ein Knopf: **👁️ ansehen** oder **✏️ ändern**.

![Formular, Terminliste und Ansicht beim Empfänger](vorschau.jpg)

Zum Ausprobieren: [`vorschau.html`](vorschau.html) im Browser öffnen (Beispielnamen, nichts wird gespeichert).

## 2. Check: Was gibt es heute?

| Weg | Wer sieht es? | Wer darf ändern? | Antworten? |
|---|---|---|---|
| 🔒 Privater Termin | nur ich | nur ich | nein |
| 📨 Terminanfrage | Absender und Angefragte (Einzelne, Gruppe) | Absender, Admin | Ja / Vielleicht / Nein |
| 📅 Club-Termin | alle | Clubleitung, Büro mit Schreibrecht | Zu- und Absage |
| **NEU: geteilter Termin** | **wen ich auswähle** | **ich und wer ✏️ bekommt** | **nein – nur Info** |

**Ergebnis:** Teilen und Schreibrecht gibt es für private Termine noch nicht. Der Server lässt bei Lesen, Ändern und Löschen nur die eigene Person zu.
Das Meiste zum Wiederverwenden ist da: Personen- und Gruppenauswahl (Terminanfrage), Gruppen, Wiederholung, Erinnerung, Kalender-Abo, Mitteilungen.

**Dabei aufgefallen:** Mehrtägige private Termine verschwinden zu früh. `privatListe` sucht nur nach dem Beginn: Ein Urlaub vom 28. bis 5.
fehlt im Kalender des Folgemonats, sobald dessen Ansicht erst nach dem 28. beginnt, und unter „Meine privaten Termine“ schon am zweiten Tag.
Das wird an derselben Stelle gleich mit behoben, sonst hätten geteilte Termine denselben Fehler.

## 3. So bedient es das Mitglied

### 3.1 Anlegen
1. 📅 Termine → **＋ Neu** → „Privater Termin“.
2. **Was? Wann?** – Titel, Datum, Uhrzeit. Alles andere (Ort, Notiz, Ende, ganztägig, Wiederholen, Erinnerung, Startseite) steht unter **„Mehr“**.
   Es fällt kein Feld weg; ist eines davon ausgefüllt, ist „Mehr“ beim Ändern gleich offen.
3. **Wer sieht den Termin?** – vier große Tasten. „🔒 Nur ich“ ist vorgewählt: Wer nichts tut, teilt nichts.
4. Bei Gruppe oder Einzelne öffnet sich die bekannte Auswahl aus der Terminanfrage (Suche, Häkchen). Gruppen und Einzelne lassen sich mischen.
5. Die Gewählten stehen als Zeilen da, jede mit **👁️ ansehen / ✏️ ändern**. Vorgewählt ist 👁️.
6. Über dem Speichern-Knopf steht in Klartext, was passiert: **„Innovation sieht den Termin. Erika darf ihn auch ändern.“**

### 3.2 Später teilen oder zurücknehmen
- Eigenen Termin antippen → **👥 Teilen** führt direkt zur Frage „Wer sieht den Termin?“.
  Das geht jederzeit, auch bei Terminen, die es heute schon gibt (Rückfrage Hansi 26.12.: „Erst als privat markieren und später freigeben?“).
- Stehen Ort oder Notiz im Termin, zeigt die App sie vor dem ersten Freigeben: **„Das sehen die anderen auch: 📝 …“** mit **[Notiz ändern]**.
  So wird nichts sichtbar, was nur für einen selbst gedacht war.
- **✕** hinter dem Namen oder „🔒 Nur ich“ beendet das Teilen sofort. Der Termin verschwindet dort beim nächsten Laden, ohne Nachricht.
  Was schon in einen Handy-Kalender übernommen wurde, verschwindet erst bei dessen nächstem Abruf.

### 3.3 Beim Empfänger
- Der Termin steht im Kalender, unter „Demnächst“ und in der Liste – in **eigener Farbe (Türkis)** und mit **„von Klaus“**.
- Antippen zeigt eine ruhige Ansicht: Titel, Zeit, Ort, Notiz, wer ihn geteilt hat, „👁️ Du kannst ansehen“ oder „✏️ Du darfst ändern“.
- Mit ✏️ gibt es den Knopf **„Ändern“**. Ohne ✏️ fehlt der Knopf – kein grauer Knopf, der nichts tut.
- **Eigene Erinnerung** und **📌 Startseite** stellt jeder für sich ein. Das ändert den Termin der anderen nicht.
- **„Bei mir ausblenden“** räumt den Termin nur aus dem eigenen Kalender. Zurückholen: Liste → „Ausgeblendete zeigen“.

### 3.4 Was heißt „✏️ ändern“?

| | 👑 Wer angelegt hat | ✏️ ändern | 👁️ ansehen |
|---|---|---|---|
| Termin sehen, eigene Erinnerung, ausblenden | ✅ | ✅ | ✅ |
| Titel, Zeit, Ort, Notiz, Wiederholung ändern | ✅ | ✅ | – |
| Festlegen, wer ihn sieht oder ändern darf | ✅ | – | – |
| Löschen (ganz oder einen Tag einer Reihe) | ✅ | – (Frage F2) | – |

- Unter dem Termin steht **„zuletzt geändert von Erika, 26.12., 14:10 Uhr“**.
- Ändern zwei gleichzeitig, geht nichts verloren: „Erika hat den Termin gerade geändert“ mit **[Neuen Stand ansehen]**; die eigenen Eingaben bleiben stehen.
- Trifft jemand mehrfach zu (Gruppe 👁️ und einzeln ✏️), steht der Termin einmal da und es gilt das höhere Recht.

### 3.5 Für die Clubleitung
Heute schaltet sie mit dem Häkchen „🔒 Privat“ zwischen Club-Termin und privat um. Beide Wege bleiben. Damit „für alle“ nicht verwechselt wird,
heißt die Wahl künftig **„📅 Offizieller Club-Termin (mit Zu- und Absage)“** oder **„🔒 Mein Termin (privat oder geteilt)“**.
Ein mit allen geteilter Termin ist **kein** Club-Termin: keine Zusagen, kein Laufband, nicht im Magazin, nicht in der Sitzungsplanung.

## 4. Regeln

1. **Alle** = alle aktiven ordentlichen Mitglieder. Aushilfen und Gäste gehören nicht dazu; sie können nur einzeln oder über ihre Gruppe ausgewählt werden.
2. **Gruppe** = die vorhandenen Gruppen aus „Nachrichten“, in denen ich selbst bin. Es gilt immer der aktuelle Stand: Wer neu dazukommt,
   sieht den Termin; wer die Gruppe verlässt, nicht mehr. Wird die Gruppe gelöscht, endet diese Freigabe.
3. **Teilen dürfen Mitglieder.** Aushilfen und Gäste behalten ihre privaten Termine wie heute, ohne „Teilen“.
4. **Admin und Clubleitung sehen fremde private Termine nicht**, außer sie wurden mit ihnen geteilt.
5. Scheidet jemand aus, sind seine Termine für andere nicht mehr sichtbar.
6. Alle bestehenden privaten Termine bleiben **„Nur ich“**. Es wird nichts nachträglich freigegeben.

## 5. Mitteilungen

| Anlass | Wer | Mitteilung |
|---|---|---|
| Neu geteilt | neu Hinzugekommene | „📅 Klaus hat einen Termin mit dir geteilt: Grillen, Sa., 12.06., 17 Uhr“ |
| Zeit oder Ort geändert | alle außer dem, der geändert hat | „🔁 Grillen: jetzt 18 Uhr (statt 17 Uhr)“ |
| Gelöscht, noch nicht vorbei | alle, die ihn sahen | „🗑️ Grillen am 12.06. findet nicht statt“ |
| Titel, Notiz geändert; Teilen beendet | niemand | – |

- Häkchen **„📨 Bescheid geben“** im Formular: an bei Gruppe und Einzelnen, **aus bei Alle** (Frage F3).
- Über das vorhandene Ereignis `club_treffen`, also mit Ruhezeit, Not-Aus und den eigenen Einstellungen.
- Grenze wie bei der Terminanfrage: höchstens 30 Mitteilungs-Aktionen je Person und Tag.

## 6. Technik (für die Umsetzung in KC-Clubapp)

**Kein neuer Kern:** Die Tabelle `kc_club_privattermine` und ihre Aktionen werden erweitert (Regel 3). Keine neue Abhängigkeit, keine Zusatzkosten (Regel 6).

### 6.1 Datenbank (nur Ergänzungen)

```sql
alter table public.kc_club_privattermine add column if not exists geaendert_von text references public.kc_core_people(person_id);

create table if not exists public.kc_club_privattermin_freigabe (  -- wer sieht ihn, mit welchem Recht
  id uuid primary key default gen_random_uuid(),
  termin_id uuid not null references public.kc_club_privattermine(id) on delete cascade,
  ziel text not null check (ziel in ('alle','gruppe','person')),
  gruppe_id uuid references public.kc_club_gruppen(thread_id) on delete cascade,
  person_id text references public.kc_core_people(person_id),
  recht text not null default 'lesen' check (recht in ('lesen','schreiben')),
  erstellt_am timestamptz not null default now(),
  check ((ziel = 'gruppe') = (gruppe_id is not null) and (ziel = 'person') = (person_id is not null)),
  unique nulls not distinct (termin_id, ziel, gruppe_id, person_id)
);

create table if not exists public.kc_club_privattermin_person (    -- was jeder Empfänger nur für sich einstellt
  termin_id uuid not null references public.kc_club_privattermine(id) on delete cascade,
  person_id text not null references public.kc_core_people(person_id),
  erinnerung_min integer not null default 0 check (erinnerung_min between 0 and 10080),
  erinnert_bis timestamptz, startseite boolean not null default false, ausgeblendet boolean not null default false,
  primary key (termin_id, person_id)
);
```

- Indizes auf `person_id` und `gruppe_id`. `nulls not distinct` braucht PostgreSQL 15 oder neuer – vor dem Bau prüfen.
- `kc_club_privattermin_person` kommt erst mit Schritt 2 (Abschnitt 8).
- Für beide Tabellen: `enable row level security`, keine Policies, `revoke all … from public, anon, authenticated`, `grant … to service_role`
  (Regel 20, KC-SUPABASE-GRANTS, Test `migration-rechte`). Vor dem Bau prüfen, dass Spiegel und Sicherung neue Tabellen mitnehmen.
- Rückweg: zuerst App und Server zurück, dann beide Tabellen löschen. Die privaten Termine selbst bleiben unberührt.

### 6.2 Server (`supabase/functions/kc-club/index.ts`)
- **Eine** Prüffunktion `ptRecht(ich, termin)` → `besitzer | schreiben | lesen | keins`. Jede Aktion fragt nur diese Stelle. „Keins“ antwortet mit
  „Eintrag nicht gefunden“ (404), damit niemand erfährt, dass es den Termin gibt.
- `privatListe` liefert eigene und geteilte Termine, ohne Doppelte, mit `von`, `recht`, `geaendertVon`; mehrtägige nach Überschneidung statt nach Beginn.
- `privattermin_speichern`: bei ✏️ nur die Inhaltsfelder. Erinnerung und Startseite von Empfängern gehen in `kc_club_privattermin_person`, nie in den Termin.
  Beim Ändern schickt die App den Stand mit, den sie gesehen hat; passt `geaendert_am` nicht mehr, kommt 409.
- Neu: `privattermin_teilen` (nur Besitzer; prüft auch, ob ich in der Gruppe bin) und `privattermin_fuer_mich` (Erinnerung, Startseite, Ausblenden).
- **Alte App-Versionen:** Geteilte Termine liefert der Server nur, wenn die App `geteilt: true` mitschickt. Sonst zeigte eine alte App fremde Termine
  unter „nur du siehst sie“. Speichert eine alte App, bleiben die Freigaben unverändert.
- Erinnerungslauf: vor jedem Senden das Recht neu prüfen, damit niemand nach dem Ende des Teilens erinnert wird.
- Protokoll: nur Termin-Kennung, Zahl der Empfänger, Recht. **Nie Titel, Ort oder Notiz.**

### 6.3 Alle Stellen, an denen private Termine vorkommen

| Stelle | Änderung |
|---|---|
| Liste, Kalender, Tagesansicht, Druck | geteilte mit „von …“ und eigener Farbe; Text „nur du siehst sie“ nur noch bei wirklich privaten |
| Startseite „Demnächst“ und Countdown | geteilte erscheinen; Countdown nur mit eigenem 📌 |
| Kalender-Abo (Handy) | geteilte mit „👥 … (von Klaus)“, eigene Kennung bleibt gleich → kein doppelter Eintrag beim Ändern |
| Suche (`kc_club_suche`) | findet geteilte, nach derselben Rechte-Regel |
| Kalenderblick bei der Live-Abstimmung | zeigt geteilte nur der Person selbst, wie heute |
| Termin aus Nachricht übernehmen | bleibt „Nur ich“, danach teilbar |
| Hilfe, Twinkey, Videos, Übersetzung | rund 25 Zeilen mit „nur du siehst …“ durchsehen und anpassen |

### 6.4 Freischaltung
Schalter `termin_teilen` in der vorhandenen Freigabe-Liste, Start mit **„nur Admin“**: Nur Hansi kann teilen, wer etwas
geteilt bekommt, sieht es aber sofort. So lässt sich mit einem zweiten Mitglied testen, bevor Hansi auf „alle“ schaltet.

## 7. Tests (`tests/termin-teilen.test.mjs` und Klick-Rundgang)

1. Neuer Termin ohne Auswahl → nur ich sehe ihn; bestehende Termine bleiben privat.
2. Einzelne 👁️ → sieht ihn; Ändern, Löschen, Weiterteilen werden vom **Server** abgelehnt.
3. Einzelne ✏️ → darf Inhalt ändern; Löschen und Weiterteilen abgelehnt.
4. Nicht ausgewählte Person und Admin → weder Liste, Kalender, Suche, Abo noch Aufruf mit bekannter Kennung zeigen etwas.
5. Gruppe: neu dabei → sichtbar; verlassen → weg; Gruppe gelöscht → Freigabe weg, Termin bleibt.
6. Fremde Gruppe (ich bin nicht drin) → Teilen abgelehnt.
7. Alle → Mitglieder ja, Aushilfen und Gäste nein.
8. Gruppe 👁️ und einzeln ✏️ → ein Eintrag, ✏️ gilt.
9. Zwei ändern gleichzeitig → 409, Eingaben bleiben erhalten.
10. Empfänger stellt Erinnerung, 📌 oder Ausblenden ein → beim Besitzer ändert sich nichts.
11. Teilen beendet → keine Erinnerung mehr.
12. Reihe mit Ausnahme-Tag → bei allen gleich; mehrtägig über den Monatswechsel → sichtbar.
13. Zeit geändert → eine Mitteilung; Notiz geändert → keine; Ruhezeit beachtet.
14. Alte App → bekommt keine geteilten Termine, zerstört keine Freigaben.
15. Protokoll enthält weder Titel noch Ort noch Notiz.
16. Bestehenden privaten Termin mit Notiz später freigeben → Hinweis zeigt Ort und Notiz; ohne Bestätigung wird nichts geteilt.
17. Schmale Handys (320 Bildpunkte), große Schrift, Nachtmodus, Vorlesen: Recht steht immer als Wort da, nicht nur als Symbol oder Farbe.

## 8. Bau in zwei Schritten

| Schritt | Inhalt | Danach nutzbar |
|---|---|---|
| **1** | Datenbank, Rechteprüfung, Formular „Wer sieht den Termin?“, 👁️/✏️, Liste, Kalender, Suche, Abo, Mitteilungen, Fehler mit mehrtägigen Terminen, Hilfetexte | ja, vollständig |
| **2** | eigene Erinnerung und 📌 für Empfänger, Ausblenden, Video | Komfort |

**Fertig, wenn:** alle Tests grün sind, Hansi mit einem zweiten Mitglied 👁️ und ✏️ ausprobiert hat, `CHANGELOG.md` und Hilfe stimmen, die Version nach
Versionsvertrag erhöht ist und das Einspielen im üblichen Fenster (12 Uhr oder 23:50 Uhr) lief.

## 9. Fragen an Hansi

| | Frage | Vorschlag |
|---|---|---|
| **F1** | Darf **jedes Mitglied** einen Termin mit **allen** teilen oder nur die Clubleitung? | **Jedes Mitglied** – ohne automatische Mitteilung an alle |
| **F2** | Darf jemand mit ✏️ den Termin auch **löschen**? | **Nein**, nur wer ihn angelegt hat |
| **F3** | Bei „Alle“ Mitteilung aufs Handy? | **Aus**, lässt sich je Termin anhaken |
| **F4** | Darf man auch **Allen ✏️** geben? | **Ja**, mit kurzer Rückfrage „Wirklich alle dürfen ändern?“ |

Passt alles, genügt: **„Ja, wie vorgeschlagen bauen.“**

## 10. Umsetzung Schritt 1 – Abweichungen vom Entwurf

- Freigaben gehen mit „Speichern“ zusammen an den Server (`privattermin_speichern`, Feld `freigaben`) statt über eine eigene Aktion `privattermin_teilen`:
  Termin und Freigabe können so nicht auseinanderlaufen. Neu ist nur `privattermin_holen` (neuester Stand, wenn zwei gleichzeitig ändern).
- Die Rechte-Regel steht einmal in der Datenbank (`kc_club_privattermin_sicht`); Liste, Kalender, Suche, Abo und Mitteilungen fragen alle dieselbe Funktion.
- Eindeutigkeit über einen Index mit `coalesce` statt `nulls not distinct` – läuft damit unabhängig von der PostgreSQL-Version.
- Gelöschter Termin: Bescheid an Gruppen und Einzelne, nicht an „Alle“ (passend zu F3).
- „Alle“ lässt sich nicht mit Gruppen oder Einzelnen mischen; Gruppen und Einzelne untereinander schon.
- Im Kalender-Druck stehen private Termine wie bisher nicht, geteilte daher auch nicht.
- Einspielen: zuerst Migration `20261226_kc_club_termin_teilen.sql` (Test 123), dann Server und App. Start mit Schalter „nur Admin“.
