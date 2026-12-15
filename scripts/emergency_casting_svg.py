"""Original schematic SVG panels for the plaster and fibreglass manual (no copied artwork, no network).

Every panel is a small stand-alone SVG (300 wide) so the plates stay readable on a phone; wording lives in the
HTML captions written by emergency_casting_manual.py. Shapes are simple labelled schematics, not life drawings.
"""
import math

SKIN, EDGE, SLAB, CAST, PAD, STOCK, MARK, RED, INK = "#f1d3b8", "#7a5a44", "#2f6f8f", "#5b8fb0", "#f4e9c9", "#ffffff", "#b3541e", "#b42318", "#1f2937"


def lerp(p, q, t):
    return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)


def offset(pts, d):
    """Offset a polyline by d (positive = left of travel direction in screen space)."""
    out = []
    for i, p in enumerate(pts):
        a = pts[i - 1] if i else None
        b = pts[i + 1] if i + 1 < len(pts) else None
        ns = []
        for u, v in ((a, p), (p, b)):
            if u is None or v is None:
                continue
            dx, dy = v[0] - u[0], v[1] - u[1]
            ln = math.hypot(dx, dy) or 1
            ns.append((dy / ln, -dx / ln))
        nx, ny = sum(n[0] for n in ns) / len(ns), sum(n[1] for n in ns) / len(ns)
        ln = math.hypot(nx, ny) or 1
        scale = 1.0
        if len(ns) == 2:
            dot = ns[0][0] * ns[1][0] + ns[0][1] * ns[1][1]
            scale = 1 / max(0.5, math.sqrt((1 + dot) / 2))
        out.append((p[0] + nx / ln * d * scale, p[1] + ny / ln * d * scale))
    return out


def pl(pts, stroke, w, extra=""):
    d = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return f'<polyline points="{d}" fill="none" stroke="{stroke}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def limb(pts, w):
    return pl(pts, EDGE, w + 3) + pl(pts, SKIN, w)


def text(x, y, s, size=12, anchor="middle", fill=INK, weight="600"):
    return f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" fill="{fill}" font-weight="{weight}" font-family="system-ui, sans-serif">{s}</text>'


def dot(p, label, dx=0, dy=-10):
    return f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="5" fill="{MARK}" stroke="#fff" stroke-width="1.5"/>' + text(p[0] + dx, p[1] + dy, label, 13, fill=MARK, weight="700")


def arrow(p, q, colour=INK, w=2.5):
    ang = math.atan2(q[1] - p[1], q[0] - p[0])
    h = 8
    a1 = (q[0] - h * math.cos(ang - 0.45), q[1] - h * math.sin(ang - 0.45))
    a2 = (q[0] - h * math.cos(ang + 0.45), q[1] - h * math.sin(ang + 0.45))
    return (f'<line x1="{p[0]:.1f}" y1="{p[1]:.1f}" x2="{q[0]:.1f}" y2="{q[1]:.1f}" stroke="{colour}" stroke-width="{w}"/>'
            f'<polygon points="{q[0]:.1f},{q[1]:.1f} {a1[0]:.1f},{a1[1]:.1f} {a2[0]:.1f},{a2[1]:.1f}" fill="{colour}"/>')


def palm(p, rot=0):
    return f'<ellipse cx="{p[0]:.1f}" cy="{p[1]:.1f}" rx="17" ry="8" transform="rotate({rot} {p[0]:.1f} {p[1]:.1f})" fill="#fde68a" stroke="{MARK}" stroke-width="1.5" opacity="0.9"/>'


def tick(p):
    x, y = p
    return f'<circle cx="{x}" cy="{y}" r="9" fill="#15803d"/><polyline points="{x-4},{y} {x-1},{y+4} {x+5},{y-4}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'


def svg(title, desc, body, h=200, uid=""):
    return (f'<svg viewBox="0 0 300 {h}" width="100%" role="img" aria-labelledby="{uid}-t {uid}-d" xmlns="http://www.w3.org/2000/svg">'
            f'<title id="{uid}-t">{title}</title><desc id="{uid}-d">{desc}</desc><rect x="1" y="1" width="298" height="{h-2}" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>{body}</svg>')


# ---------- limb models: each returns dict(draw=svg, h=height, w=limb width, named points) ----------
def forearm_side(flexed=False):
    E, W, K = (35, 112), (170, 112), (205, 101)
    F = (214, 140) if flexed else (252, 94)
    th = [(180, 118), (203, 134)] if flexed else [(180, 118), (208, 136)]
    d = limb([E, W, K], 26) + limb([K, F], 20) + pl([E, W, K, F], SKIN, 19) + limb(th, 11)
    return dict(draw=d, h=200, w=26, E=E, W=W, K=K, F=F, digits=(F[0] + 14, F[1]))


def hand_top():
    A, W, P = (25, 104), (150, 104), (196, 104)
    fy = [83, 97, 111, 125]
    d = limb([A, W], 34) + limb([W, P], 48)
    for y in fy:
        d += limb([(196, y), (256, y)], 11)
    d += pl([A, W], SKIN, 33) + limb([(162, 84), (206, 50)], 13)
    return dict(draw=d, h=200, w=34, A=A, W=W, P=P, fy=fy, thumb=[(162, 84), (206, 50)], digits=(272, 104))


def arm90():
    S, E, W, K, F = (80, 28), (80, 138), (205, 138), (238, 131), (278, 127)
    d = limb([S, E, W, K], 26) + limb([K, F], 20) + pl([S, E, W, K, F], SKIN, 19) + limb([(212, 130), (232, 110)], 11)
    return dict(draw=d, h=200, w=26, S=S, E=E, W=W, K=K, F=F, digits=(286, 112))


def arm_front():
    S, E, H = (170, 45), (170, 150), (80, 150)
    d = f'<ellipse cx="170" cy="34" rx="24" ry="16" fill="{SKIN}" stroke="{EDGE}" stroke-width="1.5"/>' + limb([S, E, H], 28) + limb([H, (62, 150)], 22)
    return dict(draw=d, h=200, w=28, S=S, E=E, H=H, digits=(48, 150))


def leg_side():
    Kn, A, M, T = (120, 22), (120, 190), (190, 199), (224, 199)
    d = limb([Kn, A, M], 30) + limb([M, T], 20) + pl([Kn, A, M, T], SKIN, 19)
    d += f'<circle cx="107" cy="44" r="5" fill="none" stroke="{MARK}" stroke-width="2"/>'
    return dict(draw=d, h=240, w=30, Kn=Kn, A=A, M=M, T=T, fib=(107, 44), digits=(240, 184))


def leg_long():
    H, Kn, A, M, T = (176, 14), (130, 100), (130, 200), (198, 208), (230, 208)
    d = limb([H, Kn], 40) + limb([Kn, A, M], 30) + limb([M, T], 20) + pl([H, Kn], SKIN, 39) + pl([Kn, A, M, T], SKIN, 19) + pl([Kn, A], SKIN, 29)
    d += f'<circle cx="118" cy="116" r="5" fill="none" stroke="{MARK}" stroke-width="2"/>'
    return dict(draw=d, h=240, w=30, H=H, Kn=Kn, A=A, M=M, T=T, fib=(118, 116), digits=(246, 194))


def leg_front():
    Kn, A = (150, 22), (150, 188)
    d = limb([Kn, A], 32) + f'<ellipse cx="150" cy="205" rx="22" ry="13" fill="{SKIN}" stroke="{EDGE}" stroke-width="1.5"/>'
    d += f'<circle cx="170" cy="42" r="5" fill="none" stroke="{MARK}" stroke-width="2"/>'
    return dict(draw=d, h=240, w=32, Kn=Kn, A=A, fib=(170, 42), digits=(150, 228))


MODELS = dict(forearm=forearm_side, forearm_flexed=lambda: forearm_side(True), hand=hand_top, arm90=arm90, arm_front=arm_front, leg=leg_side, leg_long=leg_long, leg_front=leg_front)


# ---------- construct paths: return list of (points, width) strands drawn in slab/cast colour ----------
def strands(key, m):
    o = m["w"] / 2 + 5
    if key == "volar":
        return [(offset([lerp(m["E"], m["W"], .22), m["W"], lerp(m["W"], m["K"], .8)], -o), 8)]
    if key == "dorsal":
        return [(offset([lerp(m["E"], m["W"], .22), m["W"], lerp(m["W"], m["K"], .95)], o), 8)]
    if key == "sugar":
        E, W, K = m["E"], m["W"], m["K"]
        low = [lerp(W, K, .75), W, (E[0] + 6, E[1])]
        up = [(E[0] + 6, E[1]), W, lerp(W, K, .95)]
        a, b = offset(low, o), offset(up, o)
        back = [(E[0] - 14, E[1] + 12), (E[0] - 20, E[1]), (E[0] - 14, E[1] - 12)]
        return [(a + back + b, 8)]
    if key == "long_arm_post":
        return [(offset([lerp(m["S"], m["E"], .12), m["E"], m["W"], lerp(m["W"], m["K"], .7)], -o), 8)]
    if key == "coapt":
        x1, x2, top, bot = 151, 189, 62, 172
        return [([(x1, top), (x1, 134)], 8), ([(x1, 166), (x1, bot), (x2, bot), (x2, 40), (176, 20), (160, 22)], 8)]
    if key == "ulnar":
        return [([(48, 116), (196, 118), (247, 118)], 28)]
    if key == "radial":
        return [([(48, 92), (196, 90), (247, 90)], 28)]
    if key == "spica":
        return [([(48, 92), (150, 90)], 22), ([(150, 90), (164, 82), (198, 56)], 19)]
    if key == "gutter_side":
        return [([lerp(m["E"], m["W"], .22), m["W"], m["K"], lerp(m["K"], m["F"], .85)], 15)]
    if key == "spica_side":
        return [([lerp(m["E"], m["W"], .3), m["W"]], 15), ([(176, 116), (200, 131)], 15)]
    if key == "post_leg":
        return [(offset([lerp(m["Kn"], m["A"], .25), m["A"], m["M"]], -o), 8)]
    if key == "post_leg_long":
        return [(offset([lerp(m["H"], m["Kn"], .14), m["Kn"], m["A"], m["M"]], -(o + 2)), 8)]
    if key == "stirrup":
        return [([(128, 62), (128, 208), (136, 222), (164, 222), (172, 208), (172, 62)], 8)]
    if key == "short_arm_cast":
        return [([lerp(m["E"], m["W"], .3), m["W"], lerp(m["W"], m["K"], .8)], m["w"] + 9)]
    if key == "long_arm_cast":
        return [([lerp(m["S"], m["E"], .4), m["E"], m["W"], lerp(m["W"], m["K"], .8)], m["w"] + 9)]
    if key == "short_leg_cast":
        return [([lerp(m["Kn"], m["A"], .25), m["A"], lerp(m["A"], m["M"], .95)], m["w"] + 9)]
    if key == "long_leg_cast":
        return [([lerp(m["H"], m["Kn"], .2), m["Kn"]], 49), ([m["Kn"], m["A"], lerp(m["A"], m["M"], .95)], m["w"] + 9)]
    raise KeyError(key)


def construct(spec, m, colour=None, opacity=1.0):
    col = colour or (CAST if spec["cast"] else SLAB)
    out = ""
    for key in spec["paths"]:
        for pts, w in strands(key, m):
            out += pl(pts, col, w, f'opacity="{opacity}"')
    if "coapt" in spec["paths"]:
        out += f'<line x1="151" y1="136" x2="151" y2="164" stroke="{col}" stroke-width="4" stroke-dasharray="4 4"/>'
    if "radial" in spec["paths"]:
        out += limb(m["thumb"], 13) + f'<ellipse cx="166" cy="82" rx="11" ry="8" fill="none" stroke="#fff" stroke-width="2"/>'
    if "spica" in spec["paths"]:
        out += limb([(198, 56), (206, 50)], 13)
    if spec["model"] == "leg" and "stirrup_side" in spec.get("extra", []):
        out += pl([(120, 70), (120, 196), (132, 207)], "#93c5fd", 12, 'opacity="0.85"')
    return out


def ends(spec, m):
    """First and last point of the main strand, for the A and B landmark dots."""
    pts = strands(spec["paths"][0], m)[0][0]
    if spec["paths"][0] == "coapt":
        return (151, 62), (160, 22)
    if spec["paths"][0] == "long_leg_cast":
        return strands("long_leg_cast", m)[0][0][0], strands("long_leg_cast", m)[1][0][-1]
    if spec["paths"][0] == "spica":
        return (48, 92), (198, 56)
    return pts[0], pts[-1]


def wrap_lines(spec, m):
    out = ""
    for key in spec["paths"]:
        for pts, w in strands(key, m)[:1]:
            for i in range(len(pts) - 1):
                p, q = pts[i], pts[i + 1]
                n = max(2, int(math.hypot(q[0] - p[0], q[1] - p[1]) // 16))
                for k in range(1, n):
                    c = lerp(p, q, k / n)
                    ang = math.atan2(q[1] - p[1], q[0] - p[0]) + 1.15
                    r = m["w"] / 2 + 8
                    out += f'<line x1="{c[0]-r*math.cos(ang):.1f}" y1="{c[1]-r*math.sin(ang):.1f}" x2="{c[0]+r*math.cos(ang):.1f}" y2="{c[1]+r*math.sin(ang):.1f}" stroke="#94a3b8" stroke-width="1.6"/>'
    return out


# ---------- panels ----------
def p_measure(spec, uid):
    m = MODELS[spec["model"]]()
    a, b = ends(spec, m)
    body = m["draw"]
    for key in spec["paths"][:1]:
        for pts, _ in strands(key, m):
            body += pl(pts, MARK, 2.5, 'stroke-dasharray="6 5"')
    body += dot(a, "A", *spec.get("a_off", (0, -10))) + dot(b, "B", *spec.get("b_off", (0, -10)))
    body += text(150, m["h"] - 10, "Measure A to B on the patient", 12)
    return svg(f'{spec["name"]}: measure', f'Schematic limb with a dashed measuring line from landmark A to landmark B. {spec["a"]} to {spec["b"]}.', body, m["h"], uid)


def p_flat(spec, uid):
    f = spec["flat"]
    if f == "roll":
        body = f'<circle cx="50" cy="70" r="26" fill="{CAST}" stroke="{EDGE}" stroke-width="1.5"/><circle cx="50" cy="70" r="8" fill="#fff" stroke="{EDGE}"/><rect x="50" y="88" width="70" height="8" fill="{CAST}" stroke="{EDGE}"/>'
        body += text(60, 120, "Roll, not a flat sheet", 11)
        body += f'<rect x="150" y="40" width="120" height="60" rx="6" fill="{SKIN}" stroke="{EDGE}" stroke-width="1.5"/>'
        for i in range(5):
            x = 150 + i * 20
            body += f'<polygon points="{x},100 {x+40},100 {x+52},40 {x+12},40" fill="{CAST}" opacity="0.55" stroke="#fff" stroke-width="1"/>'
        body += text(210, 120, "Each turn covers half of the last", 11) + text(150, 150, "One pass with half overlap = 2 layers", 12, fill=MARK, weight="700")
        body += text(150, 172, "Count layers through the wall, not passes", 11)
        return svg(f'{spec["name"]}: rolls with half overlap', "A roll of casting material and a limb segment wrapped in spiral turns, each turn covering half of the previous turn so that one pass lays two layers.", body, 200, uid)
    x, y, w, h = (40, 60, 220, 44) if f in ("long", "rect") else (60, 60, 180, 44)
    body = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{SLAB}" opacity="0.85" stroke="{EDGE}" stroke-width="1.5"/>'
    body += arrow((x + 6, y - 14), (x + w - 2, y - 14)) + arrow((x + w - 6, y - 14), (x + 2, y - 14)) + text(x + w / 2, y - 22, "length = A to B", 12)
    body += arrow((x - 12, y + 4), (x - 12, y + h - 2)) + arrow((x - 12, y + h - 4), (x - 12, y + 2)) + text(x - 14, y + h + 16, "width", 11)
    if f == "thumb_relief":
        body += f'<path d="M{x+w-58},{y} q14,22 34,0 z" fill="#f8fafc" stroke="{EDGE}" stroke-width="1.5"/>' + text(x + w - 40, y + h + 16, "thumb relief", 11, fill=MARK)
    if f == "thumb_hole":
        body += f'<ellipse cx="{x+w-62}" cy="{y+14}" rx="13" ry="9" fill="#f8fafc" stroke="{EDGE}" stroke-width="1.5"/>' + text(x + w - 62, y + h + 16, "thumb hole", 11, fill=MARK)
    if f == "long":
        body += f'<line x1="{x+w/2}" y1="{y-4}" x2="{x+w/2}" y2="{y+h+4}" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/>' + text(x + w / 2, y + h + 16, spec.get("fold", "fold point"), 11, fill=MARK)
    for i in range(5):
        body += f'<rect x="{96+i*4}" y="{150-i*4}" width="110" height="7" fill="{SLAB}" opacity="0.9" stroke="#fff" stroke-width="1"/>'
    body += text(150, 178, "Equal strips stacked: count the layers", 11)
    return svg(f'{spec["name"]}: flat cutting and stacking', f'Flat rectangular slab with arrows for length from A to B and width, and a stack of equal layers. {spec.get("flat_desc", "")}', body, 200, uid)


def p_padding(spec, uid):
    m = MODELS[spec["model"]]()
    body = m["draw"]
    for key in spec["paths"]:
        for pts, w in strands(key, m):
            if spec["cast"] or w > 12:
                body += pl(pts, PAD, w + 6, 'opacity="0.95"') + pl(pts, "#d6c28a", w + 6, 'stroke-dasharray="2 6" opacity="0.9"')
            else:
                body += pl(pts, PAD, 13) + pl(pts, "#d6c28a", 13, 'stroke-dasharray="2 6"')
    for p in spec["pads"]:
        body += f'<circle cx="{p[0]}" cy="{p[1]}" r="7" fill="#fb923c" stroke="#fff" stroke-width="1.5"/>'
    body += text(150, m["h"] - 10, "Padding, extra over bony points", 12)
    return svg(f'{spec["name"]}: padding and dry fit', f'Limb with a pale padding layer where the {"cast" if spec["cast"] else "slab"} will sit and orange dots marking extra padding over {spec["pad_text"]}.', body, m["h"], uid)


def p_place(spec, uid):
    key = spec.get("pos_model", spec["model"])
    m = MODELS[key]()
    body = m["draw"]
    if key == spec["model"]:
        body += construct(spec, m)
    else:
        s2 = dict(spec, paths=spec["pos_paths"], model=key)
        body += construct(s2, m)
    if "fib" in m:
        body += text(m["fib"][0] - 12, m["fib"][1] - 10, "fibular head", 10, anchor="end" if key != "leg_front" else "start", fill=MARK) if key != "leg_front" else text(182, 38, "fibular head", 10, anchor="start", fill=MARK)
    body += text(150, m["h"] - 10, spec["pos_label"], 12)
    return svg(f'{spec["name"]}: placement and joint position', f'{spec["position"]} The {"cast" if spec["cast"] else "slab"} runs {spec["extent"]}.', body, m["h"], uid)


def p_mould(spec, uid):
    key = spec.get("pos_model", spec["model"])
    m = MODELS[key]()
    s2 = spec if key == spec["model"] else dict(spec, paths=spec["pos_paths"], model=key)
    body = m["draw"] + construct(s2, m)
    if not spec["cast"]:
        body += wrap_lines(s2, m)
    for p, r in spec["palms"]:
        body += palm(p, r)
    body += text(150, m["h"] - 10, "Palms support until set: no fingertips", 12)
    return svg(f'{spec["name"]}: palm moulding while curing', "The construct is supported with flat palms, shown as broad ovals, while it sets; fingertips are not used.", body, m["h"], uid)


def p_finish(spec, uid):
    m = MODELS[spec["model"]]()
    body = m["draw"] + construct(spec, m)
    a, b = ends(spec, m)
    for p in (a, b):
        body += f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="6" fill="{STOCK}" stroke="{EDGE}" stroke-width="1.5"/>'
    body += tick(m["digits"]) + text(150, m["h"] - 10, f'{spec["free"]} free: check and record', 12)
    return svg(f'{spec["name"]}: finished construct and neurovascular check', f'Finished {"cast" if spec["cast"] else "splint"} with smooth folded edges and a green tick at the {spec["free"].lower()}, which stay visible for colour, warmth, refill, feeling and movement checks.', body, m["h"], uid)


PANELS = [("Measure", p_measure), ("Cut and stack", p_flat), ("Pad and dry fit", p_padding), ("Place", p_place), ("Mould and support", p_mould), ("Finish and check", p_finish)]


# ---------- stand-alone teaching diagrams ----------
def layers_vs_passes(uid):
    body = text(150, 22, "Slab: count the stacked strips", 12)
    for i in range(8):
        body += f'<rect x="60" y="{34+i*7}" width="180" height="6" fill="{SLAB}" stroke="#fff" stroke-width="0.8"/>'
    body += text(262, 64, "8", 14, fill=MARK, weight="700") + text(150, 112, "Roll: each pass with half overlap lays 2 layers", 11)
    for i in range(6):
        x = 50 + i * 30
        body += f'<rect x="{x}" y="124" width="60" height="26" fill="{CAST}" opacity="0.5" stroke="#fff"/>'
    body += text(150, 172, "Where two turns overlap, the wall is 2 layers thick", 11) + text(150, 190, "A pass is not a layer", 12, fill=MARK, weight="700")
    return svg("Counting layers versus passes", "Top: eight equal strips stacked to make a slab, counted as eight layers. Bottom: spiral turns of a roll overlapping by half, so that a single pass along the limb leaves two layers.", body, 200, uid)


def prepadded(uid):
    body = f'<rect x="30" y="34" width="240" height="30" rx="6" fill="{PAD}" stroke="{EDGE}" stroke-width="1.5"/><rect x="48" y="41" width="204" height="16" fill="{SLAB}"/>'
    body += text(150, 24, "Pre-padded fibreglass: one strip, cut to length", 12)
    body += text(150, 82, "Resin core trimmed back so padding covers each end (if the product permits)", 9.5)
    body += f'<circle cx="62" cy="130" r="22" fill="{PAD}" stroke="{EDGE}" stroke-width="1.5"/><rect x="40" y="108" width="44" height="44" rx="6" fill="none" stroke="{RED}" stroke-width="2" stroke-dasharray="5 4"/>' + text(62, 172, "Reseal unused roll", 11)
    body += f'<rect x="150" y="112" width="110" height="12" fill="{PAD}" stroke="{EDGE}"/><rect x="150" y="128" width="110" height="12" fill="{PAD}" stroke="{EDGE}"/><line x1="140" y1="104" x2="270" y2="148" stroke="{RED}" stroke-width="3"/><line x1="270" y1="104" x2="140" y2="148" stroke="{RED}" stroke-width="3"/>' + text(205, 172, "No stacking extra strips", 11)
    return svg("Pre-padded fibreglass splint preparation", "A single pre-padded strip cut to the measured length with the resin core trimmed slightly shorter than the padding, the unused roll resealed, and a crossed-out pair of stacked strips.", body, 200, uid)


def three_point(uid):
    body = text(150, 20, "Three-point moulding: principle only", 12)
    body += f'<rect x="30" y="86" width="112" height="22" rx="8" fill="#e5e7eb" stroke="{EDGE}" stroke-width="1.5"/><rect x="152" y="86" width="118" height="22" rx="8" fill="#e5e7eb" stroke="{EDGE}" stroke-width="1.5" transform="rotate(-4 152 97)"/>'
    body += f'<line x1="147" y1="78" x2="147" y2="116" stroke="{RED}" stroke-width="2" stroke-dasharray="4 3"/>'
    body += arrow((147, 40), (147, 74), RED, 5) + arrow((52, 152), (52, 118), INK, 5) + arrow((250, 152), (250, 118), INK, 5)
    body += text(147, 36, "1 broad corrective force", 10.5, fill=RED) + text(52, 168, "counterforce", 10.5) + text(250, 168, "counterforce", 10.5)
    body += text(150, 190, "Side and direction depend on the fracture", 11, fill=MARK, weight="700")
    return svg("Three-point moulding principle", "A bone shown as two segments meeting at a fracture line. One broad arrow presses at the fracture level from one side and two broad arrows press from the opposite side further along each segment. The side and direction depend on the individual fracture.", body, 200, uid)


def bivalve(uid):
    body = text(150, 20, "Bivalving: two cuts, opposite sides", 12)
    body += f'<rect x="40" y="60" width="220" height="50" rx="20" fill="{CAST}" stroke="{EDGE}" stroke-width="1.5"/>'
    for x in range(60, 250, 16):
        body += f'<line x1="{x}" y1="52" x2="{x}" y2="66" stroke="{RED}" stroke-width="2.5"/>'
    body += f'<line x1="50" y1="104" x2="250" y2="104" stroke="{RED}" stroke-width="2" stroke-dasharray="6 4"/>'
    body += text(150, 44, "In, straight out, move on: never drag the blade", 10.5, fill=RED)
    body += text(150, 128, "Second cut along the opposite side", 10.5)
    body += f'<path d="M110,150 l20,-8 l0,16 z M190,150 l-20,-8 l0,16 z" fill="{INK}"/><line x1="130" y1="150" x2="170" y2="150" stroke="{INK}" stroke-width="3"/>' + text(150, 176, "Spreader opens the cut; blunt scissors divide padding", 10.5)
    body += text(150, 192, "Suspected compartment syndrome: release to skin", 10.5, fill=RED, weight="700")
    return svg("Bivalving a cast", "A cast shown as a rounded bar with a row of short separate saw marks along the top, indicating repeated in-and-out cuts, and a dashed line along the opposite side for the second cut. Below, a spreader opening the cut.", body, 200, uid)


def icon(kind, uid, title, desc):
    b = ""
    if kind == "elevate":
        b = f'<rect x="40" y="96" width="120" height="14" rx="4" fill="#cbd5e1"/><polygon points="120,96 190,96 190,60" fill="#bfdbfe" stroke="{EDGE}"/>' + pl([(60, 88), (125, 86), (185, 56)], EDGE, 17) + pl([(60, 88), (125, 86), (185, 56)], CAST, 14) + f'<path d="M40,60 c0,-10 14,-10 14,0 c0,-10 14,-10 14,0 c0,10 -14,18 -14,18 c0,0 -14,-8 -14,-18z" fill="{RED}"/>' + text(100, 128, "Above heart level", 11)
    elif kind == "move":
        b = pl([(40, 80), (110, 80)], EDGE, 27) + pl([(40, 80), (110, 80)], CAST, 24)
        for i, y in enumerate([66, 75, 84, 93]):
            b += pl([(118, y), (150 + (i % 2) * 8, y - 6 + i * 3)], EDGE, 8) + pl([(118, y), (150 + (i % 2) * 8, y - 6 + i * 3)], SKIN, 5.5)
        b += f'<path d="M165,60 q14,20 0,40" fill="none" stroke="{INK}" stroke-width="2"/><path d="M175,54 q20,26 0,52" fill="none" stroke="{INK}" stroke-width="2"/>' + text(100, 128, "Move fingers or toes often", 11)
    elif kind == "dry":
        b = pl([(50, 86), (150, 86)], EDGE, 27) + pl([(50, 86), (150, 86)], CAST, 24)
        for x in (70, 100, 130):
            b += f'<path d="M{x},30 q-8,12 0,18 q8,-6 0,-18z" fill="#38bdf8"/>'
        b += f'<line x1="40" y1="24" x2="160" y2="112" stroke="{RED}" stroke-width="4"/>' + text(100, 128, "Keep dry", 11)
    elif kind == "objects":
        b = pl([(50, 86), (150, 86)], EDGE, 27) + pl([(50, 86), (150, 86)], CAST, 24) + f'<line x1="150" y1="40" x2="110" y2="82" stroke="{INK}" stroke-width="3"/><line x1="40" y1="24" x2="160" y2="112" stroke="{RED}" stroke-width="4"/>' + text(100, 128, "Nothing inside, no trimming", 11)
    elif kind == "walk":
        b = pl([(100, 30), (100, 86), (130, 92)], EDGE, 23) + pl([(100, 30), (100, 86), (130, 92)], CAST, 20) + f'<line x1="60" y1="24" x2="60" y2="104" stroke="{INK}" stroke-width="4"/><line x1="48" y1="34" x2="72" y2="34" stroke="{INK}" stroke-width="4"/><line x1="140" y1="24" x2="140" y2="104" stroke="{INK}" stroke-width="4"/><line x1="128" y1="34" x2="152" y2="34" stroke="{INK}" stroke-width="4"/>' + text(100, 128, "Weight only when cleared", 11)
    elif kind == "danger":
        b = f'<polygon points="100,20 170,108 30,108" fill="#fee2e2" stroke="{RED}" stroke-width="4"/><rect x="95" y="48" width="10" height="32" fill="{RED}"/><circle cx="100" cy="94" r="6" fill="{RED}"/>' + text(100, 128, "Urgent warning signs", 11, fill=RED)
    return (f'<svg viewBox="0 0 200 140" width="100%" role="img" aria-labelledby="{uid}-t {uid}-d" xmlns="http://www.w3.org/2000/svg"><title id="{uid}-t">{title}</title><desc id="{uid}-d">{desc}</desc>'
            f'<rect x="1" y="1" width="198" height="138" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>{b}</svg>')
