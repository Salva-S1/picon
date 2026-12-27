"""Juega partidas completas con dos «móviles» distintos (dos navegadores sin memoria común).
   Uso: python pruebas/probar.py [juegos separados por comas | extra | todo] [carpeta_de_capturas]
   Para ir más rápido, lanzar varios a la vez con juegos distintos."""
import os, sys, threading, http.server, functools, pathlib, re, urllib.parse
from playwright.sync_api import sync_playwright
from jugadas import foto, jugar, medidas, carpeta
RAIZ = pathlib.Path(__file__).resolve().parent.parent
QUE = sys.argv[1] if len(sys.argv) > 1 else 'todo'
CAP = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
TODOS = ['torres', 'minas', 'mentira', 'reloj', 'ya', 'copia', 'ojo', 'penal', 'ykp', 'naval', 'palabra', 'globo', 'tinta', 'memo']
ELEGIDOS = TODOS if QUE == 'todo' else [] if QUE == 'extra' else QUE.split(',')
class Mudo(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Mudo, directory=str(RAIZ)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = os.environ.get('PICON_URL') or f'http://127.0.0.1:{srv.server_port}/'  # PICON_URL: probar la página publicada; PICON_MOV=1: con las animaciones puestas
errores = []

carpeta[0] = CAP
def enlace(p):
    h = p.locator('#wa').get_attribute('href'); txt = urllib.parse.unquote(h.split('text=')[1]); medidas.append(('mensaje', len(txt), 0))
    return re.search(r'http\S+', txt).group(0)

with sync_playwright() as pw:
    nav = pw.chromium.launch()
    def movil(nombre, oscuro):
        c = nav.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, has_touch=True, is_mobile=True, color_scheme='dark' if oscuro else 'light', locale='es-PE', reduced_motion='no-preference' if os.environ.get('PICON_MOV') else 'reduce')
        p = c.new_page(); p.on('pageerror', lambda e: errores.append(f'{nombre}: {e}')); p.on('console', lambda m: errores.append(f'{nombre}: {m.text}') if m.type == 'error' else None); return p
    A, B = movil('A', False), movil('B', True)
    A.goto(URL); A.wait_for_timeout(600); foto(A, '00-inicio-vacio'); A.click('[data-v=marcador]'); foto(A, '01-marcador-vacio'); A.click('[data-v=lista]'); foto(A, '02-lista')
    primero = True
    for g in ELEGIDOS:
        A.goto(URL); A.click('[data-v=lista]'); A.click(f'[data-g={g}]'); foto(A, f'{g}-modo'); A.click('#turnos')
        if primero: A.fill('#nombre', 'Ana'); foto(A, '03-perfil'); A.click('#ok')
        foto(A, f'{g}-reglas'); A.click('#ya'); trampa = g in ('minas', 'mentira', 'penal', 'naval', 'palabra')
        jugar(A, g, 'prepara' if trampa else 'juega', 'A'); A.wait_for_selector('#cs', timeout=30000)
        if primero: foto(A, '04-castigo')
        A.fill('#pulla', 'Vas a caer'); A.click('#ok'); foto(A, '05-enviar'); l1 = enlace(A)
        B.goto('about:blank'); B.goto(l1); foto(B, '06-reto'); B.click('#ok')
        if primero: B.fill('#nombre', 'Leo'); B.click('#ok'); primero = False
        B.click('#ya'); jugar(B, g, 'juega', 'B')
        if trampa:
            B.click('#v'); jugar(B, g, 'prepara', 'B'); foto(B, '07-devuelve'); l2 = enlace(B)
            A.goto('about:blank'); A.goto(l2); A.click('#ok'); A.click('#ya'); jugar(A, g, 'juega', 'A'); ult, otro = A, B
        else: ult, otro = B, A
        ult.wait_for_selector('.fin', timeout=30000); foto(ult, f'{g}-final1'); r1 = ult.locator('.fin h1').inner_text(); ult.click('#av'); l3 = enlace(ult)
        otro.goto('about:blank'); otro.goto(l3); otro.wait_for_selector('.fin'); foto(otro, f'{g}-final2'); r2 = otro.locator('.fin h1').inner_text()
        print(f'{g:8} {r1:16} {"IGUAL" if r1 == r2 else "DISTINTO: " + r2}')
        if r1 != r2: errores.append(f'{g}: resultado distinto en cada móvil')
        # Volver a abrir enlaces ya usados no debe dejar repetir ni contar dos veces.
        B.goto('about:blank'); B.goto(l1); assert B.locator('.fin').count() == 1, 'B puede repetir'
    marc = []
    for p, n in ((A, 'A'), (B, 'B')) if ELEGIDOS else ():
        p.goto(URL); p.wait_for_timeout(300); foto(p, f'08-inicio-{n}'); marc.append(p.locator('.tanteo b').all_inner_texts()); p.click('[data-v=marcador]'); foto(p, f'09-marcador-{n}')
    if marc: print('Marcador A', marc[0], '· Marcador B', marc[1])
    if marc and marc[0] != marc[1][::-1]: errores.append('los marcadores no cuadran')
    if QUE in ('extra', 'todo'):
        # Los dos en el mismo móvil
        C = movil('C', False); C.goto(URL); C.click('[data-v=lista]'); C.click('[data-g=minas]'); C.click('#turnos'); C.fill('#nombre', 'Uno'); C.click('#ok'); C.click('#ya'); jugar(C, 'minas', 'prepara', 'A'); C.click('#ok'); C.click('#mesa'); C.fill('#nombre', 'Dos'); C.click('#ok'); foto(C, '10-pasa')
        C.click('#ok'); C.click('#ya'); jugar(C, 'minas', 'juega', 'B'); C.click('#v'); jugar(C, 'minas', 'prepara', 'B'); C.click('#ok'); C.click('#ya'); jugar(C, 'minas', 'juega', 'A'); C.wait_for_selector('.fin'); print('Mismo móvil:', C.locator('.fin h1').inner_text())
        # Enlaces rotos o manipulados
        for malo in ('abcdefgh.xxxx', 'hola.', 'abcdefgh.' + 'A' * 60, '<img>.a.b'):
            C.goto('about:blank'); C.goto(URL + '#' + malo); assert 'malogrado' in C.locator('main h1').inner_text(), malo
        print('Enlaces rotos: bien avisados')
    nav.close()
print('Se sale de ancho:', [m for m in medidas if m[1] > 0 and m[0] != 'mensaje'] or 'nada')
print('Hay que bajar (px):', sorted({(m[0], m[2]) for m in medidas if m[2] > 0}) or 'nada')
print('Mensaje de WhatsApp más largo:', max([m[1] for m in medidas if m[0] == 'mensaje'] or [0]), 'letras')
print('ERRORES:', errores or 'ninguno'); sys.exit(bool(errores))
