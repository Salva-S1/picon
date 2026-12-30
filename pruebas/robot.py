"""La sala de pruebas (js/prueba.js) y la pantalla de carga, con un solo celular simulado.
   Uso: PICON_ADMIN=<llave> python pruebas/robot.py <prueba> [carpeta_de_capturas]
     entra            solo se abre con el link; nada de lo jugado queda guardado; va y vuelve con la cuenta
     salta            los juegos, saltando al resultado, con los cuatro finales
     juega:ojo,naval  jugados de verdad contra el robot (los que cada uno juega lo suyo)
     frente:ya,soga   los de frente a frente
     carga            pantalla de carga, segunda apertura, sin internet, versión nueva y archivo que falla"""
import os, sys, threading, http.server, functools, pathlib, json, shutil, tempfile, time
from playwright.sync_api import sync_playwright
from jugadas import foto, jugar, medidas, carpeta, A_LA_VEZ
from nube_falsa import Nube
RAIZ = pathlib.Path(__file__).resolve().parent.parent
QUE, _, resto = sys.argv[1].partition(':'); LISTA = resto.split(',') if resto else []
carpeta[0] = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None; LLAVE = os.environ.get('PICON_ADMIN')
TRAMPA = ('minas', 'mentira', 'naval', 'palabra'); errores = []; pedidos = []; demora = [0]; rompe = ['']
if QUE == 'carga' and not os.environ.get('PICON_URL'): t = pathlib.Path(tempfile.mkdtemp()); RAIZ = shutil.copytree(RAIZ, t / 'p', ignore=shutil.ignore_patterns('.git', '.claude'))
class Mudo(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        pedidos.append(self.path); time.sleep(demora[0])
        if rompe[0] and rompe[0] in self.path: return self.send_error(404)
        super().do_GET()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Mudo, directory=str(RAIZ))); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = os.environ.get('PICON_URL') or f'http://127.0.0.1:{srv.server_port}/'
ROBOT = pathlib.Path(__file__).with_name('probar.py').read_text().split('ROBOT = """')[1].split('"""')[0]
with sync_playwright() as pw:
    nav = pw.chromium.launch(); NUBE = Nube()
    def movil(sw='block', nube=True, **k):
        c = nav.new_context(**{**dict(viewport={'width': 375, 'height': 667}, device_scale_factor=2, has_touch=True, is_mobile=True, locale='es-PE', service_workers=sw, reduced_motion='reduce'), **k})
        if nube: NUBE.pon(c)
        p = c.new_page(); p.set_default_timeout(9000); p.on('pageerror', lambda e: errores.append(str(e))); p.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None); return p
    def crea(p, n='Salva'): p.goto(URL); p.fill('#nombre', n); p.fill('#clave', '1234'); p.click('#ok'); p.click('button[data-m="3"]'); p.click('#ok'); p.wait_for_selector('.inicio #ir')
    def entra(p): p.evaluate('k=>{location.hash=k}', LLAVE); p.wait_for_selector('.controles'); p.click('#hc'); p.wait_for_function("conectado()&&S.prueba&&document.querySelector('#pista').textContent.includes('Entró')")
    def quien(p, k): p.click('#marca'); p.click(f'.controles [data-k={k}]'); p.click('#hc')
    def pide(p, g):
        p.click('.fin #cam' if p.locator('.fin #cam').count() else 'nav [data-v=lista]'); p.click(f"[data-cat=\"{p.evaluate('g=>CATEGORIAS.findIndex(c=>c[1].includes(g))', g)}\"]"); nuevo = p.evaluate('!piqueCon(sala.otro.u)'); p.click(f'[data-g={g}]')
        if nuevo: p.click('#ok')
        p.wait_for_selector('.arranque')
    def otra(p): p.click('.fin #cam'); p.wait_for_selector('.lista')
    gana = lambda p: p.evaluate('S.duelos[S.sala.P.id].gana'); ESPERADO = {'yo': 0, 'robot': 1, 'nadie': -1}
    TODOS = None
    if QUE == 'entra':
        A = movil(); A.goto(URL + '#aaaaaaaaaaaaaaaa'); A.wait_for_timeout(700); assert not A.evaluate('!!S.admin'); crea(A); assert not A.locator('#prueba').count(); print('sin el link no se ve ni se abre: OK')
        A.evaluate("()=>{S.riv.aleale1234={g:3,p:2,e:0,n:'Ale',m:1,cod:'aleale1234',ts:Date.now()};S.sala={cod:'aleale1234',con:'aleale1234',ts:1};guarda();vistaSala()}"); A.wait_for_function('!S.cta.sucio', timeout=9000)
        A.evaluate('k=>{location.hash=k}', LLAVE); A.wait_for_selector('.controles'); foto(A, 'controles'); A.click('#hc'); A.wait_for_function('conectado()'); A.wait_for_timeout(2600); foto(A, 'portada')
        quita = 'k=>{const o=JSON.parse(localStorage.pique1);delete o.cta;return JSON.stringify(o)}'; antes = A.evaluate(quita); nube = json.dumps(NUBE.t, default=str)
        for k in ('yo', 'robot'): quien(A, k); pide(A, 'ojo'); A.click('#marca'); A.click('#salta'); A.wait_for_selector('.fin'); assert gana(A) == ESPERADO[k]; foto(A, f'fin-{k}'); A.wait_for_timeout(300)
        quien(A, 'yo'); A.click('#rev'); A.wait_for_selector('.arranque,.jugando'); A.click('#marca'); foto(A, 'controles-jugando'); A.click('#salta'); A.wait_for_selector('.fin'); assert A.evaluate("Object.values(S.piques)[0].pts.join()") == '2,1'
        A.click('#acaba'); A.wait_for_selector('.fin h1:has-text("Paga Robot")', timeout=5000); foto(A, 'cierre'); print('revancha y cierre del pique: OK')
        A.click('#mar'); foto(A, 'marcador'); A.click('nav [data-v=sala]'); A.wait_for_selector('.arsenal'); A.click('.arsenal button'); A.wait_for_timeout(1500)
        A.click('#yo'); assert not A.locator('#hu').is_visible(); A.click('#hoja button[data-m="6"]'); A.click('#hs'); assert A.evaluate('S.yo.m') == 6
        A.wait_for_timeout(2000); assert A.evaluate(quita) == antes and json.dumps(NUBE.t, default=str) == nube; print('nada se guardó, ni en el celular ni en la nube: OK')
        A.click('#marca'); A.click('#fuera'); A.wait_for_function("!S.prueba&&S.sala.cod==='aleale1234'&&S.yo.m===3&&S.riv.aleale1234.g===3&&!S.riv.zzzzzrobot"); assert A.inner_text('#marca') == 'Picón'; print('al salir vuelve todo lo de verdad: OK')
        A.click('nav [data-v=salas]'); foto(A, 'salas'); A.click('#prueba'); A.wait_for_selector('.controles'); A.reload(); A.wait_for_selector('.inicio'); assert not A.evaluate('!!S.prueba') and A.evaluate('S.riv.aleale1234.g') == 3; print('si se cierra a medias, abre normal: OK')
        B = movil(); B.goto(URL); B.fill('#nombre', 'salva'); B.fill('#clave', '1234'); B.click('#ok'); B.wait_for_function('!!(S.admin&&S.yo)'); B.click('nav [data-v=salas]'); assert B.locator('#prueba').is_visible(); print('en otro celular sale solo al entrar con la cuenta: OK')
        C = movil(); C.goto(URL); C.evaluate('k=>{location.hash=k}', LLAVE); C.wait_for_selector('#clave'); C.fill('#nombre', 'nuevo'); C.fill('#clave', '1111'); C.click('#ok'); C.click('button[data-m="4"]'); C.click('#ok'); C.wait_for_selector('.controles'); print('link abierto antes de tener usuario: OK')
    if QUE == 'salta':
        A = movil(); crea(A); entra(A); TODOS = A.evaluate('CATEGORIAS.flatMap(c=>c[1])'); assert len(TODOS) == 47; mal = []
        for g in LISTA or TODOS:
            for k in ('yo', 'robot', 'nadie', 'suerte'):
                A.evaluate("([g,k])=>{quiero=k;suelta();propone(g,'Nada',null,false)}", [g, k]); A.wait_for_selector('.arranque'); A.evaluate('saltaJuego()'); A.wait_for_selector('.fin'); r = gana(A)
                if k != 'suerte' and r != ESPERADO[k]: mal.append((g, k, r))
                if k == 'yo': foto(A, f'salta-{g}')
                vale = A.evaluate("()=>{const P=S.duelos[S.sala.P.id].P,J=JUEGO[P.g];if(VIVOS[P.g])return true;try{return comprueba(copiaDe(P)).d.length===necesita(P)}catch(e){return String(e)}}"); assert vale is True, (g, vale)
        print('saltados:', len(LISTA or TODOS), 'juegos con sus cuatro finales'); assert not mal, mal
    if QUE == 'retratos':   # todas las caras y los ingredientes tienen que salir en los lienzos
        A = movil(); crea(A); r = A.evaluate("async()=>{enPie().forEach(retrato);INGREDIENTES.forEach(([d],i)=>retrata('ing'+i,d,'-4 -4 108 108',140,140));PLATA.forEach((d,i)=>retrata('plata'+i,d,'-4 -4 108 108',120,120));PRODUCTOS.forEach(([d],i)=>retrata('prod'+i,d,'-4 -4 108 108',100,100));await espera(1500);return Object.entries(FOTOS).map(([k,z])=>[k,[...z.getContext('2d').getImageData(0,0,z.width,z.height).data].filter((v,i)=>i%4===3&&v>200).length/(z.width*z.height)])}"); print(len(r), 'dibujos, el más vacío:', min(r, key=lambda x: x[1])); assert len(r) == 46 and all(v > .15 for _, v in r), r
    if QUE == 'juega':
        A = movil(); crea(A); entra(A); A.evaluate("quiero='yo'")
        for i, g in enumerate(LISTA):
            k = ('yo', 'robot')[i % 2]; A.evaluate('k=>{quiero=k}', k); A.evaluate("g=>{suelta();propone(g,'Nada',null,false)}", g); A.click('.arranque #ok')
            if g == 'minas': A.evaluate("TRAMPA.minas=()=>[[0,1,2],'¡Bip bip!']")
            if g in A_LA_VEZ: A.wait_for_selector('.jugando', timeout=9000); A.evaluate(A_LA_VEZ[g], False)
            else:
                for f in ('prepara', 'juega') if g in TRAMPA else ('juega',): A.wait_for_selector('.jugando', timeout=12000); jugar(A, g, f, 'A'); f == 'juega' and (A.wait_for_selector('.espera', timeout=9000), foto(A, f'{g}-{f}-espera'))
            A.wait_for_selector('.fin', timeout=110000); r = gana(A); foto(A, f'{g}-fin'); print(f'{g}: pedí {k}, salió {r}', A.inner_text('.fin .esquinas').replace('\n', ' '), flush=True); assert r in (ESPERADO[k], -1) or g == 'naval' and A.evaluate("S.duelos[S.sala.P.id].P.d[2][0]") >= 25
    if QUE == 'frente':
        A = movil(); crea(A); entra(A); A.evaluate(ROBOT, 230)
        for i, g in enumerate(LISTA):
            k = ('robot', 'yo')[i % 2]; A.evaluate('k=>{quiero=k}', k); A.evaluate("g=>{suelta();propone(g,'Nada',null,false)}", g); A.wait_for_selector('.jugando', timeout=9000); A.wait_for_timeout(4000); foto(A, f'{g}-juega')
            A.wait_for_selector('.fin', timeout=150000); print(f'{g}: pedí {k}, salió {gana(A)}', A.inner_text('.fin .esquinas').replace('\n', ' '), flush=True)
    if QUE == 'carga':
        A = movil(sw='allow', nube=False, reduced_motion='no-preference'); demora[0] = .12; t0 = time.time(); A.goto(URL, wait_until='commit'); A.wait_for_selector('#carga .diablo'); visto = time.time() - t0; A.wait_for_timeout(250); foto(A, 'carga'); A.wait_for_selector('#carga', state='detached', timeout=15000); primera = time.time() - t0
        print(f'primera vez, con internet lento: se ve algo a los {visto:.2f} s y abre a los {primera:.2f} s'); assert A.locator('#nombre').is_visible(); foto(A, 'abierta'); assert A.evaluate("document.fonts.check('20px Anton')&&getComputedStyle(document.body).display==='flex'")
        A.wait_for_function("navigator.serviceWorker.controller"); A.wait_for_function("caches.open('picon').then(c=>c.keys()).then(l=>l.length>=25)", timeout=15000)
        pedidos.clear(); t0 = time.time(); A.reload(wait_until='commit'); A.wait_for_selector('#carga', state='detached'); print(f'segunda vez: {time.time() - t0:.2f} s, pidió', [x for x in pedidos]); assert not [x for x in pedidos if '?v=' in x or 'fuentes' in x]
        A.context.set_offline(True); A.reload(); A.wait_for_selector('#carga', state='detached'); assert A.locator('#nombre').is_visible(); A.context.set_offline(False); print('sin internet también abre: OK')
        i = RAIZ / 'index.html'; i.write_text(i.read_text().replace('?v=19', '?v=99')); (RAIZ / 'js/util.js').write_text((RAIZ / 'js/util.js').read_text() + '\nwindow.nueva = 1;'); A.reload(); A.wait_for_function('window.nueva===1', timeout=9000); A.wait_for_function("caches.open('picon').then(c=>c.keys()).then(l=>l.length>=25&&!l.some(r=>/v=19/.test(r.url)))", timeout=9000); print('lo que se publica llega a la siguiente vez y borra lo viejo: OK')
        assert not errores, errores; demora[0] = 0; rompe[0] = 'js/juegos.js'; B = movil(sw='block', nube=False); B.goto(URL); B.wait_for_selector('#otravez', state='visible', timeout=5000); foto(B, 'nocarga'); rompe[0] = ''; errores.clear(); B.click('#otravez'); B.wait_for_selector('#nombre'); print('si algo no carga, avisa y deja probar de nuevo: OK')
        v = set(__import__('re').findall(r'\?v=(\d+)', (pathlib.Path(__file__).resolve().parent.parent / 'index.html').read_text())); assert len(v) == 1, v
    print('hay que bajar en:', ', '.join(f'{n} ({y})' for n, x, y in medidas if x > 0 or y > 1) or 'ninguna')
    print('ERRORES:', errores or 'ninguno'); sys.exit(1 if errores else 0)
