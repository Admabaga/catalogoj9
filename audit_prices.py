#!/usr/bin/env python3
"""Auditoría: compara el precio de cada código en la app vs el precio más cercano
al código en el PDF (ground truth por bbox). Reporta discrepancias."""
import subprocess, re, html, json, os
from xml.etree import ElementTree as ET

DESKTOP = os.path.expanduser("~/Desktop")
CATS = [
    ("general", "CATALOGO GENERAL JUNIO J9.pdf"),
    ("energia", "CATALOGO MOVILIDAD ELECTRICA -ENERGIA SOSTENIBLE JUNIO J9.pdf"),
    ("muebles", "CATALOGO MUEBLES JUNIO J9.pdf"),
    ("muebles_bc", "CATALOGO MUEBLES J9 BAJO CAUCA.pdf"),
]
PRICE = re.compile(r"\$\s?[\d.,]{3,}")

def parse(s):
    d = re.sub(r"[^\d]", "", s); return int(d) if d else None

def words(pdf, pg):
    xml = subprocess.run(["pdftotext","-bbox-layout","-f",str(pg),"-l",str(pg),pdf,"-"],
                         capture_output=True, text=True).stdout
    try: root = ET.fromstring(xml)
    except ET.ParseError: return []
    P = root.find(".//{*}page")
    if P is None: return []
    out = []
    for w in P.findall(".//{*}word"):
        t = html.unescape((w.text or "").strip())
        if t: out.append((float(w.get("yMin")), float(w.get("xMin")), t))
    return out

def app_prices():
    d = json.load(open(os.path.join(os.path.dirname(__file__), "src/data/products.json")))
    m = {}  # (catalog, code) -> price
    for p in d:
        if p.get("variants"):
            for v in p["variants"]:
                m[(p["catalog"], v["code"])] = v["price"]
        else:
            for c in (p.get("codes") or [p["code"]]):
                m[(p["catalog"], c)] = p["price"]
    return m

def main():
    app = app_prices()
    mism = []
    for cid, fn in CATS:
        pdf = os.path.join(DESKTOP, fn)
        npages = int(re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", pdf],
                     capture_output=True, text=True).stdout).group(1))
        for pg in range(1, npages + 1):
            ws = words(pdf, pg)
            codes, prices = [], []
            for y, x, t in ws:
                m = re.search(r"^(\d{6,7})$", t)
                if m: codes.append((y, x, m.group(1)))
                for pm in PRICE.finditer(t):
                    v = parse(pm.group(0))
                    if v and v >= 1000: prices.append((y, x, v))
            codes.sort(); cy_list = [c[0] for c in codes]
            for cy, cx, code in codes:
                key = (cid, code)
                if key not in app: continue
                if not prices: continue
                # ground truth estructural:
                #  energía: el precio va DEBAJO del código -> dueño = código justo
                #           encima del precio (último código con y<=precio).
                #  general/muebles: el precio va ENCIMA del código -> dueño =
                #           código justo debajo del precio (primer código con y>=precio).
                cands = []
                for py, px, pv in prices:
                    if cid == "energia":
                        above = [yy for yy in cy_list if yy <= py + 4]
                        owner = above[-1] if above else None
                    else:
                        below = [yy for yy in cy_list if yy >= py - 4]
                        owner = below[0] if below else None
                    if owner == cy:
                        cands.append((abs(py - cy), pv))
                if not cands: continue
                gt = min(cands)[1]
                appv = app[key]
                if appv != gt:
                    mism.append((cid, pg, code, appv, gt))
    print(f"Discrepancias: {len(mism)}")
    for cid, pg, code, a, g in mism:
        print(f"  {cid} p{pg} cod {code}: app={a} pdf~={g}")

if __name__ == "__main__":
    main()
