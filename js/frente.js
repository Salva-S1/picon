// ¡Al toque!, Penales y Yan ken po: frente a frente, jugada por jugada.
// Cada uno devuelve { pts:[anfitrión, invitado], uni, gana, det:[[a, texto, b, quién gana]] }. Los dos celulares calculan lo mismo.
const quienGana = ([a, b]) => a === b ? -1 : a > b ? 0 : 1;
// Botones con límite de tiempo: si no eliges, elige la suerte.
const conReloj = (el, ms, elige) => { const t0 = Date.now(), b = $('#ba', el), t = setTimeout(elige, ms); b?.animate([{ width: '100%' }, { width: '0%' }], { duration: ms, fill: 'forwards' }); return () => { clearTimeout(t); b?.getAnimations().forEach(a => a.pause()); return Date.now() - t0; }; };

const VIVOS = {
  async ya(x) {
    const { el, r } = x, cebos = ['¡YO!', '¡VA!', 'YA CASI', '¡AY!', 'TODAVÍA NO', 'YA PE', '¡YAPA!', '¡YAPE!', 'YA FUE', '¡LLA!', 'ESPERA'], col = ['c1', 'c2', 'c3', 'c4'], pts = [0, 0], suma = [0, 0], det = [];
    const plan = Array.from({ length: 5 }, () => ({ antes: r.entre(800, 1600), cebos: Array.from({ length: r.entre(1, 4) }, () => [r.uno(cebos), r.entre(550, 1250), r.uno(col)]), c: r.uno(col) }));
    for (let i = 0; i < 5; i++) {
      const R = plan[i]; el.innerHTML = `${rondas(5, i)}<button class="panel c0" id="p"><span>…</span></button><p class="nota" id="nota">Toca apenas salga «¡YA!».</p>`;
      const p = $('#p', el), nota = $('#nota', el), pon = (t, c) => { p.className = 'panel ' + c; p.firstChild.textContent = t; }; let hecho = false;
      const toque = ms => new Promise(ok => { const ini = performance.now(), t = setTimeout(() => { p.removeEventListener('pointerdown', f); ok(0); }, ms), f = e => { e.preventDefault(); clearTimeout(t); p.removeEventListener('pointerdown', f); ok(Math.max(1, Math.round(performance.now() - ini))); }; p.addEventListener('pointerdown', f); });
      await x.cambia('a' + i, 1); x.sigo();
      const suyo = x.recibe('t' + i); suyo.then(v => { if (!hecho && nota.isConnected) nota.textContent = v < 1000 ? `¡${x.otro.n} ya tocó!` : `${x.otro.n} cayó. No caigas tú.`; }).catch(() => {});
      let ms = 0, malo = await toque(R.antes);
      if (!malo) for (const [t, d, c] of R.cebos) { x.sigo(); pon(t, c); if (await toque(d)) { malo = 1; break; } }
      if (!malo) { x.sigo(); pon('¡YA!', R.c); await new Promise(requestAnimationFrame); ms = await toque(1500) || 1500; if (ms < 110) malo = 1; }
      x.sigo(); hecho = true; if (malo) ms = 1000; x.manda('t' + i, ms); pon(malo ? 'Caíste' : ms === 1500 ? 'Te dormiste' : ms + ' ms', malo || ms === 1500 ? 'mal' : 'bien'); nota.textContent = `Esperando a ${x.otro.n}…`;
      const v = lim(Math.trunc(+await suyo) || 1500, 1, 1500); x.sigo();
      const [a, b] = orden(x.rol, ms, v), g = a >= 1000 && b >= 1000 ? -1 : quienGana([-a, -b]), dice = n => n === 1500 ? 'Se durmió' : n === 1000 ? 'Cayó' : n + ' ms';
      if (g >= 0) pts[g]++; suma[0] += a; suma[1] += b; det.push([dice(a), `ronda ${i + 1}`, dice(b), g]);
      x.van(pts, g < 0 ? '' : g === x.rol ? 'bien' : 'mal'); if (g >= 0) golpe(p, g === x.rol ? '¡TUYA!' : azarDe(['¡LENTO!', '¡SE TE FUE!', '¡TARDE!']), { tam: 200, color: g === x.rol ? '#FFC62B' : '#FF7A6E' }); nota.innerHTML = `<b>${g < 0 ? 'Nadie se la lleva.' : g === x.rol ? '¡Ronda tuya!' : `Ronda para ${esc(x.otro.n)}.`}</b> ${esc(x.otro.n)}: ${dice(v)}`; await espera(2100); x.sigo();
    }
    return { pts, uni: 'Rondas ganadas', gana: pts[0] === pts[1] ? quienGana([-suma[0], -suma[1]]) : quienGana(pts), det };
  },
  async penal(x) {
    const { el } = x, pts = [0, 0], hist = []; let ojos = {}; x.oye('o', v => { ojos = v || {}; ojos.pinta = undefined; pintaOjos(); }); let pintaOjos = () => {};
    for (let k = 0; k < 20; k++) {
      if (k >= 10 && k % 2 === 0 && pts[0] !== pts[1]) break;
      const pateo = k % 2 === x.rol, tanda = Math.floor(k / 2); let z = -1, o = 1;
      el.innerHTML = `${tanda < 5 ? rondas(5, tanda) : '<p class="chivatazo">¡Muerte súbita!</p>'}<div class="barra"><i id="ba"></i></div>${pateo ? '' : `<div class="mesa" id="ve"></div>`}<div id="a">${arco()}</div><h2 id="tit">${pateo ? 'Pateas tú' : 'Tapas tú'}</h2>${pateo ? `<div class="tres">${['Izquierda', 'Centro', 'Derecha'].map((t, i) => `<button data-o="${i}">${t}</button>`).join('')}</div>` : ''}<p class="nota" id="nota">${pateo ? 'Con los botones cambias tu mirada: la está viendo ahorita. Para patear, toca el arco.' : 'Toca el arco para lanzarte.'}</p>`;
      const nota = $('#nota', el); let mira = -1;
      pintaOjos = () => { const v = ojos.k === k && [0, 1, 2].includes(ojos.o) ? ojos.o : 1; if (!pateo && $('#ve', el) && v !== mira) { mira = v; $('#ve', el).innerHTML = `${mascara(x.otro.m, ['izq', 'cen', 'der'][v], 'media')}<div class="bocadillo"><b>${esc(x.otro.n)}</b> mira ${LADOS[v]}.</div>`; } }; pintaOjos();
      const elegido = await new Promise(ok => {
        const para = conReloj(el, 12000, () => ok(Math.floor(Math.random() * 3)));
        $$('[data-z]', el).forEach(b => b.onclick = () => { para(); ok(+b.dataset.z); });
        const po = () => $$('[data-o]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.o === o)); po();
        $$('[data-o]', el).forEach(b => b.onclick = () => { o = +b.dataset.o; po(); x.manda('o', { k, o }); });
      });
      x.sigo(); z = elegido; $$('button', el).forEach(b => b.disabled = true); $(`[data-z="${z}"]`, el).setAttribute('aria-pressed', 'true'); nota.textContent = `Listo. Esperando a ${x.otro.n}…`;
      const suyo = lim(Math.trunc(+await x.cambia('p' + k, z)) || 0, 0, 2); x.sigo(); await espera(350); x.sigo();
      const [tiro, guante] = pateo ? [z, suyo] : [suyo, z], gol = tiro !== guante; if (gol) pts[k % 2]++; (hist[tanda] ??= [])[k % 2] = gol;
      $('#a', el).innerHTML = arco(tiro, guante); await espera(420); x.sigo(); const mia = pateo === gol; x.van(pts, mia ? 'bien' : 'mal'); golpe($('.arco', el), gol ? '¡GOOOL!' : '¡TAPADÓN!', { tam: 230, ms: 1200, color: mia ? '#FFC62B' : '#FF7A6E' }); if (mia) confeti(coloresDe(x.yo.m), 46, centro($('.arco', el))); else sacude($('.arco', el), 16); if (gol) vibra([60, 30, 140]);
      $('#tit', el).textContent = gol ? '¡Golazo!' : '¡Tapadón!'; nota.textContent = pateo ? (gol ? `${x.otro.n} se lanzó ${LADOS[guante]}.` : `${x.otro.n} te leyó la mente.`) : (gol ? `Pateó ${LADOS[tiro]}. Te floreó.` : 'Se la tapaste.'); if (!gol) navigator.vibrate?.(120); await espera(1900); x.sigo();
    }
    return { pts, uni: 'Goles', gana: quienGana(pts), det: hist.map(([a, b], i) => [a ? 'Gol' : 'Tapado', `penal ${i + 1}`, b ? 'Gol' : 'Tapado', a === b ? -1 : a ? 0 : 1]) };
  },
  async ykp(x) {
    const { el } = x, pts = [0, 0], det = [];
    for (let i = 0; i < 15 && Math.max(...pts) < 3; i++) {
      el.innerHTML = `<div class="choque agita"><div>${mascara(x.yo.m, 'normal')}<span id="ma">?</span></div><div>${mascara(x.otro.m, 'normal')}<span id="mb">?</span></div></div><h2 id="tit">Yan… ken…</h2><div class="barra"><i id="ba"></i></div><div class="tres">${MANOS.map((t, k) => `<button class="mano" data-k="${k}">${mano(k)}${t}</button>`).join('')}</div><p class="nota" id="nota">Elige antes de que se acabe el tiempo.</p>`;
      const m = await new Promise(ok => { const para = conReloj(el, 6000, () => ok(Math.floor(Math.random() * 3))); $$('[data-k]', el).forEach(b => b.onclick = () => { para(); ok(+b.dataset.k); }); });
      x.sigo(); $$('[data-k]', el).forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', +b.dataset.k === m); }); $('#ma', el).innerHTML = mano(m); $('#nota', el).textContent = `Esperando a ${x.otro.n}…`;
      const s = lim(Math.trunc(+await x.cambia('y' + i, m)) || 0, 0, 2); x.sigo();
      const [a, b] = orden(x.rol, m, s), g = a === b ? -1 : (a - b + 3) % 3 === 1 ? 0 : 1; if (g >= 0) { pts[g]++; det.push([MANOS[a], 'contra', MANOS[b], g]); }
      $('#mb', el).innerHTML = mano(s); $('#tit', el).textContent = g < 0 ? '¡Po! Iguales' : g === x.rol ? '¡Po! Es tuya' : `¡Po! Para ${x.otro.n}`; $('.choque', el).className = 'choque'; x.van(pts, g < 0 ? '' : g === x.rol ? 'bien' : 'mal'); salta($('#ma', el)); salta($('#mb', el)); if (g >= 0) { const c = $(g === x.rol ? '#mb' : '#ma', el), q = $(g === x.rol ? '#ma' : '#mb', el), dx = centro(c)[0] - centro(q)[0]; anima(q, [{ translate: '0 0' }, { translate: `${-dx * .22}px 0`, rotate: `${dx > 0 ? -18 : 18}deg`, offset: .22 }, { translate: `${dx * .78}px 0`, rotate: `${dx > 0 ? 24 : -24}deg`, scale: '1.35 1.2', offset: .4 }, { translate: `${dx * .78}px 0`, rotate: `${dx > 0 ? 24 : -24}deg`, scale: '1.35 1.2', offset: .56 }, { translate: '0 0' }], { duration: 520, easing: 'linear' }); setTimeout(() => { if (!c.isConnected) return; golpe(c, azarDe(['¡ZAS!', '¡PUM!', '¡TOMA!']), { tam: 180, fuerza: .95 }); aplasta(c, 520); dolor(c.previousElementSibling, (g === x.rol ? x.otro : x.yo).m, 900); sacude(c.previousElementSibling, 16); vibra(g === x.rol ? [30, 20, 60] : [90, 30, 90]); }, 190); } $('#nota', el).textContent = `${MANOS[m]} contra ${MANOS[s].toLowerCase()}.`; await espera(1900); x.sigo();
    }
    return { pts, uni: 'Puntos', gana: quienGana(pts), det };
  },
};
