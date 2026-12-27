"""Juega partidas completas con dos «móviles» distintos (dos navegadores sin memoria común).
   Uso: python pruebas/probar.py [juegos separados por comas | extra | todo] [carpeta_de_capturas]
   Para ir más rápido, lanzar varios a la vez con juegos distintos."""
import os, sys, threading, http.server, functools, pathlib, re, urllib.parse
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parent.parent
QUE = sys.argv[1] if len(sys.argv) > 1 else 'todo'
CAP = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
TODOS = ['torres', 'minas', 'mentira', 'reloj', 'ya', 'copia', 'ojo', 'penal', 'ykp', 'naval', 'palabra', 'globo', 'tinta', 'memo']
ELEGIDOS = TODOS if QUE == 'todo' else [] if QUE == 'extra' else QUE.split(',')
class Mudo(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Mudo, directory=str(RAIZ)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = os.environ.get('PICON_URL') or f'http://127.0.0.1:{srv.server_port}/'  # PICON_URL: probar la página publicada
errores, medidas = [], []

def foto(p, n):
    r = p.evaluate("()=>{const m=document.querySelector('main');return [m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight]}")
    medidas.append((n, *r))
    if CAP: p.screenshot(path=str(CAP / f'{n}.png'))
def boton(p, t): p.get_by_role('button', name=t, exact=True).first.click()

def jugar(p, g, fase, quien):
    """Juega la parte que toca. Las dos personas juegan distinto a propósito."""
    n = f'{g}-{fase}{quien}'
    if g == 'minas' and fase == 'prepara':
        for i in ((0, 5, 10) if quien == 'A' else (1, 2, 3)): p.click(f'[data-i="{i}"]')
        p.fill('#grito', 'Sabía que irías ahí <b>') if quien == 'A' else None
        foto(p, n); p.click('#ok')
    elif g == 'minas':
        for i in ((1, 2, 5) if quien == 'B' else (4, 8, 9, 12)): p.click(f'[data-i="{i}"]')
        foto(p, n)
        if quien == 'A': p.click('#ok')
        p.click('#ok')
    elif g == 'mentira' and fase == 'prepara':
        for k in range(5):
            if quien == 'A' or k % 2: p.click('[data-n="9"]')
            if k == 1: foto(p, n)
            p.click('#ok')
    elif g == 'mentira':
        for k in range(5):
            p.click('#no' if (quien == 'B') == (k < 3) else '#si')
            if k == 1: foto(p, n)
            p.click('#ok')
    elif g == 'reloj':
        for k in range(3):
            b = p.locator('#b'); b.dispatch_event('pointerdown'); p.wait_for_timeout(900 if quien == 'A' else 1500)
            if k == 2: foto(p, n + 'vivo')
            b.dispatch_event('pointerdown'); p.wait_for_timeout(650)
            if k == 1: foto(p, n)
            b.dispatch_event('pointerdown')
    elif g == 'ya':
        p.locator('#p').dispatch_event('pointerdown')
        if quien == 'A':   # espera a que ponga «¡YA!»
            p.evaluate("""()=>new Promise(ok=>{let n=0;const o=setInterval(()=>{const b=document.querySelector('#p');if(!b){clearInterval(o);return ok()}
              if(b.textContent==='¡YA!'&&!n){n=1;setTimeout(()=>{b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));n=0},220)}},20)})""")
        else:              # pica con lo primero que sale
            p.evaluate("""()=>new Promise(ok=>{const o=setInterval(()=>{const b=document.querySelector('#p');if(!b){clearInterval(o);return ok()}
              if(b.textContent!=='…')b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));},40)})""")
    elif g == 'torres':
        for i, k in enumerate((4, 4, 4, 4, 4) if quien == 'A' else (9, 1, 1, 0, 9)):
            for _ in range(k): p.locator(f'[data-m="{i}"]').click()
        foto(p, n); p.click('#ok')
    elif g == 'copia':
        foto(p, n + 'mira'); p.wait_for_timeout(4200); c = p.locator('#z').bounding_box()
        pts = [(.2, .3), (.8, .3), (.8, .8), (.2, .8), (.2, .3)] if quien == 'A' else [(.1, .1), (.9, .9)]
        p.mouse.move(c['x'] + c['width'] * pts[0][0], c['y'] + c['height'] * pts[0][1]); p.mouse.down()
        for x, y in pts[1:]: p.mouse.move(c['x'] + c['width'] * x, c['y'] + c['height'] * y, steps=12)
        p.mouse.up(); p.click('#ok'); foto(p, n); p.click('#sig')
    elif g == 'ojo':
        for k in range(5):
            if p.locator('#ver').count(): foto(p, n + 'puntos'); p.click('#ver'); p.wait_for_selector('#v')
            p.evaluate("v=>{const e=document.querySelector('#v');e.value=v;e.dispatchEvent(new Event('input'))}", 480 if quien == 'A' else 700)
            p.click('#ok'); foto(p, f'{n}{k}'); p.click('#ok')

    elif g == 'penal' and fase == 'prepara':
        for k in range(5):
            p.click(f'[data-z="{0 if quien == "A" else k % 3}"]'); p.click('[data-o="2"]')
            if k == 1: foto(p, n)
            p.click('#ok')
    elif g == 'penal':
        for k in range(5):
            p.click(f'[data-z="{k % 2 if quien == "B" else 0}"]'); p.wait_for_timeout(500)
            if k < 2: foto(p, f'{n}{k}')
            p.click('#ok')
    elif g == 'ykp':
        for k in ((0, 0, 1, 1, 2) if quien == 'A' else (1, 1, 2, 2, 0)): p.click(f'[data-k="{k}"]')
        p.click('[data-t="4"]' if quien == 'A' else '[data-t="0"]'); foto(p, n); p.click('#ok')
    elif g == 'naval' and fase == 'prepara':
        if quien == 'A':
            p.click('[data-i="3"]'); assert 'no entra' in p.locator('#nota').inner_text()
            p.click('[data-i="0"]'); p.click('#gira'); p.click('[data-i="9"]'); p.click('[data-i="15"]')
        else: p.click('#azar')
        foto(p, n); p.click('#ok')
    elif g == 'naval':
        for k in range(25):
            if p.locator('#ok').is_enabled(): break
            p.click(f'[data-i="{k}"]')
            if k == 6: foto(p, n)
        foto(p, n + 'fin'); p.click('#ok')
    elif g == 'palabra' and fase == 'prepara':
        p.fill('#pal', 'ñandú 2 café' if quien == 'A' else 'Lomo saltado'); p.fill('#pis', 'Corre <b>y</b> despierta' if quien == 'A' else 'Se come'); foto(p, n); p.click('#ok')
    elif g == 'palabra':
        for l in ('AZÑNDUCFE' if quien == 'B' else 'XWKLOMQÑZJ'):
            if p.locator('#ok').is_enabled(): break
            p.click(f'[data-l="{l}"]')
            if l in 'DM': foto(p, n)
        foto(p, n + 'fin'); p.click('#ok')
    elif g == 'globo':
        for k in range(5):
            b = p.locator('#inf'); b.dispatch_event('pointerdown'); p.wait_for_timeout(500 if quien == 'A' else 3200); b.dispatch_event('pointerup')
            if k < 2: foto(p, f'{n}{k}')
            if p.locator('#inf').is_enabled(): p.click('#ok')
            p.wait_for_timeout(600); p.click('#ok')
    elif g == 'tinta':
        p.wait_for_selector('.colores')
        foto(p, n)
        for k in range(12):
            p.evaluate("""([torpe,k])=>{const C={ROJO:'rgb(217, 43, 38)',AZUL:'rgb(21, 87, 208)',VERDE:'rgb(30, 122, 66)',MORADO:'rgb(122, 46, 142)'},K=Object.keys(C),l=document.querySelector('#le');
              const t=K.findIndex(x=>C[x]===l.style.color),w=K.indexOf(l.textContent),b=document.querySelector('#que').textContent==='Tinta'?t:w;
              document.querySelector(`[data-k="${torpe&&k%3==0?(b+1)%4:b}"]`).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}""", [quien == 'B', k])
        assert p.locator('#nota').inner_text() == ('Bien. Vas 4.' if quien == 'B' else 'Bien. Vas 12.'), p.locator('#nota').inner_text()
        p.wait_for_selector('#ok', timeout=32000); foto(p, n + 'fin'); p.click('#ok')
    elif g == 'memo':
        p.evaluate("""()=>{window.__s=[];new MutationObserver(l=>l.forEach(m=>{const b=m.target;if(b.dataset?.k&&b.classList.contains('luz')&&document.querySelector('#tit').textContent==='Mira bien')window.__s.push(+b.dataset.k)})).observe(document.querySelector('.focos'),{subtree:true,attributes:true,attributeFilter:['class']})}""")
        p.click('#ok')
        for v in range(4 if quien == 'A' else 3):
            p.wait_for_function("document.querySelector('#tit').textContent==='Te toca'", timeout=15000); s = p.evaluate("()=>{const s=window.__s;window.__s=[];return s}")
            if v == 2: foto(p, n)
            falla = v == (3 if quien == 'A' else 2)
            for k in s: p.locator(f'[data-k="{(k + 1) % 4 if falla else k}"]').dispatch_event('pointerdown'); p.wait_for_timeout(170)
            if falla: break
            p.wait_for_function(f"document.querySelector('#n').textContent==='{v + 1}'")
        foto(p, n + 'fin'); p.click('#ok')

def enlace(p):
    h = p.locator('#wa').get_attribute('href'); txt = urllib.parse.unquote(h.split('text=')[1]); medidas.append(('mensaje', len(txt), 0))
    return re.search(r'http\S+', txt).group(0)

with sync_playwright() as pw:
    nav = pw.chromium.launch()
    def movil(nombre, oscuro):
        c = nav.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, has_touch=True, is_mobile=True, color_scheme='dark' if oscuro else 'light', locale='es-PE')
        p = c.new_page(); p.on('pageerror', lambda e: errores.append(f'{nombre}: {e}')); p.on('console', lambda m: errores.append(f'{nombre}: {m.text}') if m.type == 'error' else None); return p
    A, B = movil('A', False), movil('B', True)
    A.goto(URL); A.wait_for_timeout(600); foto(A, '00-inicio-vacio'); A.click('[data-v=marcador]'); foto(A, '01-marcador-vacio'); A.click('[data-v=lista]'); foto(A, '02-lista')
    primero = True
    for g in ELEGIDOS:
        A.goto(URL); A.click('[data-v=lista]'); A.click(f'[data-g={g}]')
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
        C = movil('C', False); C.goto(URL); C.click('[data-v=lista]'); C.click('[data-g=minas]'); C.fill('#nombre', 'Uno'); C.click('#ok'); C.click('#ya'); jugar(C, 'minas', 'prepara', 'A'); C.click('#ok'); C.click('#mesa'); C.fill('#nombre', 'Dos'); C.click('#ok'); foto(C, '10-pasa')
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
