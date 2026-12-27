"""Modo en vivo: dos celulares simulados juegan A LA VEZ, conectados por Supabase de verdad.
   Uso: python pruebas/probar_vivo.py <ya|penal|ykp|corte|recarga|tercero|salir|pausa> [carpeta_de_capturas]
   Lanzar varios a la vez para ir más rápido. PICON_URL=… prueba la página publicada."""
import os, sys, threading, http.server, functools, pathlib, re, urllib.parse, time
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parent.parent
QUE = sys.argv[1]; CAP = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
class Mudo(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Mudo, directory=str(RAIZ)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = os.environ.get('PICON_URL') or f'http://127.0.0.1:{srv.server_port}/'
errores = []
# Juega solo: toca «¡YA!» tras un rato, y en los otros elige al azar.
ROBOT = """(ms)=>{clearInterval(window.__r);let ult=null;window.__r=setInterval(()=>{const q=s=>document.querySelector(s);
  const p=q('#p');if(p){if(p.textContent==='¡YA!'&&ult!==p){ult=p;setTimeout(()=>p.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})),ms)}return}
  const l=[...document.querySelectorAll('.jugando [data-z]:not([disabled]),.jugando [data-k]:not([disabled])')];
  if(l.length&&ult!==l[0]){ult=l[0];const o=[...document.querySelectorAll('.jugando [data-o]')];if(o.length)o[Math.floor(Math.random()*3)].click();setTimeout(()=>{const x=l[Math.floor(Math.random()*l.length)];if(!x.disabled)x.click()},ms+300)}},30)}"""
def foto(p, n):
    r = p.evaluate("()=>{const m=document.querySelector('main');return [m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight]}")
    if r[0] > 0 or r[1] > 0: print(f'  no entra: {n} {r}')
    if CAP: p.screenshot(path=str(CAP / f'{n}.png'))
with sync_playwright() as pw:
    nav = pw.chromium.launch()
    def movil(nombre, oscuro):
        c = nav.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, has_touch=True, is_mobile=True, color_scheme='dark' if oscuro else 'light', locale='es-PE')
        p = c.new_page(); p.on('pageerror', lambda e: errores.append(f'{nombre}: {e}')); p.on('console', lambda m: errores.append(f'{nombre}: {m.text}') if m.type == 'error' else None); return p
    def perfil(p, nombre, m):
        p.click(f'[data-m="{m}"]'); p.fill('#nombre', nombre); p.click('#ok')
    A, B = movil('A', False), movil('B', True); G = QUE if QUE in ('ya', 'penal', 'ykp') else 'ykp'
    if QUE == 'pausa': A.add_init_script("window.WebSocket=class{constructor(){this.readyState=0;setTimeout(()=>{this.readyState=3;this.onclose&&this.onclose()},100)}send(){}close(){}}")
    A.goto(URL); A.wait_for_timeout(400); foto(A, f'v-{QUE}-inicio'); A.click('#vivo'); foto(A, f'v-{QUE}-lista'); A.click(f'[data-g={G}]'); perfil(A, 'Ana', 0); A.click('#ok'); foto(A, f'v-{QUE}-sala')
    url = re.search(r'http\S+', urllib.parse.unquote(A.locator('#wa').get_attribute('href').split('text=')[1])).group(0)
    if QUE == 'pausa':
        A.wait_for_function("document.querySelector('#red').textContent.startsWith('No conecta')", timeout=25000); foto(A, 'v-pausa-aviso'); A.click('#salir'); A.wait_for_selector('#ir'); print('avisa que no conecta y deja salir: OK')
    else:
        B.goto(url); foto(B, f'v-{QUE}-reto'); B.click('#ok'); perfil(B, 'Leo <b>', 1)
        for p in (A, B): p.wait_for_selector('.arranque', timeout=15000)
        foto(B, f'v-{QUE}-arranque')
        A.evaluate(ROBOT, 230); B.evaluate(ROBOT, 420)
        def acaba(ms=110000):
            r = []
            for p in (A, B): p.wait_for_selector('.fin', timeout=ms); r.append(p.evaluate("()=>[...document.querySelectorAll('.fin h1,.fin .esquinas b,.fin .fila,.fin .pena')].map(e=>e.textContent).join('|')"))
            assert r[0] == r[1], r; print('mismo resultado en los dos:', r[0][:150]); return r[0]
        def marcadores():
            A.wait_for_timeout(700); a, b = [p.evaluate("()=>Object.values(S.riv).map(r=>[r.g,r.p,r.e])[0]") for p in (A, B)]
            assert a == [b[1], b[0], b[2]], (a, b); print('marcador A:', a, '· B:', b); return a
        if QUE in ('ya', 'penal', 'ykp'):
            for i in range(3): A.wait_for_timeout(2600); foto(A, f'v-{QUE}-A{i}'); foto(B, f'v-{QUE}-B{i}')
            acaba(); foto(A, f'v-{QUE}-fin'); assert sum(marcadores()) == 1
            if QUE == 'ykp':   # revancha pedida por uno y aceptada por el otro; luego los dos piden a la vez
                A.click('#rev'); B.wait_for_selector('#si', timeout=8000); foto(B, 'v-ykp-pide'); B.click('#si')
                for p in (A, B): p.wait_for_selector('.arranque', timeout=8000)
                acaba(); assert sum(marcadores()) == 2
                A.evaluate("document.querySelector('#rev').click()"); B.evaluate("document.querySelector('#cam').click();document.querySelector('[data-v=ykp]').click()")
                for p in (A, B): p.wait_for_selector('.arranque', timeout=8000)
                acaba(); assert sum(marcadores()) == 3; print('revancha y pedido a la vez: OK')
        elif QUE == 'corte':     # se corta la señal de uno en plena partida, dos veces
            for p, s in ((B, 4000), (A, 2500)):
                p.wait_for_timeout(5500); p.evaluate("(ms)=>{const c=sala.conecta.bind(sala);sala.conecta=()=>{};sala.ws.close();const s=sala;setTimeout(()=>{s.conecta=c;c()},ms)}", s)
            acaba(); marcadores(); print('se recupera del corte: OK')
        elif QUE == 'recarga':   # uno cierra la página a media partida y vuelve a entrar
            A.wait_for_timeout(5000); B.reload(); B.wait_for_selector('#vivo'); foto(B, 'v-recarga-volver'); A.wait_for_timeout(6500); foto(A, 'v-recarga-espera'); print('aviso en A:', A.locator('#red').inner_text())
            B.click('#vivo')
            for p in (A, B): p.wait_for_selector('.arranque', timeout=15000)
            B.evaluate(ROBOT, 300); acaba(); assert sum(marcadores()) == 1; print('vuelve a la sala: OK')
        elif QUE == 'tercero':
            C = movil('C', False); C.goto(url); C.click('#ok'); perfil(C, 'Colado', 2); C.wait_for_function("document.body.textContent.includes('ya está ocupada')", timeout=15000); foto(C, 'v-tercero'); print('al tercero no lo deja entrar: OK'); acaba(); marcadores()
        elif QUE == 'salir':
            A.wait_for_timeout(4500); A.click('#salir'); B.wait_for_function("document.body.textContent.includes('se salió')", timeout=8000); foto(B, 'v-salir'); A.wait_for_timeout(4500)
            assert A.locator('#ir').count() and 'en vivo' in A.locator('#vivo').inner_text() and A.locator('#vivo').inner_text() == 'Jugar en vivo'; print('salir avisa al otro y no reaparece: OK')
print('ERRORES:', errores or 'ninguno')
