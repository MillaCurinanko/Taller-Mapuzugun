"""Pasa los PNG del logo (fondo transparente) a SVG vectorial con potracer.
Uso: python3 scripts/trazar_logo.py CARPETA_PNG CARPETA_SALIDA
Necesita: pip install potracer pillow numpy. No cambia el dibujo ni el texto: solo lo calca."""
import sys, os, numpy as np, potrace
from PIL import Image

AZUL, NEGRO, S = "#213272", "#0B0B0D", 3
TITULO = "Wiñokintun mapuzugun mew. Kimelfe: Milla Kurvñanko"

def camino(mask):
    d = []
    f = lambda p: f"{p.x / S:.1f} {p.y / S:.1f}"
    for c in potrace.Bitmap(~mask).trace(turdsize=6, alphamax=1.0, opttolerance=0.3):
        d.append("M" + f(c.start_point))
        for s in c.segments:
            d.append("L" + f(s.c) + "L" + f(s.end_point) if s.is_corner else "C" + f(s.c1) + " " + f(s.c2) + " " + f(s.end_point))
        d.append("Z")
    return "".join(d)

def capas(src, caja=None):
    im = Image.open(src).convert("RGBA")
    if caja: im = im.crop(caja)
    bb = im.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox()
    m = 6
    im = im.crop((max(0, bb[0] - m), max(0, bb[1] - m), min(im.width, bb[2] + m), min(im.height, bb[3] + m)))
    w, h = im.size
    a = np.asarray(im.resize((w * S, h * S), Image.LANCZOS)).astype(int)
    op = a[..., 3] > 128
    azul = op & (a[..., 2] > a[..., 0] + 35)
    return w, h, op, azul, op & ~azul

def svg(src, dst, caja=None, mono=None, titulo=TITULO):
    w, h, op, azul, negro = capas(src, caja)
    t = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img"><title>{titulo}</title>'
    if mono:
        t += f'<path fill="{mono}" fill-rule="evenodd" d="{camino(op)}"/>'
    else:
        if azul.any(): t += f'<path class="m-azul" fill="{AZUL}" fill-rule="evenodd" d="{camino(azul)}"/>'
        if negro.any(): t += f'<path class="m-negro" fill="{NEGRO}" fill-rule="evenodd" d="{camino(negro)}"/>'
    open(dst, "w", encoding="utf-8").write(t + "</svg>\n")
    return w, h

if __name__ == "__main__":
    ent, sal = sys.argv[1], sys.argv[2]
    H, C = os.path.join(ent, "logo-horizontal.png"), os.path.join(ent, "logo-cuadrado.png")
    for n, src in (("logo-horizontal", H), ("logo-cuadrado", C)):
        for suf, mono in (("", None), ("-negro", NEGRO), ("-blanco", "#FFFFFF")):
            print(n + suf, svg(src, os.path.join(sal, n + suf + ".svg"), mono=mono))
    # Símbolo: la parte izquierda del logo horizontal (más nítida que simbolo.png)
    for suf, mono in (("", None), ("-negro", NEGRO), ("-blanco", "#FFFFFF")):
        print("simbolo" + suf, svg(H, os.path.join(sal, "simbolo" + suf + ".svg"), caja=(0, 0, 650, 734), mono=mono, titulo="Wiñokintun mapuzugun mew"))
    # Solo el texto: en una línea (del cuadrado) y en dos líneas (del horizontal)
    print("texto-1", svg(C, os.path.join(sal, "texto-una-linea.svg"), caja=(0, 830, 1694, 1112)))
    print("texto-2", svg(H, os.path.join(sal, "texto-dos-lineas.svg"), caja=(720, 0, 1750, 734)))
