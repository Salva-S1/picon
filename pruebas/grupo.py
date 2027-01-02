"""Prueba del grupo (2 a 6 personas), con Supabase de verdad.
   Uso: python pruebas/grupo.py <prueba> [carpeta_de_capturas]
     juegos:ojo,cucas   tres celulares juegan esos seguidos
     vida               llega uno tarde, otro recarga, otro se va a medias, terminan el pique y se paga
     choque             dos eligen juego en el mismo instante y uno se sale a la mitad
     lleno              seis entran, juegan uno, y al séptimo no lo deja"""
import os, sys, threading, http.server, functools, pathlib, re, urllib.parse
from playwright.sync_api import sync_playwright
from jugadas import foto, jugar, medidas, carpeta, A_LA_VEZ
from nube_falsa import Nube
RAIZ = pathlib.Path(__file__).resolve().parent.parent
QUE, _, resto = sys.argv[1].partition(':'); LISTA = resto.split(',') if resto else []
carpeta[0] = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None; MOV = os.environ.get('PICON_MOV'); errores = []
class Mudo(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Mudo, directory=str(RAIZ))); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = os.environ.get('PICON_URL') or f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
    nav = pw.chromium.launch(); NUBE = Nube()
    def movil(n, oscuro=False):
        c = nav.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, has_touch=True, is_mobile=True, color_scheme='dark' if oscuro else 'light', locale='es-PE', service_workers='block', reduced_motion='no-preference' if MOV else 'reduce')
        NUBE.pon(c); p = c.new_page(); p.on('pageerror', lambda e: errores.append(f'{n}: {e}')); p.on('console', lambda m: errores.append(f'{n}: {m.text}') if m.type == 'error' else None); return p
    def perfil(p, nombre, m, clave='1234'):   # nombre y clave; si es nuevo, también personaje
        p.fill('#nombre', nombre); p.fill('#clave', clave); p.click('#ok'); p.click(f'button[data-m="{m}"]'); p.click('#ok')
    def gente(ps, n):
        for p in ps: p.wait_for_function("n=>vista==='sala'&&grupo.presentes().length===n", arg=n - 1, timeout=20000)
    def entra(n, m, oscuro=False): p = movil(n, oscuro); p.goto(LINK); p.click('#ir'); perfil(p, n, m); return p
    def pide(p, g, c=None):
        p.click('#ir'); p.click(f"[data-cat=\"{p.evaluate('g=>CAT_GRUPO.findIndex(c=>c[1].includes(g))', g)}\"]"); foto(p, 'g-lista'); p.click(f'[data-g={g}]')
        if c: p.fill('#propio', c); foto(p, 'g-castigo'); p.click('#ok')
    def listos(ps):
        for p in ps: p.wait_for_selector('.arranque #ok', timeout=12000)
        foto(ps[0], 'g-arranque')
        for p in ps: p.click('#ok')
        for p in ps: p.wait_for_selector('.jugando', timeout=12000)
    def juega(g, ps):
        if g in A_LA_VEZ:
            for i, p in enumerate(ps): p.evaluate(A_LA_VEZ[g], bool(i))
            ps[0].wait_for_timeout(5000); foto(ps[0], f'g-{g}-juega')
        else:
            for i, p in enumerate(ps):
                jugar(p, g, 'juega', 'B' if i else 'A')
                if p is not ps[-1]: p.wait_for_selector('.esperag', timeout=9000)
                if i == 0: foto(p, f'g-{g}-espera')
    def fin(ps, ms=90000):
        for p in ps: p.wait_for_selector('.podio', timeout=ms)
        r = [p.evaluate("()=>[...document.querySelectorAll('.fin h1,.podio li,.pena b')].map(e=>e.textContent).join('|')") for p in ps]
        r = [re.sub('^Te toca pagar', 'Paga Papá', x) for x in r]; assert len(set(r)) == 1, r; print('igual en todos:', r[0][:230]); return r[0]
    def iguales(ps):
        ps[0].wait_for_timeout(1500); h = {p.evaluate('huella(G())') for p in ps}; assert len(h) == 1, h
    A = movil('A'); A.goto(URL); perfil(A, 'Ana', 0); A.click('#varios'); A.wait_for_selector('#wa'); foto(A, 'g-solo')
    COD = re.search(r'#(g\w{10})', urllib.parse.unquote(A.locator('#wa').get_attribute('href'))).group(1); LINK = URL + '#' + COD
    if QUE == 'juegos':
        B, C = entra('Leo', 1, True), entra('Papá', 0); P = [A, B, C]; gente(P, 3)
        for _ in range(30):   # el cambio llega un instante después que la gente
            if len({p.evaluate('S.yo.m') for p in P}) == 3: break
            A.wait_for_timeout(100)
        assert len({p.evaluate('S.yo.m') for p in P}) == 3; print('personaje repetido se cambia solo: OK')
        for i, g in enumerate(LISTA):
            pide(A, g, None if i else 'Invita el pollo'); listos(P); juega(g, P); fin(P); foto(A, f'g-{g}-fin'); foto(B, f'g-{g}-finB'); iguales(P)
            for p in P: p.click('#ir')
            gente(P, 3); print(f'{g}: OK')
        foto(A, 'g-portada3'); foto(B, 'g-portada3B')
    elif QUE == 'vida':
        B, C = entra('Leo <b>', 1, True), entra('Papá', 6); P = [A, B, C]; gente(P, 3); foto(A, 'g-portada'); foto(B, 'g-portadaB')
        A.click('.corro button:has-text("Papá")'); C.wait_for_function("document.querySelector('#pista').textContent.includes('Ana te tiró')", timeout=5000); print('tirar cosas en la portada: OK')
        pide(B, 'ojo', 'Invita <b>pollo</b>'); listos(P); D = entra('Andrea', 11); D.wait_for_function("document.body.textContent.includes('Entras en el siguiente')", timeout=12000); foto(D, 'g-tarde'); print('el que llega tarde mira: OK')
        C.goto('about:blank'); C.goto(URL); C.wait_for_selector('.jugando', timeout=12000)
        C.evaluate("JUEGO.ojo.cuenta=()=>({pts:[0,0]})")   # Papá siempre queda último
        jugar(A, 'ojo', 'juega', 'A'); A.wait_for_selector('.esperag'); A.click('.corro button:has-text("Papá")'); C.wait_for_function("document.querySelector('#pista').textContent.includes('Ana te tiró')", timeout=5000)
        jugar(B, 'ojo', 'juega', 'B'); jugar(C, 'ojo', 'juega', 'B'); r = fin(P); assert 'Se salió y volvió' in r; print('recargar no lo saca, pero lo ampayan: OK')
        for p in P: p.click('#ir')
        P.append(D); gente(P, 4); iguales(P); pide(D, 'ojo'); listos(P); C.goto('about:blank')
        for p, q in ((A, 'A'), (B, 'B'), (D, 'A')): jugar(p, 'ojo', 'juega', q)
        A.wait_for_selector('#sin', timeout=20000); foto(A, 'g-sin'); A.click('#sin'); Q = [A, B, D]; r = fin(Q); assert 'se fue' in r; foto(A, 'g-sefue'); print('cerrar sin el que se fue: OK')
        for p in Q: p.click('#ir')
        C.goto(URL); gente(P, 4); iguales(P); foto(A, 'g-portada4'); print('el que se fue vuelve y tiene lo mismo: OK')
        col = A.evaluate('coleros(G().pq).length'); print('coleros:', col); assert col == 1
        A.click('#fin'); B.wait_for_function("document.querySelector('#fin')?.textContent.includes('1 de 3')", timeout=6000); foto(B, 'g-voto'); B.click('#fin'); D.click('#fin')
        r = fin(P); assert 'Paga Papá' in r, r
    elif QUE == 'choque':   # dos eligen a la vez: queda un solo juego, el mismo para todos; y alguien se sale a la mitad
        B, C = entra('Leo', 1, True), entra('Papá', 6); P = [A, B, C]; gente(P, 3)
        A.evaluate("setTimeout(()=>lanzaJuego('ojo','Uno'),500-Date.now()%500)"); B.evaluate("setTimeout(()=>lanzaJuego('hilo','Dos'),500-Date.now()%500)")
        A.wait_for_timeout(2500); iguales(P); r = {p.evaluate("ultima(G().pq).g+G().pq.c+grupo.corre.id") for p in P}; assert len(r) == 1, r; print('eligen a la vez y queda uno solo: OK')
        listos(P); B.click('#salir'); B.wait_for_selector('.engrupo'); foto(B, 'g-salio')
        for p in (A, C): jugar(p, A.evaluate("ultima(G().pq).g"), 'juega', 'A' if p is A else 'B')
        for p in (A, C): p.wait_for_selector('.podio', timeout=15000)
        iguales(P); print('el que se sale no traba a nadie: OK')
    elif QUE == 'lleno':
        N = [('Leo', 1), ('Papá', 6), ('Andrea', 11), ('Tío Beto', 12), ('Maximiliano R', 20)]; P = [A] + [entra(n, m, i == 0) for i, (n, m) in enumerate(N)]; gente(P, 6); foto(A, 'g-seis'); foto(P[1], 'g-seisB'); print('entran seis: OK')
        X = entra('Colado', 9); X.wait_for_function("document.body.textContent.includes('El grupo está lleno')", timeout=15000); foto(X, 'g-lleno'); print('al séptimo no lo deja: OK')
        A.wait_for_timeout(1000); pide(A, 'cucas', 'Invita el pollo a la brasa'); listos(P); juega('cucas', P); fin(P); foto(A, 'g-seis-fin'); foto(P[1], 'g-seis-finB'); iguales(P)
        A.click('#ir'); A.click('nav [data-v=marcador]'); foto(A, 'g-marcador'); A.click('nav [data-v=salas]'); foto(A, 'g-salas'); print('seis juegan a la vez: OK')
    if QUE == 'vida':
        E = A.evaluate("G().hist.length"); assert E == 1
        for p in P: assert p.evaluate("quien(G().hist[0].u).n") == 'Papá'
        foto(A, 'g-paga'); foto(C, 'g-pagaC'); A.click('#ir'); A.click('nav [data-v=marcador]'); foto(A, 'g-deuda'); A.click('main [data-p]'); C.wait_for_function("G().hist[0].pag===1", timeout=6000); print('el último paga y la deuda se borra en todos: OK')
        A.click('nav [data-v=salas]'); A.click('#otra'); A.wait_for_selector('#wa'); assert A.evaluate('!S.gr&&!!S.sala'); A.wait_for_function("document.querySelector('#esperan').textContent==='1'", timeout=12000); A.click('nav [data-v=salas]'); foto(A, 'g-salas-dos'); A.click('[data-gr]'); gente([A], 4); print('de una sala de dos al grupo y de vuelta: OK')
    malas = [(n, x, y) for n, x, y in medidas if x > 0 or y > 4]; print('hay que bajar en:', malas or 'ninguna'); print('ERRORES:', errores or 'ninguno'); nav.close(); sys.exit(bool(errores))
