// Seis juegos más: en cuatro cada uno juega lo suyo (sirven de a dos y en grupo) y dos son frente a frente (su parte va en VIVOS).
const enSegundos = ds => (ds / 10).toFixed(1) + ' s';
const enPie = () => MASCARAS.map((_, i) => i).filter(i => !MASCARAS[i].retirado);
// Un dibujo convertido en foto, para usarlo dentro de un lienzo. Se hace una sola vez; mientras carga, sale vacío.
const FOTOS = {};
function retrata(k, dibujo, caja, an, al) {
  if (FOTOS[k]) return FOTOS[k]; const z = FOTOS[k] = document.createElement('canvas'), f = new Image(); z.width = an; z.height = al;
  f.onload = () => z.getContext('2d').drawImage(f, 0, 0, an, al); f.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caja}" width="${an}" height="${al}">${dibujo}</svg>`); return z;
}
const retrato = m => retrata('cara' + m, cara(m), '-14 -18 148 168', 111, 126);
const enMedio = (c, f, x, y, an, al = an) => c.drawImage(f, x - an / 2, y - al / 2, an, al);

const TINTA_C = 'stroke="#1A1210" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
// El cevichero: [dibujo, color de lo que salpica]. La última es la que no se corta.
const INGREDIENTES = [
  [`<path d="M66 50L96 28v44z" fill="#3E7FC4" ${TINTA_C}/><ellipse cx="42" cy="50" rx="37" ry="23" fill="#8FD0F7" ${TINTA_C}/><path d="M40 28q12-12 22-6l-6 10z" fill="#3E7FC4" ${TINTA_C}/><path d="M32 34q10 16 0 32M48 40q8 10 0 20" fill="none" ${TINTA_C}/><circle cx="19" cy="45" r="5" fill="#1A1210"/>`, '#FF9AA2'],
  [`<path d="M84 40l12-8v18z" fill="#2E7D32" ${TINTA_C}/><ellipse cx="50" cy="52" rx="38" ry="33" fill="#7AC943" ${TINTA_C}/><path d="M26 42q10-14 26-12" fill="none" stroke="#D8F5B0" stroke-width="7" stroke-linecap="round"/>`, '#D8F5B0'],
  [`<path d="M50 24q-6-10-14-14M50 24q0-12 2-18M50 24q8-8 16-10" fill="none" stroke="#2E7D32" stroke-width="7" stroke-linecap="round"/><path d="M50 18q8 12 26 18 16 12 8 32-10 22-34 22T16 68q-8-20 8-32 18-6 26-18z" fill="#A6358C" ${TINTA_C}/><path d="M50 24q-20 30 0 64M50 24q20 30 0 64" fill="none" stroke="#F3C2E6" stroke-width="4"/>`, '#F3C2E6'],
  [`<path d="M6 56q10-26 40-28 34-2 48 18-8 28-46 32-34 2-42-22z" fill="#F07B1E" ${TINTA_C}/><path d="M28 44l10 4M52 38l10 5M40 62l11 3M66 56l9 4" fill="none" stroke="#A84A0C" stroke-width="5" stroke-linecap="round"/>`, '#FFC38A'],
  [`<path d="M50 6q22 16 22 46T50 92Q28 80 28 52T50 6z" fill="#FFD447" ${TINTA_C}/><path d="M36 34h28M32 48h36M32 62h36M42 20v62M58 20v62" stroke="#D99A00" stroke-width="3.500" fill="none"/><path d="M50 96Q14 88 16 46q22 14 34 50zM50 96q36-8 34-50-22 14-34 50z" fill="#4CA64C" ${TINTA_C}/>`, '#FFE88A'],
  [`<path d="M30 8h32v44q26 4 30 22v12H30z" fill="#4A2F1E" ${TINTA_C}/><path d="M26 82h68v10H26z" fill="#15100E" ${TINTA_C}/><path d="M28 8h36v12H28z" fill="#7A5336" ${TINTA_C}/><path d="M46 32h16M46 44h16" stroke="#E8D9B8" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="66" r="5" fill="#E8D9B8"/>`, '#7A5336'],
];
const BOTA = 5;

// El gasfitero. Lados: 0 arriba, 1 derecha, 2 abajo, 3 izquierda. Un tubo recto une 0 y 2; un codo, 0 y 1; «g» son sus vueltas.
const LADO = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const bocas = p => (p.codo ? [0, 1] : [0, 2]).map(b => (b + p.g) % 4);
// Por dónde pasa el agua: entra por arriba a la izquierda y tiene que salir por abajo a la derecha.
function corriente(T, n, m) { const l = []; let x = 0, y = 0, e = 0; for (;;) { const p = T[y * n + x], b = p && x >= 0 && x < n ? bocas(p) : []; if (!b.includes(e)) return { l, llega: false }; l.push(y * n + x); const s = b[0] === e ? b[1] : b[0]; if (x === n - 1 && y === m - 1 && s === 2) return { l, llega: true }; x += LADO[s][0]; y += LADO[s][1]; e = (s + 2) % 4; } }
function casaDe(r, n, m) {
  const c = [[0, 0]], hay = (x, y) => c.some(q => q[0] === x && q[1] === y), dirs = []; let pasos = 0;
  const anda = () => { const [x, y] = c.at(-1); if (x === n - 1 && y === m - 1) return c.length > n + m; if (pasos++ > 600) return false; for (const d of r.baraja([0, 1, 2, 3])) { const a = x + LADO[d][0], b = y + LADO[d][1]; if (a < 0 || b < 0 || a >= n || b >= m || hay(a, b)) continue; c.push([a, b]); dirs.push(d); if (anda()) return true; c.pop(); dirs.pop(); } return false; };
  if (!anda()) { c.length = 1; dirs.length = 0; for (let y = 1; y < m; y++) { c.push([0, y]); dirs.push(2); } for (let x = 1; x < n; x++) { c.push([x, m - 1]); dirs.push(1); } }
  const T = Array.from({ length: n * m }, () => ({ codo: r() < .55, g: r.entre(0, 3) })); [2, ...dirs].forEach((d, i) => { T[c[i][1] * n + c[i][0]].codo = d !== (dirs[i] ?? 2); });
  while (corriente(T, n, m).llega) T[0].g = (T[0].g + 1) % 4; return T;
}
const TUBO = codo => { const d = codo ? 'M30-2V22q0 8 8 8H62' : 'M30-2V62', t = (a, k, x = '') => `<path d="${d}" fill="none" stroke="${a}" stroke-width="${k}" ${x}/>`; return t('#1A1210', 26) + t('#B9C0C9', 18) + t('#E9EDF1', 5, 'class="brillo"') + t('#1F8FE0', 18, 'class="agua"') + `<path d="M15 0h30v7H15z${codo ? 'M53 15h7v30h-7z' : 'M15 53h30v7H15z'}" fill="#8B939E" stroke="#1A1210" stroke-width="3"/>`; };

const BARRIO = [
  {
    id: 'ampay', nom: '¡Ampay!', tipo: 'duelo', nuevo: true, lema: 'Una sola cara está en los dos grupos. Chápala.',
    reglas: ['Hay dos grupos de caras. Solo una está en los dos: tócala.', 'Son 12 rondas. En las últimas ponen otra cara, pero son los mismos.', 'Si te equivocas, 2 segundos más. Gana el más rápido.'],
    icono: '<circle cx="23" cy="32" r="20"/><circle cx="41" cy="32" r="20" fill="var(--rojo)"/><path d="M32 14q9 7 9 18t-9 18q-9-7-9-18t9-18z" fill="var(--papel)"/><circle cx="32" cy="32" r="5"/>',
    async hacer(el, r, fin) {
      const N = 12, plan = Array.from({ length: N }, (_, i) => { const l = r.baraja(enPie()), arma = q => r.baraja([l[0], ...q]).map(m => ({ m, g: r.entre(-13, 13), t: r.entre(84, 102) / 100, c: i > 7 ? r.uno(['normal', 'gana', 'pierde']) : 'normal' })); return { c: l[0], a: arma(l.slice(1, 6)), b: arma(l.slice(6, 11)) }; });
      let ms = 0, mal = 0, t0 = 0, corre = false, k = 0; const ds = () => Math.min(1800, Math.round((ms + (corre ? performance.now() - t0 : 0)) / 100) + mal * 20);
      const reloj = setInterval(() => { const t = $('#t', el); if (!el.isConnected || !t) return clearInterval(reloj); t.textContent = (ds() / 10).toFixed(1); }, 100);
      for (; k < N; k++) {
        const R = plan[k]; el.innerHTML = `${rondas(N, k)}<p class="cifra" id="t">${(ds() / 10).toFixed(1)}</p>${[R.a, R.b].map(l => `<div class="redada">${l.map(q => `<button data-c="${q.m}" style="rotate:${q.g}deg;scale:${q.t}" aria-label="${esc(MASCARAS[q.m].n)}">${mascara(q.m, q.c)}</button>`).join('')}</div>`).join('')}`;
        t0 = performance.now(); corre = true;
        const bien = await new Promise(ok => {
          const tope = setTimeout(() => ok(false), (1800 - ds()) * 100);
          $$('[data-c]', el).forEach(b => b.addEventListener('pointerdown', e => {
            e.preventDefault(); if (!corre) return;
            if (+b.dataset.c !== R.c) { mal++; sacude(b, 9, 280); golpe(b, '+2 s', { tam: 110, ms: 480, color: '#FF7A6E', fuerza: 0 }); vibra(120); avance(`${k}/${N}`, 'mal'); if (ds() >= 1800) { clearTimeout(tope); ok(false); } return; }
            clearTimeout(tope); ms += performance.now() - t0; corre = false; $$(`[data-c="${R.c}"]`, el).forEach(q => { q.classList.add('chapado'); salta($('svg', q)); }); golpe(b, azarDe(['¡AMPAY!', '¡ESE ES!', '¡CHAPADO!']), { tam: 160, ms: 480, fuerza: 0 }); vibra([20, 20, 40]); avance(`${k + 1}/${N}`, 'bien'); ok(true);
          }));
        });
        corre = false; if (!el.isConnected) return; if (!bien) break; await espera(560); if (!el.isConnected) return;
      }
      clearInterval(reloj); const q = k < N ? 1800 : ds(); el.innerHTML = `<h2>${k < N ? 'Se acabó el tiempo' : mal ? '¡Todos ampayados!' : '¡Ni una falla!'}</h2><p class="cifra enorme">${(q / 10).toFixed(1)}</p><p>${mal ? `Con ${mal} ${mal === 1 ? 'falla' : 'fallas'}, 2 segundos cada una.` : 'Buen ojo.'}</p>`; botonSeguir(el, () => fin([q, Math.min(mal, 900)]));
    },
    vale: d => enteros(d, 2, 0, 1800) && d[0] > 10,
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], menos: true, ver: enSegundos, uni: 'Tiempo', desempate: [a[1], b[1]], detalle: fila(a[1], 'fallas', b[1]) }; },
  },
  {
    id: 'corte', nom: 'El cevichero', tipo: 'duelo', nuevo: true, lema: 'Corta todo lo que vuele. Menos la bota.',
    reglas: ['Desliza el dedo y corta lo que salta: cada uno suma 1.', 'Si cortas 3 o más de un solo tajo, valen el doble.', 'Si cortas la bota, 3 menos. Son 45 segundos.'],
    icono: '<path d="M44 34l16-12v24z" fill="var(--rojo)"/><ellipse cx="28" cy="34" rx="22" ry="14"/><circle cx="15" cy="31" r="3" fill="var(--papel)"/><path d="M8 60L56 6" stroke="var(--papel)" stroke-width="9"/><path d="M8 60L56 6" stroke="currentColor" stroke-width="3.500"/>',
    hacer(el, r, fin) {
      const W = 300, H = 400, G = 560, DURA = 45, plan = [], cosas = INGREDIENTES.map(([d], i) => retrata('ing' + i, d, '-4 -4 108 108', 140, 140));
      for (let t = .5; t < DURA - 1.8;) { const n = 1 + Math.floor(r() * Math.min(4.6, 1.7 + t * .075)); for (let k = 0; k < n; k++) { const x = r.entre(45, 255); plan.push({ t: t + k * .1, x, vx: (150 - x) * (.15 + r() * .5), vy: r.entre(525, 612), g: r() * 5 - 2.5, k: r() < Math.min(.28, .1 + t * .005) ? BOTA : r.entre(0, 4) }); } t += Math.max(.8, 1.4 - t * .014) + r() * .25; }
      let t = 0, i = 0, vivos = [], medios = [], gotas = [], estela = [], de = null, racha = 0, desde = 0, cortes = 0, extra = 0, botas = 0, fuera = false; const total = () => cortes + extra - botas * 3;
      el.innerHTML = '<div class="barra"><i id="ba"></i></div><p class="cifra" id="n">0</p><canvas class="campo" aria-label="Desliza el dedo para cortar"></canvas><p class="nota" id="nota">Desliza el dedo como si fuera un cuchillo.</p>';
      const [z, c] = lienzoDe(el, W, H), donde = e => { const q = z.getBoundingClientRect(); return [(e.clientX - q.left) / q.width * W, (e.clientY - q.top) / q.height * H]; };
      $('#ba', el).animate([{ width: '100%' }, { width: '0%' }], { duration: DURA * 1000, fill: 'forwards' });
      const pon = g => { $('#n', el).textContent = total(); avance(total(), g); g === 'mal' ? sacude($('#n', el), 12) : salta($('#n', el)); };
      const cierra = () => { if (racha >= 3) { extra += racha; pon('bien'); golpe(z, `¡TAJO DE ${racha}!`, { tam: 190, ms: 620, fuerza: 0 }); vibra([20, 20, 60]); } racha = 0; };
      const corta = (o, ang) => {
        o.fuera = true; [-1, 1].forEach(s => medios.push({ k: o.k, x: o.a, y: o.b, vx: o.vx - Math.sin(ang) * 90 * s, vy: -120 + Math.cos(ang) * 90 * s, ang, s, giro: o.giro, g: o.g + s * 2 })); for (let q = 0; q < 9; q++) gotas.push({ x: o.a, y: o.b, vx: (Math.random() - .5) * 320, vy: -Math.random() * 260, v: .5, color: INGREDIENTES[o.k][1] });
        if (o.k === BOTA) { botas++; racha = 0; pon('mal'); golpe(z, '¡LA BOTA!', { tam: 190, ms: 600, color: '#FF7A6E' }); vibra([120, 40, 80]); } else { cortes++; if (!racha++) desde = t; pon('bien'); vibra(12); }
      };
      const mueve = e => {
        if (!de || fuera) return; const a = donde(e), dx = a[0] - de[0], dy = a[1] - de[1], l = dx * dx + dy * dy; if (l < 9) return; estela.push([...a, t]);
        for (const o of vivos) { if (o.fuera) continue; const q = lim(((o.a - de[0]) * dx + (o.b - de[1]) * dy) / l, 0, 1); if (Math.hypot(de[0] + dx * q - o.a, de[1] + dy * q - o.b) < 27) corta(o, Math.atan2(dy, dx)); } de = a;
      };
      const alza = () => { de = null; cierra(); }; z.addEventListener('pointerdown', e => { e.preventDefault(); try { z.setPointerCapture(e.pointerId); } catch { /* dedo de mentira en las pruebas */ } cierra(); de = donde(e); estela = [[...de, t]]; }); z.addEventListener('pointermove', mueve); z.addEventListener('pointerup', alza); z.addEventListener('pointercancel', alza);
      z.juego = () => ({ vivos: vivos.filter(o => !o.fuera), fuera });
      bucle(z, dt => {
        t += dt; while (plan[i] && plan[i].t <= t) vivos.push({ ...plan[i++], giro: 0 }); if (racha && t - desde > .6) cierra();
        rr(c, 0, 0, W, H, 0, '#CDEBF5'); c.fillStyle = '#B4DDEC'; for (let y = 0; y < 8; y++) for (let x = y % 2; x < 6; x += 2) c.fillRect(x * 50, y * 50, 50, 50); rr(c, 0, 372, W, 40, 0, '#B9793F'); rr(c, 0, 372, W, 6, 0, '#8A5429');
        vivos = vivos.filter(o => { const s = t - o.t; o.a = o.x + o.vx * s; o.b = 430 - o.vy * s + G * s * s / 2; o.giro += o.g * dt; if (o.fuera || s > .5 && o.b > 440) return false; c.save(); c.translate(o.a, o.b); c.rotate(o.giro); enMedio(c, cosas[o.k], 0, 0, 68); c.restore(); return true; });
        medios = medios.filter(o => { o.vy += 900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.giro += o.g * dt; c.save(); c.translate(o.x, o.y); c.rotate(o.giro); c.beginPath(); c.save(); c.rotate(o.ang - o.giro); c.rect(-50, o.s < 0 ? -50 : 0, 100, 50); c.restore(); c.clip(); enMedio(c, cosas[o.k], 0, 0, 68); c.restore(); return o.y < 460; });
        gotas = gotas.filter(o => { o.vy += 700 * dt; o.x += o.vx * dt; o.y += o.vy * dt; bola(c, o.x, o.y, 3.5, o.color); return (o.v -= dt) > 0; });
        estela = estela.filter(p => t - p[2] < .13); c.lineCap = 'round'; for (let q = 1; q < estela.length; q++) { c.strokeStyle = '#fff'; c.lineWidth = 2 + 7 * q / estela.length; c.beginPath(); c.moveTo(estela[q - 1][0], estela[q - 1][1]); c.lineTo(estela[q][0], estela[q][1]); c.stroke(); }
        if (t > DURA) { cierra(); fuera = true; $('#nota', el).textContent = `${cortes} cortes, ${extra} de regalo por los tajos y ${botas} ${botas === 1 ? 'bota' : 'botas'}.`; golpe(z, '¡SALE CEVICHE!', { tam: 240 }); botonSeguir(el, () => fin([cortes, extra, botas])); return false; }
      });
    },
    vale: d => enteros(d, 3, 0, 400),
    cuenta(P) { const [a, b] = P.d; return { pts: [a, b].map(d => d[0] + d[1] - d[2] * 3), uni: 'Puntos', detalle: fila(a[0], 'cortes', b[0]) + fila(a[1], 'extra por tajos', b[1]) + fila(a[2], 'botas', b[2]) }; },
  },
  {
    id: 'cola', nom: 'La cola', tipo: 'duelo', nuevo: true, lema: '¿Quién es el último? Jálalos a todos.',
    reglas: ['Desliza el dedo para doblar. El que tocas se pone en tu cola.', 'Si sales por un lado, entras por el otro.', 'Si chocas con tu cola, se van todos los de ahí para atrás. Vale con cuántos acabas a los 60 segundos.'],
    icono: '<circle cx="48" cy="16" r="12" fill="var(--rojo)"/><circle cx="22" cy="18" r="10"/><circle cx="13" cy="39" r="9"/><circle cx="32" cy="48" r="9"/><circle cx="52" cy="46" r="8"/><circle cx="45" cy="13" r="2.500" fill="var(--papel)"/><circle cx="52" cy="13" r="2.500" fill="var(--papel)"/>',
    hacer(el, r, fin) {
      const CO = 10, FI = 13, A = 30, W = CO * A, H = FI * A, DURA = 60, gente = Array.from({ length: 500 }, () => [r.entre(0, CO - 1), r.entre(0, FI - 1), r.entre(0, 9999)]), otros = enPie().filter(m => m !== S.yo.m), da = (v, n) => (v + n) % n;
      let C = [{ x: 4, y: 9, dx: 0, dy: 0, m: S.yo.m }], dir = [0, -1], gira = [], f = 0, t = 0, k = 0, corre = false, fuera = false, max = 0, sueltos = [], falta = null;
      el.innerHTML = '<div class="barra"><i id="ba"></i></div><p class="cifra" id="n">0</p><canvas class="campo" aria-label="Desliza el dedo para doblar"></canvas><p class="nota" id="nota">Desliza el dedo para arrancar.</p>'; el.style.touchAction = 'none';
      const [z, c] = lienzoDe(el, W, H), libre = (x, y) => !C.some(p => p.x === x && p.y === y);
      const llama = () => { for (let q = 0; q < 200; q++) { const [x, y, m] = gente[k++ % gente.length]; if (libre(x, y)) { falta = { x, y, m: otros[m % otros.length], t }; retrato(falta.m); return; } } falta = null; }; retrato(S.yo.m); llama();
      const dobla = d => { if (fuera) return; const u = gira.at(-1) || dir; if (!corre) { corre = true; dir = d; $('#nota', el).textContent = 'No choques con tu propia cola.'; $('#ba', el).animate([{ width: '100%' }, { width: '0%' }], { duration: DURA * 1000, fill: 'forwards' }); return; } if (gira.length < 2 && d[0] !== u[0] && d[1] !== u[1]) gira.push(d); };
      let de = null; el.addEventListener('pointerdown', e => { de = [e.clientX, e.clientY]; }); el.addEventListener('pointermove', e => { if (!de) return; const x = e.clientX - de[0], y = e.clientY - de[1]; if (Math.max(Math.abs(x), Math.abs(y)) < 16) return; dobla(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]); de = [e.clientX, e.clientY]; }); ['pointerup', 'pointercancel'].forEach(q => el.addEventListener(q, () => { de = null; }));
      const tecla = e => { if (!z.isConnected) return removeEventListener('keydown', tecla); const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d) dobla(d); }; addEventListener('keydown', tecla);
      z.juego = () => ({ C, dir, falta, fuera, corre, dobla, CO, FI });
      const va = (p, x, y) => { let a = p.x - x, b = p.y - y; if (Math.abs(a) > 1) a -= Math.sign(a) * CO; if (Math.abs(b) > 1) b -= Math.sign(b) * FI; Object.assign(p, { x, y, dx: a, dy: b }); };
      const paso = () => {
        dir = gira.shift() || dir; const x = da(C[0].x + dir[0], CO), y = da(C[0].y + dir[1], FI); for (let i = C.length - 1; i > 0; i--) va(C[i], C[i - 1].x, C[i - 1].y); va(C[0], x, y);
        const q = C.findIndex((p, i) => i > 0 && p.x === x && p.y === y);
        if (q > 0) { const van = C.splice(q); van.slice(0, 24).forEach(p => sueltos.push({ m: p.m, x: (p.x + .5) * A, y: (p.y + .5) * A, vx: (Math.random() - .5) * 340, vy: -120 - Math.random() * 200 })); golpe(z, van.length === 1 ? '¡SE FUE UNO!' : `¡SE FUERON ${van.length}!`, { tam: 220, color: '#FF7A6E' }); vibra([140, 40, 90]); $('#n', el).textContent = C.length - 1; sacude($('#n', el), 12); avance(C.length - 1, 'mal'); }
        if (falta && falta.x === x && falta.y === y) { const u = C.at(-1); C.push({ x: da(u.x + u.dx, CO), y: da(u.y + u.dy, FI), dx: 0, dy: 0, m: falta.m }); max = Math.max(max, C.length - 1); $('#n', el).textContent = C.length - 1; salta($('#n', el)); avance(C.length - 1, 'bien'); vibra(20); llama(); }
      };
      const pon = (m, x, y, an) => { const g = retrato(m); for (const a of x < 0 ? [x, x + CO] : x > CO - 1 ? [x, x - CO] : [x]) for (const b of y < 0 ? [y, y + FI] : y > FI - 1 ? [y, y - FI] : [y]) enMedio(c, g, (a + .5) * A, (b + .5) * A - 2, an, an * 1.135); };
      bucle(z, dt => {
        if (corre && !fuera) { t += dt; f += dt * Math.min(10.5, 5.4 + C.length * .13); while (f >= 1) { f--; paso(); } }
        rr(c, 0, 0, W, H, 0, '#D9CDB8'); c.fillStyle = '#CDBFA6'; for (let y = 0; y < FI; y++) for (let x = y % 2; x < CO; x += 2) c.fillRect(x * A, y * A, A, A);
        if (falta) { const s = 1 + Math.sin(performance.now() / 130) * .12; bola(c, (falta.x + .5) * A, (falta.y + .5) * A, 17 * s, '#FFC62B'); pon(falta.m, falta.x, falta.y, 34 * s); }
        for (let i = C.length - 1; i >= 0; i--) { const p = C[i], q = 1 - f, x = p.x + p.dx * q, y = p.y + p.dy * q; if (!i) { bola(c, (x + .5) * A, (y + .5) * A, 19, '#fff'); } pon(p.m, x, y, i ? 32 : 40); }
        sueltos = sueltos.filter(p => { p.vy += 800 * dt; p.x += p.vx * dt; p.y += p.vy * dt; enMedio(c, retrato(p.m), p.x, p.y, 30, 34); return p.y < H + 30; });
        if (t >= DURA && !fuera) { fuera = true; $('#nota', el).textContent = `Acabaste con ${C.length - 1}. La más larga fue de ${max}.`; golpe(z, '¡CERRARON!', { tam: 230 }); vibra([60, 40, 120]); botonSeguir(el, () => fin([C.length - 1, max])); }
        return !fuera || sueltos.length > 0;
      });
    },
    vale: d => enteros(d, 2, 0, 129) && d[0] <= d[1],
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'En la cola al final', desempate: [a[1], b[1]], detalle: fila(a[1], 'la cola más larga', b[1]) }; },
  },
  {
    id: 'tubos', nom: 'El gasfitero', tipo: 'duelo', nuevo: true, lema: 'Se fue el agua. Arréglalo tú, pues.',
    reglas: ['Toca un tubo para girarlo.', 'Lleva el agua del tanque hasta el balde. Lo azul es hasta donde ya llega.', 'Son 3 casas. Gana el más rápido.'],
    icono: '<path d="M4 8h18v14q0 8 8 8h20v22H32V48h0q-28 0-28-26z"/><path d="M2 4h22v9H2zM29 50h24v9H29z" fill="var(--rojo)"/><path d="M50 8q9 11 0 16-9-5 0-16z" fill="var(--rojo)"/>',
    async hacer(el, r, fin) {
      const casas = [[4, 4], [5, 5], [5, 6]].map(([n, m]) => ({ n, m, T: casaDe(r, n, m) })); let ms = 0, t0 = 0, corre = false, giros = 0, k = 0; const ds = () => Math.min(1800, Math.round((ms + (corre ? performance.now() - t0 : 0)) / 100));
      const reloj = setInterval(() => { const t = $('#t', el); if (!el.isConnected || !t) return clearInterval(reloj); t.textContent = (ds() / 10).toFixed(1); }, 100);
      for (; k < 3; k++) {
        const { n, m, T } = casas[k]; el.innerHTML = `${rondas(3, k)}<p class="cifra" id="t">${(ds() / 10).toFixed(1)}</p><div class="casa" style="--n:${n};--m:${m}"><svg class="tanque" viewBox="0 0 60 44" aria-hidden="true"><path d="M6 6h48v26H6z" fill="#1A1210"/><path d="M9 14h42v15H9z" fill="#1F8FE0"/><path d="M17 30h26v14H17z" fill="#1F8FE0" stroke="#1A1210" stroke-width="4"/></svg><div class="tubos">${T.map((p, i) => `<button data-i="${i}" aria-label="Tubo ${i + 1}"><svg viewBox="0 0 60 60" style="rotate:${p.g * 90}deg">${TUBO(p.codo)}</svg></button>`).join('')}</div><svg class="balde" viewBox="0 0 60 50" aria-hidden="true"><path class="chorro" d="M22 0h16v26H22z" fill="#1F8FE0"/><path d="M8 16h44l-6 32H14z" fill="#E5322D" stroke="#1A1210" stroke-width="4" stroke-linejoin="round"/><path d="M12 22h36" stroke="#FF9A8E" stroke-width="4"/></svg></div>`;
        const bs = $$('[data-i]', el), vueltas = T.map(p => p.g), moja = () => { const f = corriente(T, n, m); bs.forEach((b, i) => b.classList.toggle('moja', f.l.includes(i))); return f.llega; }; moja(); $('.tubos', el).casa = { T, n, m }; t0 = performance.now(); corre = true;
        const bien = await new Promise(ok => {
          const tope = setTimeout(() => ok(false), (1800 - ds()) * 100);
          bs.forEach((b, i) => b.addEventListener('pointerdown', e => { e.preventDefault(); if (!corre) return; T[i].g = (T[i].g + 1) % 4; $('svg', b).style.rotate = `${++vueltas[i] * 90}deg`; giros++; vibra(8); if (moja()) { clearTimeout(tope); ms += performance.now() - t0; corre = false; ok(true); } }));
        });
        corre = false; if (!el.isConnected) return; if (!bien) break;
        avance(`${k + 1}/3`, 'bien'); $('.casa', el).classList.add('llega'); golpe($('.balde', el), azarDe(['¡AGUA!', '¡YA HAY AGUA!', '¡POR FIN!']), { tam: 170, ms: 750, fuerza: 0 }); salpica(...centro($('.balde', el)), ['#1F8FE0', '#8FD0F7', '#FFFFFF'], 20, .8); vibra([30, 30, 90]); await espera(1100); if (!el.isConnected) return;
      }
      clearInterval(reloj); const q = k < 3 ? 1800 : ds(); el.innerHTML = `<h2>${k < 3 ? 'Se quedaron sin agua' : '¡Qué tal gasfitero!'}</h2><p class="cifra enorme">${(q / 10).toFixed(1)}</p><p>${k} de 3 casas, con ${giros} ${giros === 1 ? 'giro' : 'giros'}.</p>`; botonSeguir(el, () => fin([q, Math.min(giros, 1999), k]));
    },
    vale: d => enteros(d, 3, 0, 1999) && d[0] <= 1800 && d[2] <= 3 && (d[2] === 3 || d[0] === 1800),
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], menos: true, ver: enSegundos, uni: 'Tiempo', desempate: [a, b].map(d => (3 - d[2]) * 2000 + d[1]), detalle: fila(a[2], 'casas con agua', b[2]) + fila(a[1], 'giros', b[1]) }; },
  },
  { id: 'michi', nom: 'Michi con trampa', tipo: 'vivo', nuevo: true, lema: 'El de siempre, pero las fichas se borran.',
    reglas: ['Junta 3 en línea, como en el michi de toda la vida.', 'Solo puedes tener 3: cuando pones otra, se borra tu más vieja, la que se ve apagada.', 'Tienen 10 segundos por jugada. Gana el que se lleva 2 rondas.'],
    icono: '<path d="M21 4v56M43 4v56M4 21h56M4 43h56" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="32" r="7" fill="var(--rojo)"/><circle cx="53" cy="11" r="6" fill="var(--rojo)"/><circle cx="11" cy="53" r="6" fill="var(--rojo)"/><path d="M6 6l10 10M16 6L6 16M48 48l10 10M58 48L48 58" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>' },
  { id: 'ultima', nom: 'La última y nos vamos', tipo: 'vivo', nuevo: true, lema: 'Una más, una más… y salió 1.',
    reglas: ['En tu turno tiras el dado las veces que quieras y vas sumando.', 'Si te plantas, esos puntos ya son tuyos. Si sale 1, pierdes lo de ese turno.', 'Gana el primero que llega a 40.'],
    icono: '<rect x="6" y="6" width="52" height="52" rx="11"/><g fill="var(--papel)"><circle cx="20" cy="20" r="5"/><circle cx="44" cy="20" r="5"/><circle cx="20" cy="44" r="5"/><circle cx="44" cy="44" r="5"/></g><circle cx="32" cy="32" r="7" fill="var(--rojo)"/>' },
];
JUEGOS.push(...BARRIO); BARRIO.forEach(j => { JUEGO[j.id] = j; }); FINOS.push('ampay', 'corte', 'cola', 'tubos');
Object.assign(EMPIEZA, { ampay: '0/12', tubos: '0/3' }); Object.assign(UNI, { michi: 'Rondas ganadas', ultima: 'Puntos' });
{ const pon = (n, ...l) => CATEGORIAS.find(c => c[0] === n)[1].unshift(...l); pon('Malicia', 'ultima', 'michi'); pon('Reflejos', 'ampay', 'corte'); pon('Vicio', 'cola'); pon('Coco', 'tubos'); }

const TRES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], META = 40;
const PINTAS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const caraDado = n => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="5" width="90" height="90" rx="20" fill="${n === 1 ? '#E5322D' : '#FFFDF6'}" stroke="#1A1210" stroke-width="6"/>${PINTAS[n].map(k => `<circle cx="${26 + k % 3 * 24}" cy="${26 + Math.floor(k / 3) * 24}" r="${n === 1 ? 14 : 9}" fill="${n === 1 ? '#fff' : '#1A1210'}"/>`).join('')}</svg>`;

Object.assign(VIVOS, {
  async michi(x) {
    const { el, rol } = x, pts = [0, 0], det = [], empieza = x.r.entre(0, 1), q0 = q => q === rol ? x.yo : x.otro;
    for (let i = 0; i < 5 && Math.max(...pts) < 2; i++) {
      const T = Array(9).fill(-1), suyas = [[], []]; let gana = -1, j = 0;
      el.innerHTML = `<h2 id="tit"></h2><div class="barra"><i id="ba"></i></div><div class="michi">${T.map((_, c) => `<button data-c="${c}" aria-label="Casilla ${c + 1}"></button>`).join('')}</div><p class="nota">Ronda ${i + 1}. Gana el que se lleva 2.</p>`;
      const cs = $$('[data-c]', el), tab = $('.michi', el), libres = () => T.map((_, c) => c).filter(c => T[c] < 0);
      for (; j < 60 && gana < 0; j++) {
        const q = (i + j + empieza) % 2, mio = q === rol, k = 'm' + (i * 100 + j); let c; $('#tit', el).textContent = mio ? 'Te toca' : `Le toca a ${x.otro.n}`; tab.classList.toggle('mia', mio);
        cs.forEach((b, n) => b.classList.toggle('seva', suyas[q].length === 3 && suyas[q][0] === n));
        if (mio) { c = await new Promise(ok => { const para = conReloj(el, 10000, () => ok(azarDe(libres()))); cs.forEach((b, n) => b.onclick = () => { if (T[n] >= 0) return sacude(b); para(); ok(n); }); }); x.sigo(); cs.forEach(b => b.onclick = null); x.manda(k, c); }
        else { const para = conReloj(el, 10000, () => {}); c = await x.recibe(k); x.sigo(); para(); if (!Number.isInteger(c) || T[c] !== -1) throw Error('jugada'); }
        if (suyas[q].length === 3) { const v = suyas[q].shift(); T[v] = -1; salpica(...centro(cs[v]), [q ? '#FFC62B' : '#E5322D'], 6, .5); cs[v].innerHTML = ''; cs[v].className = ''; }
        T[c] = q; suyas[q].push(c); cs[c].innerHTML = mascara(q0(q).m); cs[c].className = 'q' + q; salta(cs[c].firstChild); vibra(25);
        const l = TRES.find(l => l.every(n => T[n] === q)); if (!l) { await espera(180); x.sigo(); continue; }
        gana = q; pts[q]++; x.van(pts, mio ? 'bien' : 'mal'); cs.forEach(b => b.classList.remove('seva')); l.forEach((n, a) => { cs[n].classList.add('tres3'); setTimeout(() => salta(cs[n].firstChild), 110 * a); }); golpe(tab, '¡MICHI!', { tam: 260, ms: 1200, color: mio ? '#FFC62B' : '#FF7A6E', fuerza: 1.2 }); vibra(mio ? [60, 40, 140] : [200, 60, 100]); if (mio) confeti(coloresDe(x.yo.m), 40, centro(tab)); $('#tit', el).textContent = mio ? '¡Ronda tuya!' : `Ronda para ${x.otro.n}`;
      }
      if (gana < 0) $('#tit', el).textContent = 'Nadie pudo. Va otra'; det.push([gana === 0 ? 'Ganó' : '—', `ronda ${i + 1}: ${j} jugadas`, gana === 1 ? 'Ganó' : '—', gana]); await espera(2100); x.sigo();
    }
    return { pts, uni: UNI.michi, gana: quienGana(pts), det };
  },
  async ultima(x) {
    const { el, rol, r } = x, pts = [0, 0], unos = [0, 0], mejor = [0, 0], q0 = q => q === rol ? x.yo : x.otro; let q = r.entre(0, 1), gana = -1, n = 0; $('#vs').hidden = true;
    el.innerHTML = `<div class="turnos4 metas">${[0, 1].map(q => `<div data-q="${q}">${mascara(q0(q).m)}<span>${q === rol ? 'Tú' : esc(q0(q).n)}<i class="meta f${q}s"><i></i><i></i></i></span><b>0</b></div>`).join('')}</div><h2 id="tit"></h2><div class="barra"><i id="ba"></i></div><div class="dado" id="dado">${caraDado(6)}</div><p class="pozo">En juego: <b id="pozo">0</b></p><div class="dos"><button class="grande" id="otra">Una más</button><button class="grande" id="planto">Me planto</button></div><p class="nota">Primero que llega a ${META}. Si sale 1, pierdes lo que está en juego.</p>`;
    const pinta = a => { [0, 1].forEach(k => { const d = $(`[data-q="${k}"]`, el), [ya, va] = $$('.meta i', d); d.classList.toggle('activo', k === q); $('b', d).textContent = pts[k]; ya.style.width = `${Math.min(100, pts[k] / META * 100)}%`; va.style.width = `${k === q ? Math.min(100 - pts[k] / META * 100, a / META * 100) : 0}%`; }); $('#pozo', el).textContent = a; };
    const dado = $('#dado', el), otra = $('#otra', el), planto = $('#planto', el);
    while (gana < 0) {
      let a = 0; const mio = q === rol; pinta(0);
      for (;;) {
        $('#tit', el).textContent = mio ? a ? '¿Una más?' : 'Te toca' : `Juega ${x.otro.n}`; let d; otra.disabled = !mio; planto.disabled = !mio || !a;
        if (mio) { d = await new Promise(ok => { const para = conReloj(el, 12000, () => ok(a ? 0 : 1)); otra.onclick = () => { para(); ok(1); }; planto.onclick = () => { para(); ok(0); }; }); x.sigo(); otra.disabled = planto.disabled = true; x.manda('d' + n, d); }
        else { const para = conReloj(el, 12000, () => {}); d = await x.recibe('d' + n); x.sigo(); para(); if (d !== 1 && (d !== 0 || !a)) throw Error('jugada'); }
        n++;
        if (!d) { pts[q] += a; mejor[q] = Math.max(mejor[q], a); pinta(0); golpe(dado, `+${a}`, { tam: 170, color: mio ? '#FFC62B' : '#FF7A6E', fuerza: 0 }); vibra(40); $('#tit', el).textContent = mio ? 'Te plantaste' : `${x.otro.n} se plantó`; break; }
        const v = r.entre(1, 6); anima(dado, [{ rotate: '0deg', translate: '0 0' }, { rotate: '300deg', translate: '0 -34px', scale: '1.12', offset: .5 }, { rotate: '720deg', translate: '0 0' }], { duration: 560, easing: 'ease-in-out' }); for (let g = 0; g < 6; g++) { dado.innerHTML = caraDado(ent6()); await espera(90); x.sigo(); } dado.innerHTML = caraDado(v); vibra(20);
        if (v === 1) { unos[q]++; golpe(dado, a ? `¡CHAU ${a}!` : '¡PIÑA!', { tam: 210, color: mio ? '#FF7A6E' : '#FFC62B', fuerza: .8 }); sacude(dado, 14); dolor($(`[data-q="${q}"] .mascara`, el), q0(q).m, 1000); vibra(mio ? [200, 50, 120] : [40, 30, 60]); $('#tit', el).textContent = mio ? '¡Salió 1!' : `A ${x.otro.n} le salió 1`; pinta(0); break; }
        a += v; pinta(a); salta($('#pozo', el)); if (pts[q] + a >= META) { pts[q] += a; mejor[q] = Math.max(mejor[q], a); pinta(0); gana = q; golpe(dado, '¡LLEGÓ!', { tam: 260, ms: 1200, color: mio ? '#FFC62B' : '#FF7A6E', fuerza: 1.2 }); if (mio) confeti(coloresDe(x.yo.m), 60, centro(dado)); $('#tit', el).textContent = mio ? '¡Llegaste a 40!' : `${x.otro.n} llegó a 40`; break; }
        await espera(260); x.sigo();
      }
      x.van(pts, ''); $('#vs').hidden = true; await espera(gana < 0 ? 1500 : 2200); x.sigo(); q = 1 - q;
    }
    return { pts, uni: UNI.ultima, gana, det: [[String(mejor[0]), 'su mejor turno', String(mejor[1]), quienGana(mejor)], [String(unos[0]), 'veces que le salió 1', String(unos[1]), -1]] };
  },
});
// Las caras que se ven mientras rueda no cuentan: el número sale de la semilla.
function ent6() { return 1 + Math.floor(Math.random() * 6); }
