// Otros seis: Zapateo, Que llueva plata, La alcancía y La bodega los juega cada uno por su lado; Cuadritos y ¿Dónde te vi? son frente a frente.
// Deslizar el dedo: llama una vez por gesto (o seguido, si se deja el dedo puesto) con [1,0], [-1,0], [0,1] o [0,-1]. También sirven las flechas.
function desliza(el, f, { lejos = 22 } = {}) {
  let de = null; el.style.touchAction = 'none'; el.addEventListener('pointerdown', e => { de = [e.clientX, e.clientY]; }); ['pointerup', 'pointercancel'].forEach(q => el.addEventListener(q, () => { de = null; }));
  el.addEventListener('pointermove', e => { if (!de) return; const x = e.clientX - de[0], y = e.clientY - de[1]; if (Math.max(Math.abs(x), Math.abs(y)) < lejos) return; de = null; f(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]); });
  const tecla = e => { if (!el.isConnected) return removeEventListener('keydown', tecla); const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d) f(d); }; addEventListener('keydown', tecla);
}
const baraReloj = (el, ms) => $('#ba', el).animate([{ width: '100%' }, { width: '0%' }], { duration: ms, fill: 'forwards' });

const PLATA = [
  `<circle cx="50" cy="50" r="40" fill="#C9CED6" ${TINTA_C}/><circle cx="50" cy="50" r="28" fill="#E4E8ED"/><path d="M42 38l12-8v40" fill="none" stroke="#1A1210" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  `<circle cx="50" cy="50" r="42" fill="#C9CED6" ${TINTA_C}/><circle cx="50" cy="50" r="29" fill="#FFC62B" stroke="#1A1210" stroke-width="3"/><path d="M62 34H44l-2 14q18-4 19 9-1 13-20 9" fill="none" stroke="#1A1210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
  `<path d="M4 26h92v48H4z" fill="#7FCB95" ${TINTA_C}/><circle cx="50" cy="50" r="17" fill="#CFEFD8" stroke="#1A1210" stroke-width="3"/><path d="M42 43l5-3v20M55 41q8 0 8 9t-8 9-8-9 8-9z" fill="none" stroke="#1A1210" stroke-width="4"/><path d="M13 36h12M75 64h12" stroke="#1A1210" stroke-width="4"/>`,
  `<path d="M18 6h64v88l-10-7-11 7-11-7-11 7-11-7-10 7z" fill="#FFFDF6" ${TINTA_C}/><path d="M56 16L34 50h14l-6 26 26-36H53z" fill="#E5322D" stroke="#1A1210" stroke-width="3" stroke-linejoin="round"/>`,
];
const VALEN = [1, 5, 10, -10];
// La bodega: seis cosas que se distinguen por el color y también por la forma.
const PRODUCTOS = [
  [`<path d="M40 6h20v18q14 8 14 24v38q0 8-8 8H34q-8 0-8-8V48q0-16 14-24z" fill="#FFD21F" ${TINTA_C}/><path d="M38 4h24v11H38z" fill="#1557D0" ${TINTA_C}/><path d="M27 52h46v20H27z" fill="#1557D0"/>`, '#FFD21F'],
  [`<path d="M10 22h80v56H10z" fill="#6B3A1E" ${TINTA_C}/><path d="M10 50h38M29 22v56" stroke="#3E1F0E" stroke-width="4"/><path d="M46 18h48v64H46l6-8-6-8 6-8-6-8 6-8-6-8 6-8z" fill="#FF7A1A" ${TINTA_C}/>`, '#FF7A1A'],
  [`<path d="M18 10l8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6-4 40 4 40-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5 4-40z" fill="#E5322D" ${TINTA_C}/><ellipse cx="50" cy="52" rx="20" ry="15" fill="#FFE36B" stroke="#1A1210" stroke-width="4"/>`, '#E5322D'],
  [`<path d="M50 14q32 0 38 60H12q6-60 38-60z" fill="#3DBE5B" ${TINTA_C}/><path d="M6 74h88v12H6z" fill="#F4F1E6" ${TINTA_C}/><path d="M34 34q-8 10-10 24" fill="none" stroke="#C6F5CF" stroke-width="7" stroke-linecap="round"/>`, '#3DBE5B'],
  [`<path d="M66 4L56 34" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M20 22h60l-8 72H28z" fill="#E9DDF5" ${TINTA_C}/><path d="M23 38h54l-6 53H29z" fill="#8E2AA8"/><path d="M34 48l3 30" stroke="#D9A2E8" stroke-width="6" stroke-linecap="round"/>`, '#8E2AA8'],
  [`<path d="M50 8q30 26 30 52 0 32-30 32T20 60Q20 34 50 8z" fill="#FFF8EA" ${TINTA_C}/><path d="M36 40q-6 12-4 24" fill="none" stroke="#E8D5B0" stroke-width="7" stroke-linecap="round"/>`, '#FFF8EA'],
];

const ESQUINA = [
  {
    id: 'zapateo', nom: 'Zapateo', tipo: 'duelo', nuevo: true, lema: 'Pisa bien o quedas en ridículo.',
    reglas: ['Toca siempre la loseta roja de más abajo.', 'Si pisas donde no es, te tropiezas y pierdes un ratito.', 'Tienes 30 segundos desde el primer paso. Vale con dos dedos.'],
    icono: '<rect x="4" y="4" width="17" height="26" rx="3"/><rect x="24" y="34" width="17" height="26" rx="3" fill="var(--rojo)"/><rect x="44" y="4" width="17" height="26" rx="3" fill="var(--rojo)"/><rect x="4" y="34" width="17" height="26" rx="3" opacity=".35"/><rect x="24" y="4" width="17" height="26" rx="3" opacity=".35"/><rect x="44" y="34" width="17" height="26" rx="3" opacity=".35"/>',
    hacer(el, r, fin) {
      const W = 300, H = 400, A = 80, DURA = 30, P = []; for (let i = 0; i < 700; i++) { let k = r.entre(0, 3); if (k === P[i - 1] && k === P[i - 2]) k = (k + r.entre(1, 3)) % 4; P.push(k); }
      let n = 0, mal = 0, t = 0, cam = 0, freno = 0, malo = -1, corre = false, fuera = false;
      el.innerHTML = '<div class="barra"><i id="ba"></i></div><p class="cifra" id="n">0</p><canvas class="campo" aria-label="Losetas: toca la roja de más abajo"></canvas><p class="nota" id="nota">Empieza cuando pises la primera.</p>';
      const [z, c] = lienzoDe(el, W, H); z.juego = () => ({ col: P[n], fuera, freno });
      z.addEventListener('pointerdown', e => {
        e.preventDefault(); if (fuera || freno > 0) return; const q = z.getBoundingClientRect(), k = lim(Math.floor((e.clientX - q.left) / q.width * 4), 0, 3);
        if (k === P[n]) { if (!corre) { corre = true; baraReloj(el, DURA * 1000); $('#nota', el).textContent = 'Sin mirar los pies.'; } n++; $('#n', el).textContent = n; avance(n, 'bien'); vibra(8); if (n % 25 === 0) { salta($('#n', el)); golpe(z, azarDe(['¡ESO!', '¡OLÉ!', '¡ZAPATEA!']), { tam: 150, ms: 480, fuerza: 0 }); } return; }
        if (!corre) return; mal++; freno = .7; malo = k; golpe(z, '¡TROPEZÓN!', { tam: 190, ms: 560, color: '#FF7A6E', fuerza: .5 }); vibra(140); avance(n, 'mal');
      });
      const huella = (x, y, lado) => { c.save(); c.translate(x, y); c.rotate(lado * .16); c.scale(lado, 1); c.fillStyle = '#FFF6E0'; c.beginPath(); c.ellipse(0, -9, 11, 17, .1, 0, 7); c.fill(); c.beginPath(); c.ellipse(1, 20, 8, 9, 0, 0, 7); c.fill(); c.restore(); };
      bucle(z, dt => {
        if (corre) t += dt; freno = Math.max(0, freno - dt); cam += (n - cam) * Math.min(1, dt * 20);
        rr(c, 0, 0, W, H, 0, '#F1E3C6'); for (let i = Math.max(0, Math.floor(cam) - 2); i < cam + 5; i++) { const y = H - (i - cam + 2) * A, x = P[i] * 75; rr(c, x + 3, y + 3, 69, A - 6, 9, i < n ? '#CBB998' : i === n ? '#E5322D' : '#B5413C'); huella(x + 37, y + 40, i % 2 ? 1 : -1); if (i === n && freno > 0) rr(c, malo * 75 + 3, y + 3, 69, A - 6, 9, '#1A1210'); }
        c.strokeStyle = '#1A121033'; c.lineWidth = 2; c.beginPath(); for (let k = 1; k < 4; k++) { c.moveTo(k * 75, 0); c.lineTo(k * 75, H); } for (let k = 0; k < 7; k++) { const y = H - k * A + (cam % 1) * A; c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
        if (t >= DURA) { fuera = true; $('#nota', el).textContent = `${n} pasos y ${mal} ${mal === 1 ? 'tropezón' : 'tropezones'}.`; golpe(z, '¡QUÉ ZAPATEO!', { tam: 240 }); vibra([40, 30, 120]); botonSeguir(el, () => fin([n, Math.min(mal, 700)])); return false; }
      });
    },
    vale: d => enteros(d, 2, 0, 700),
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'Pasos', desempate: [-a[1], -b[1]], detalle: fila(a[1], 'tropezones', b[1]) }; },
  },
  {
    id: 'plata', nom: 'Que llueva plata', tipo: 'duelo', nuevo: true, lema: 'Chapa todo, menos el recibo de luz.',
    reglas: ['Arrastra el dedo para mover tu canasta.', 'Las monedas valen 1 y 5; los billetes, 10.', 'Si te cae el recibo de luz, pierdes 10. Son 45 segundos.'],
    icono: '<path d="M8 38h48l-6 22H14z"/><circle cx="20" cy="20" r="9" fill="var(--rojo)"/><circle cx="42" cy="12" r="8"/><path d="M32 24h20v11H32z" fill="var(--rojo)"/><path d="M8 38h48" stroke="var(--papel)" stroke-width="4"/>',
    hacer(el, r, fin) {
      const W = 300, H = 400, DURA = 45, plan = [], fotos = PLATA.map((d, i) => retrata('plata' + i, d, '-4 -4 108 108', 120, 120)); retrato(S.yo.m);
      for (let t = .4; t < DURA - 2.2; t += Math.max(.27, .72 - t * .011) * (.7 + r() * .6)) { const u = r(), k = u < .44 ? 0 : u < .64 ? 1 : u < .74 ? 2 : 3; plan.push({ t, k, x: r.entre(30, 270), v: (k === 1 ? 190 : k === 2 ? 120 : 150) + t * 2.6 + r.entre(0, 30), o: k > 1 ? r.entre(14, 34) : 0, f: r() * 6 }); }
      let t = 0, i = 0, vivos = [], bx = 150, meta = 150, fuera = false; const n = [0, 0, 0, 0], total = () => n.reduce((s, q, k) => s + q * VALEN[k], 0);
      el.innerHTML = '<div class="barra"><i id="ba"></i></div><p class="cifra" id="n">S/ 0</p><canvas class="campo" aria-label="Arrastra el dedo para mover la canasta"></canvas><p class="nota" id="nota">Arrastra el dedo a los lados.</p>'; baraReloj(el, DURA * 1000);
      const [z, c] = lienzoDe(el, W, H), va = e => { const q = z.getBoundingClientRect(); meta = lim((e.clientX - q.left) / q.width * W, 34, W - 34); }; let dedo = false; el.style.touchAction = 'none';
      el.addEventListener('pointerdown', e => { dedo = true; va(e); }); el.addEventListener('pointermove', e => dedo && va(e)); ['pointerup', 'pointercancel'].forEach(q => el.addEventListener(q, () => { dedo = false; })); z.juego = () => ({ vivos, bx, fuera });
      const cae = o => { n[o.k]++; const mal = o.k === 3; $('#n', el).textContent = `S/ ${total()}`; avance(total(), mal ? 'mal' : 'bien'); mal ? sacude($('#n', el), 12) : salta($('#n', el)); vibra(mal ? [120, 40, 60] : 12); if (o.k > 1) golpe(z, mal ? azarDe(['¡EL RECIBO!', '¡A PAGAR!', '¡SE VENCÍA HOY!']) : '¡BILLETE!', { tam: 170, ms: 520, color: mal ? '#FF7A6E' : '#FFC62B', fuerza: mal ? .4 : 0 }); };
      bucle(z, dt => {
        t += dt; while (plan[i] && plan[i].t <= t) vivos.push({ ...plan[i++] }); bx += (meta - bx) * Math.min(1, dt * 24);
        rr(c, 0, 0, W, H, 0, '#BFE6FF'); c.fillStyle = '#E8A15C'; c.fillRect(0, 250, 90, 150); c.fillStyle = '#D9607A'; c.fillRect(90, 215, 100, 185); c.fillStyle = '#5DB59A'; c.fillRect(190, 265, 110, 135); c.fillStyle = '#FFF3C4'; for (const [x, y] of [[18, 275], [54, 275], [18, 315], [54, 315], [108, 240], [150, 240], [108, 285], [150, 285], [210, 290], [258, 290]]) c.fillRect(x, y, 20, 24); rr(c, 0, 386, W, 14, 0, '#3B3743');
        vivos = vivos.filter(o => { const s = t - o.t; o.b = -24 + o.v * s; o.a = lim(o.x + Math.sin(s * 3 + o.f) * o.o, 22, W - 22); if (!o.ya && o.b > 304 && o.b < 332 && Math.abs(o.a - bx) < 41) { cae(o); return false; } c.save(); c.translate(o.a, o.b); c.rotate(o.o ? Math.sin(s * 3 + o.f) * .3 : 0); enMedio(c, fotos[o.k], 0, 0, [32, 38, 54, 46][o.k]); c.restore(); return o.b < H + 30; });
        enMedio(c, retrato(S.yo.m), bx, 364, 50, 57); c.fillStyle = '#B9793F'; c.strokeStyle = '#1A1210'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx - 38, 312); c.lineTo(bx + 38, 312); c.lineTo(bx + 28, 342); c.lineTo(bx - 28, 342); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#8A5429'; c.beginPath(); c.moveTo(bx - 32, 325); c.lineTo(bx + 32, 325); c.stroke();
        if (t >= DURA) { fuera = true; $('#nota', el).textContent = `${n[0] + n[1]} monedas, ${n[2]} ${n[2] === 1 ? 'billete' : 'billetes'} y ${n[3]} ${n[3] === 1 ? 'recibo' : 'recibos'}.`; golpe(z, '¡ESCAMPÓ!', { tam: 230 }); botonSeguir(el, () => fin(n)); return false; }
      });
    },
    vale: d => enteros(d, 4, 0, 200),
    cuenta(P) { const [a, b] = P.d; return { pts: [a, b].map(d => d.reduce((s, q, k) => s + q * VALEN[k], 0)), ver: v => `S/ ${v}`, uni: 'Plata', detalle: fila(a[0] + a[1], 'monedas', b[0] + b[1]) + fila(a[2], 'billetes', b[2]) + fila(a[3], 'recibos de luz', b[3]) }; },
  },
  {
    id: 'alcancia', nom: 'La alcancía', tipo: 'duelo', nuevo: true, lema: 'Junta dos iguales y se vuelven una más grande.',
    reglas: ['Desliza el dedo y todas las monedas se van para ese lado.', 'Dos iguales que chocan se juntan y valen el doble.', 'Suma lo que juntas en 75 segundos. Si se llena, ahí quedas.'],
    icono: '<path d="M10 34q0-16 22-16 8 0 13 3l8-5v10q5 4 6 9h3v10h-6l-6 7v8H40v-5H26v5H16v-9q-6-6-6-17z"/><path d="M26 6h14v9H26z" fill="var(--rojo)"/><circle cx="46" cy="32" r="3" fill="var(--papel)"/><path d="M24 25h14" stroke="var(--papel)" stroke-width="4" stroke-linecap="round"/>',
    hacer(el, r, fin) {
      const DURA = 75000, salen = Array.from({ length: 1500 }, () => [r(), r() < .88 ? 2 : 4]); let T = Array(16).fill(null), k = 0, puntos = 0, mayor = 0, ini = 0, fuera = false, reloj;
      el.innerHTML = `<div class="barra"><i id="ba"></i></div><p class="cifra" id="n">0</p><div class="alcancia">${'<i></i>'.repeat(16)}</div><p class="nota" id="nota">Desliza el dedo para cualquier lado.</p>`; const caja = $('.alcancia', el);
      const sitio = f => { f.e.style.translate = `${f.i % 4 * 100}% ${Math.floor(f.i / 4) * 100}%`; }, viste = f => { f.e.className = 'v' + Math.min(f.v, 2048); f.e.firstChild.textContent = f.v; };
      const nace = () => { const l = T.map((f, i) => f ? -1 : i).filter(i => i >= 0), [u, v] = salen[k++ % 1500], f = { v, i: l[Math.floor(u * l.length)], e: document.createElement('b') }; f.e.innerHTML = '<span></span>'; T[f.i] = f; viste(f); sitio(f); caja.append(f.e); anima(f.e.firstChild, [{ scale: 0 }, { scale: 1.12 }, { scale: 1 }], { duration: 170 }); mayor = Math.max(mayor, v); };
      const acaba = lleno => { if (fuera) return; fuera = true; clearInterval(reloj); $('#ba', el).getAnimations().forEach(a => a.pause()); $('#nota', el).textContent = `Tu moneda más grande: ${mayor}.`; golpe(caja, lleno ? '¡SE LLENÓ!' : '¡A ROMPERLA!', { tam: 240, color: lleno ? '#FF7A6E' : '#FFC62B' }); vibra([60, 40, 120]); botonSeguir(el, () => fin([puntos, mayor])); };
      const mueve = ([dx, dy]) => {
        if (fuera) return; const N = Array(16).fill(null), fuerte = []; let hubo = false, gano = 0;
        for (let l = 0; l < 4; l++) {
          const ids = [0, 1, 2, 3].map(q => { const p = dx > 0 || dy > 0 ? 3 - q : q; return dx ? l * 4 + p : p * 4 + l; }), sale = []; let junta = false;
          for (const f of ids.map(i => T[i]).filter(Boolean)) { const u = sale.at(-1); if (u && !junta && u.v === f.v) { u.v *= 2; gano += u.v; f.i = ids[sale.length - 1]; fuerte.push([u, f]); junta = true; hubo = true; } else { sale.push(f); junta = false; } }
          sale.forEach((f, q) => { if (f.i !== ids[q]) hubo = true; f.i = ids[q]; N[ids[q]] = f; });
        }
        if (!hubo) return; if (!ini) { ini = performance.now(); baraReloj(el, DURA); reloj = setInterval(() => { if (!el.isConnected) return clearInterval(reloj); if (performance.now() - ini > DURA) acaba(); }, 100); $('#nota', el).textContent = 'Las grandes, en una esquina.'; }
        T = N; T.forEach(f => f && sitio(f)); fuerte.forEach(([u, f]) => { sitio(f); setTimeout(() => { f.e.remove(); viste(u); salta(u.e.firstChild); }, 95); });
        if (gano) { puntos += gano; $('#n', el).textContent = puntos; avance(puntos, 'bien'); vibra(12); const m = Math.max(...fuerte.map(q => q[0].v)); if (m > mayor) { mayor = m; if (m >= 64) golpe(caja, `¡${m}!`, { tam: 170, ms: 560, fuerza: 0 }); } }
        nace(); if (!T.includes(null) && !T.some((f, i) => i % 4 < 3 && T[i + 1].v === f.v || i < 12 && T[i + 4].v === f.v)) acaba(true);
      };
      desliza(el, mueve); nace(); nace(); caja.juego = () => ({ fuera });
    },
    vale: d => enteros(d, 2, 0, 90000),
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'Puntos', desempate: [a[1], b[1]], detalle: fila(a[1], 'la moneda más grande', b[1]) }; },
  },
  {
    id: 'bodega', nom: 'La bodega', tipo: 'duelo', nuevo: true, lema: 'Ordena el mostrador: tres iguales y se venden.',
    reglas: ['Arrastra una cosa hacia el costado para cambiarla con la de al lado.', 'Si juntas 3 o más iguales, se venden y caen otras.', 'Si se juntan más al caer, valen el doble, el triple… Son 60 segundos.'],
    icono: '<path d="M4 8h56v10q0 7-7 7t-7-7q0 7-7 7t-7-7q0 7-7 7t-7-7q0 7-7 7t-7-7z" fill="var(--rojo)"/><path d="M8 28h48v32H8z"/><circle cx="20" cy="44" r="6" fill="var(--papel)"/><circle cx="32" cy="44" r="6" fill="var(--papel)"/><circle cx="44" cy="44" r="6" fill="var(--papel)"/>',
    hacer(el, r, fin) {
      const CO = 7, FI = 8, A = 43, W = CO * A, H = FI * A, DURA = 60, fotos = PRODUCTOS.map(([d], i) => retrata('prod' + i, d, '-4 -4 108 108', 100, 100)), colas = Array.from({ length: CO }, () => Array.from({ length: 400 }, () => r.entre(0, 5))), van = Array(CO).fill(0), hay = (x, y) => x >= 0 && y >= 0 && x < CO && y < FI;
      let T, fase = 'quieto', f = 0, v = 0, t = 0, corre = false, fuera = false, puntos = 0, cadena = 0, mejor = 0, borran = [], toca = null, sel = null, luego = null, ocio = 0, gotas = [], pista1 = null;
      const lineas = () => { const l = []; for (const [n, m, g] of [[CO, FI, (a, b) => [a, b]], [FI, CO, (a, b) => [b, a]]]) for (let b = 0; b < m; b++) for (let a = 0, i = 1; i <= n; i++) { const [x, y] = g(a, b), [q, w] = g(i, b); if (i < n && T[q][w].k === T[x][y].k) continue; if (i - a > 2) l.push(Array.from({ length: i - a }, (_, s) => g(a + s, b))); a = i; } return l; };
      const cruza = (x, y, a, b) => { [T[x][y], T[a][b]] = [T[a][b], T[x][y]]; }, jugada = () => { for (let x = 0; x < CO; x++) for (let y = 0; y < FI; y++) for (const [a, b] of [[1, 0], [0, 1]]) if (hay(x + a, y + b)) { cruza(x, y, x + a, y + b); const si = lineas().length; cruza(x, y, x + a, y + b); if (si) return [x, y, a, b]; } return null; };
      const pieza = k => ({ k, ox: 0, oy: 0 }); do { T = Array.from({ length: CO }, () => []); for (let x = 0; x < CO; x++) for (let y = 0; y < FI; y++) { let k; do k = r.entre(0, 5); while (T[x - 1]?.[y].k === k && T[x - 2]?.[y].k === k || T[x][y - 1]?.k === k && T[x][y - 2]?.k === k); T[x][y] = pieza(k); } } while (!jugada());
      el.innerHTML = '<div class="barra"><i id="ba"></i></div><p class="cifra" id="n">0</p><canvas class="campo" aria-label="Mostrador de la bodega"></canvas><p class="nota" id="nota">Empieza con tu primera jugada.</p>'; const [z, c] = lienzoDe(el, W, H);
      const jala = (x, y, a, b) => { if (fuera || t >= DURA || !hay(x, y) || !hay(x + a, y + b)) return; if (fase !== 'quieto') { luego = [x, y, a, b, performance.now()]; return; } sel = null; ocio = 0; pista1 = null; cruza(x, y, x + a, y + b); Object.assign(T[x + a][y + b], { ox: -a, oy: -b }); Object.assign(T[x][y], { ox: a, oy: b }); fase = 'cambia'; f = 0; toca = [x, y, a, b]; cadena = 0; };
      const borra = l => {
        if (!corre) { corre = true; baraReloj(el, DURA * 1000); $('#nota', el).textContent = 'Mientras más caigan juntas, mejor.'; } cadena++; mejor = Math.max(mejor, cadena); borran = [...new Set(l.flat().map(([x, y]) => x * 10 + y))].map(q => [Math.floor(q / 10), q % 10]); const largo = Math.max(...l.map(q => q.length)), gano = l.reduce((s, q) => s + 10 * q.length + 20 * (q.length - 3), 0) * cadena; puntos += gano;
        $('#n', el).textContent = puntos; salta($('#n', el)); avance(puntos, 'bien'); borran.forEach(([x, y]) => { for (let q = 0; q < 4; q++) gotas.push({ x: (x + .5) * A, y: (y + .5) * A, vx: (Math.random() - .5) * 200, vy: -Math.random() * 160, v: .4, color: PRODUCTOS[T[x][y].k][1] }); }); vibra(cadena > 1 ? [20, 20, 50] : 18); if (cadena > 1 || largo > 3) golpe(z, cadena > 1 ? `¡X${cadena}! +${gano}` : `+${gano}`, { tam: 150 + cadena * 12, ms: 520, fuerza: 0 }); fase = 'borra'; f = 0;
      };
      const caen = () => { for (let x = 0; x < CO; x++) { const quedan = T[x].filter((_, y) => !borran.some(([a, b]) => a === x && b === y)).map(p => ({ p, y: T[x].indexOf(p) })), faltan = FI - quedan.length, N = []; for (let y = 0; y < faltan; y++) N.push(Object.assign(pieza(colas[x][van[x]++ % 400]), { oy: -faltan })); quedan.forEach(({ p, y }) => { p.oy = y - N.length; N.push(p); }); T[x] = N; } borran = []; fase = 'cae'; v = 0; };
      const mezcla = () => { const l = T.flat().map(p => p.k); do { const b = r.baraja(l); T.forEach((col, x) => col.forEach((p, y) => { p.k = b[x * FI + y]; })); } while (lineas().length || !jugada()); golpe(z, '¡TODO DE NUEVO!', { tam: 200, ms: 600 }); };
      const celda = e => { const q = z.getBoundingClientRect(); return [Math.floor((e.clientX - q.left) / q.width * CO), Math.floor((e.clientY - q.top) / q.height * FI), e.clientX, e.clientY, q.width / CO]; }; let de = null;
      z.addEventListener('pointerdown', e => { e.preventDefault(); const q = celda(e); if (sel && Math.abs(sel[0] - q[0]) + Math.abs(sel[1] - q[1]) === 1) { jala(sel[0], sel[1], q[0] - sel[0], q[1] - sel[1]); sel = de = null; return; } de = q; sel = [q[0], q[1]]; }); el.addEventListener('pointermove', e => { if (!de) return; const x = e.clientX - de[2], y = e.clientY - de[3]; if (Math.max(Math.abs(x), Math.abs(y)) < de[4] * .4) return; const [a, b] = de; de = sel = null; Math.abs(x) > Math.abs(y) ? jala(a, b, Math.sign(x), 0) : jala(a, b, 0, Math.sign(y)); }); ['pointerup', 'pointercancel'].forEach(q => el.addEventListener(q, () => { de = null; })); el.style.touchAction = 'none';
      z.juego = () => ({ fase, fuera, jugada, CO, FI });
      bucle(z, dt => {
        if (corre) t += dt; f += dt; ocio += dt; const todas = T.flat();
        if (fase === 'cambia' || fase === 'vuelve') { const [x, y, a, b] = toca, s = Math.max(0, 1 - f / .13); Object.assign(T[x + a][y + b], { ox: -a * s, oy: -b * s }); Object.assign(T[x][y], { ox: a * s, oy: b * s }); if (!s) { const l = fase === 'cambia' ? lineas() : []; if (l.length) borra(l); else if (fase === 'cambia') { cruza(x, y, x + a, y + b); fase = 'vuelve'; f = 0; vibra(40); } else fase = 'quieto'; } }
        else if (fase === 'borra' && f > .17) caen();
        else if (fase === 'cae') { v += dt * 46; let falta = false; todas.forEach(p => { if (p.oy < 0) { p.oy = Math.min(0, p.oy + v * dt); if (p.oy < 0) falta = true; } }); if (!falta) { const l = lineas(); if (l.length) borra(l); else { if (!jugada()) mezcla(); fase = 'quieto'; ocio = 0; } } }
        if (fase === 'quieto' && luego) { const q = luego; luego = null; if (performance.now() - q[4] < 700) jala(...q.slice(0, 4)); } if (fase === 'quieto' && ocio > 5 && !pista1) pista1 = jugada();
        rr(c, 0, 0, W, H, 0, '#24344F'); c.fillStyle = '#2E4263'; for (let x = 0; x < CO; x++) for (let y = 0; y < FI; y++) if ((x + y) % 2) c.fillRect(x * A, y * A, A, A); if (sel) rr(c, sel[0] * A + 1, sel[1] * A + 1, A - 2, A - 2, 8, '#FFC62B');
        T.forEach((col, x) => col.forEach((p, y) => { const va = fase === 'borra' && borran.some(([a, b]) => a === x && b === y), g = pista1 && fase === 'quieto' && pista1[0] === x && pista1[1] === y ? Math.sin(performance.now() / 70) * 2.5 : 0; enMedio(c, fotos[p.k], (x + p.ox + .5) * A + g, (y + p.oy + .5) * A, 37 * (va ? Math.max(0, 1 - f / .17) : 1)); }));
        gotas = gotas.filter(o => { o.vy += 500 * dt; o.x += o.vx * dt; o.y += o.vy * dt; bola(c, o.x, o.y, 3, o.color); return (o.v -= dt) > 0; });
        if (t >= DURA && fase === 'quieto') { fuera = true; $('#nota', el).textContent = `Tu mejor cadena: ${mejor}.`; golpe(z, '¡CERRÓ LA BODEGA!', { tam: 250 }); vibra([60, 40, 120]); botonSeguir(el, () => fin([puntos, Math.min(mejor, 99)])); return false; }
      });
    },
    vale: d => enteros(d, 2, 0, 90000),
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'Puntos', desempate: [a[1], b[1]], detalle: fila(a[1], 'la mejor cadena', b[1]) }; },
  },
  { id: 'cuadros', nom: 'Cuadritos', tipo: 'vivo', nuevo: true, lema: 'El del cuaderno, cuando el profe no miraba.',
    reglas: ['Por turnos, cada uno pone una rayita. Arrastra el dedo para apuntar y suelta para ponerla.', 'Si cierras el cuarto lado, el cuadrito es tuyo y juegas otra vez.', 'Son 15 cuadritos: gana el que llega a 8. Tienen 15 segundos por rayita.'],
    icono: '<path d="M10 10h22v22H10z" fill="var(--rojo)"/><path d="M10 10h44v22M10 10v44h22M32 10v44M10 32h44" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="10" cy="10" r="5"/><circle cx="32" cy="10" r="5"/><circle cx="54" cy="10" r="5"/><circle cx="10" cy="32" r="5"/><circle cx="32" cy="32" r="5"/><circle cx="54" cy="32" r="5"/><circle cx="10" cy="54" r="5"/><circle cx="32" cy="54" r="5"/><circle cx="54" cy="54" r="5"/>' },
  { id: 'pares', nom: '¿Dónde te vi?', tipo: 'vivo', nuevo: true, lema: 'Veinte cartas, diez parejas y tu mala memoria.',
    reglas: ['Por turnos, cada uno voltea dos cartas. Los dos las ven.', 'Si son iguales, te las llevas y sigues tú.', 'Gana el que junta más parejas. Tienen 12 segundos por carta.'],
    icono: '<rect x="5" y="10" width="26" height="40" rx="4"/><rect x="34" y="14" width="26" height="40" rx="4" fill="var(--rojo)"/><circle cx="18" cy="30" r="7" fill="var(--papel)"/><circle cx="47" cy="34" r="7" fill="var(--papel)"/>' },
];
JUEGOS.push(...ESQUINA); ESQUINA.forEach(j => { JUEGO[j.id] = j; }); FINOS.push('zapateo', 'plata', 'alcancia', 'bodega');
Object.assign(EMPIEZA, { plata: '0' }); Object.assign(UNI, { cuadros: 'Cuadritos', pares: 'Parejas' });
{ const pon = (n, ...l) => CATEGORIAS.find(c => c[0] === n)[1].unshift(...l); pon('Reflejos', 'zapateo', 'plata'); pon('Vicio', 'bodega', 'alcancia'); pon('Coco', 'pares'); }

// Cuadritos: 5 de ancho por 3 de alto. Las rayas 0–19 son echadas (de arriba a abajo) y las 20–37, paradas.
const ladosDe = b => { const x = b % 5, y = Math.floor(b / 5); return [y * 5 + x, y * 5 + 5 + x, 20 + y * 6 + x, 21 + y * 6 + x]; };
const cuadrosDe = l => Array.from({ length: 15 }, (_, b) => b).filter(b => ladosDe(b).includes(l));
const rayaDe = l => l < 20 ? [l % 5, Math.floor(l / 5), l % 5 + 1, Math.floor(l / 5)] : [(l - 20) % 6, Math.floor((l - 20) / 6), (l - 20) % 6, Math.floor((l - 20) / 6) + 1];
// ¿Dónde te vi?: las cartas y quién empieza salen de la semilla.
const mazo = r => { const l = r.baraja(enPie()).slice(0, 10); return { cartas: r.baraja([...l, ...l]), q: r.entre(0, 1) }; };

Object.assign(VIVOS, {
  async cuadros(x) {
    const { el, rol } = x, T = Array(38).fill(-1), pts = [0, 0], mejor = [0, 0], U = 60, q0 = q => q === rol ? x.yo : x.otro; let q = x.r.entre(0, 1), n = 0, seguidos = 0;
    el.innerHTML = `<h2 id="tit"></h2><div class="barra"><i id="ba"></i></div><svg class="cuadros" viewBox="-14 -14 328 208" role="img" aria-label="Quince cuadritos">${Array.from({ length: 15 }, (_, b) => `<g data-b="${b}"></g>`).join('')}${T.map((_, l) => { const [a, b, c, d] = rayaDe(l); return `<path data-l="${l}" d="M${a * U} ${b * U}L${c * U} ${d * U}"/>`; }).join('')}${Array.from({ length: 24 }, (_, k) => `<circle cx="${k % 6 * U}" cy="${Math.floor(k / 6) * U}" r="6"/>`).join('')}</svg><p class="nota" id="nota">Arrastra el dedo para apuntar y suelta para ponerla.</p>`;
    const z = $('.cuadros', el), ls = $$('[data-l]', z), libres = () => T.map((_, l) => l).filter(l => T[l] < 0); z.libres = libres;
    const cerca = e => { const c = z.getBoundingClientRect(), a = ((e.clientX - c.left) / c.width * 328 - 14) / U, b = ((e.clientY - c.top) / c.height * 208 - 14) / U; let l = -1, m = .46; for (const k of libres()) { const [x0, y0, x1, y1] = rayaDe(k), d = Math.hypot(a - lim(a, x0, x1), b - lim(b, y0, y1)); if (d < m) { m = d; l = k; } } return l; };
    while (Math.max(...pts) < 8 && T.includes(-1)) {
      const mio = q === rol; let l; $('#tit', el).textContent = mio ? seguidos ? '¡Otra vez tú!' : 'Te toca' : `Le toca a ${x.otro.n}`; z.classList.toggle('mia', mio);
      if (mio) {
        l = await new Promise(ok => {
          let va = -1, dedo = false; const marca = k => { if (k !== va) { ls[va]?.classList.remove('apunta'); va = k; ls[va]?.classList.add('apunta'); if (va >= 0) vibra(6); } }, listo = k => { z.onpointerdown = z.onpointermove = z.onpointerup = z.onpointercancel = null; marca(-1); ok(k); }, para = conReloj(el, 15000, () => listo(azarDe(libres())));
          z.onpointerdown = e => { e.preventDefault(); dedo = true; try { z.setPointerCapture(e.pointerId); } catch { /* dedo de mentira en las pruebas */ } marca(cerca(e)); }; z.onpointermove = e => dedo && marca(cerca(e)); z.onpointercancel = () => { dedo = false; marca(-1); }; z.onpointerup = () => { dedo = false; if (va >= 0) { para(); listo(va); } };
        }); x.sigo(); x.manda('m' + n, l);
      } else { const para = conReloj(el, 15000, () => {}); l = await x.recibe('m' + n); x.sigo(); para(); if (!Number.isInteger(l) || T[l] !== -1) throw Error('jugada'); }
      n++; T[l] = q; ls.forEach(p => p.classList.remove('fresca')); ls[l].classList.add('q' + q, 'fresca'); vibra(15); const mios = cuadrosDe(l).filter(b => ladosDe(b).every(k => T[k] >= 0));
      if (!mios.length) { q = 1 - q; seguidos = 0; await espera(200); x.sigo(); continue; }
      pts[q] += mios.length; seguidos += mios.length; mejor[q] = Math.max(mejor[q], seguidos); mios.forEach(b => { const g = $(`[data-b="${b}"]`, z), a = b % 5 * U, c = Math.floor(b / 5) * U; g.setAttribute('class', 'q' + q); g.innerHTML = `<rect x="${a}" y="${c}" width="${U}" height="${U}"/><svg x="${a + 6}" y="${c + 6}" width="48" height="50" viewBox="0 0 120 140">${cara(q0(q).m)}</svg>`; anima(g, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); golpe(g, mio ? '¡MÍO!' : '¡SUYO!', { tam: 120, ms: 480, color: mio ? '#FFC62B' : '#FF7A6E', fuerza: 0 }); }); vibra(mio ? [20, 20, 50] : 90); x.van(pts, mio ? 'bien' : 'mal'); await espera(420); x.sigo();
    }
    const g = quienGana(pts); $('#tit', el).textContent = g < 0 ? 'Nadie' : g === rol ? '¡El cuaderno es tuyo!' : `Se lo llevó ${x.otro.n}`; golpe(z, g === rol ? '¡GANASTE!' : '¡TE GANÓ!', { tam: 240, ms: 1200, color: g === rol ? '#FFC62B' : '#FF7A6E' }); if (g === rol) confeti(coloresDe(x.yo.m), 50, centro(z)); await espera(2000); x.sigo();
    return { pts, uni: UNI.cuadros, gana: g, det: [[String(mejor[0]), 'más cuadritos seguidos', String(mejor[1]), quienGana(mejor)]] };
  },
  async pares(x) {
    const { el, rol } = x, M = mazo(x.r), T = Array(20).fill(-1), pts = [0, 0], racha = [0, 0]; let { q } = M, n = 0, sigue = 0;
    el.innerHTML = `<h2 id="tit"></h2><div class="barra"><i id="ba"></i></div><div class="pares">${T.map((_, i) => `<button data-i="${i}" aria-label="Carta ${i + 1}"></button>`).join('')}</div>`; const cs = $$('[data-i]', el), tab = $('.pares', el);
    const muestra = i => { cs[i].innerHTML = mascara(M.cartas[i]); cs[i].classList.add('vista'); anima(cs[i], [{ scale: '0 1' }, { scale: '1 1' }], { duration: 160 }); vibra(12); }, tapa = i => { cs[i].innerHTML = ''; cs[i].classList.remove('vista'); anima(cs[i], [{ scale: '0 1' }, { scale: '1 1' }], { duration: 160 }); };
    while (Math.max(...pts) < 6 && pts[0] + pts[1] < 10) {
      const mio = q === rol, par = [];
      for (let k = 0; k < 2; k++) {
        $('#tit', el).textContent = mio ? k ? '¿Dónde está la otra?' : sigue ? '¡Sigues tú!' : 'Te toca' : `Le toca a ${x.otro.n}`; tab.classList.toggle('mia', mio); let c; const libre = i => T[i] < 0 && !par.includes(i);
        if (mio) { c = await new Promise(ok => { const para = conReloj(el, 12000, () => ok(azarDe(cs.map((_, i) => i).filter(libre)))); cs.forEach((b, i) => { b.onclick = () => { if (!libre(i)) return; para(); ok(i); }; }); }); x.sigo(); cs.forEach(b => { b.onclick = null; }); x.manda('m' + n, c); }
        else { const para = conReloj(el, 12000, () => {}); c = await x.recibe('m' + n); x.sigo(); para(); if (!Number.isInteger(c) || c < 0 || c > 19 || !libre(c)) throw Error('jugada'); }
        n++; par.push(c); muestra(c); await espera(k ? 520 : 220); x.sigo();
      }
      if (M.cartas[par[0]] === M.cartas[par[1]]) { pts[q]++; racha[q] = Math.max(racha[q], ++sigue); par.forEach(i => { T[i] = q; cs[i].classList.add('q' + q); salta(cs[i].firstChild); }); golpe(cs[par[1]], mio ? azarDe(['¡PAREJA!', '¡ACÁ ESTABA!', '¡QUÉ MEMORIA!']) : '¡SE LA LLEVÓ!', { tam: 170, ms: 640, color: mio ? '#FFC62B' : '#FF7A6E', fuerza: 0 }); vibra(mio ? [20, 20, 60] : 90); x.van(pts, mio ? 'bien' : 'mal'); await espera(700); x.sigo(); }
      else { $('#tit', el).textContent = 'No son iguales'; await espera(900); x.sigo(); par.forEach(tapa); q = 1 - q; sigue = 0; await espera(180); x.sigo(); }
    }
    const g = quienGana(pts); $('#tit', el).textContent = g < 0 ? 'Empate. Qué memoria' : g === rol ? '¡Memoria de elefante!' : `${x.otro.n} se acuerda de todo`; golpe(tab, g < 0 ? '¡EMPATE!' : g === rol ? '¡GANASTE!' : '¡TE GANÓ!', { tam: 240, ms: 1200, color: g === rol ? '#FFC62B' : '#FF7A6E' }); if (g === rol) confeti(coloresDe(x.yo.m), 50, centro(tab)); await espera(2000); x.sigo();
    return { pts, uni: UNI.pares, gana: g, det: [[String(racha[0]), 'más parejas seguidas', String(racha[1]), quienGana(racha)]] };
  },
});
