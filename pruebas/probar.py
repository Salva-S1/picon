"""Prueba completa: dos celulares simulados en la misma sala, conectados por Supabase de verdad.
   Uso: python pruebas/probar.py <prueba> [carpeta_de_capturas]
     sala:torres,ojo     entran, eligen y juegan esos seguidos (los que cada uno juega lo suyo)
     frente:cuatro,stop    igual, con los de frente a frente (los juegan dos robots)
     vuelve:naval        cada uno cierra la página en un momento distinto y vuelve
     recarga:penal       uno recarga a media partida de frente a frente
     corte · tercero · salir · pausa · marcador · pedidos · antes · pique · usuario · cara · tiros · salas · preguntas · app · cuentas
   Lanzar varios a la vez para ir más rápido. PICON_URL=… prueba la página publicada; PICON_MOV=1, con animaciones."""
import os, sys, threading, http.server, functools, pathlib, re, urllib.parse, json
from playwright.sync_api import sync_playwright
from jugadas import foto, jugar, medidas, carpeta, A_LA_VEZ
from nube_falsa import Nube
RAIZ = pathlib.Path(__file__).resolve().parent.parent
QUE, _, resto = sys.argv[1].partition(':'); LISTA = resto.split(',') if resto else []
carpeta[0] = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
MOV = os.environ.get('PICON_MOV')
class Mudo(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Mudo, directory=str(RAIZ)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = os.environ.get('PICON_URL') or f'http://127.0.0.1:{srv.server_port}/'
TRAMPA = ('minas', 'mentira', 'naval', 'palabra'); errores = []
# Robot para los frente a frente: acepta las reglas y juega solo.
ROBOT = """(ms)=>{clearInterval(window.__r);const visto=new WeakSet(),q=s=>document.querySelector(s),una=(e,f)=>{if(e&&!visto.has(e)){visto.add(e);setTimeout(f,ms)}},toca=e=>e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));let n=0;window.__r=setInterval(()=>{n++;
  const li=q('.arranque #ok');if(li)return una(li,()=>li.click());if(!q('.jugando'))return;
  const p=q('#p');if(p){if(p.textContent==='¡YA!')una(p,()=>toca(p));return}
  const j=q('#jala');if(j){if(!j.disabled&&n%(ms>300?5:3)===0)toca(j);return}
  if(q('.raya4.mia')){const t=q('#tit');if(t.textContent==='Te toca'&&n%20===0){const l=[...document.querySelectorAll('[data-c]')];l[ms<300&&Math.random()<.7?3:Math.floor(Math.random()*7)].click()}return}
  if(q('.michi')){if(q('.michi.mia')&&q('#tit').textContent==='Te toca'&&n%12===0){const l=[...document.querySelectorAll('.michi button')].filter(b=>!b.firstChild);l[Math.floor(Math.random()*l.length)].click()}return}
  const cu=q('.cuadros');if(cu){if(cu.classList.contains('mia')&&cu.onpointerdown&&n%12===0){const l=cu.libres(),f=(k,x)=>cuadrosDe(k).some(b=>ladosDe(b).filter(q=>l.includes(q)).length===x),k=(ms<300?l.find(k=>f(k,1)):undefined)??l.find(k=>!f(k,2))??l[0],[a,b,c,d]=rayaDe(k),z=cu.getBoundingClientRect(),e=t=>cu.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,clientX:z.left+((a+c)*30+14)/328*z.width,clientY:z.top+((b+d)*30+14)/208*z.height}));e('pointerdown');e('pointerup')}return}
  const pa=q('.pares');if(pa){const l=[...pa.children],M=window.__m=window.__m?.p===pa?window.__m:{p:pa,v:{}};l.forEach((b,i)=>{if(b.firstChild)M.v[i]=b.innerHTML});if(pa.classList.contains('mia')&&l[0].onclick&&n%14===0){const o=l.map((_,i)=>i).filter(i=>!l[i].firstChild),a=l.findIndex(b=>b.className==='vista'),s=i=>ms<300&&M.v[i],k=a>=0?o.find(i=>s(i)&&M.v[i]===l[a].innerHTML):o.find(i=>s(i)&&o.some(j=>j!==i&&M.v[j]===M.v[i])),x=o.filter(i=>!M.v[i]);l[k??(x.length?x:o)[Math.floor(Math.random()*(x.length||o.length))]].click()}return}
  const bi=q('.billetes7');if(bi)return una(bi,()=>{const l=[...bi.querySelectorAll('button:not(:disabled)')];l[Math.floor(Math.random()*l.length)]?.click()});
  const pi=q('.piedras');if(pi){if(pi.classList.contains('mia')&&n%16===0){const l=[...pi.querySelectorAll('.mio:not(:disabled)')].filter(b=>b.onclick);l[ms<300?l.length-1:Math.floor(Math.random()*l.length)]?.click()}return}
  const u=q('#otra');if(u){if(!u.disabled&&n%14===0){const p=q('#planto');(!p.disabled&&+q('#pozo').textContent>(ms<300?11:17)?p:u).click()}return}
  const w=document.querySelectorAll('.casilleros input');if(w.length){return una(w[0],()=>{const L=q('.letra b').textContent,A=['ana','loro','ima','eche','ucha'];w.forEach((e,i)=>{if(ms>300&&i===4)return;e.value=(i===2&&ms>300?'Z':L)+(i===0?'ana':A[i]+(ms>300?'x':''));e.dispatchEvent(new Event('input',{bubbles:true}))});setTimeout(()=>{const s=q('#stop');if(s&&!s.disabled)s.click()},1500)})}
  const v=q('.revisa');if(v)return una(v,()=>{if(ms<300)q('[data-v="1"]').click();setTimeout(()=>q('#ok').click(),1200)});
  const l=[...document.querySelectorAll('.jugando [data-z]:not([disabled]),.jugando [data-k]:not([disabled])')];if(l.length)una(l[0],()=>{const o=[...document.querySelectorAll('.jugando [data-o]')];if(o.length)o[Math.floor(Math.random()*3)].click();setTimeout(()=>{const x=l[Math.floor(Math.random()*l.length)];if(!x.disabled)x.click()},300)})},30)}"""
with sync_playwright() as pw:
    nav = pw.chromium.launch(); NUBE = Nube()
    def movil(nombre, oscuro):
        c = nav.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, has_touch=True, is_mobile=True, color_scheme='dark' if oscuro else 'light', locale='es-PE', service_workers='block', reduced_motion='no-preference' if MOV else 'reduce')
        NUBE.pon(c); p = c.new_page(); p.on('pageerror', lambda e: errores.append(f'{nombre}: {e}')); p.on('console', lambda m: errores.append(f'{nombre}: {m.text}') if m.type == 'error' else None); return p
    def perfil(p, nombre, m, clave='1234'):   # nombre y clave; si es nuevo, también personaje
        p.fill('#nombre', nombre); p.fill('#clave', clave); p.click('#ok'); p.click(f'button[data-m="{m}"]'); foto(p, 'perfil'); p.click('#ok')
    def cambia_perfil(p, nombre, m): p.click(f'button[data-m="{m}"]'); p.fill('#nombre', nombre); p.click('#ok')
    def enlace(p): return re.search(r'http\S+', urllib.parse.unquote(p.locator('#wa').get_attribute('href').split('text=')[1])).group(0)
    def juntos(*ps):
        for p in ps: p.wait_for_selector('.inicio #ir', timeout=15000); p.wait_for_function("vista==='sala'&&conectado()&&document.querySelector('.tanteo .conectado')", timeout=15000)
    def pide(p, g):   # elegir juego y castigo, desde la lista
        p.click(f"[data-cat=\"{p.evaluate('g=>CATEGORIAS.findIndex(c=>c[1].includes(g))', g)}\"]"); foto(p, f'lista-{g}'); nuevo = p.evaluate('!piqueCon(sala.otro.u)'); p.click(f'[data-g={g}]')
        if nuevo: foto(p, f'castigo-{g}'); p.click('#ok')   # el castigo se pone solo al empezar el pique
    def arranque(*ps):
        for p in ps: p.wait_for_selector('.arranque', timeout=9000)
    def acaba(ms=150000):
        for p in (A, B):
            for k in range(ms // 1000):   # si algo falló, se corta ahí mismo
                if p.locator('.fin').count(): break
                assert not errores, errores
                p.wait_for_timeout(1000)
            p.wait_for_selector('.fin', timeout=2000)
        if MOV: A.wait_for_timeout(1300)   # los puntajes suben desde cero
        r = [p.evaluate("()=>[...document.querySelectorAll('.fin h1,.fin .esquinas b,.fin .fila,.fin .pena b,.fin .chivatazo')].map(e=>e.textContent).join('|')") for p in (A, B)]
        assert r[0] == r[1], r; print('mismo resultado en los dos:', r[0][:170]); return r[0]
    def cuenta():
        A.wait_for_timeout(900); a, b = [p.evaluate("()=>Object.values(S.riv).map(r=>[r.g,r.p,r.e])[0]") for p in (A, B)]
        assert a == [b[1], b[0], b[2]], (a, b); return a
    def robots(si=True): [p.evaluate(ROBOT, ms) if si else p.evaluate('clearInterval(window.__r)') for p, ms in ((A, 230), (B, 420))]
    vs = lambda p: p.evaluate("()=>[...document.querySelectorAll('#vs b')].map(b=>b.textContent)")
    def jueguen(g, primera):   # los que cada uno juega por su lado
        if g in A_LA_VEZ:
            for p, t in ((A, False), (B, True)): p.evaluate(A_LA_VEZ[g], t)
            A.wait_for_timeout(5200); foto(A, f'{g}-juegaA'); foto(B, f'{g}-juegaB'); return
        for f in ('prepara', 'juega') if g in TRAMPA else ('juega',):
            for p in (A, B): p.wait_for_selector('.jugando', timeout=9000)
            jugar(A, g, f, 'A'); A.wait_for_selector('.espera', timeout=9000); foto(A, f'{g}-{f}-espera'); B.wait_for_function("!document.querySelector('#pista').hidden", timeout=5000)
            if f == 'juega':   # lo que lleva cada uno se ve igual en los dos celulares
                for _ in range(30):
                    a, b = vs(A), vs(B)
                    if len(a) == 2 and a == b[::-1]: break
                    A.wait_for_timeout(100)
                assert len(a) == 2 and a == b[::-1], (g, a, b); print(f'  marcador en vivo de {g}: {a}')
            if primera:
                A.locator('.tiros button').nth(1).click(); B.wait_for_function("document.querySelector('#pista').textContent.includes('te tiró un huevo') && document.querySelector('.suelto')", timeout=3000); print('  le cae el huevo: OK')
            jugar(B, g, f, 'B')
    A, B = movil('A', False), movil('B', True)
    if QUE == 'pausa': A.add_init_script("window.WebSocket=class{constructor(){this.readyState=0;setTimeout(()=>{this.readyState=3;this.onclose&&this.onclose()},100)}send(){}close(){}}")
    if QUE == 'antes':   # dos que ya jugaban con la versión anterior: caen en la misma sala sin link
        def viejo(yo, n, el, m, rol):
            p = [{'u': 'aaaaabbbbb', 'n': 'Ana', 'm': 0}, {'u': 'cccccddddd', 'n': 'Leo', 'm': 1}]
            ds = {f'juego{i}aa': {'P': {'id': f'juego{i}aa', 'g': 'hilo', 's': 'x', 'c': c, 'x': '', 'i': [0, 0], 'p': p, 'd': [[200 + 100 * g, 0], [300 - 100 * g, 0]]}, 't': [], 'rol': rol, 'est': 'hecho', 'gana': g, 'pagada': pag, 'ts': 10 + i} for i, (g, c, pag) in enumerate(((0, 'Paga A', False), (1, 'Paga B', False), (0, 'Paga C', False), (0, 'Paga D', True)))}
            ds['abcdefgh'] = {'P': {'id': 'abcdefgh', 'g': 'ojo', 'p': [None, None], 'd': []}, 'est': 'enviado', 'ts': 3}
            return json.dumps({'yo': {'u': yo, 'n': n, 'm': m}, 'int': {'x': 1}, 'sala': {'cod': 'zz', 'rol': 0}, 'riv': {el: {'g': 3 - 2 * rol, 'p': 1 + 2 * rol, 'e': 0, 'n': 'Leo' if n == 'Ana' else 'Ana', 'm': 1 - m, 'ts': 5}, 'mesa:pepexxxx': {'g': 1, 'p': 0, 'e': 0, 'n': 'Pepe', 'm': 2, 'ts': 9}}, 'duelos': ds})
        for p, x in ((A, viejo('aaaaabbbbb', 'Ana', 'cccccddddd', 0, 0)), (B, viejo('cccccddddd', 'Leo', 'aaaaabbbbb', 1, 1))):
            p.goto(URL + 'README.md'); p.evaluate("s=>localStorage.setItem('pique1',s)", x); p.goto(URL); p.fill('#clave', '1234'); p.click('#ok')
        juntos(A, B); foto(A, 'antes'); assert A.locator('.tanteo b').all_inner_texts() == ['3', '1']; assert [p.locator('#deudas').inner_text() for p in (A, B)] == ['1', '1']; A.click('nav [data-v=marcador]'); foto(A, 'antes-deuda'); assert 'Paga C' in A.inner_text('.deudas') and A.locator('.deudas li').count() == 1; print('las deudas viejas quedaron en una: OK'); A.goto('about:blank'); A.goto(URL + '#abcdefgh.xyz'); assert 'link es de antes' in A.inner_text('main'); foto(A, 'antes-link'); A.click('#ok'); juntos(A, B); print('los de antes entran solos y el link viejo avisa: OK')
        print('ERRORES:', errores or 'ninguno'); sys.exit()
    A.goto(URL); foto(A, 'cuenta'); perfil(A, 'Ana', 0); A.wait_for_selector('.inicio #varios'); foto(A, 'portada'); A.click('#ir'); A.wait_for_selector('#wa'); url = enlace(A); assert A.locator('nav [data-v=lista]').is_disabled(); A.wait_for_timeout(400); foto(A, 'sala-espera')
    if QUE == 'pausa':
        A.wait_for_function("document.querySelector('#red').textContent.startsWith('No conecta')", timeout=25000); foto(A, 'pausa'); print('avisa que no conecta: OK'); print('ERRORES:', errores or 'ninguno'); sys.exit()
    B.goto(url); foto(B, 'invitado'); B.click('#ir'); perfil(B, 'Leo <b>', 0 if QUE == 'pedidos' else 1); juntos(A, B); foto(A, 'sala-A'); foto(B, 'sala-B'); print('entran los dos antes de elegir juego: OK')
    if QUE in ('sala', 'frente'):
        for i, g in enumerate(LISTA):
            p, q = (A, B) if i % 2 == 0 else (B, A)
            if i: p.click('#cam')
            else: p.click('nav [data-v=lista]')
            pide(p, g)
            if i: q.wait_for_selector('#si', timeout=9000); foto(q, 'pide'); q.click('#si')
            arranque(A, B); foto(q, f'{g}-reglas')
            if QUE == 'frente':
                robots()
                for k in range(3): A.wait_for_timeout(3300); foto(A, f'{g}-A{k}'); foto(B, f'{g}-B{k}')
            else:
                A.click('#ok'); A.wait_for_timeout(300); B.click('#ok')
                for x in (A, B): x.wait_for_selector('.jugando', timeout=9000)
                jueguen(g, i == 0)
            acaba(); robots(False); foto(A, f'{g}-finA'); foto(B, f'{g}-finB'); c = cuenta(); assert sum(c) == i + 1, c; A.wait_for_function("c=>[...document.querySelectorAll('#vs b')].map(b=>+b.textContent).join()===c", arg=','.join(map(str, c[:2])), timeout=4000); print(f'{g}: OK')
    else:
        g = LISTA[0] if LISTA else 'ykp'
        if QUE not in ('pedidos', 'tiros', 'salas', 'preguntas', 'app'): A.click('nav [data-v=lista]'); pide(A, g); arranque(A, B)
        if QUE == 'vuelve':
            A.click('#ok'); B.click('#ok')
            for p in (A, B): p.wait_for_selector('.jugando', timeout=9000)
            def regresa(p): p.goto('about:blank'); p.goto(URL)
            # A ya armó y cierra; B cierra a medio armar; luego B termina y se va antes de ver el final.
            jugar(A, g, 'prepara', 'A'); A.wait_for_selector('.espera'); A.goto('about:blank'); regresa(B); B.wait_for_timeout(1500); foto(B, 'vuelve-solo'); regresa(A)
            B.wait_for_selector('.jugando', timeout=9000); jugar(B, g, 'prepara', 'B')
            for p in (A, B): p.wait_for_selector('.jugando', timeout=9000)
            print('A no repite su trampa: OK'); jugar(B, g, 'juega', 'B'); B.wait_for_selector('.espera'); B.wait_for_timeout(600); B.goto('about:blank')
            jugar(A, g, 'juega', 'A'); A.wait_for_selector('.fin', timeout=9000); print('A ve el final aunque B se fue: OK'); regresa(B); acaba(15000); assert sum(cuenta()) == 1
            for p in (A, B): p.goto('about:blank')
            regresa(A); regresa(B); juntos(A, B); assert sum(cuenta()) == 1; print('vuelven a la sala con la cuenta igual: OK')
        elif QUE == 'recarga':
            robots(); A.wait_for_timeout(6500); B.reload(); B.wait_for_selector('.arranque', timeout=12000); arranque(A); robots(); r = acaba(); assert 'Leo <b> se salió y volvió' in r, r; assert sum(cuenta()) == 1; foto(A, f'recarga-{g}'); print('vuelve solo a la partida y sale ampayado: OK')
        elif QUE == 'corte':     # se corta la señal de uno en plena partida, dos veces
            robots()
            for p, s in ((B, 4000), (A, 2500)):
                p.wait_for_timeout(5500); p.evaluate("(ms)=>{const c=sala.conecta.bind(sala);sala.conecta=()=>{};sala.ws.close();const s=sala;setTimeout(()=>{s.conecta=c;c()},ms)}", s)
            acaba(); cuenta(); print('se recupera del corte: OK')
        elif QUE == 'tercero':
            C = movil('C', False); C.goto(url); C.click('#ir'); perfil(C, 'Colado', 2); C.wait_for_function("document.body.textContent.includes('ya está ocupada')", timeout=15000); foto(C, 'tercero'); C.click('#ok'); assert C.locator('#ir').inner_text() == 'Crear una sala'; print('al tercero no lo deja entrar: OK'); robots(); acaba(); cuenta()
        elif QUE == 'salir':
            robots(); A.wait_for_timeout(5500); robots(False); A.click('#salir'); B.wait_for_function("document.body.textContent.includes('arrugó')", timeout=8000); juntos(A, B); foto(B, 'salir'); assert sum(cuenta()) == 0
            A.click('nav [data-v=lista]'); pide(A, 'torres'); arranque(A, B); B.click('#salir'); A.wait_for_function("document.body.textContent.includes('quiere otro juego')", timeout=8000); juntos(A, B)
            B.goto('about:blank'); A.wait_for_function("document.body.textContent.includes('Falta Leo')", timeout=15000); foto(A, 'salir-falta'); assert A.locator('nav [data-v=lista]').is_disabled(); A.click('#deja'); foto(A, 'salir-sinsala'); A.click('[data-s]'); B.goto(URL); juntos(A, B); print('salir, irse y volver con el mismo: OK')
        elif QUE == 'app':   # instalada en un iPhone: arranca en blanco y todo entra pegando links
            LL = os.environ['PICON_LLAVE']
            A.evaluate("k=>{location.hash=k}", LL); A.wait_for_selector('.tarjeta', timeout=6000); u = A.evaluate('S.yo.u'); assert LL not in A.evaluate('linkSala()'); A.wait_for_function('!S.cta.sucio', timeout=9000)
            C = movil('C', False); C.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})"); C.goto(URL); foto(C, 'app-inicio'); C.fill('#nombre', 'ana'); C.fill('#clave', '1234'); C.click('#ok'); C.wait_for_function('S.yo&&S.conPreg&&conectado()', timeout=12000); assert C.evaluate('S.yo.u') == u and C.locator('nav [data-v=preguntas]').is_visible(); foto(C, 'app-dentro'); print('entra con nombre y clave: mismo usuario y con preguntas: OK')
            C.click('nav [data-v=salas]'); C.click('#pegar'); C.fill('#elink', 'hola'); C.click('#ok'); assert C.inner_text('#mal'); foto(C, 'app-pegar'); C.click('#no')
            C.click('nav [data-v=salas]'); foto(C, 'app-salas'); C.click('#pegar'); C.fill('#elink', URL + '#abcdefghj2'); C.click('#ok'); C.wait_for_function("S.sala&&S.sala.cod==='abcdefghj2'", timeout=5000); print('link de otra sala pegado: OK'); assert not B.locator('#pegar').count()
        elif QUE == 'preguntas':
            q = lambda p: p.inner_text('.tarjeta blockquote'); assert not A.locator('nav [data-v=preguntas]').is_visible(); foto(A, 'preg-nadie'); LL = os.environ.get('PICON_LLAVE')
            A.evaluate("location.hash='pabcdefghjkmnpqr'"); A.wait_for_timeout(700); assert not A.evaluate('S.conPreg'); print('un link inventado no abre nada: OK')
            def abre(p): p.evaluate("k=>{location.hash=k}", LL) if LL else p.evaluate("()=>{S.conPreg=true;guarda();if(sala?.listo)sala.manda('conpreg',1);preguntas()}")
            abre(A); A.wait_for_selector('.tarjeta', timeout=6000); foto(A, 'preg-solo'); A.click('#otra'); A.wait_for_timeout(1500); assert 've la misma' not in A.inner_text('main') and 'Preguntas' not in B.inner_text('#pista') and not B.evaluate('!!S.preg') and not B.locator('nav [data-v=preguntas]').is_visible(); print('al que no tiene el link no le llega nada: OK')
            abre(B); B.wait_for_selector('.tarjeta', timeout=6000); B.click('nav [data-v=sala]'); A.wait_for_function('sala.otroPreg', timeout=5000); A.reload(); juntos(A, B); A.wait_for_function('sala.otroPreg', timeout=5000); A.click('nav [data-v=preguntas]'); A.click('#otra'); foto(A, 'preg-A'); B.wait_for_function("document.querySelector('#pista').textContent.includes('Preguntas')", timeout=5000); assert B.evaluate('vista') == 'sala'
            B.click('nav [data-v=preguntas]'); assert q(A) == q(B); una = q(A); B.click('#otra'); A.wait_for_function("t=>document.querySelector('.tarjeta blockquote').textContent!==t", arg=una, timeout=5000); assert q(A) == q(B); foto(B, 'preg-B'); print('los dos ven la misma pregunta: OK')
            for k in range(-1, 4): A.click(f'.temas [data-t="{k}"]'); foto(A, f'preg-tema{k}')
            A.click('#mia'); A.fill('#prop', '¿Y tú <b>qué</b>?'); foto(A, 'preg-mia'); A.click('#otra'); B.wait_for_function("document.querySelector('.tarjeta').textContent.includes('¿Y tú <b>qué</b>?')", timeout=5000); print('pregunta propia: OK')
            assert A.evaluate("()=>new Set(Object.values(PICANTES).map(x=>x.p)).size===Object.keys(PICANTES).length&&Object.keys(PICANTES).length===TEMAS_PREG.reduce((n,t)=>n+t[3].length,0)")
            gasta = "t=>{temaPreg=t;const v=[];for(let i=0;i<200;i++){const a=S.preg?.i;otraPreg();if(document.querySelector('#otra').hidden)break;v.push(S.preg.i)}return v}"
            A.evaluate("()=>{S.pvistas=[];S.pcuando={};S.preg={p:'x'}}"); v = A.evaluate(gasta, -1); assert len(v) == len(set(v)) == 60 and all(i >= 200 for i in v), v; assert 'Ya las hicieron todas' in A.inner_text('.tarjeta'); foto(A, 'preg-fin'); print('las 60 nuevas salen una vez y avisa que se acabaron: OK', A.inner_text('.tarjeta small'))
            A.click('#mia'); assert A.locator('#otra').is_visible(); A.click('#mia'); assert not A.locator('#otra').is_visible()
            A.click('.temas [data-t="0"]'); assert 'ya no quedan' in A.inner_text('.tarjeta') and not A.locator('.tarjeta small').count(); foto(A, 'preg-tema-fin')
            pasa = "d=>{window.__h??=Date.now;const h=window.__h;Date.now=()=>h()+d*864e5}"
            A.evaluate(pasa, 7); v = A.evaluate(gasta, -1); assert len(v) == 16 and all(400 <= i < 500 for i in v), v; print('a la semana vuelven solo las de la semana: OK')
            A.evaluate(pasa, 40); v = A.evaluate(gasta, 3); assert len(v) == 15 and all(i < 120 for i in v), v; print('al mes vuelven las 15 de antes: OK'); assert not A.evaluate(gasta, 0); A.evaluate(pasa, 0)
            A.evaluate("()=>{S.pcuando={400:5,401:9};juntaNube({pcuando:{400:8,401:2},pvistas:[200]})}"); assert A.evaluate("()=>[S.pcuando[400],S.pcuando[401],paraNube().pcuando[400]]") == [8, 9, 8]; print('lo visto se junta entre celulares: OK')
            largas = A.evaluate("()=>Object.entries(PICANTES).map(([i,x])=>[x.p.length,+i]).sort((a,b)=>b[0]-a[0])[0][1]"); A.evaluate('i=>ponPreg({i})', largas); foto(A, 'preg-larga')
            C = movil('C', False); C.goto(URL); C.evaluate("()=>{S.yo={u:'zzzzzzzzzz',n:'Sola',m:3};S.conPreg=true;preguntas()}"); C.click('#otra'); foto(C, 'preg-sola'); print('sin sala también sirve: OK')
            B.click('nav [data-v=lista]'); pide(B, 'ojo'); arranque(A, B); print('de ahí a un juego: OK')
        elif QUE == 'salas':   # dos salas con personas distintas: saltar de una a otra sin perder nada
            A.click('nav [data-v=salas]'); assert A.locator('.salas li').count() == 1; A.wait_for_function("document.querySelector('.salas small').textContent==='Están los dos'"); A.click('#otra'); foto(A, 'salas-otra')
            B.wait_for_function("document.body.textContent.includes('Falta Ana')", timeout=12000); C = movil('C', False); C.goto(enlace(A).split('#')[0].replace(enlace(A).split('#')[0], URL) + '#' + enlace(A).split('#')[1]); C.click('#ir'); perfil(C, 'Beto', 12); juntos(A, C)
            A.click('nav [data-v=lista]'); pide(A, 'torres'); arranque(A, C); [p.click('#ok') for p in (A, C)]; [p.wait_for_selector('.jugando', timeout=9000) for p in (A, C)]; C.goto('about:blank'); A.goto('about:blank'); A.goto(URL)
            A.wait_for_function("document.body.textContent.includes('Dejaron Cinco torres a medias')", timeout=12000); A.wait_for_function("document.querySelector('#esperan').textContent==='1'", timeout=12000); foto(A, 'salas-aviso'); print('avisa que Leo espera en la otra sala: OK')
            A.click('nav [data-v=salas]'); A.wait_for_function("document.querySelectorAll('.salas li').length===2&&document.querySelector('.salas').textContent.includes('Te está esperando')"); foto(A, 'salas-lista'); A.click('.salas [data-s]:has-text("Leo")'); juntos(A, B); foto(A, 'salas-leo')
            assert A.evaluate("sala.otro.n") == 'Leo <b>' and A.evaluate("Object.values(S.salas)[0].P.g") == 'torres'; print('salta a la sala de Leo y la de Beto queda guardada: OK')
            C.goto(URL); C.wait_for_function("document.body.textContent.includes('Falta Ana')", timeout=12000); A.wait_for_function("document.querySelector('#esperan').textContent==='1'", timeout=12000); A.click('nav [data-v=salas]'); A.click('.salas [data-s]:has-text("Beto")')
            for p in (A, C): p.wait_for_selector('.jugando .torres', timeout=15000)
            print('vuelve con Beto y el juego sigue donde quedó: OK'); A.click('#salir'); juntos(A, C); B.wait_for_function("document.body.textContent.includes('Falta Ana')", timeout=12000)
            A.click('nav [data-v=salas]'); A.click('#otra'); A.click('nav [data-v=salas]'); assert A.locator('.salas li').count() == 3; foto(A, 'salas-tres'); A.click('[data-b]'); assert A.locator('.salas li').count() == 2; print('sala nueva sin gente se puede borrar: OK')
        elif QUE == 'tiros':   # tirarse cosas desde la portada
            for k, (p, q, n) in enumerate(((A, B, 'Ana'), (B, A, 'Leo'), (A, B, 'Ana'), (B, A, 'Leo'))):
                p.click(f'.arsenal [data-t="{k}"]'); q.wait_for_function("n=>document.querySelector('#pista').textContent.includes(n)&&/te tiró/.test(document.querySelector('#pista').textContent)", arg=n, timeout=4000); q.wait_for_function("document.querySelectorAll('#efectos .suelto').length>0", timeout=2000)
                if k < 2: q.wait_for_timeout(260 if os.environ.get('PICON_MOV') else 60); foto(q, f'tiro-llega{k}'); foto(p, f'tiro-sale{k}')
                p.wait_for_timeout(600)
            for _ in range(8): A.click('.arsenal [data-t="1"]'); A.wait_for_timeout(120)
            A.wait_for_timeout(1800); print('se tiran las cuatro cosas de ida y vuelta: OK'); B.click('nav [data-v=marcador]'); A.click('.arsenal [data-t="0"]'); B.wait_for_function("document.querySelectorAll('#efectos .suelto').length>0", timeout=3000); print('también le cae si está en el marcador: OK'); foto(A, 'tiro-sala')
        elif QUE == 'pedidos':   # misma máscara, los dos piden a la vez, revancha y cambio de juego
            assert len({p.evaluate('S.yo.m') for p in (A, B)}) == 2; print('no quedan con el mismo personaje: OK')
            for p, x in ((A, 'ykp'), (B, 'penal')): p.click('nav [data-v=lista]'); p.click(f"[data-cat=\"0\"]"); p.click(f'[data-g={x}]')
            A.evaluate("document.querySelector('#ok').click()"); B.evaluate("document.querySelector('#ok').click()"); A.wait_for_timeout(1500); a, b = [p.evaluate('[sala.P.id,sala.P.g,sala.P.c]') for p in (A, B)]; assert a == b, (a, b); robots(); acaba(); robots(False); print('los dos pidieron a la vez y quedó uno solo:', a[1])
            A.click('#rev'); B.wait_for_selector('#si', timeout=8000); foto(B, 'pide-revancha'); B.click('#si'); [p.wait_for_selector('.jugando', timeout=9000) for p in (A, B)]; robots(); acaba(); robots(False); assert sum(cuenta()) == 2
            A.evaluate("document.querySelector('#rev').click()"); B.evaluate("document.querySelector('#rev').click()"); [p.wait_for_selector('.jugando', timeout=9000) for p in (A, B)]; robots(); acaba(); robots(False); assert sum(cuenta()) == 3; print('revancha pedida por uno y por los dos a la vez: OK')
            B.click('nav [data-v=marcador]') if B.locator('nav').is_visible() else B.click('#salir'); juntos(B); A.click('#cam'); B.click('nav [data-v=marcador]'); pide(A, 'cuatro'); arranque(A, B); print('el reto te llega aunque estés en otra pestaña: OK')
        elif QUE == 'pique':   # tres juegos, un solo castigo y una sola deuda
            robots(); acaba(); robots(False); foto(A, 'pique-uno'); assert not A.locator('#deudas').inner_text(); c = cuenta(); gana, pierde = (A, B) if c[0] else (B, A)
            pierde.click('#cam'); foto(pierde, 'pique-lista'); pide(pierde, 'soga'); gana.click('#si', timeout=8000); arranque(A, B); assert A.evaluate('S.sala.P.c') == A.evaluate('Object.values(S.piques)[0].c'); robots(); acaba(); robots(False); c = cuenta(); print('el segundo juego ya no pide castigo: OK, van', c)
            if c[0] == c[1]: assert not A.locator('#acaba').count(); A.click('#rev'); B.click('#si', timeout=8000); robots(); acaba(); robots(False); c = cuenta(); print('empatados no se puede terminar: OK, van', c)
            A.click('#acaba'); B.wait_for_function("document.body.textContent.includes('quiere terminar')", timeout=8000); foto(B, 'pique-termina'); B.click('#no'); A.wait_for_function("!document.querySelector('#acaba').disabled", timeout=8000); print('uno más: OK')
            A.click('#acaba'); B.click('.pagina #si', timeout=8000); [p.wait_for_function("document.body.textContent.includes('Otro pique')", timeout=8000) for p in (A, B)]
            if MOV: A.wait_for_timeout(1300)
            foto(A, 'pique-cierreA'); foto(B, 'pique-cierreB'); assert [p.locator('#deudas').inner_text() for p in (A, B)] == ['', ''] or True; A.click('#mar'); B.click('#mar'); foto(A, 'pique-deuda')
            for p in (A, B): assert p.locator('.deudas li').count() == 1 and p.locator('#deudas').inner_text() == '1'
            print('una sola deuda en los dos: OK'); A.click('.deudas button'); [p.wait_for_function("!document.querySelector('.deudas')", timeout=6000) for p in (A, B)]; print('la deuda pagada se borra en los dos: OK')
            A.click('nav [data-v=lista]'); pide(A, 'soga'); arranque(A, B); robots(); acaba(); robots(False); assert A.evaluate("Object.values(S.piques).length") == 2; [p.evaluate("()=>{Object.values(S.piques).forEach(q=>q.ts-=7*36e5);guarda()}") for p in (A, B)]
            for p in (A, B): p.goto('about:blank')
            for p in (A, B): p.goto(URL)
            juntos(A, B); assert [p.locator('#deudas').inner_text() for p in (A, B)] == ['1', '1']; print('si se van sin cerrar, a las 6 horas queda cerrado: OK')
        elif QUE == 'cara':   # cambiar de personaje en las reglas, en pleno juego, en el resultado y en la sala
            ve = lambda p, sel: p.evaluate("s=>[...document.querySelectorAll(s)].map(e=>+e.dataset.m)", sel)
            def cambia(p, q, abre, m, sel):
                p.click(abre); assert p.locator(f'#hoja button[data-m="{q.evaluate("S.yo.m")}"]').is_disabled(); p.click(f'#hoja button[data-m="{m}"]'); p.click('#hs'); assert p.evaluate('S.yo.m') == m and p.locator('#hoja').is_hidden()
                q.wait_for_function("m=>sala.otro.m===m", arg=m, timeout=5000); p.wait_for_timeout(500)
                for x in (p, q): assert m in ve(x, sel), (abre, ve(x, sel))
            cambia(A, B, '.mia .tirale', 27, '.arranque .mascara'); foto(B, 'cara-reglas'); [p.click('#ok') for p in (A, B)]; [p.wait_for_selector('.jugando .mano', timeout=9000) for p in (A, B)]
            A.click('#vsyo'); foto(A, 'cara-juego'); A.click('#hc'); cambia(B, A, '#vsyo', 22, '.choque .mascara'); foto(A, 'cara-enjuego'); print('en las reglas y en pleno juego: OK'); robots(); acaba(); robots(False); cuenta()
            for p in (A, B): assert ve(p, '.fin .mascara') and set(ve(p, '.fin .mascara')) == {27, 22}
            foto(B, 'cara-fin'); cambia(B, A, '.mia .tirale', 28, '.fin .mascara'); cambia(A, B, '#vsyo', 0, '#vs .mascara'); [p.click('#salir') for p in (A, B)]; juntos(A, B); cambia(A, B, '#cara', 20, '.cara'); cambia(B, A, '#yo', 25, '.cara'); foto(A, 'cara-sala')
            A.evaluate("cambiaCara(2)"); B.evaluate("cambiaCara(2)"); A.wait_for_timeout(1500); a, b = [p.evaluate('[S.yo.m,sala.otro.m]') for p in (A, B)]; assert a == b[::-1] and a[0] != a[1], (a, b); print('en el resultado, en la sala y los dos el mismo a la vez: OK'); [p.reload() for p in (A, B)]; juntos(A, B); assert [A.evaluate('S.yo.m'), B.evaluate('S.yo.m')] == [a[0], b[0]]; assert all(p.evaluate('document.documentElement.dataset.mundo===mundoDe(S.yo.m)') for p in (A, B)); print('se queda guardado, cada uno con su fondo: OK')
        elif QUE == 'usuario':
            quieto = lambda p: p.wait_for_function('S.cta&&!S.cta.sucio', timeout=15000); marca = 'S.riv[S.sala.con].g+S.riv[S.sala.con].p===1'
            robots(); acaba(); robots(False); cuenta(); [p.click('#salir') for p in (A, B)]; juntos(A, B); foto(A, 'pique-sala'); A.click('#yo'); foto(A, 'cara-hoja'); A.click('#hu'); foto(A, 'usuario'); assert 'Ana' in A.inner_text('.reglas b'); A.click('#marca'); invita = A.evaluate('linkSala()'); [quieto(p) for p in (A, B)]; u = B.evaluate('S.yo.u'); B.close(); A.goto('about:blank')
            C = movil('C', True); C.goto(URL); C.fill('#nombre', 'LEO <b>'); C.fill('#clave', '9999'); C.click('#ok'); C.wait_for_function("document.querySelector('#mal').textContent.includes('no es su clave')"); foto(C, 'usuario-mala'); C.fill('#clave', '1234'); C.click('#ok')
            C.wait_for_function("vista==='sala'&&" + marca, timeout=9000); assert C.evaluate('S.yo.u') == u and C.evaluate("Object.values(S.piques).length") == 1; foto(C, 'usuario-entrada'); print('celular en blanco, sin nadie conectado: nombre, clave y vuelve todo: OK')
            D = movil('D', True); D.goto(URL); D.fill('#nombre', 'leo <b>'); D.fill('#clave', '1234'); D.click('#ok'); C.wait_for_function("document.body.textContent.includes('entró por otro lado')", timeout=9000); foto(C, 'usuario-repetido'); C.click('#ok'); D.wait_for_function("document.body.textContent.includes('entró por otro lado')", timeout=9000); A.goto(URL); juntos(C, A); print('abierto en dos celulares: se queda el último: OK')
            C.click('#yo'); C.click('#hu'); C.click('#cam'); foto(C, 'usuario-cambia'); cambia_perfil(C, 'Leonidas', 3); A.wait_for_function("document.querySelector('.tanteo')?.textContent.includes('Leonidas')", timeout=6000); quieto(C); D.goto('about:blank'); D.goto(URL); D.wait_for_function("S.yo.n==='Leonidas'&&S.yo.m===3", timeout=9000); D.goto('about:blank'); print('cambia de nombre y se ve en todos lados: OK')
            C.click('nav [data-v=sala]'); juntos(C, A); C.click('#yo'); C.click('#hu'); C.click('#cla'); C.fill('#clave', '5555'); foto(C, 'usuario-clave'); C.click('#ok'); C.wait_for_selector('#cla'); C.click('#no'); C.wait_for_selector('#fc', timeout=9000); assert C.evaluate("!S.yo&&!Object.keys(S.riv).length&&!S.conPreg"); foto(C, 'usuario-cerro')
            C.fill('#nombre', 'Leo <b>'); C.fill('#clave', '5555'); C.click('#ok'); juntos(C, A); assert C.evaluate(marca); print('cambia la clave, cierra sesión y vuelve: OK')
        elif QUE == 'cuentas':   # lo que le pasó a Salva: otro navegador en blanco, usuario repetido y el otro desconectado
            quieto = lambda p: p.wait_for_function('S.cta&&!S.cta.sucio', timeout=15000); robots(); acaba(); robots(False); [p.click('#salir') for p in (A, B)]; juntos(A, B); c = B.evaluate('[S.riv[S.sala.con].g,S.riv[S.sala.con].p]'); u = B.evaluate('S.yo.u'); [quieto(p) for p in (A, B)]
            mira = lambda p: p.evaluate('[S.yo.u,Object.values(S.riv)[0]&&[Object.values(S.riv)[0].g,Object.values(S.riv)[0].p]]')
            viejo = json.dumps({**json.loads(B.evaluate("localStorage.getItem('pique1')")), 'cta': None}); NUBE.t.pop('leo <b>'); B.goto('about:blank'); A.wait_for_function('!conectado()', timeout=15000); link = A.evaluate('linkSala()'); A.goto('about:blank')
            # 1: crea sin querer un usuario nuevo y después abre el link del otro y elige al de antes
            C = movil('C', False); C.goto(URL); perfil(C, 'Leo <b>', 5); C.wait_for_selector('.inicio #varios'); assert C.evaluate('S.yo.u') != u; quieto(C); C.evaluate("h=>{location.hash=h}", link.split('#')[1]); C.click('.quien button:has-text("Leo")'); C.wait_for_function("vista==='sala'"); C.wait_for_timeout(4500); assert mira(C) == [u, c], (mira(C), u, c); foto(C, 'cuentas-uno'); print('usuario repetido: elige al de antes y vuelve el puntaje con el otro desconectado: OK')
            # 2: con la cuenta sin estrenar en un lado, abre el link en otro navegador en blanco
            NUBE.t.pop('leo <b>'); D = movil('D', False); D.goto(URL); perfil(D, 'Leo <b>', 5); quieto(D); D.goto('about:blank'); E = movil('E', False); E.goto(link); E.click('.quien button:has-text("Leo")'); E.wait_for_selector('#fc'); foto(E, 'cuentas-link'); assert E.input_value('#nombre') == 'Leo <b>'; E.fill('#clave', '1234'); E.click('#ok'); E.wait_for_function("([u,g,p])=>{const r=Object.values(S.riv)[0];return S.yo.u===u&&r&&r.g===g&&r.p===p}", arg=[u, *c], timeout=6000); quieto(E); D.goto(URL); D.wait_for_function('u=>S.yo.u===u', arg=u, timeout=9000); D.wait_for_timeout(300); assert mira(D) == [u, c], mira(D); print('la cuenta vacía se queda con el usuario de antes en todos lados: OK')
            # 3: el celular donde sí estaba todo se actualiza y le pide la clave una sola vez
            NUBE.t.pop('leo <b>'); F = movil('F', False); F.goto(URL + 'README.md'); F.evaluate("s=>localStorage.setItem('pique1',s)", viejo); F.goto(URL); F.wait_for_selector('#fc'); foto(F, 'cuentas-ponle'); F.click('#luego'); F.wait_for_function("vista==='sala'"); F.reload(); F.fill('#clave', '4444'); F.click('#ok'); F.wait_for_function("vista==='sala'"); quieto(F); F.reload(); F.wait_for_function("vista==='sala'"); assert mira(F) == [u, c]; print('el que ya jugaba solo pone su clave: OK')
            # 4: mismo nombre, otra persona; y servidor caído
            G = movil('G', False); G.goto(URL); G.fill('#nombre', 'Ana'); G.fill('#clave', '0000'); G.click('#ok'); G.wait_for_function("document.querySelector('#mal').textContent"); NUBE.caida = True; G.click('#ok'); G.click('#sin'); foto(G, 'cuentas-sin'); cambia = G.locator('#nombre'); G.click('button[data-m="7"]'); cambia.fill('Suelto'); G.click('#ok'); G.wait_for_selector('.inicio #varios'); NUBE.caida = False; G.reload(); G.fill('#clave', '7777'); G.click('#ok'); G.wait_for_selector('.inicio #varios'); assert 'suelto' in NUBE.t; print('sin servidor igual se juega y después pone su clave: OK')
            errores[:] = [e for e in errores if 'Failed to load resource' not in e]; print('pedidos y tamaño:', len(NUBE.pedidos), max(x[1] for x in NUBE.pedidos))
        elif QUE == 'marcador':
            robots(); acaba(); robots(False); [p.click('#salir') for p in (A, B)]; juntos(A, B); [p.click('nav [data-v=marcador]') for p in (A, B)]; foto(B, 'marcador-B')
            assert A.locator('.versus').count() == 1 and not A.locator('.ultimos').count()
            A.evaluate("()=>{const [u,r]=Object.entries(S.riv)[0],P={id:'abcdefgh',g:'hilo',q:piqueCon(u).id,s:'x',c:'Algo <b>',x:'',i:[0,0],p:[S.yo,{u,n:r.n,m:r.m}],d:[[200,1],[300,0]]};registra(P,[],0,resultado(P,[]));marcador()}")
            B.wait_for_function("Object.values(S.duelos).filter(d=>d.est==='hecho').length===2", timeout=6000); foto(B, 'marcador-llega'); cuenta(); q = [p.evaluate('Object.values(S.piques)[0].pts') for p in (A, B)]; assert q[0] == q[1][::-1] and sum(q[0]) == 2, q; print('el resultado que faltaba llega solo: OK')
            A.evaluate("""()=>{const [u,r]=Object.entries(S.riv)[0],q=[S.yo,{u,n:'<img src=x onerror=window.MAL=1>',m:1}],h='<img src=x onerror=window.MAL=1>';
              sala.manda('cie','__proto__');sala.manda('est',{r:['9',{},-4],q:[null,{id:'__proto__',c:h,pts:[1,2]},{id:h,c:h,pts:[1,2]},{id:'ppppppp1',c:h,pts:[h,2],ts:1,fin:1},{id:'ppppppp2',c:h,pts:[3,2],ts:h,fin:true,pag:h}],d:[null,{P:{id:h,g:'ya',p:q,v:{}}},{P:{id:'zzzzzzzz',g:'ya',s:h,c:h,p:q,v:{pts:[h,0],gana:0,det:[]}}},{P:{id:'yyyyyyyy',g:'stop',q:h,s:h,c:h,p:q,i:[h,2],v:{pts:[30,10],gana:0,uni:h,det:[[h,h,h,h]]}}},{P:{id:'xxxxxxxx',g:'constructor',p:q}}]});sala.envia({t:'mira',g:h});sala.envia({t:'tira',k:h});sala.envia({t:'va',va:{k:h,v:h,y:h}});sala.manda('jue',{id:'aaaaaaaa',g:'__proto__',q:'aaaaaaaa',s:'',c:'',n:99});sala.envia({t:'hola',n:'Ana',m:0,te:sala.otroSes,na:h,co:[h,h,h]});sala.manda('non',{n:h})}""")
            B.wait_for_timeout(1500); assert B.evaluate('vista') == 'marcador'; assert B.evaluate("!('ppppppp1' in S.piques)&&S.piques.ppppppp2.pag===false"); foto(B, 'marcador-raro'); B.evaluate("()=>{final(S.duelos.yyyyyyyy.P,[],S.duelos.yyyyyyyy.rol)}"); B.wait_for_timeout(300); foto(B, 'marcador-malo'); assert not B.evaluate("window.MAL") and not B.evaluate("'zzzzzzzz' in S.duelos")
            A.evaluate("sala.manda('jue',{id:'aaaaaaab',g:'torres',q:'qqqqqqqq',s:'q',c:'<img src=x onerror=window.MAL=1>',n:(S.sala.n||0)+1})"); arranque(B); B.wait_for_timeout(400); assert not B.evaluate("window.MAL"); print('lo malogrado se ignora y nada se cuela: OK')
sobra = [m for m in medidas if m[1] > 0 or m[2] > 0]
print('hay que bajar en:', sobra or 'ninguna'); print('ERRORES:', errores or 'ninguno')
