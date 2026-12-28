"""Regenerate the Xiran icon family and social card (Python + Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

PUBLIC = Path(__file__).resolve().parents[1] / 'public'
BLUE = '#2563eb'
INK = '#15244a'
POLYGONS = [
    [(16, 16), (27, 16), (48, 48), (37, 48)],
    [(37, 16), (48, 16), (27, 48), (16, 48)],
]


def icon(size):
    scale = 4
    canvas = Image.new('RGBA', (size * scale, size * scale))
    draw = ImageDraw.Draw(canvas)
    unit = size * scale / 64
    draw.rounded_rectangle((0, 0, size * scale - 1, size * scale - 1),
                           radius=15 * unit, fill=BLUE)
    for polygon in POLYGONS:
        draw.polygon([(x * unit, y * unit) for x, y in polygon], fill='white')
    draw.ellipse((46 * unit, 8 * unit, 55 * unit, 17 * unit), fill='#67e8f9')
    return canvas.resize((size, size), Image.Resampling.LANCZOS)


svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <title>希燃呀</title>
  <rect width="64" height="64" rx="15" fill="#2563eb"/>
  <path d="M16 16h11l21 32H37zM37 16h11L27 48H16z" fill="white"/>
  <circle cx="50.5" cy="12.5" r="4.5" fill="#67e8f9"/>
</svg>
'''
(PUBLIC / 'favicon.svg').write_text(svg, encoding='utf-8')
icon(256).save(PUBLIC / 'favicon.ico', sizes=[(n, n) for n in [16, 32, 48, 64, 128, 256]])
for filename, size in [('favicon-48.png', 48), ('favicon-96.png', 96),
                       ('apple-touch-icon.png', 180), ('icon-192.png', 192), ('icon-512.png', 512)]:
    icon(size).save(PUBLIC / filename)

card = Image.new('RGB', (1200, 630), '#f5f8fc')
draw = ImageDraw.Draw(card)
for x in range(0, 1200, 48):
    draw.line((x, 0, x, 630), fill='#e8eef7')
for y in range(0, 630, 48):
    draw.line((0, y, 1200, y), fill='#e8eef7')
card.paste(icon(128), (80, 72), icon(128))
font_dir = Path('C:/Windows/Fonts')
font = str(font_dir / 'msyh.ttc')
bold = str(font_dir / 'msyhbd.ttc')
draw.text((240, 96), 'XIRAN · DIGITAL LAB', font=ImageFont.truetype(font, 30), fill=BLUE)
draw.text((76, 256), '希燃呀', font=ImageFont.truetype(bold, 88), fill=INK)
draw.text((82, 382), '工具、项目与日常', font=ImageFont.truetype(font, 42), fill='#52627b')
draw.text((82, 526), 'xiranya.cn', font=ImageFont.truetype(font, 28), fill=BLUE)
card.save(PUBLIC / 'social-card.png', optimize=True)
print('Generated favicon.ico, SVG, five PNG icons and social-card.png')
