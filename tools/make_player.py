"""Zeichnet die Spielfigur (Engel) als Pixelgrafik: assets/player/{body,wing,bow,arrow}.png
Aufruf: python3 tools/make_player.py   (benötigt Pillow)"""
import math, os
from PIL import Image, ImageDraw, ImageFilter

K = 10                       # Überabtastung, danach auf harte Pixel verkleinert
INK, DARK, MID, SOFT, LIGHT, WHITE = '#1a1b2b', '#454858', '#7d8193', '#a9adb9', '#d3d6db', '#fbfbf7'
SKIN, SHADE = '#f4cba2', '#d0966f'
HAIR, HAIR_D, HAIR_L = '#dfa03c', '#98591f', '#f6cf6d'
ROBE, ROBE_D, ROBE_L = '#3b79c2', '#27508c', '#69aae4'
GOLD, GOLD_D, HALO = '#eebb37', '#a86f1c', '#ffe994'
WOOD, WOOD_D, FEATHER_D, RED = '#a4622f', '#6b3b1f', '#b4c6df', '#d8443c'
COLORS = (INK, DARK, MID, SOFT, LIGHT, WHITE, SKIN, SHADE, HAIR, HAIR_D, HAIR_L, ROBE, ROBE_D, ROBE_L,
          GOLD, GOLD_D, HALO, WOOD, WOOD_D, FEATHER_D, RED)
PALETTE = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in COLORS]
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'player')


def smooth(points, n=10):
    """geschlossene Catmull-Rom-Kurve"""
    out, c = [], len(points)
    for i in range(c):
        a, b, d, e = (points[(i + j) % c] for j in (-1, 0, 1, 2))
        for s in range(n):
            t = s / n
            out.append(tuple(0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t
                                    + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t ** 3) for k in (0, 1)))
    return out


def smooth_open(points):
    """offene weiche Linie"""
    curve = smooth([points[0], *points, points[-1]])
    return curve[10:-20]


class Art:
    def __init__(self, w, h, place=lambda x, y: (x, y)):
        self.place = place               # verschiebt oder staucht alle Koordinaten
        self.size, self.im = (w, h), Image.new('RGBA', (w * K, h * K))
        self.d = ImageDraw.Draw(self.im)

    def shape(self, pts, fill, line=INK, width=1.1, curve=True):
        p = [(x * K, y * K) for x, y in (self.place(*q) for q in (smooth(pts) if curve else pts))]
        self.d.polygon(p, fill=fill)
        if line:
            self.d.line(p + p[:2], fill=line, width=int(width * K), joint='curve')

    def line(self, pts, color=INK, width=1):
        self.d.line([(x * K, y * K) for x, y in (self.place(*q) for q in pts)], fill=color, width=int(width * K), joint='curve')

    def disc(self, x, y, r, fill, line=INK, width=1):
        x, y = self.place(x, y)
        self.d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=fill, outline=line, width=int(width * K))

    def save(self, name):
        im = self.im.resize(self.size, Image.BOX)
        out, px = Image.new('RGBA', self.size), im.load()
        o = out.load()
        for y in range(self.size[1]):
            for x in range(self.size[0]):
                r, g, b, a = px[x, y]
                if a > 120:
                    o[x, y] = min(PALETTE, key=lambda c: (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2) + (255,)
        # durchgehende dunkle Außenlinie
        grown = out.getchannel('A').filter(ImageFilter.MaxFilter(3))
        base = Image.new('RGBA', self.size, INK)
        base.putalpha(grown)
        base.alpha_composite(out)
        base.save(os.path.join(OUT, name), optimize=True)


def feather(art, x, y, angle, length, width, fill):
    c, s = math.cos(angle), math.sin(angle)
    at = lambda u, v: (x + c * u - s * v, y + s * u + c * v)
    art.shape([at(0, -width * .3), at(length * .5, -width * .55), at(length * .85, -width * .4), at(length, 0),
               at(length * .8, width * .45), at(length * .4, width * .5), at(0, width * .3)], fill, width=.9)
    art.line([at(length * .25, 0), at(length * .8, 0)], FEATHER_D, .8)


def wing():
    a = Art(66, 82, lambda x, y: (x, y + 8))
    px, py = 56, 48
    for i in range(9):                                     # lange Schwungfedern, von unten nach oben
        t = i / 8
        feather(a, px - 6, py - 5, math.radians(128 + 128 * t), 26 + 20 * t ** .8, 8.5, FEATHER_D if i % 2 else WHITE)
    for i in range(7):
        t = i / 6
        feather(a, px - 3, py - 4, math.radians(136 + 116 * t), 18 + 9 * t, 7.5, WHITE)
    for i in range(5):
        t = i / 4
        feather(a, px, py - 2, math.radians(150 + 95 * t), 12 + 3 * t, 6.5, FEATHER_D)
    a.save('wing.png')


def body():
    # Kopf groß, Gewand kurz: gedrungene Figur wie die Gegner
    a = Art(72, 84, lambda x, y: (x, (y if y < 54 else 54 + (y - 54) * .66) + 9))
    # Heiligenschein
    a.disc(37, 19, 26, None, INK, 5.2)
    a.disc(37, 19, 25, None, HALO, 3)
    # Stiefel
    for x in (31, 42):
        a.shape([(x - 4, 74), (x + 3, 74), (x + 6, 81), (x + 5, 84), (x - 4, 84)], WOOD_D)
    # Gewand mit ausgefranstem Saum
    a.shape([(28, 50), (47, 50), (53, 68), (55, 77), (50, 74), (47, 80), (42, 75), (38, 81), (33, 75), (28, 80),
             (25, 74), (19, 77), (22, 66)], ROBE, curve=False)
    a.shape([(28, 52), (34, 52), (31, 74), (28, 79), (25, 73), (20, 76), (23, 65)], ROBE_D, None, curve=False)
    for p in ([(38, 55), (37, 64), (39, 74)], [(44, 55), (47, 65), (48, 74)], [(33, 55), (30, 66), (30, 73)]):
        a.line(p, ROBE_D, 1.3)
    a.line([(41.5, 56), (43, 66), (44, 74)], ROBE_L, 1.4)
    a.shape([(27, 50), (48, 50), (49, 55), (26, 55)], WOOD, curve=False)      # Gürtel
    a.disc(39, 52.5, 2.6, GOLD)
    # Brustpanzer
    a.shape([(27, 37), (37, 35), (48, 37), (50, 44), (47, 51), (28, 51), (25, 44)], LIGHT)
    a.shape([(27, 38), (33, 37), (32, 50), (28, 50), (26, 44)], MID, None)
    a.line([(40, 38), (40, 50)], MID, 1.1)
    a.line([(34, 45), (40, 47.5), (47, 44)], MID, 1.1)
    # Hals
    a.shape([(34, 31), (43, 31), (43, 38), (39, 40), (34, 38)], SHADE, curve=False)
    # Locken hinten
    for x, y, r in [(21, 20, 5), (19, 27, 5), (21, 34, 5), (26, 38, 4.4), (24, 13, 5.5), (52, 18, 4.6), (53, 25, 4.4),
                    (51, 32, 4), (30, 8, 6), (47, 11, 5.5)]:
        a.disc(x, y, r, HAIR_D)
        a.line([(x - r * .5, y + r * .1), (x, y - r * .45), (x + r * .5, y)], INK, 1)
    # Gesicht, leicht nach rechts gedreht
    a.shape([(28, 15), (39, 11), (50, 15), (51, 25), (48, 32), (42, 37), (35, 34), (29, 27)], SKIN)
    a.shape([(28, 17), (31, 17), (32, 27), (37, 33), (41, 36.3), (35, 34), (29, 27)], SHADE, None)
    # zorniger Blick, dunkle Tränenspuren
    a.line([(33, 20.5), (39.5, 23)], INK, 1.9)
    a.line([(49.5, 20.5), (44, 23)], INK, 1.9)
    for x in (36.5, 46.5):
        a.shape([(x - 1.6, 23.5), (x + 1.6, 23.5), (x + 1.6, 27), (x - 1.6, 27)], INK, None, curve=False)
        a.line([(x, 27), (x, 31)], RED, 1)
    a.line([(40, 32.5), (45, 32)], INK, 1.2)
    # Haar vorn: eine zusammenhängende Masse mit welligem Rand, darin geschwungene Strähnen
    curls = [(36, 4.5, 5), (29.5, 7, 5.4), (24, 12, 5.4), (21.5, 18.5, 5), (22.5, 25, 4.6), (24.5, 30.5, 4),
             (45.5, 4.5, 4.8), (51, 9, 4.6), (54, 15, 4.2), (54.3, 21.3, 3.8), (53.5, 27, 3.2)]
    for x, y, r in curls:
        a.disc(x, y, r + 1, INK, None)
    a.shape([(41, 3), (31, 6), (25, 13), (25, 25), (29, 23), (30, 17), (36, 15.5), (41, 10.5), (46, 14.5), (51, 17),
             (52, 23), (55, 20), (53, 10), (47, 5)], HAIR)
    for x, y, r in curls:
        a.disc(x, y, r, HAIR, None)
    for p in ([(40, 6), (34, 7), (31, 11), (27, 13), (26, 18), (23, 21), (24, 26)], [(39, 10), (35, 11), (32, 14.5), (28.5, 17), (28, 21)],
              [(33, 3.5), (29, 6), (27, 9), (22, 12), (21, 17), (19, 20)], [(42, 6), (46, 7), (48, 11), (52, 13), (52, 18), (54.5, 21)],
              [(47, 3.5), (50, 7), (54, 10), (55, 15)]):
        a.line(smooth_open(p), HAIR_D, 1.1)
    a.line([(41, 3.5), (41, 10)], HAIR_D, 1.1)
    for x, y in [(22, 28.5), (53.5, 25.5), (27, 6), (50, 9.5)]:
        a.line([(x - 1.6, y + 1), (x - .6, y - 1.2), (x + 1.4, y - .6)], HAIR_D, 1)
    for q in ([(36, 7.5), (32, 9), (29, 12)], [(25, 9.5), (22.5, 14)], [(44.5, 9), (47, 12)], [(20.5, 23), (21, 26)], [(50.5, 6.5), (52.5, 9)]):
        a.line(q, HAIR_L, 1.6)
    # Schulterpanzer mit Ornament
    a.shape([(17, 45), (19, 38), (26, 35), (32, 39), (32, 46), (27, 50), (20, 50)], SOFT)
    a.line([(19.5, 46), (22, 40.5), (27, 38.5)], WHITE, 1.5)
    a.disc(26, 44, 3, GOLD, GOLD_D, 1)
    a.line([(20, 48.5), (27, 48.3), (31, 45)], GOLD, 1.6)
    # Kette
    for i, (x, y) in enumerate([(33, 53), (34.5, 57), (37.5, 60), (41.5, 61), (45, 59), (47.5, 56)]):
        a.disc(x, y, 2.1, GOLD if i % 2 else HALO, INK, 1)
    a.save('body.png')


def bow():
    """zeigt nach rechts; Griff bei (21, 34), Sehnenenden bei (7, 5) und (7, 63) - die Sehne zeichnet das Spiel"""
    a = Art(34, 68)
    arc = [(7, 5), (12, 8), (17, 15), (20, 24), (20.5, 34), (20, 44), (17, 53), (12, 60), (7, 63)]
    a.line(smooth_open(arc), INK, 6)
    a.line(smooth_open(arc), WOOD, 3.4)
    a.line(smooth_open([(x + .9, y) for x, y in arc[1:-1]]), GOLD, 1.2)
    for x, y in ((7.5, 5.5), (7.5, 62.5), (18.5, 20), (18.5, 48)):
        a.disc(x, y, 2.4, GOLD)
    a.disc(21, 34, 5, SKIN)
    a.line([(20, 32), (23.5, 32)], SHADE, 1)
    a.line([(20, 35.5), (23.5, 35.5)], SHADE, 1)
    a.save('bow.png')


def arrow():
    a = Art(44, 13)
    y = 6.5
    a.line([(5, y), (34, y)], INK, 3.6)
    a.line([(5, y), (34, y)], WOOD, 1.7)
    a.shape([(31, y - 4.2), (42, y), (31, y + 4.2), (33, y)], LIGHT, curve=False)
    for d in (-1, 1):
        a.shape([(3, y + d * 4.6), (10, y + d * 4.6), (14, y), (7, y)], WHITE, curve=False, width=.9)
    a.save('arrow.png')


os.makedirs(OUT, exist_ok=True)
wing(); body(); bow(); arrow()
