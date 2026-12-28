"""Stellt das Logo des Nutzers frei: assets/gem/logo.png (auf dunkler Scheibe) und assets/brand/dafaischd.png (durchsichtig)
Aufruf: python3 tools/make_gem.py <bild>"""
import os
import sys
from PIL import Image, ImageDraw

SIZE = 144
INK, LIGHT = (24, 34, 26), (255, 255, 255)

photo = Image.open(sys.argv[1]).convert('L')
# Der Stoff ist dunkelgrau, das Logo fast weiß: alles unter LOW fällt weg, über HIGH ist volle Deckung
LOW, HIGH = 150, 225
mask = photo.point(lambda v: max(0, min(255, round((v - LOW) * 255 / (HIGH - LOW)))))
# Einzelne helle Fasern außerhalb des Rings stören die Begrenzung nicht: Ring über Zeilensummen suchen
cols = [sum(1 for v in mask.crop((x, 0, x + 1, mask.height)).tobytes() if v > 200) for x in range(mask.width)]
rows = [sum(1 for v in mask.crop((0, y, mask.width, y + 1)).tobytes() if v > 200) for y in range(mask.height)]
xs = [i for i, n in enumerate(cols) if n > 15]
ys = [i for i, n in enumerate(rows) if n > 15]
cx, cy = (xs[0] + xs[-1]) / 2, (ys[0] + ys[-1]) / 2
rx, ry = (xs[-1] - xs[0]) / 2 + 3, (ys[-1] - ys[0]) / 2 + 3      # das Logo ist etwas höher als breit
r = max(rx, ry)
box = tuple(round(v) for v in (cx - r, cy - r, cx + r, cy + r))
logo = mask.crop(box)
disc = Image.new('L', logo.size, 0)
ImageDraw.Draw(disc).ellipse((r - rx, r - ry, r + rx, r + ry), fill=255)
out = Image.new('RGBA', logo.size, INK + (0,))
out.paste(Image.new('RGBA', logo.size, INK + (255,)), (0, 0), disc)
white = Image.new('RGBA', logo.size, LIGHT + (255,))
out.paste(white, (0, 0), Image.composite(logo, Image.new('L', logo.size, 0), disc))
os.makedirs('assets/gem', exist_ok=True)
out.resize((SIZE, SIZE), Image.LANCZOS).save('assets/gem/logo.png', optimize=True)

# Große Fassung für Intro und Menü: nur das weiße Logo, Hintergrund durchsichtig
big = Image.new('RGBA', logo.size, LIGHT + (0,))
big.putalpha(Image.composite(logo, Image.new('L', logo.size, 0), disc))
os.makedirs('assets/brand', exist_ok=True)
big.resize((640, 640), Image.LANCZOS).save('assets/brand/dafaischd.png', optimize=True)
