"""Modo en vivo: dos celulares simulados juegan A LA VEZ, conectados por Supabase de verdad.
   Uso: python pruebas/probar_vivo.py <ya|penal|ykp|corte|recarga|tercero|salir|pausa|marcador> [carpeta_de_capturas]
        python pruebas/probar_vivo.py sala:torres,ojo      los que cada uno juega por su lado, seguidos en la misma sala
        python pruebas/probar_vivo.py vuelve:naval         cada uno cierra la página en un momento distinto y vuelve
   Lanzar varios a la vez para ir más rápido. PICON_URL=… prueba la página publicada; PICON_MOV=1, con animaciones."""
import os, sys, threading, http.server, functools, pathlib, re, urllib.parse, time
from playwright.sync_api import sync_playwright
from jugadas import foto, jugar, medidas, carpeta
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
  const li=q('.arranque #ok');if(li&&ult!==li){ult=li;return li.click()}const p=q('#p');if(p){if(p.textContent==='¡YA!'&&ult!==p){ult=p;setTimeout(()=>p.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})),ms)}return}
  const l=[...document.querySelectorAll('.jugando [data-z]:not([disabled]),.jugando [data-k]:not([disabled])')];
  if(l.length&&ult!==l[0]){ult=l[0];const o=[...document.querySelectorAll('.jugando [data-o]')];if(o.length)o[Math.floor(Math.random()*3)].click();setTimeout(()=>{const x=l[Math.floor(Math.random()*l.length)];if(!x.disabled)x.click()},ms+300)}},30)}"""
# Tinta y Memorión van con reloj: los juegan los dos robots al mismo tiempo dentro de cada página.
TINTA = """(torpe)=>{let k=0,ult='';const C={ROJO:'rgb(217, 43, 38)',AZUL:'rgb(21, 87, 208)',VERDE:'rgb(30, 122, 66)',MORADO:'rgb(122, 46, 142)'},K=Object.keys(C);const o=setInterval(()=>{const l=document.querySelector('#le');
  if(!l||k>=12)return k>=12&&clearInterval(o);const t=K.findIndex(x=>C[x]===l.style.color),w=K.indexOf(l.textContent);if(t<0||w<0)return;const b=document.querySelector('#que').textContent==='Tinta'?t:w,z=document.querySelector(`[data-k="${torpe&&k%3==0?(b+1)%4:b}"]`);k++;z.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},400);
  const f=setInterval(()=>{const b=document.querySelector('.jugando #ok');if(b&&!b.disabled&&k>=12){clearInterval(f);b.click()}},200)}"""
MEMO = """(vueltas)=>{let s=[],v=0,ocupado=false;new MutationObserver(l=>l.forEach(m=>{const b=m.target;if(b.dataset?.k&&b.classList.contains('luz')&&document.querySelector('#tit')?.textContent==='Mira bien')s.push(+b.dataset.k)})).observe(document.querySelector('main'),{subtree:true,attributes:true,attributeFilter:['class']});
  const o=setInterval(async()=>{const t=document.querySelector('.jugando #tit'),b=document.querySelector('.jugando #ok');if(!t||ocupado)return;if(b.textContent==='Empezar'&&!b.disabled)return b.click();if(b.textContent==='Seguir'){clearInterval(o);return b.click()}
  if(t.textContent==='Te toca'&&s.length){ocupado=true;const q=s;s=[];const mal=v++===vueltas;for(const k of q){document.querySelector(`[data-k="${mal?(k+1)%4:k}"]`).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));if(mal)break;await new Promise(r=>setTimeout(r,170))}ocupado=false}},60)}"""
carpeta[0] = CAP; FRENTE = ('ya', 'penal', 'ykp'); TRAMPA = ('minas', 'mentira', 'naval', 'palabra')
PRUEBA, _, JUEGOS_V = QUE.partition(':')
with sync_playwright() as pw:
    nav = pw.chromium.launch()
    def movil(nombre, oscuro):
        c = nav.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, has_touch=True, is_mobile=True, color_scheme='dark' if oscuro else 'light', locale='es-PE', reduced_motion='no-preference' if os.environ.get('PICON_MOV') else 'reduce')
        p = c.new_page(); p.on('pageerror', lambda e: errores.append(f'{nombre}: {e}')); p.on('console', lambda m: errores.append(f'{nombre}: {m.text}') if m.type == 'error' else None); return p
    def perfil(p, nombre, m):
        p.click(f'[data-m="{m}"]'); p.fill('#nombre', nombre); p.click('#ok')
    A, B = movil('A', False), movil('B', True); G = QUE if QUE in ('ya', 'penal', 'ykp') else 'ykp'
    if QUE == 'pausa': A.add_init_script("window.WebSocket=class{constructor(){this.readyState=0;setTimeout(()=>{this.readyState=3;this.onclose&&this.onclose()},100)}send(){}close(){}}")
    if PRUEBA in ('sala', 'vuelve'): LISTA = JUEGOS_V.split(','); G = LISTA[0]; QUE = f'{PRUEBA}-{G}'
    A.goto(URL); A.wait_for_timeout(400); A.click('[data-v=lista]'); A.click(f'[data-g={G}]'); foto(A, f'v-{QUE}-modo'); A.click('#vivo'); perfil(A, 'Ana', 0); A.click('#ok'); foto(A, f'v-{QUE}-sala')
    url = re.search(r'http\S+', urllib.parse.unquote(A.locator('#wa').get_attribute('href').split('text=')[1])).group(0)
    if QUE == 'pausa':
        A.wait_for_function("document.querySelector('#red').textContent.startsWith('No conecta')", timeout=25000); foto(A, 'v-pausa-aviso'); A.click('#salir'); A.wait_for_selector('#ir'); print('avisa que no conecta y deja salir: OK')
    else:
        B.goto(url); foto(B, f'v-{QUE}-reto'); B.click('#ok'); perfil(B, 'Leo <b>', 1)
        for p in (A, B): p.wait_for_selector('.arranque', timeout=15000)
        foto(B, f'v-{QUE}-arranque')
        if PRUEBA not in ('sala', 'vuelve'): A.evaluate(ROBOT, 230); B.evaluate(ROBOT, 420)
        def acaba(ms=110000):
            r = []
            for p in (A, B): p.wait_for_selector('.fin', timeout=ms)
            if os.environ.get('PICON_MOV'): A.wait_for_timeout(1200)   # los puntajes suben desde cero
            for p in (A, B): r.append(p.evaluate("()=>[...document.querySelectorAll('.fin h1,.fin .esquinas b,.fin .fila,.fin .pena')].map(e=>e.textContent).join('|')"))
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
                A.evaluate("document.querySelector('#rev').click()"); B.evaluate("document.querySelector('#cam').click();document.querySelector('[data-g=ykp]').click()")
                for p in (A, B): p.wait_for_selector('.arranque', timeout=8000)
                acaba(); assert sum(marcadores()) == 3; print('revancha y pedido a la vez: OK')
        elif PRUEBA == 'sala':
            for i, g in enumerate(LISTA):
                if i:   # el siguiente juego se pide desde el resultado, sin otro link
                    p, q = (A, B) if i % 2 else (B, A); p.click('#cam'); p.wait_for_selector('#vol'); foto(p, 'v-cambio'); p.click(f'[data-g={g}]'); q.click('#si', timeout=8000)
                for p in (A, B): p.wait_for_selector('.arranque #ok', timeout=9000)
                foto(A, f'v-{g}-listo'); A.click('#ok'); A.wait_for_timeout(300); foto(A, f'v-{g}-falta'); B.click('#ok')
                for p in (A, B): p.wait_for_selector('.jugando', timeout=9000)
                if g == 'tinta': A.evaluate(TINTA, False); B.evaluate(TINTA, True)
                elif g == 'memo': A.evaluate(MEMO, 4); B.evaluate(MEMO, 2)
                else:
                    for f in ('prepara', 'juega') if g in TRAMPA else ('juega',):
                        for p in (A, B): p.wait_for_selector('.jugando', timeout=9000)
                        jugar(A, g, f, 'A'); A.wait_for_selector('.espera', timeout=9000); foto(A, f'v-{g}-{f}-espera'); B.wait_for_function("!document.querySelector('#pista').hidden", timeout=5000); foto(B, f'v-{g}-{f}-pista')
                        if f == 'juega':   # lo que lleva cada uno se ve igual en los dos celulares
                            vs = lambda p: p.evaluate("()=>[...document.querySelectorAll('#vs b')].map(b=>b.textContent)")
                            for _ in range(30):
                                a, b = vs(A), vs(B)
                                if len(a) == 2 and a == b[::-1]: break
                                A.wait_for_timeout(100)
                            assert len(a) == 2 and a == b[::-1], (g, a, b); print(f'  marcador en vivo de {g}: {a}')
                        if not i:
                            A.locator('.tiros button').nth(1).click(); B.wait_for_function("document.querySelector('#pista').textContent.includes('te tiró un huevo') && document.querySelector('.suelto')", timeout=3000); B.wait_for_timeout(250); foto(B, f'v-{g}-{f}-tiro'); foto(A, f'v-{g}-{f}-lanza'); print('  le cae el huevo: OK')
                        jugar(B, g, f, 'B')
                acaba(50000); foto(B, f'v-{g}-fin'); assert sum(marcadores()) == i + 1; A.wait_for_timeout(700); r = A.evaluate("()=>[[...document.querySelectorAll('#vs b')].map(b=>+b.textContent),Object.values(S.riv).map(r=>[r.g,r.p])[0]]"); assert r[0] == r[1], r; print(f'{g}: OK')
        elif PRUEBA == 'vuelve':
            g = LISTA[0]; A.click('#ok'); B.click('#ok')
            for p in (A, B): p.wait_for_selector('.jugando', timeout=9000)
            def regresa(p): p.goto('about:blank'); p.goto(URL); p.click('#vuelve')
            # A ya armó y cierra; B cierra a medio armar (y eso sí se cuenta); luego B termina y se va antes de ver el final.
            jugar(A, g, 'prepara', 'A'); A.wait_for_selector('.espera'); A.goto('about:blank'); regresa(B); B.wait_for_timeout(1500); regresa(A)
            B.wait_for_selector('.jugando', timeout=9000); jugar(B, g, 'prepara', 'B')
            for p in (A, B): p.wait_for_selector('.jugando', timeout=9000)
            print('A no repite su trampa: OK'); jugar(B, g, 'juega', 'B'); B.wait_for_selector('.espera'); B.wait_for_timeout(600); B.goto('about:blank')
            jugar(A, g, 'juega', 'A'); A.wait_for_selector('.fin', timeout=9000); print('A ve el final aunque B se fue: OK'); regresa(B); acaba(15000); marcadores()
            # Los dos recargan con la partida ya terminada: ven el resultado y pueden seguir.
            for p in (A, B): p.goto('about:blank')
            regresa(A); regresa(B); acaba(15000); A.click('#rev'); B.click('#si', timeout=8000)
            for p in (A, B): p.wait_for_selector('.jugando', timeout=12000)
            print('volver y seguir con la revancha: OK')
        elif QUE == 'marcador':   # los dos en la pestaña Marcador, sin sala: se ponen al día solos
            acaba(); B.click('#salir')
            A.wait_for_function("document.body.textContent.includes('se salió')", timeout=8000); A.click('#ok')
            for p in (A, B): p.evaluate('clearInterval(window.__r)'); p.wait_for_function("document.querySelector('.tanteo .conectado')&&!document.querySelector('.tanteo .conectado').hidden", timeout=15000)
            foto(A, 'v-marcador-inicio'); [p.click('[data-v=marcador]') for p in (A, B)]; B.wait_for_function("!document.querySelector('.versus .conectado').hidden"); foto(B, 'v-marcador-B'); print('se conectan solos: OK')
            A.click('.deudas button'); A.wait_for_timeout(250); foto(A, 'v-marcador-pago'); B.wait_for_function("!document.querySelector('.deudas')", timeout=6000); A.wait_for_function("!document.querySelector('.deudas')", timeout=6000); print('la deuda pagada se borra en los dos: OK')
            A.evaluate("()=>{const [u,r]=Object.entries(S.riv)[0],P={id:'abcdefgh',g:'ya',s:'x',c:'Algo <b>',x:'',i:[0,0],p:[S.yo,{u,n:r.n,m:r.m}],d:[[200,200,200,200,200],[300,300,300,300,300]]};registra(P,[],0,resultado(P,[]));marcador()}")
            B.wait_for_function("document.querySelectorAll('.ultimos li').length===2", timeout=6000); B.wait_for_timeout(300); foto(B, 'v-marcador-llega'); marcadores(); assert B.locator('.deudas li').count() == 1; print('el resultado que faltaba llega solo: OK')
            A.evaluate("""()=>{const [u,r]=Object.entries(S.riv)[0],q=[S.yo,{u,n:'<img src=x onerror=window.MAL=1>',m:1}],h='<img src=x onerror=window.MAL=1>';
              vinculo.manda('est',{r:['9',{},-4],pag:['__proto__',7,null],d:[null,{P:{id:h,g:'ya',p:q,v:{}}},{P:{id:'zzzzzzzz',g:'ya',s:h,c:h,p:q,v:{pts:[h,0],gana:0,det:[]}}},{P:{id:'yyyyyyyy',g:'ya',s:h,c:h,p:q,v:{pts:[3,1],gana:0,uni:h,det:[[h,h,h,h]]}}},{P:{id:'xxxxxxxx',g:'constructor',p:q}}]});vinculo.manda('reto','hola.mundo')}""")
            B.wait_for_timeout(1500); B.evaluate("()=>{final(S.duelos.yyyyyyyy.P,[],S.duelos.yyyyyyyy.rol,false)}"); B.wait_for_timeout(300); assert not B.evaluate("window.MAL") and not B.evaluate("'zzzzzzzz' in S.duelos"); B.click('#marca'); print('lo malogrado se ignora y nada se cuela: OK')
            A.click('[data-v=lista]'); A.click('[data-g=torres]'); A.wait_for_timeout(300); A.click('#vivo'); A.click('#ok'); B.wait_for_function("document.body.textContent.includes('te reta en vivo a')", timeout=6000); foto(B, 'v-marcador-reto'); B.click('#ok')
            for p in (A, B): p.wait_for_selector('.arranque', timeout=12000)
            print('el reto aparece sin link: OK')
        elif QUE == 'corte':     # se corta la señal de uno en plena partida, dos veces
            for p, s in ((B, 4000), (A, 2500)):
                p.wait_for_timeout(5500); p.evaluate("(ms)=>{const c=sala.conecta.bind(sala);sala.conecta=()=>{};sala.ws.close();const s=sala;setTimeout(()=>{s.conecta=c;c()},ms)}", s)
            acaba(); marcadores(); print('se recupera del corte: OK')
        elif QUE == 'recarga':   # uno cierra la página a media partida y vuelve a entrar
            A.wait_for_timeout(5000); B.reload(); B.wait_for_selector('#vuelve'); foto(B, 'v-recarga-volver'); A.wait_for_timeout(6500); foto(A, 'v-recarga-espera'); print('aviso en A:', A.locator('#red').inner_text())
            B.click('#vuelve'); B.evaluate(ROBOT, 300); acaba(); assert sum(marcadores()) == 1; print('vuelve a la sala: OK')
        elif QUE == 'tercero':
            C = movil('C', False); C.goto(url); C.click('#ok'); perfil(C, 'Colado', 2); C.wait_for_function("document.body.textContent.includes('ya está ocupada')", timeout=15000); foto(C, 'v-tercero'); print('al tercero no lo deja entrar: OK'); acaba(); marcadores()
        elif QUE == 'salir':
            A.wait_for_timeout(4500); A.click('#salir'); B.wait_for_function("document.body.textContent.includes('se salió')", timeout=8000); foto(B, 'v-salir'); A.wait_for_timeout(4500)
            assert A.locator('#ir').count() and not A.locator('#vuelve').count(); print('salir avisa al otro y no reaparece: OK')
print('ERRORES:', errores or 'ninguno')
