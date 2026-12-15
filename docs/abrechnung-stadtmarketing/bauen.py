# Baut die Verzehr-Aufstellung Stadtmarketing (Weihnachtsmarkt 2026) in zwei Varianten:
#   CD  = Kopfbogen Köcheclub (Weinrot/Beige, Kochmützen-Logo)
#   neutral = schlichtes Schwarz/Weiß ohne Logo
# Daten: daten.json. Sind keine Positionen eingetragen, entsteht ein deutlich markierter MUSTER-Entwurf.
# PDF: node drucken.cjs
import base64, json, pathlib, datetime
from collections import defaultdict

HIER = pathlib.Path(__file__).parent
D = json.loads((HIER / "daten.json").read_text(encoding="utf-8"))
ART = D["artikel"]

MUSTER = not D["positionen"]
POS = D["positionen"] or [  # nur Layout-Beispiel, KEINE echten Buchungen
    {"datum": "2026-12-04", "uhrzeit": "16:45", "artikel": "grot", "menge": 4},
    {"datum": "2026-12-04", "uhrzeit": "16:45", "artikel": "eier", "menge": 2},
    {"datum": "2026-12-06", "uhrzeit": "13:10", "artikel": "gruenkohlmett", "menge": 3},
    {"datum": "2026-12-13", "uhrzeit": "19:20", "artikel": "feuer", "menge": 2},
]


def esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def eur(v):
    s = f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    return s + " €"


def dat(iso):
    d = datetime.date.fromisoformat(iso)
    return ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][d.weekday()] + "., " + d.strftime("%d.%m.%Y")


# Positionen prüfen und rechnen
zeilen, summe = [], 0.0
proArtikel = defaultdict(lambda: [0, 0.0])
proTag = defaultdict(float)
for p in sorted(POS, key=lambda p: (p["datum"], p.get("uhrzeit", ""))):
    if "bon" in p:  # Bon-Ebene: Betrag laut Kasse, Artikel noch nicht ausgelesen
        betrag = round(p["betrag"], 2)
        summe += betrag
        name = p.get("hinweis") or f"Bon {p['bon']} ({p['kasse']}) · {p['zeilen']} Artikelzeile{'n' if p['zeilen'] != 1 else ''}"
        zeilen.append((p["datum"], p.get("uhrzeit", ""), name, "–", None, betrag))
        proTag[p["datum"]] += betrag
        continue
    if p["artikel"] not in ART:
        raise SystemExit(f"Unbekannter Artikel: {p['artikel']}")
    name, preis = ART[p["artikel"]]
    preis = p.get("preis", preis)
    betrag = round(p["menge"] * preis, 2)
    summe += betrag
    zeit = p.get("uhrzeit", "") + (f" · Bon {p['bonnr']}" if p.get("bonnr") else "")
    zeilen.append((p["datum"], zeit, name, p["menge"], preis, betrag))
    proArtikel[(name, preis)][0] += p["menge"]
    proArtikel[(name, preis)][1] += betrag
    proTag[p["datum"]] += betrag
summe = round(summe, 2)

belegdatum = datetime.date.fromisoformat(D["belegdatum"])
faellig = belegdatum + datetime.timedelta(days=D["zahlungsziel_tage"])
logo = base64.b64encode((HIER / "logo-kochmuetze-weiss.webp").read_bytes()).decode()


def tabelle_einzeln():
    out, letzter = [], None
    for i, (d, t, name, m, pr, b) in enumerate(zeilen):
        tag = dat(d) if d != letzter else ""
        letzter = d
        out.append(f"<tr><td>{tag}</td><td>{esc(t)}</td><td>{esc(name)}</td>"
                   f"<td class=r>{m}</td><td class=r>{eur(pr) if pr is not None else '–'}</td><td class=r>{eur(b)}</td></tr>")
        if i + 1 == len(zeilen) or zeilen[i + 1][0] != d:
            out.append(f"<tr class=tagsumme><td colspan=5>Summe {dat(d)}</td><td class=r>{eur(proTag[d])}</td></tr>")
    return "".join(out)


def tabelle_artikel():
    return "".join(f"<tr><td>{esc(n)}</td><td class=r>{m}</td><td class=r>{eur(p)}</td><td class=r>{eur(b)}</td></tr>"
                   for (n, p), (m, b) in sorted(proArtikel.items(), key=lambda x: -x[1][1]))


def proKasse(ab):
    k = defaultdict(float)
    for x in ab:
        k[x["kasse"]] += x["betrag"]
    return "".join(f"<tr class=tagsumme><td colspan=2>Summe {esc(n)}</td><td class=r>{eur(v)}</td></tr>" for n, v in sorted(k.items()))


def pfand_hinweis():
    aus = sum(m for (n, pr), (m, b) in proArtikel.items() if n == ART.get("glasplus", [None])[0])
    zur = sum(m for (n, pr), (m, b) in proArtikel.items() if n == ART.get("glasminus", [None])[0])
    if not aus:
        return ""
    offen = aus - zur
    return (f'<p style="font-size:9pt">Glaspfand: {aus} Gläser ausgegeben, {zur} zurückgegeben – {offen} Gläser noch offen '
            f'({eur(offen * 2)} Pfand). Bei Rückgabe der Gläser wird das Pfand erstattet.</p>')


def abschnitt_zusammenfassung():
    teil = ""
    if proArtikel:
        teil = f"""<h2>Zusammenfassung nach Artikel</h2>
<table class=pos><thead><tr><th>Artikel</th><th class=r>Menge</th><th class=r>Einzelpreis</th><th class=r>Betrag</th></tr></thead>
<tbody>{tabelle_artikel()}<tr class=gesamt><td colspan=3>Gesamtbetrag</td><td class=r>{eur(summe)}</td></tr></tbody></table>{pfand_hinweis()}"""
    ab = D.get("abgleich_abschluesse") or []
    if not ab:
        return teil
    z = "".join(f"<tr><td>{dat(x['datum'])}</td><td>{esc(x['kasse'])}</td><td class=r>{eur(x['betrag'])}</td></tr>" for x in ab)
    return teil + f"""<h2>Abgleich mit den Kassenabschlüssen</h2>
<table class=pos><thead><tr><th>Tag</th><th>Kasse</th><th class=r>Kontoumsatz laut Tagesabschluss</th></tr></thead>
<tbody>{z}{proKasse(ab)}<tr class=gesamt><td colspan=2>Summe Abschlüsse</td><td class=r>{eur(sum(x['betrag'] for x in ab))}</td></tr></tbody></table>
<p style="font-size:8.5pt;color:#52514e">{esc(D.get("hinweis_artikel", ""))}</p>"""


def seite(cd):
    a, e = D["absender"], D["empfaenger"]
    kopf = (f'<header class=kopf><img src="data:image/webp;base64,{logo}" alt=""><div><div class=club>{esc(a["name"])}</div>'
            f'<div class=since>since 1991 · Gemeinsam kochen, gemeinsam helfen</div></div></header>') if cd else \
           f'<header class=kopf-n><div class=club>{esc(a["name"])}</div></header>'
    muster = '<div class=wasser>MUSTER</div><p class=musterhinweis>Entwurf – Positionen sind Beispiele. Echte Buchungen aus dem Kassenkonto ACC-STADTMARKETING fehlen noch.</p>' if MUSTER else ""
    return f"""<!DOCTYPE html><html lang=de><head><meta charset=utf-8><title>Verzehr Stadtmarketing</title><style>
@page {{ size: A4; margin: 15mm 0 15mm }} @page :first {{ margin: 0 0 15mm }}
* {{ box-sizing: border-box }}
body {{ margin: 0; font: 10pt/1.45 "DejaVu Sans", Arial, sans-serif; color: #1f1b18 }}
.blatt {{ padding: {"0" if cd else "18mm"} 0 0 }}
.kopf {{ background: #7a1f2b; color: #fff; display: flex; align-items: center; gap: 6mm; padding: 7mm 20mm; border-bottom: 2.5mm solid #ecdfcb }}
.kopf img {{ height: 18mm }}
.kopf .club {{ font-size: 20pt; font-weight: 700; letter-spacing: .5px }}
.since {{ font-size: 9pt; color: #f6efe4 }}
.kopf-n {{ padding: 0 20mm 3mm; border-bottom: .3mm solid #000; margin: 0 0 0 }}
.kopf-n .club {{ font-size: 16pt; font-weight: 700 }}
.inhalt {{ padding: 8mm 20mm 0 }}
.absz {{ font-size: 7.5pt; color: #77736c; border-bottom: .2mm solid #ccc; display: inline-block; margin-bottom: 2mm }}
.adr {{ display: flex; justify-content: space-between; margin-top: 6mm }}
.meta td {{ padding: 0 0 0 4mm; font-size: 9pt }} .meta td:first-child {{ color: #77736c }}
h1 {{ font-size: 14pt; margin: 9mm 0 2mm; color: {"#7a1f2b" if cd else "#000"} }}
h2 {{ font-size: 11pt; margin: 8mm 0 2mm; color: {"#7a1f2b" if cd else "#000"} }}
table.pos {{ width: 100%; border-collapse: collapse; font-size: 9pt }}
.pos th {{ text-align: left; padding: 1.6mm 2mm; background: {"#7a1f2b" if cd else "#fff"}; color: {"#fff" if cd else "#000"}; border-bottom: .4mm solid #000 }}
.pos td {{ padding: 1.1mm 2mm; border-bottom: .2mm solid {"#e2dccf" if cd else "#ddd"} }}
.pos tr:nth-child(even) td {{ background: {"#f6efe4" if cd else "#fff"} }}
.pos .r {{ text-align: right; white-space: nowrap }}
.pos td:nth-child(-n+2) {{ white-space: nowrap }}
.tagsumme td {{ font-style: italic; color: #52514e; text-align: right; background: #fff !important }}
.gesamt td {{ font-weight: 700; font-size: 11pt; border-top: .5mm solid #000; border-bottom: none; background: {"#ecdfcb" if cd else "#fff"} !important }}
.bitte {{ margin-top: 8mm }}
.fuss {{ margin-top: 6mm; padding: 4mm 20mm; page-break-inside: avoid; font-size: 7.5pt; color: {"#f6efe4" if cd else "#555"}; background: {"#7a1f2b" if cd else "#fff"}; border-top: {"none" if cd else ".2mm solid #000"}; display: flex; justify-content: space-between }}
.wasser {{ position: absolute; top: 120mm; left: 0; right: 0; text-align: center; font-size: 110pt; font-weight: 800; color: rgba(200,0,0,.12); transform: rotate(-30deg); pointer-events: none }}
.musterhinweis {{ border: .4mm solid #c00; color: #c00; padding: 2mm 3mm; font-weight: 700 }}
tr {{ page-break-inside: avoid }}
</style></head><body><div class=blatt>
{kopf}
<div class=inhalt>
{muster}
<div class=adr><div>
<div class=absz>{esc(a["name"])} · {" · ".join(esc(z) for z in a["zeilen"])}</div><br>
<b>{esc(e["name"])}</b><br>{esc(e["zusatz"])}<br>{"<br>".join(esc(z) for z in e["zeilen"])}
</div><table class=meta>
<tr><td>Beleg-Nr.</td><td>{esc(D["belegnummer"])}</td></tr>
<tr><td>Datum</td><td>{belegdatum.strftime("%d.%m.%Y")}</td></tr>
<tr><td>Kundenkonto</td><td>{esc(D["konto"])}</td></tr>
<tr><td>Fällig bis</td><td>{faellig.strftime("%d.%m.%Y")}</td></tr>
</table></div>

<h1>Aufstellung Verzehr auf Rechnung</h1>
<p>{esc(D["veranstaltung"])} – Stand des {esc(a["name"])}. Die folgenden Speisen und Getränke wurden über das Kundenkonto
<b>{esc(e["zusatz"])}</b> ohne Barzahlung ausgegeben.</p>

<h2>Einzelaufstellung nach Tag</h2>
<table class=pos><thead><tr><th>Tag</th><th>Uhrzeit</th><th>{'Artikel' if proArtikel else 'Bon'}</th><th class=r>Menge</th><th class=r>Einzelpreis</th><th class=r>Betrag</th></tr></thead>
<tbody>{tabelle_einzeln()}
<tr class=gesamt><td colspan=5>Gesamtbetrag</td><td class=r>{eur(summe)}</td></tr></tbody></table>

{abschnitt_zusammenfassung()}

<p class=bitte>Wir bitten um Ausgleich von <b>{eur(summe)}</b> bis zum {faellig.strftime("%d.%m.%Y")} – bar an unseren Kassenwart
oder per Überweisung ({esc(a["bank"])}, Verwendungszweck „{esc(D["belegnummer"])}“).<br><br>
Vielen Dank für die gute Zusammenarbeit auf dem Weihnachtsmarkt!<br><br>
______________________________<br>{esc(a["kassenwart"])}, {esc(a["name"])}</p>
</div>
<footer class=fuss><span>{esc(a["name"])} · {" · ".join(esc(z) for z in a["zeilen"])}</span><span>{esc(a["bank"])}</span></footer>
</div></body></html>"""


for cd, datei in [(True, "verzehr-stadtmarketing-cd.html"), (False, "verzehr-stadtmarketing-neutral.html")]:
    (HIER / datei).write_text(seite(cd), encoding="utf-8")
print(("MUSTER-Entwurf" if MUSTER else "Echte Daten") + f": {len(zeilen)} Positionen, Summe {eur(summe)}")
