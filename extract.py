#!/usr/bin/env python3
"""Extrae productos (codigo, nombre, precio) y recorta la banda de cada uno
desde los catalogos PDF. Salida: public/catalog/*.jpg + src/data/products.json
"""
import os, re, json, subprocess, sys, html
from xml.etree import ElementTree as ET
from PIL import Image
import numpy as np

DESKTOP = os.path.expanduser("~/Desktop")
OUT_IMG = os.path.join(os.path.dirname(__file__), "public", "catalog")
OUT_JSON = os.path.join(os.path.dirname(__file__), "src", "data", "products.json")
DPI = 150
SCALE = DPI / 72.0
MAX_DIM = 1000          # lado máximo de la imagen final (px)
WEBP_QUALITY = 78
EXT = "webp"

def save_image(im, path):
    """Guarda optimizado: redimensiona al lado máximo y comprime a WebP."""
    w, h = im.size
    scale = min(1.0, MAX_DIM / max(w, h))
    if scale < 1.0:
        im = im.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)
    im.save(path, "WEBP", quality=WEBP_QUALITY, method=6)

CATALOGS = [
    ("general",   "Tecnología para el Hogar", "CATALOGO GENERAL JUNIO J9.pdf"),
    ("energia",   "Movilidad Eléctrica & Energía Sostenible", "CATALOGO MOVILIDAD ELECTRICA -ENERGIA SOSTENIBLE JUNIO J9.pdf"),
    ("muebles",   "Muebles", "CATALOGO MUEBLES JUNIO J9.pdf"),
    ("muebles_bc","Muebles Bajo Cauca", "CATALOGO MUEBLES J9 BAJO CAUCA.pdf"),
]

FULLPAGE_CATS = {"muebles", "muebles_bc"}
CODE_LABELS = ("código:", "codigo:", "cod:", "codigo", "código")
STOP_NAME = {"PUNTOS", "ANTES", "AHORA", "CÓDIGO", "CODIGO", "COD", "DESDE",
             "INCLUYE", "PRODUCTOS", "NUEVO", "PROMO", "PROMOS"}
PRICE_RE = re.compile(r"\$\s?[\d.,]{3,}")
CODE_RE  = re.compile(r"\b(\d{6,7})\b")

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stdout

def get_words(pdf, page):
    """Return list of words: dict(text,x,y,x2,y2) and page size in pt."""
    xml = run(["pdftotext", "-bbox-layout", "-f", str(page), "-l", str(page), pdf, "-"])
    try:
        root = ET.fromstring(xml)
    except ET.ParseError:
        return [], (0, 0)
    ns = ""
    pg = root.find(".//{*}page")
    if pg is None:
        return [], (0, 0)
    W = float(pg.get("width")); H = float(pg.get("height"))
    words = []
    for w in pg.findall(".//{*}word"):
        t = (w.text or "").strip()
        if not t:
            continue
        words.append({
            "t": html.unescape(t),
            "x": float(w.get("xMin")), "y": float(w.get("yMin")),
            "x2": float(w.get("xMax")), "y2": float(w.get("yMax")),
        })
    return words, (W, H)

def group_lines(words):
    """Group words into lines by similar y."""
    lines = []
    for w in sorted(words, key=lambda w: (round(w["y"]/4), w["x"])):
        placed = False
        for ln in lines:
            if abs(ln["y"] - w["y"]) < 5:
                ln["words"].append(w); ln["y"] = (ln["y"]+w["y"])/2
                placed = True; break
        if not placed:
            lines.append({"y": w["y"], "words": [w]})
    for ln in lines:
        ln["words"].sort(key=lambda w: w["x"])
        ln["text"] = " ".join(w["t"] for w in ln["words"])
        ln["x"] = min(w["x"] for w in ln["words"])
    lines.sort(key=lambda l: l["y"])
    return lines

def parse_price(s):
    digits = re.sub(r"[^\d]", "", s)
    return int(digits) if digits else None

def find_products(lines, H):
    """Anchors de producto a partir de etiquetas de código. Captura TODOS los
    códigos de una misma línea (variantes de color/lado a lado)."""
    anchors = []
    for ln in lines:
        low = ln["text"].lower()
        codes = re.findall(r"(?:c[oó]digo|cod)\s*[:\.]?\s*(\d{6,7})", low)
        if codes:
            anchors.append({"y": ln["y"], "code": codes[0], "codes": codes})
    return anchors

def pick_name(lines, y_top, y_bot, code_y):
    """Nombre del producto: línea tipo título (mayúsculas, sin spec/código),
    priorizando la más larga y cercana al código."""
    band = [ln for ln in lines if y_top <= ln["y"] <= y_bot]
    # caso COMBO: "COMBO" + descriptor (JUVENIL, BELLEZA, ...)
    for ln in band:
        if re.match(r"^combo\b", ln["text"].strip().lower()):
            base = re.sub(r"\bcod(?:igo)?\.?\s*:?\s*\d+\b", "", ln["text"], flags=re.I)
            base = re.sub(r"\s{2,}", " ", base).strip(" -:·")
            if len(base.split()) >= 2:
                return base
            # buscar descriptor en mayúsculas cercano (JUVENIL, BELLEZA, ...)
            desc = None
            for o in sorted(band, key=lambda o: abs(o["y"] - ln["y"])):
                if o is ln or abs(o["y"] - ln["y"]) > 45:
                    continue
                t = o["text"].strip()
                low = t.lower()
                if "$" in t or any(w in low for w in ("combo", "cod", "antes", "ahora", "puntos")):
                    continue
                if re.sub(r"[^A-Za-zÁÉÍÓÚÑ]", "", t).isupper() and 3 <= len(t) <= 22:
                    desc = t; break
            return f"{base} {desc}" if desc else base

    cands = []
    relaxed = []
    for ln in band:
        txt = ln["text"].strip()
        low = txt.lower()
        if PRICE_RE.search(txt):
            continue
        if re.search(r"\bc[oó]digo\b|\bcod\b|\bpuntos\b|\bantes\b|\bahora\b|disponibilidad|garant", low):
            continue
        if ":" in txt:           # specs tipo "RAM: 8GB", "Sistema operativo:"
            continue
        letters = re.sub(r"[^A-Za-zÁÉÍÓÚÑáéíóúñ]", "", txt)
        if len(letters) < 4:
            continue
        first = txt.split()[0].upper()
        if first in STOP_NAME and len(txt.split()) <= 2:
            continue
        up = sum(1 for c in letters if c.isupper())
        ratio = up / max(len(letters), 1)
        # score: longitud ideal ~40 chars (penaliza footers/incluye muy largos)
        L = len(letters)
        lenscore = min(L, 40) * 2 - max(0, L - 40) * 2.5
        score = lenscore - abs(ln["y"] - code_y) * 0.15
        if ratio >= 0.7:
            cands.append((score, txt))
        elif len(txt.split()) >= 2 and len(letters) >= 7:
            relaxed.append((score, txt))
    pool = cands if cands else relaxed
    if not pool:
        return None
    pool.sort(reverse=True)
    return pool[0][1]

def pick_price(lines, y_top, y_bot, code_y=None):
    prices = []  # (y, v)
    has_antes = has_ahora = False
    for ln in lines:
        if not (y_top <= ln["y"] <= y_bot):
            continue
        low = ln["text"].lower()
        if "antes" in low:
            has_antes = True
        if "ahora" in low:
            has_ahora = True
        for m in PRICE_RE.finditer(ln["text"]):
            v = parse_price(m.group(0))
            if v and v >= 1000:
                prices.append((ln["y"], v))
    vals = sorted(set(v for _, v in prices))
    if not vals:
        return None
    if has_antes and has_ahora:
        # promo: si solo hay 1 precio (Antes), el Ahora es imagen -> None;
        # si hay 2, el menor es la oferta (Ahora).
        return None if len(vals) == 1 else vals[0]
    return vals[0]

def row_strength(img, small_h=600, w=48):
    """Perfil de cambio de color de fondo por fila (ancho completo).
    Devuelve (strength[h], scale) donde y_px = idx * scale."""
    IH = img.size[1]
    sh = min(small_h, IH)
    small = img.resize((w, sh))
    arr = np.asarray(small, dtype=np.float32)          # (sh, w, 3)
    row = arr.mean(axis=1)                              # (sh, 3) media por fila
    d = 3
    strength = np.zeros(sh, dtype=np.float32)
    if sh > 2 * d:
        diff = np.linalg.norm(row[2 * d:] - row[:-2 * d], axis=1)
        strength[d:-d] = diff
    return strength, IH / sh

def color_cut(strength, scale, y0_px, y1_px, fallback_px):
    """Fila (px) con mayor cambio de color, buscando solo en la zona central
    del hueco entre productos (evita rebanadas por bordes de imagen)."""
    span = y1_px - y0_px
    lo = int((y0_px + 0.18 * span) / scale)
    hi = int((y1_px - 0.10 * span) / scale)
    if hi - lo < 3:
        return fallback_px
    seg = strength[lo:hi]
    k = int(np.argmax(seg))
    if seg[k] < 8.0:        # cambio débil -> no hay divisor claro
        return fallback_px
    return (lo + k) * scale

def color_div(strength, scale, y0_px, y1_px):
    """Divisor de color dentro del hueco [y0,y1] (px). None si es débil."""
    lo = int(y0_px / scale); hi = int(y1_px / scale)
    if hi - lo < 2:
        return None
    seg = strength[lo:hi]
    k = int(np.argmax(seg))
    if seg[k] < 9.0:
        return None
    return (lo + k) * scale

MUEBLE_KW = {
    "COLCHON", "COLCHÓN", "BASE", "ESPALDAR", "ARMARIO", "CLOSET", "TOCADOR",
    "SOFACAMA", "SOFA", "SOFÁ", "CAMA", "COMBO", "CABECERO", "MESA", "SILLA",
    "COMEDOR", "NIDO", "CAMAROTE", "BIBLIOTECA", "ESCRITORIO", "POLTRONA",
    "PUFF", "ZAPATERO", "VITRINA", "PEINADOR", "BUTACO", "NOCHE", "REPISA",
    "BARRA", "NEVERA", "ORGANIZADOR", "RACK", "GABINETE",
}
SIZE_RE = re.compile(r"\d{2,3}\s*[xX]\s*\d{2,3}(\s*[xX]\s*\d{1,3})?\s*cm?", re.I)

def detect_titles(lines):
    """Títulos de producto en páginas de muebles (encabezados en mayúsculas
    que empiezan por un sustantivo de mueble y NO traen medida en la línea)."""
    titles = []
    for idx, ln in enumerate(lines):
        t = ln["text"].strip()
        if not t:
            continue
        first = re.sub(r"[^A-Za-zÁÉÍÓÚÑ]", "", t.split()[0]).upper()
        if first not in MUEBLE_KW:
            continue
        if SIZE_RE.search(t):           # lleva medida -> es componente/variante
            continue
        if t.count(")") > t.count("("):         # línea envuelta (continuación)
            continue
        letters = re.sub(r"[^A-Za-zÁÉÍÓÚÑáéíóúñ]", "", t)
        if len(letters) < 6:
            continue
        up = sum(1 for c in letters if c.isupper())
        if up / max(len(letters), 1) < 0.7:
            continue
        # continuación: línea siguiente en mayúsculas sin medida/código/precio
        name = t
        if idx + 1 < len(lines):
            nx = lines[idx + 1]["text"].strip()
            nlet = re.sub(r"[^A-Za-zÁÉÍÓÚÑáéíóúñ]", "", nx)
            if (nlet and nx.upper() == nx and not SIZE_RE.search(nx)
                    and "$" not in nx and "ódigo" not in nx.lower()
                    and abs(lines[idx + 1]["y"] - ln["y"]) < 16):
                name = f"{t} {nx}"
        # limpiar puntos/medidas/colores colados en el título
        if "(" in name:                         # "COMBO LUJO ROLEX (BASE..." -> corta
            name = name.split("(")[0]
        name = re.sub(r"\s*\d{3,6}\s*puntos\b.*$", "", name, flags=re.I)
        name = re.sub(r"\bpuntos\b\s*\d*", "", name, flags=re.I)
        name = SIZE_RE.sub("", name)
        name = re.sub(r"\s{2,}", " ", name).strip(" -·,")
        if len(re.sub(r"[^A-Za-zÁÉÍÓÚÑáéíóúñ]", "", name)) < 6:
            continue
        if name.count(")") > name.count("(") or "," in name:
            continue                            # continuación envuelta de un combo
        titles.append({"y": ln["y"], "name": name})
    # dedupe por y cercano
    out = []
    for ti in sorted(titles, key=lambda x: x["y"]):
        if out and abs(out[-1]["y"] - ti["y"]) < 10:
            continue
        out.append(ti)
    return out

def collect_variants(lines, y_top, y_bot):
    """Empareja código + medida + precio por cercanía vertical dentro de la banda."""
    codes, sizes, prices = [], [], []
    for ln in lines:
        if not (y_top <= ln["y"] <= y_bot):
            continue
        m = re.search(r"c[oó]digo\s*:?\s*(\d{6,7})", ln["text"].lower())
        if m:
            codes.append((ln["y"], m.group(1)))
        sm = SIZE_RE.search(ln["text"])
        if sm:
            sizes.append((ln["y"], re.sub(r"\s+", "", sm.group(0))))
        for pm in PRICE_RE.finditer(ln["text"]):
            v = parse_price(pm.group(0))
            if v and v >= 1000:
                prices.append((ln["y"], v))
    variants = []
    used_p = set()
    for cy, code in codes:
        size = min(sizes, key=lambda s: abs(s[0]-cy))[1] if sizes else None
        best = None
        for pi, (py, pv) in enumerate(prices):
            if pi in used_p:
                continue
            d = abs(py - cy)
            if best is None or d < best[0]:
                best = (d, pi, pv)
        price = None
        if best and best[0] < 60:
            used_p.add(best[1]); price = best[2]
        variants.append({"code": code, "size": size, "price": price})
    return variants

# Precio "Ahora" leído manualmente en combos donde está como imagen (no texto)
PRICE_OVERRIDES = {
    "general-2-0": 1000000,   # COMBO JUVENIL
    "general-3-1": 2000000,   # COMBO FULL TV 43"
    "general-4-1": 2500000,   # COMBO FULL TV 55"
    "general-4-2": 800000,    # COMBO XIAOMI
    "general-5-2": 1000000,   # COMBO SUPER PELICULA
    "general-68-1": 1960000,  # NEVERA HACEB AUSTRIA 220 LT
    "general-68-2": 1833000,  # NEVERA HACEB FROST 220 LITROS
    "muebles-8-2": 750000,    # TOCADOR CON LUZ
    "muebles_bc-8-2": 882500, # TOCADOR CON LUZ (Bajo Cauca)
}

NAME_OVERRIDES = {
    "general-68-1": "NEVERA HACEB AUSTRIA 220 LT",
    "general-97-0": "MIXER PERSONAL ONOFF",  # 4 colores
    "general-159-2": "TENDEDERO DE ROPA 80 CM",
}

SELFCHECK = []

def main():
    os.makedirs(OUT_IMG, exist_ok=True)
    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    all_products = []
    pid = 0
    for cat_id, cat_name, fname in CATALOGS:
        pdf = os.path.join(DESKTOP, fname)
        npages = int(re.search(r"Pages:\s+(\d+)", run(["pdfinfo", pdf])).group(1))
        print(f"\n== {cat_name} ({npages} pags) ==")
        for page in range(1, npages+1):
            words, (W, H) = get_words(pdf, page)
            if not words:
                continue
            lines = group_lines(words)
            anchors = find_products(lines, H)
            if not anchors:
                continue
            anchors.sort(key=lambda a: a["y"])
            # precios de texto en la página (para respaldo por cercanía al código)
            page_prices = []
            for ln in lines:
                for m in PRICE_RE.finditer(ln["text"]):
                    v = parse_price(m.group(0))
                    if v and v >= 1000:
                        page_prices.append((ln["y"], v))
            # energía: precio = del código inmediatamente anterior (código→specs→$)
            energia_price = {}
            if cat_id == "energia":
                ay = [a["y"] for a in anchors]
                for py, pv in sorted(page_prices):
                    owners = [i for i, y in enumerate(ay) if y <= py + 4]
                    oi = owners[-1] if owners else 0
                    if oi not in energia_price:   # el más cercano debajo del código
                        energia_price[oi] = pv
            # render page once
            tmp = f"/tmp/pg_{cat_id}_{page}"
            subprocess.run(["pdftoppm","-jpeg","-r",str(DPI),"-f",str(page),
                            "-l",str(page),pdf,tmp], capture_output=True)
            jpgs = [f for f in os.listdir("/tmp") if f.startswith(os.path.basename(tmp)) and f.endswith(".jpg")]
            if not jpgs:
                continue
            img = Image.open(os.path.join("/tmp", sorted(jpgs)[0])).convert("RGB")
            IW, IH = img.size

            if cat_id in FULLPAGE_CATS:
                titles = detect_titles(lines)
                if titles:
                    # Cada línea/código/precio/medida se asigna a su TÍTULO más
                    # cercano (en muebles el precio puede ir ARRIBA del título).
                    strength, scale = row_strength(img)
                    ty = [t["y"] for t in titles]

                    def title_of(cy):
                        # título justo debajo y muy cerca (código encima del título)
                        for k, y in enumerate(ty):
                            if y >= cy - 2 and y - cy <= 28:
                                return k
                        # si no, el título inmediatamente anterior (encima)
                        prev = [k for k, y in enumerate(ty) if y <= cy + 2]
                        return prev[-1] if prev else 0

                    size_items = []
                    for ln in lines:
                        sm = SIZE_RE.search(ln["text"])
                        if sm:
                            size_items.append((ln["y"], re.sub(r"\s+", "", sm.group(0))))
                    # cada código -> su título; su precio = el más cercano (≤75pt)
                    code_items = []
                    for a in anchors:
                        for c in a.get("codes", [a["code"]]):
                            code_items.append((a["y"], c))
                    pp = sorted(page_prices)
                    usedp = set()
                    var_by_title = {i: [] for i in range(len(titles))}
                    for cy, code in sorted(code_items):
                        size = None
                        if size_items:
                            sy, sv = min(size_items, key=lambda s: abs(s[0]-cy))
                            if abs(sy - cy) <= 35:        # medida de su misma fila
                                size = sv
                        best = None
                        for j, (py, pv) in enumerate(pp):
                            if j in usedp:
                                continue
                            dd = abs(py - cy)
                            if best is None or dd < best[0]:
                                best = (dd, j, pv)
                        price_v = None
                        if best and best[0] < 75:
                            usedp.add(best[1]); price_v = best[2]
                        var_by_title[title_of(cy)].append({"code": code, "size": size, "price": price_v})
                    # bandas de imagen: clustering de líneas a su título (sin mochas)
                    clu = {i: [] for i in range(len(titles))}
                    for ln in lines:
                        clu[title_of(ln["y"])].append(ln["y"])
                    tops = [min(clu[i] or [ty[i]]) for i in range(len(titles))]
                    bots = [max(clu[i] or [ty[i]]) for i in range(len(titles))]
                    tb = [0.0]
                    for i in range(len(titles)-1):
                        g0, g1 = bots[i], tops[i+1]
                        if g1 <= g0:
                            tb.append((ty[i]+ty[i+1])/2 * SCALE)
                        else:
                            div = color_div(strength, scale, g0*SCALE, g1*SCALE)
                            tb.append(div if div is not None else (g0+g1)/2*SCALE)
                    tb.append(float(IH))
                    for i, ti in enumerate(titles):
                        cy1 = max(0, int(tb[i])); cy2 = min(IH, int(tb[i+1]))
                        if cy2 - cy1 < 40:
                            continue
                        variants = var_by_title[i]
                        vprices = [v["price"] for v in variants if v["price"]]
                        price = min(vprices) if vprices else None
                        codes = [v["code"] for v in variants]
                        crop = img.crop((0, cy1, IW, cy2))
                        pid += 1
                        imgname = f"{cat_id}_{page:03d}_{i}.{EXT}"
                        save_image(crop, os.path.join(OUT_IMG, imgname))
                        rec = {
                            "id": f"{cat_id}-{page}-{i}",
                            "code": codes[0] if codes else f"{page}{i}",
                            "name": ti["name"],
                            "price": price,
                            "catalog": cat_id,
                            "catalogName": cat_name,
                            "page": page,
                            "img": f"catalog/{imgname}",
                        }
                        if len(codes) > 1 or any(v["size"] for v in variants):
                            rec["codes"] = codes
                            rec["variants"] = [v for v in variants if v["price"]]
                        all_products.append(rec)
                else:
                    # sin títulos limpios (pág combos alcoba) -> 1 página = 1 combo
                    codes = [a["code"] for a in anchors]
                    price = pick_price(lines, 0, H)
                    low = " ".join(l["text"].lower() for l in lines)
                    if "colchon" in low and "espaldar" in low and "base" in low:
                        title = "Combo Alcoba (Colchón + Espaldar + Base Cama)"
                    else:
                        title = pick_name(lines, 0, H*0.6, 0) or f"Combo {codes[0]}"
                    pid += 1
                    imgname = f"{cat_id}_{page:03d}.{EXT}"
                    save_image(img, os.path.join(OUT_IMG, imgname))
                    all_products.append({
                        "id": f"{cat_id}-{page}",
                        "code": codes[0],
                        "codes": codes,
                        "name": title,
                        "price": price,
                        "catalog": cat_id,
                        "catalogName": cat_name,
                        "page": page,
                        "img": f"catalog/{imgname}",
                    })
                for j in jpgs:
                    try: os.remove(os.path.join("/tmp", j))
                    except OSError: pass
                continue

            strength, scale = row_strength(img)
            if cat_id == "energia":
                # energía: el código está al TOPE de cada bloque (luego specs y el
                # precio debajo). Cortar justo ENCIMA del código siguiente.
                bounds_px = [0.0]
                for i in range(len(anchors)-1):
                    bounds_px.append(max(0.0, (anchors[i+1]["y"] - 14) * SCALE))
                bounds_px.append(float(IH))
            else:
                # general: agrupar cada línea con su código más cercano y cortar en
                # el divisor de color del hueco (o punto medio) para no cortar nada.
                clusters = {i: [] for i in range(len(anchors))}
                for ln in lines:
                    ci = min(range(len(anchors)), key=lambda k: abs(anchors[k]["y"] - ln["y"]))
                    clusters[ci].append(ln["y"])
                tops, bots = [], []
                for i in range(len(anchors)):
                    ys = clusters[i] or [anchors[i]["y"]]
                    tops.append(min(ys)); bots.append(max(ys))
                bounds_px = [0.0]
                for i in range(len(anchors)-1):
                    g0, g1 = bots[i], tops[i + 1]
                    if g1 <= g0:
                        cut = (anchors[i]["y"] + anchors[i + 1]["y"]) / 2 * SCALE
                    else:
                        div = color_div(strength, scale, g0 * SCALE, g1 * SCALE)
                        cut = div if div is not None else (g0 + g1) / 2 * SCALE
                    bounds_px.append(cut)
                bounds_px.append(float(IH))
            for i, a in enumerate(anchors):
                cy1 = max(0, int(bounds_px[i]))
                cy2 = min(IH, int(bounds_px[i+1]))
                y_top = cy1 / SCALE; y_bot = cy2 / SCALE
                name = pick_name(lines, y_top, y_bot, a["y"])
                if cat_id == "energia":
                    price = energia_price.get(i)
                else:
                    price = pick_price(lines, y_top, y_bot, a["y"])
                    if price is None and page_prices:
                        # respaldo: precio cuyo código más cercano sea ESTE
                        for py, pv in sorted(page_prices, key=lambda pv: abs(pv[0]-a["y"])):
                            if abs(py - a["y"]) > 185:
                                break
                            na = min(anchors, key=lambda x: abs(x["y"] - py))
                            if na["y"] == a["y"]:
                                price = pv; break
                if cy2 - cy1 < 40:
                    continue
                # respaldo a página completa cuando el corte es dudoso:
                #  (a) la banda contiene el código de OTRO producto, o
                #  (b) la banda NO contiene el precio del propio producto (mocho).
                foreign = any(o is not a and cy1 <= o["y"]*SCALE <= cy2 for o in anchors)
                pid_id = f"{cat_id}-{page}-{i}"
                prices_band = [pv for py, pv in page_prices if cy1 <= py*SCALE <= cy2]
                price_cut = (price is not None and price not in prices_band
                             and pid_id not in PRICE_OVERRIDES)
                if foreign or price_cut:
                    SELFCHECK.append((pid_id, "ajeno" if foreign else "precio-fuera"))
                foreign = foreign or price_cut
                pid += 1
                imgname = f"{cat_id}_{page:03d}_{i}.{EXT}"
                if foreign:
                    save_image(img, os.path.join(OUT_IMG, imgname))
                    full = True
                else:
                    save_image(img.crop((0, cy1, IW, cy2)), os.path.join(OUT_IMG, imgname))
                    full = False
                rec = {
                    "id": f"{cat_id}-{page}-{i}",
                    "code": a["code"],
                    "name": name or f"Producto {a['code']}",
                    "price": price,
                    "catalog": cat_id,
                    "catalogName": cat_name,
                    "page": page,
                    "img": f"catalog/{imgname}",
                }
                if full:
                    rec["fullPage"] = True
                if len(a.get("codes", [])) > 1:
                    rec["codes"] = a["codes"]
                all_products.append(rec)
            # cleanup temp
            for j in jpgs:
                try: os.remove(os.path.join("/tmp", j))
                except OSError: pass
        print(f"   total acumulado: {len(all_products)}")
    # fusionar productos adyacentes idénticos (mismo nombre+precio en la misma
    # página = presentaciones/colores) -> 1 tarjeta con todos los códigos
    merged = []
    for p in all_products:
        same_pres = (
            merged and "variants" not in p and "variants" not in merged[-1]
            and p["catalog"] == merged[-1]["catalog"]
            and p.get("page") == merged[-1].get("page")
            and p["price"] == merged[-1]["price"]
            and (
                (p["name"] == merged[-1]["name"] and len(p["name"]) > 5
                 and not p["name"].startswith("Producto "))
                or p["name"].startswith("Producto ")
                or merged[-1]["name"].startswith("Producto ")
            )
        )
        if same_pres:
            prev = merged[-1]
            codes = prev.get("codes", [prev["code"]]) + p.get("codes", [p["code"]])
            seen = []
            for c in codes:
                if c not in seen:
                    seen.append(c)
            prev["codes"] = seen
            continue
        merged.append(p)
    all_products = merged

    for p in all_products:
        if p["id"] in PRICE_OVERRIDES:
            p["price"] = PRICE_OVERRIDES[p["id"]]
        if p["id"] in NAME_OVERRIDES:
            p["name"] = NAME_OVERRIDES[p["id"]]
    with open(OUT_JSON, "w") as f:
        json.dump(all_products, f, ensure_ascii=False, indent=1)
    print(f"\nOK -> {len(all_products)} productos -> {OUT_JSON}")
    print(f"Recortes con respaldo a página completa: {len(SELFCHECK)}")
    for pid_id, why in SELFCHECK:
        print(f"   {pid_id} ({why})")

if __name__ == "__main__":
    main()
