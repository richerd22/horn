"""OG image + touch icon for The Horn, from the same painted horns the hub uses."""
import io, os, sys
import cairosvg
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import horn_art as A
OUT = os.environ.get("HORN_OUT", "/home/claude/horn"); F = lambda n, s: ImageFont.truetype(f"{H}/ttf/{n}.ttf", int(s))
def art(k, w): return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=A.svg(k, 'xmlns="http://www.w3.org/2000/svg"').encode(), output_width=w))).convert("RGBA")
S = 2; im = Image.new("RGB", (1200 * S, 630 * S), "#ffbf0f"); d = ImageDraw.Draw(im)
for y, a, b in ((0, "#d8201c", 1), (630 * S, "#d8201c", -1)):
    for x in range(0, 1200 * S, 48 * S): d.polygon([(x, y), (x + 48 * S, y), (x + 24 * S, y + b * 26 * S)], fill=a)
g = art("ship", 640 * S); im.paste(g, (540 * S, 108 * S), g); mono = F("ibm-plex-mono-latin-600-normal", 22 * S)
for i, t in enumerate(("THE", "HORN")):
    f = F("bungee-latin-400-normal", (126 if i else 92) * S); x, y = 56 * S, (112 + i * 106) * S
    for k in range(15, 0, -1): d.text((x + k * S, y + k * S), t, font=f, fill="#14110a" if k > 13 else "#0a4fb0" if k > 5 else "#fff8e2")
    d.text((x, y), t, font=f, fill="#d8201c")
n = sys.argv[1] if len(sys.argv) > 1 else ""
d.text((60 * S, 62 * S), "COLD.FYI DEEP DIVE NO. 37", font=mono, fill="#14110a")
for i, t in enumerate(("Seashells, hockey rinks,", "sound systems and fog.")): d.text((60 * S, (400 + i * 42) * S), t, font=F("source-serif-4-latin-600-normal", 34 * S), fill="#14110a")
d.text((60 * S, 548 * S), "HORN.COLD.FYI" + (f"  -  {n} SOURCES" if n else ""), font=mono, fill="#14110a")
im.resize((1200, 630), Image.LANCZOS).save(f"{OUT}/og.png")
ic = Image.new("RGB", (720, 720), "#ffbf0f"); g = art("ship", 660); ic.paste(g, (20, 154), g); ic.resize((180, 180), Image.LANCZOS).save(f"{OUT}/apple-touch-icon.png"); print("og ok")
