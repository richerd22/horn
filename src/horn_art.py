"""Six painted horns, all facing right. Used by the hub (build.py) and the share image (og.py)."""
INK = "#14110a"; RED = "#d8201c"; BLUE = "#0a4fb0"; WHITE = "#fff8e2"; GREEN = "#0f8a4b"; GOLD = "#ffbf0f"
def bell(x, y, L, t, m, c, trim=None, straight=False):
    """A flared trumpet: throat half-height t at x, mouth half-height m at x+L, with a painted highlight and a dark mouth."""
    a, b = (.5, .75) if straight else (.62, .9); k = .5 if straight else .16
    up = f"M{x} {y-t}C{x+L*a:.0f} {y-t-(m-t)*(.45 if straight else .04):.0f} {x+L*b:.0f} {y-t-(m-t)*k:.0f} {x+L} {y-m}"
    dn = f"L{x+L} {y+m}C{x+L*b:.0f} {y+t+(m-t)*k:.0f} {x+L*a:.0f} {y+t+(m-t)*(.45 if straight else .04):.0f} {x} {y+t}Z"
    r = max(6, m * .26); trim = trim or WHITE
    return (f'<path d="{up}{dn}" fill="{c}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M{x+8} {y-t*.45:.0f}C{x+L*a:.0f} {y-t*.45:.0f} {x+L*b:.0f} {y-t*.45-(m-t)*k:.0f} {x+L-r*.7:.0f} {y-m*.62:.0f}" fill="none" stroke="{trim}" stroke-width="{max(3, t*.32):.0f}" stroke-linecap="round"/>'
            f'<ellipse cx="{x+L}" cy="{y}" rx="{r:.0f}" ry="{m}" fill="{trim}" stroke="{INK}" stroke-width="5"/><ellipse cx="{x+L+r*.12:.0f}" cy="{y}" rx="{r*.62:.0f}" ry="{m*.78:.0f}" fill="{INK}"/>')
def box(x, y, w, h, c, r=8): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" stroke="{INK}" stroke-width="5"/>'
def flower(x, y, r, c, d): return "".join(f'<circle cx="{x+r*dx:.1f}" cy="{y+r*dy:.1f}" r="{r*.62:.1f}" fill="{c}"/>' for dx, dy in ((0, -1), (.95, -.31), (.59, .81), (-.59, .81), (-.95, -.31))) + f'<circle cx="{x}" cy="{y}" r="{r*.55:.1f}" fill="{d}"/>'
HORNS = {
 "dj": ("DJ", box(58, 92, 74, 138, RED, 14) + f'<path d="M58 128h74v44H58z" fill="{WHITE}" stroke="{INK}" stroke-width="5"/>' + flower(95, 150, 9, BLUE, GOLD) + box(78, 62, 34, 30, BLUE, 5) + bell(108, 66, 236, 11, 56, GREEN)),
 "goal": ("Goal", box(36, 24, 44, 200, BLUE, 8) + bell(80, 56, 270, 12, 42, RED) + bell(80, 134, 226, 10, 34, WHITE, GOLD) + bell(80, 196, 184, 8, 27, RED) + f'<circle cx="58" cy="56" r="7" fill="{GOLD}"/><circle cx="58" cy="134" r="7" fill="{GOLD}"/><circle cx="58" cy="196" r="7" fill="{GOLD}"/>'),
 "train": ("Train", box(44, 14, 32, 222, GREEN, 10) + "".join(bell(76, y, L, 6, 21, c, w) for y, L, c, w in ((34, 280, RED, WHITE), (80, 248, WHITE, RED), (126, 218, BLUE, WHITE), (172, 190, WHITE, BLUE), (216, 164, RED, WHITE)))),
 "ship": ("Ship", box(30, 96, 30, 58, RED, 6) + box(60, 82, 20, 86, INK, 4) + bell(80, 125, 256, 24, 108, BLUE) + flower(116, 125, 8, GOLD, RED)),
 "car": ("Klaxon", bell(116, 128, 218, 15, 78, RED, GOLD) + f'<circle cx="96" cy="128" r="50" fill="{INK}"/><circle cx="96" cy="128" r="43" fill="{BLUE}"/>' + flower(96, 128, 17, WHITE, RED) + box(86, 46, 20, 34, WHITE, 3) + f'<circle cx="96" cy="42" r="15" fill="{GOLD}" stroke="{INK}" stroke-width="5"/>'),
 "vuvu": ("Vuvuzela", bell(26, 128, 330, 8, 46, GOLD, RED, True) + f'<path d="M120 113l0 30M210 105l0 46" stroke="{GREEN}" stroke-width="16"/><path d="M120 113l0 30M210 105l0 46" stroke="{WHITE}" stroke-width="5"/>'),
}
VIEW = {"dj": "44 4 330 236", "goal": "26 10 350 226", "train": "34 2 320 244", "ship": "20 4 356 242", "car": "34 18 330 216", "vuvu": "16 30 362 196"}
def svg(k, extra=""): return f'<svg viewBox="{VIEW[k]}" preserveAspectRatio="xMidYMid meet" {extra}>{HORNS[k][1]}</svg>'
