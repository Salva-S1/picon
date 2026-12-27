"""Jugadas simuladas de los 14 juegos, comunes a las dos pruebas."""
medidas, carpeta = [], [None]

def foto(p, n):
    # Se mide con las animaciones de entrada ya terminadas.
    p.evaluate("()=>Promise.race([Promise.all(document.getAnimations().filter(a=>a.effect.getComputedTiming().endTime<1600).map(a=>a.finished.catch(()=>0))),new Promise(r=>setTimeout(r,1500))])")
    r = p.evaluate("()=>{const m=document.querySelector('main');return [m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight]}")
    medidas.append((n, *r))
    if carpeta[0]: p.screenshot(path=str(carpeta[0] / f'{n}.png'))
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
