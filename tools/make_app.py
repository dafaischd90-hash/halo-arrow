"""Baut aus dem Spiel die App-Fassung zum Installieren: Ordner docs/ (den veröffentlicht GitHub Pages) und halo-arrow-app.zip.
Aufruf im Projektordner: python3 tools/make_app.py (braucht Pillow)"""
import hashlib, json, math, re, shutil, zipfile
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PARTS, OUT = ROOT / 'tools' / 'app', ROOT / 'docs'


def make_icon():
    """Engel vor goldenem Schein über Strand und Meer, 1024 x 1024"""
    n = 128                                         # grobes Raster, passend zur Pixelgrafik
    small = Image.new('RGB', (n, n))
    for y in range(n):
        for x in range(n):
            shore = 84 + 5 * math.sin(x / 11) + 2 * math.sin(x / 4)
            color = (47, 157, 170) if y < shore - 5 else (251, 245, 227) if y < shore else (226, 200, 148)
            dx, dy = x - n / 2, y - n * 0.48
            d, a = math.hypot(dx, dy), math.atan2(dy, dx)
            ray = d < 56 and abs((a / math.tau * 12 + 0.5) % 1 - 0.5) < 0.2 * (1 - d / 62)
            if d < 38: color = (255, 236, 160)
            elif ray or d < 41: color = (255, 210, 90)
            small.putpixel((x, y), color)
    icon = small.resize((1024, 1024), Image.NEAREST).convert('RGBA')
    body, wing = (Image.open(ROOT / 'assets/player' / f'{f}.png').convert('RGBA') for f in ('body', 'wing'))
    figure = Image.new('RGBA', (160, 130))
    cx, cy = 80, 62                                 # Drehpunkte wie FIGURE in src/data/player.js
    figure.alpha_composite(wing.transpose(Image.FLIP_LEFT_RIGHT), (cx + 45 - 37 - (66 - 56), cy + 51 - 45 - 56))
    figure.alpha_composite(wing, (cx + 30 - 37 - 56, cy + 51 - 45 - 56))
    figure.alpha_composite(body, (cx - 37, cy - 45))
    figure = figure.crop(figure.getbbox())
    scale = 780 / figure.width
    figure = figure.resize((780, round(figure.height * scale)), Image.LANCZOS)
    icon.alpha_composite(figure, (512 - figure.width // 2, 512 - figure.height // 2))
    return icon.convert('RGB')


def main():
    if OUT.exists(): shutil.rmtree(OUT)             # nur Erzeugtes, siehe oben
    OUT.mkdir()
    for folder in ('assets', 'src'): shutil.copytree(ROOT / folder, OUT / folder)
    shutil.copy(PARTS / 'vt323.woff2', OUT)
    shutil.copy(PARTS / 'VT323-LICENSE.txt', OUT)
    shutil.copy(PARTS / 'install.js', OUT)

    (OUT / '.nojekyll').touch()                     # GitHub Pages soll die Dateien unverändert ausliefern

    icon = make_icon()
    for size in (180, 192, 512): icon.resize((size, size), Image.LANCZOS).save(OUT / f'icon-{size}.png', optimize=True)

    font = '@font-face { font-family: "VT323"; src: url(vt323.woff2) format("woff2"); font-display: block; }\n'
    (OUT / 'style.css').write_text(font + (ROOT / 'style.css').read_text() + '\n' + (PARTS / 'install.css').read_text())

    html = (ROOT / 'index.html').read_text()
    html, a = re.subn(r'<meta name="claude:search"[^>]*>\n', '<meta name="description" content="Retro-Survivor-Spiel von dafaischd Games">\n', html)
    html, b = re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>\n', '''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
<link rel="preload" href="vt323.woff2" as="font" type="font/woff2" crossorigin>
<meta name="theme-color" content="#1b6a94">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Halo &amp; Arrow">
''', html)
    html, c = re.subn(r'</body>', lambda _: (PARTS / 'install.html').read_text() + '<script src="install.js"></script>\n</body>', html)
    assert (a, b, c) == (1, 1, 1), 'index.html hat sich geändert, make_app.py anpassen'
    (OUT / 'index.html').write_text(html)

    (OUT / 'manifest.webmanifest').write_text(json.dumps({
        'name': 'Halo & Arrow', 'short_name': 'Halo & Arrow', 'lang': 'de', 'start_url': './', 'scope': './', 'id': './',
        'display': 'fullscreen', 'display_override': ['fullscreen', 'standalone'],
        'background_color': '#333333', 'theme_color': '#1b6a94',
        'icons': [{'src': f'icon-{s}.png', 'sizes': f'{s}x{s}', 'type': 'image/png'} for s in (192, 512)],
    }, ensure_ascii=False, indent=2))

    files = sorted(p for p in OUT.rglob('*') if p.is_file() and p.name != '.nojekyll')
    digest = hashlib.sha256(b''.join(str(p.relative_to(OUT)).encode() + p.read_bytes() for p in files)).hexdigest()[:12]
    names = ['./'] + [p.relative_to(OUT).as_posix() for p in files if p.name not in ('index.html', 'VT323-LICENSE.txt')]
    (OUT / 'sw.js').write_text((PARTS / 'sw.js').read_text().replace('__VERSION__', f'halo-arrow-{digest}').replace('__FILES__', json.dumps(names)))

    archive = ROOT / 'halo-arrow-app.zip'
    with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in sorted(OUT.rglob('*')):
            if p.is_file(): z.write(p, p.relative_to(OUT))
    print(f'{len(names)} Dateien, {archive.stat().st_size // 1024} KB, Version {digest}')


main()
