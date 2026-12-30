"""Genera las imágenes que iPhone muestra al abrir Picón desde el ícono (iconos/arranque/), a partir de la pantalla de carga de index.html.
   Volver a correrlo solo si cambia esa pantalla: python pruebas/arranque_iphone.py"""
import io, pathlib, re
from PIL import Image
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parent.parent; D = RAIZ / 'iconos/arranque'; D.mkdir(exist_ok=True)
# ancho, alto y densidad de cada pantalla de iPhone
PANTALLAS = [(320, 568, 2), (375, 667, 2), (414, 736, 3), (414, 896, 2), (375, 812, 3), (414, 896, 3), (390, 844, 3), (428, 926, 3), (393, 852, 3), (430, 932, 3), (402, 874, 3), (440, 956, 3), (420, 912, 3)]
s = (RAIZ / 'index.html').read_text(); estilo = re.search(r'<style>.*?</style>', s, re.S).group(0); carga = re.search(r'<div id="carga".*?</button></div>', s, re.S).group(0)
with sync_playwright() as pw:
    nav = pw.chromium.launch()
    for a, h, d in PANTALLAS:
        p = nav.new_context(viewport={'width': a, 'height': h}, device_scale_factor=d, reduced_motion='reduce').new_page(); p.set_content(f'<!DOCTYPE html><meta charset="utf-8">{estilo}<body style="margin:0">{carga}')
        Image.open(io.BytesIO(p.screenshot())).convert('RGB').quantize(32).save(D / f'{a}x{h}x{d}.png', optimize=True)
i = RAIZ / 'index.html'; s = re.sub(r'<link rel="apple-touch-startup-image"[^>]*>\n?', '', s)
l = ''.join(f'<link rel="apple-touch-startup-image" href="iconos/arranque/{a}x{h}x{d}.png" media="(device-width:{a}px) and (device-height:{h}px) and (-webkit-device-pixel-ratio:{d}) and (orientation:portrait)">\n' for a, h, d in PANTALLAS)
i.write_text(s.replace('<link rel="icon"', l + '<link rel="icon"', 1))
