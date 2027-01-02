// Los de antes: juegos de barrio (sapo, yaxes, bolitas, globos), de Nokia viejo (Rapid Roll, Bantumi), de cuaderno (picas y fijas) y de cartas (GOPS, acá «El remate»).
// Los seis primeros los juega cada uno por su lado; El remate y Las piedritas son frente a frente.
const rotula = (c, t, x, y, tam, color = '#1A1210', donde = 'center') => { c.fillStyle = color; c.font = `${tam}px Anton, Impact, sans-serif`; c.textAlign = donde; c.textBaseline = 'middle'; c.fillText(t, x, y); };
const enLienzo = (z, e, W, H) => { const q = z.getBoundingClientRect(); return [(e.clientX - q.left) / q.width * W, (e.clientY - q.top) / q.height * H]; };

// El sapo: [x, y, radio, puntos]
const HUECOS = [[150, 122, 17, 1000], [150, 64, 15, 500], [92, 84, 16, 300], [208, 84, 16, 300], [58, 140, 17, 200], [242, 140, 17, 200], [102, 166, 17, 200], [198, 166, 17, 200], [150, 200, 18, 100], [66, 212, 18, 100], [234, 212, 18, 100]];
const COLOR_BOLITA = ['#1F8FE0', '#E5322D', '#1E8A4C', '#8E2AA8', '#F07B1E'];
const picasDe = (a, b) => { const f = a.filter((x, i) => b[i] === x).length; return [f, a.filter(x => b.includes(x)).length - f]; };

const ANTIGUOS = [
  {
    id: 'sapo', nom: 'El sapo', tipo: 'duelo', nuevo: true, lema: 'Como en el recreo campestre, pero sin la chela.',
    reglas: ['Tienes 10 fichas. Primer toque: para dónde va. Segundo toque: qué tan lejos.', 'Cae donde se cruzan las dos rayas.', 'La boca del sapo vale 1000; la vieja, que está detrás, 500. Los demás huecos, lo que dicen.'],
    icono: '<path d="M8 30q2-16 12-16 3-8 10-4 2 2 2 4 0-2 2-4 7-4 10 4 12 0 12 16v14q-4 14-24 14T8 44z"/><circle cx="24" cy="15" r="3" fill="var(--papel)"/><circle cx="40" cy="15" r="3" fill="var(--papel)"/><path d="M16 34h32q-2 14-16 14T16 34z" fill="var(--rojo)"/>',
    hacer(el, r, fin) {
      const W = 300, H = 400, N = 10, res = [], fx = Array.from({ length: N }, () => [r() * 6.28, r() * 6.28]); let fase = 'x', t = 0, x = 150, y = 140, f = 0, metio = null, fuera = false; const total = () => res.reduce((a, b) => a + b, 0);
      el.innerHTML = `${rondas(N, 0)}<p class="cifra" id="n">0</p><canvas class="campo" aria-label="Mesa de sapo: toca para apuntar"></canvas><p class="nota" id="nota">Toca para fijar la dirección.</p>`; const [z, c] = lienzoDe(el, W, H), ve = () => 2.1 + res.length * .17;
      const toca = () => { if (fuera || t < .15) return; if (fase === 'x') { fase = 'y'; t = 0; $('#nota', el).textContent = 'Toca para fijar la fuerza.'; vibra(12); } else if (fase === 'y') { fase = 'vuela'; f = 0; metio = HUECOS.find(([a, b, q]) => Math.hypot(a - x, b - y) < q) || null; vibra(12); } };
      z.addEventListener('pointerdown', e => { e.preventDefault(); toca(); }); z.juego = () => ({ fase, x, y, toca, fuera });
      const cae = () => { const p = metio ? metio[3] : 0; res.push(p); $('#n', el).textContent = total(); avance(total(), p ? 'bien' : 'mal'); $('.rondas', el).outerHTML = rondas(N, res.length); if (p) salta($('#n', el)); golpe(z, p === 1000 ? '¡SAPO!' : p === 500 ? '¡LA VIEJA!' : p ? `+${p}` : azarDe(['¡TOC!', '¡AFUERA!', '¡CLANG!']), { tam: p === 1000 ? 270 : p ? 180 : 150, ms: p === 1000 ? 900 : 560, color: p ? '#FFC62B' : '#FF7A6E', fuerza: p === 1000 ? 1 : 0 }); vibra(p === 1000 ? [40, 30, 40, 30, 140] : p ? 40 : 80); if (p === 1000) confeti(['#FFC62B', '#1E8A4C', '#FFF6E0'], 36, centro(z)); fase = 'queda'; f = 0; };
      const pinta = () => {
        rr(c, 0, 0, W, H, 0, '#7FB069'); rr(c, 14, 20, 272, 226, 10, '#8A5429'); rr(c, 22, 28, 256, 210, 6, '#C98A4B'); rr(c, 14, 246, 272, 74, 0, '#6E3F1C'); rr(c, 24, 256, 252, 54, 4, '#8A5429'); for (let k = 0; k < 6; k++) { rr(c, 32 + k * 41, 266, 32, 34, 3, '#6E3F1C'); bola(c, 48 + k * 41, 283, 3, '#FFC62B'); } rr(c, 26, 320, 14, 60, 0, '#6E3F1C'); rr(c, 260, 320, 14, 60, 0, '#6E3F1C');
        HUECOS.forEach(([a, b, q, p]) => { if (p >= 500) return; bola(c, a, b, q + 4, '#E0A91C'); bola(c, a, b, q, '#1A1210'); rotula(c, p, a, b + 1, 13, '#FFE9A6'); });
        c.lineWidth = 6; c.strokeStyle = '#E0A91C'; bola(c, 150, 64, 17, '#1A1210'); c.beginPath(); c.arc(150, 64, 18, Math.PI, 0); c.stroke(); rotula(c, 500, 150, 66, 13, '#FFE9A6');
        c.lineWidth = 3; c.strokeStyle = '#1A1210'; const o = (a, b, w, h, k) => { c.fillStyle = k; c.beginPath(); c.ellipse(a, b, w, h, 0, 0, 7); c.fill(); c.stroke(); }; o(150, 122, 34, 26, '#3E9B4F'); o(133, 98, 9, 9, '#3E9B4F'); o(167, 98, 9, 9, '#3E9B4F'); bola(c, 133, 97, 4, '#FFF6E0'); bola(c, 167, 97, 4, '#FFF6E0'); bola(c, 133, 97, 2, '#1A1210'); bola(c, 167, 97, 2, '#1A1210'); o(150, 122, 19, 17, '#1A1210'); rotula(c, 1000, 150, 123, 13, '#FFC62B');
        if (fase === 'x' || fase === 'y') { c.setLineDash([9, 6]); c.lineWidth = 4; c.strokeStyle = fase === 'x' ? '#E5322D' : '#FFFDF6'; c.beginPath(); c.moveTo(x, 28); c.lineTo(x, 244); c.stroke(); if (fase === 'y') { c.strokeStyle = '#E5322D'; c.beginPath(); c.moveTo(22, y); c.lineTo(278, y); c.stroke(); } c.setLineDash([]); }
        const s = fase === 'vuela' ? Math.min(1, f / .5) : fase === 'queda' ? 1 : 0, a = 150 + (x - 150) * s, b = 366 + (y - 366) * s - Math.sin(s * 3.14) * 70, g = fase === 'queda' ? (metio ? Math.max(0, 1 - f * 4) : 1) * 10 : 22 - 12 * s, cx = a + (fase === 'queda' && !metio ? f * 60 : 0), cy = b + (fase === 'queda' && !metio ? f * f * 420 : 0);
        if (g > .5) { bola(c, cx, cy, g + 2, '#1A1210'); bola(c, cx, cy, g, '#E0A91C'); bola(c, cx, cy, g * .6, '#FFE36B'); }
      };
      bucle(z, dt => {
        t += dt; f += dt; const [p, q] = fx[Math.min(res.length, N - 1)]; if (fase === 'x') x = 150 + 108 * Math.sin(p + t * ve()); if (fase === 'y') y = 140 + 92 * Math.sin(q + t * ve()); if (fase === 'vuela' && f >= .5) cae();
        if (fase === 'queda' && f > .75) { if (res.length === N) { fuera = true; fase = 'fin'; pinta(); const n = res.filter(q => q === 1000).length; $('#nota', el).textContent = `${res.filter(Boolean).length} de ${N} adentro${n ? `, ${n} ${n === 1 ? 'sapo' : 'sapos'}` : ''}.`; botonSeguir(el, () => fin(res)); return false; } fase = 'x'; t = 0; $('#nota', el).textContent = 'Toca para fijar la dirección.'; } pinta();
      });
    },
    vale: d => enteros(d, 10, 0, 1000) && d.every(p => !p || HUECOS.some(h => h[3] === p)),
    cuenta(P) { const n = f => P.d.map(d => d.filter(f).length), [s, e] = [n(p => p === 1000), n(Boolean)]; return { pts: P.d.map(d => d.reduce((a, b) => a + b, 0)), uni: 'Puntos', desempate: s, detalle: fila(s[0], 'en la boca del sapo', s[1]) + fila(e[0], 'fichas adentro', e[1]) }; },
  },
  {
    id: 'yaxes', nom: 'Yaxes', tipo: 'duelo', nuevo: true, lema: 'De uno en uno, de dos en dos… y que no caiga la bola.',
    reglas: ['Toca la bola para lanzarla. Mientras está arriba, levanta los yaxes que te piden.', 'Ni uno más ni uno menos: después atrápala antes de que caiga.', 'Primero de 1 en 1, luego de 2 en 2, hasta los 6 de un porrazo. Son 60 segundos.'],
    icono: '<g stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M8 44l26 10M12 58l18-18M20 36l2 26"/></g><circle cx="42" cy="20" r="15" fill="var(--rojo)"/>',
    hacer(el, r, fin) {
      const W = 300, H = 400, PISO = 352, ALTO = 292, DURA = 60, COL = ['#E5322D', '#1557D0', '#1E8A4C', '#8E2AA8', '#F07B1E', '#19A99B']; let yax = [], N = 1, vuelta = 0, van = 0, fallas = 0, etapas = 0, cogidos = 0, falta = 1, est = 'mano', t = 0, f = 0, by = PISO, corre = false, fuera = false, giro = 0;
      const tiende = () => { const l = r.baraja([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 6); yax = l.map((k, i) => ({ x: (k % 2 ? 236 : 64) + r.entre(-26, 26), y: 150 + (k >> 1) * 55 + r.entre(-10, 10), g: r() * 3, c: COL[i], e: 0 })); };
      el.innerHTML = '<div class="barra"><i id="ba"></i></div><h2 id="tit">De 1 en 1</h2><canvas class="campo" aria-label="Yaxes y una bola"></canvas><p class="nota" id="nota">Toca la bola para lanzarla.</p>'; const [z, c] = lienzoDe(el, W, H), T = () => Math.max(1.6, 2.15 - vuelta * .15), quedan = () => yax.filter(q => q.e < 2).length;
      const pon = () => { falta = Math.min(N, quedan()); $('#tit', el).textContent = `De ${N} en ${N}`; $('#nota', el).textContent = `Levanta ${falta} y atrapa la bola. Llevas ${van}.`; }; tiende(); pon();
      const falla = txt => { est = 'falla'; f = 0; fallas++; yax.forEach(q => { if (q.e === 1) q.e = 0; }); golpe(z, txt, { tam: 190, ms: 620, color: '#FF7A6E', fuerza: .4 }); vibra([120, 40, 60]); avance(van, 'mal'); };
      const toca = (x, y) => {
        if (fuera) return; if (est === 'mano') { if (Math.hypot(x - 150, y - PISO) > 58) return; if (!corre) { corre = true; baraReloj(el, DURA * 1000); } est = 'aire'; f = 0; cogidos = 0; vibra(15); return; } if (est !== 'aire') return;
        if (f > T() * .5 && Math.hypot(x - 150, y - by) < 48) { if (cogidos < falta) return falla('¡TE FALTÓ!'); yax.forEach(q => { if (q.e === 1) q.e = 2; }); van += falta; avance(van, 'bien'); vibra([15, 20, 30]); est = 'mano'; if (!quedan()) { etapas++; golpe(z, N === 6 ? '¡LOS SEIS!' : `¡AHORA DE ${N + 1}!`, { tam: 190, ms: 640, fuerza: 0 }); if (++N > 6) { N = 2; vuelta++; } tiende(); } pon(); return; }
        const q = yax.filter(q => !q.e).map(q => [Math.hypot(q.x - x, q.y - y), q]).sort((a, b) => a[0] - b[0])[0]; if (!q || q[0] > 34) return; if (cogidos === falta) return falla('¡UNO DE MÁS!'); q[1].e = 1; cogidos++; vibra(8);
      };
      z.addEventListener('pointerdown', e => { e.preventDefault(); toca(...enLienzo(z, e, W, H)); }); z.juego = () => ({ est, by, falta, cogidos, yax, sube: f <= T() * .5, fuera });
      bucle(z, dt => {
        if (corre) t += dt; f += dt; giro += dt * 6; by = PISO; if (est === 'aire') { const s = f / T(); by = PISO - ALTO * 4 * s * (1 - s); if (s >= 1) { by = PISO; falla('¡SE CAYÓ!'); } } else if (est === 'falla') { by = PISO - Math.abs(Math.sin(f * 9)) * 26 * Math.max(0, 1 - f * 1.6); if (f > .75) { est = 'mano'; pon(); } }
        rr(c, 0, 0, W, H, 0, '#D9CDB8'); c.strokeStyle = '#C4B59A'; c.lineWidth = 3; c.beginPath(); for (let k = 1; k < 4; k++) { c.moveTo(k * 75, 0); c.lineTo(k * 75, H); c.moveTo(0, k * 100); c.lineTo(W, k * 100); } c.stroke();
        for (const q of yax) { if (q.e) continue; c.save(); c.translate(q.x, q.y); c.rotate(q.g); c.lineCap = 'round'; for (const [k, a] of [['#1A1210', 11], [q.c, 6]]) { c.strokeStyle = k; c.lineWidth = a; c.beginPath(); for (let u = 0; u < 3; u++) { const g = u * 1.047; c.moveTo(-Math.cos(g) * 17, -Math.sin(g) * 17); c.lineTo(Math.cos(g) * 17, Math.sin(g) * 17); } c.stroke(); } c.restore(); }
        c.fillStyle = '#0003'; c.beginPath(); c.ellipse(150, PISO + 20, 12 + (by / PISO) * 14, 6, 0, 0, 7); c.fill(); if (est === 'mano') bola(c, 150, by, 28 + Math.sin(giro) * 3, '#FFC62B'); if (est === 'aire' && cogidos === falta && f > T() * .5) { c.strokeStyle = '#1E8A4C'; c.lineWidth = 5; c.beginPath(); c.arc(150, by, 32, 0, 7); c.stroke(); } bola(c, 150, by, 21, '#1A1210'); bola(c, 150, by, 18, '#E5322D'); bola(c, 144, by - 6, 5, '#FF9A8E');
        for (let k = 0; k < falta; k++) { bola(c, 150 + (k - (falta - 1) / 2) * 20, 24, 8, '#1A1210'); bola(c, 150 + (k - (falta - 1) / 2) * 20, 24, 5.5, k < cogidos && est === 'aire' ? '#3DBE5B' : '#FFFDF6'); }
        if (t >= DURA && est !== 'aire') { fuera = true; $('#tit', el).textContent = `${van} yaxes`; $('#nota', el).textContent = `Con ${fallas} ${fallas === 1 ? 'falla' : 'fallas'}.`; golpe(z, '¡A TOMAR LONCHE!', { tam: 240 }); botonSeguir(el, () => fin([van, Math.min(fallas, 400), etapas])); return false; }
      });
    },
    vale: d => enteros(d, 3, 0, 400),
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'Yaxes', desempate: [-a[1], -b[1]], detalle: fila(a[2], 'etapas completas', b[2]) + fila(a[1], 'fallas', b[1]) }; },
  },
  {
    id: 'bolitas', nom: 'Bolitas', tipo: 'duelo', nuevo: true, lema: 'Las que sacas del círculo, te las llevas.',
    reglas: ['Jala tu bolita para atrás, apunta y suelta.', 'Cada una que sacas del círculo vale 1. La lechera, que es la blanca, vale 3.', 'Tienes 5 tiros. Si empatan, gana al que le sobraron más.'],
    icono: '<circle cx="24" cy="22" r="17"/><circle cx="47" cy="40" r="12" fill="var(--rojo)"/><circle cx="17" cy="51" r="9"/><path d="M14 22q10-12 20 0-10 10-20 0z" fill="var(--papel)"/>',
    hacer(el, r, fin) {
      const W = 300, H = 400, CX = 150, CY = 142, R = 98, B = 11, Q = 14, TIROS = 5; let tiros = 0, sacadas = 0, puntos = 0, mueve = false, de = null, a = null, fuera = false, quieto = 0;
      const giro = r() * 6.28, bs = [{ x: CX, y: CY, w: 1 }]; for (let k = 0; k < 4; k++) bs.push({ x: CX + Math.cos(giro + k * 1.57) * 34, y: CY + Math.sin(giro + k * 1.57) * 34 }); for (let k = 0; k < 7; k++) bs.push({ x: CX + Math.cos(giro + k * .8976) * 70, y: CY + Math.sin(giro + k * .8976) * 70 });
      bs.forEach((b, i) => Object.assign(b, { vx: 0, vy: 0, q: B, c: b.w ? '#FFFDF6' : COLOR_BOLITA[i % 5], g: r() * 3 })); const mia = { x: CX, y: 336, vx: 0, vy: 0, q: Q, mia: 1, c: '#FFC62B', g: 0 };
      el.innerHTML = `${rondas(TIROS, 0)}<p class="cifra" id="n">0</p><canvas class="campo" aria-label="Círculo de bolitas"></canvas><p class="nota" id="nota">Jala la amarilla para atrás y suelta.</p>`; const [z, c] = lienzoDe(el, W, H), dentro = () => bs.filter(b => !b.sale);
      const jalon = () => { if (!de || !a) return null; let x = de[0] - a[0], y = de[1] - a[1]; const l = Math.hypot(x, y); if (l < 12) return null; const k = Math.min(l, 90) / l; return [x * k, y * k]; };
      z.addEventListener('pointerdown', e => { e.preventDefault(); if (mueve || fuera) return; try { z.setPointerCapture(e.pointerId); } catch { /* dedo de mentira en las pruebas */ } de = a = enLienzo(z, e, W, H); }); z.addEventListener('pointermove', e => { if (de) a = enLienzo(z, e, W, H); }); z.addEventListener('pointercancel', () => { de = a = null; });
      z.addEventListener('pointerup', () => { const j = jalon(); de = a = null; if (!j || mueve || fuera) return; mia.vx = j[0] * 7; mia.vy = j[1] * 7; mueve = true; quieto = 0; tiros++; $('.rondas', el).outerHTML = rondas(TIROS, tiros); vibra(20); }); z.juego = () => ({ mueve, fuera, bs: dentro(), mia, CX, CY });
      const anda = h => {
        const l = [mia, ...bs.filter(b => !b.ida)]; for (const b of l) { b.x += b.vx * h; b.y += b.vy * h; const k = Math.exp(-1.5 * h), v = Math.hypot(b.vx, b.vy), n = Math.max(0, v * k - 26 * h); b.vx *= v ? n / v : 0; b.vy *= v ? n / v : 0; if (b.sale) { if (b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > H + 20) b.ida = true; continue; } if (b.x < b.q || b.x > W - b.q) { b.vx *= -.7; b.x = lim(b.x, b.q, W - b.q); } if (b.y < b.q || b.y > H - b.q) { b.vy *= -.7; b.y = lim(b.y, b.q, H - b.q); } }
        for (let i = 0; i < l.length; i++) for (let k = i + 1; k < l.length; k++) { const p = l[i], q = l[k]; if (p.sale || q.sale) continue; const x = q.x - p.x, y = q.y - p.y, d = Math.hypot(x, y) || .01, s = p.q + q.q - d; if (s <= 0) continue; const nx = x / d, ny = y / d, m1 = p.mia ? 1.7 : 1, m2 = q.mia ? 1.7 : 1, v = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; p.x -= nx * s * m2 / (m1 + m2); p.y -= ny * s * m2 / (m1 + m2); q.x += nx * s * m1 / (m1 + m2); q.y += ny * s * m1 / (m1 + m2); if (v <= 0) continue; const j = 1.93 * v / (1 / m1 + 1 / m2); p.vx -= j / m1 * nx; p.vy -= j / m1 * ny; q.vx += j / m2 * nx; q.vy += j / m2 * ny; if (v > 90) vibra(6); }
        for (const b of bs) if (!b.sale && Math.hypot(b.x - CX, b.y - CY) > R + 3) { b.sale = true; sacadas++; puntos += b.w ? 3 : 1; $('#n', el).textContent = puntos; salta($('#n', el)); avance(puntos, 'bien'); golpe(z, b.w ? '¡LA LECHERA!' : azarDe(['¡MÍA!', '¡AFUERA!', '¡CHAU!']), { tam: b.w ? 210 : 130, ms: 520, fuerza: 0 }); vibra(b.w ? [30, 30, 80] : 30); }
      };
      bucle(z, dt => {
        if (mueve) { for (let k = 0; k < 6; k++) anda(dt / 6); quieto += dt; if (quieto > 7 || [mia, ...bs.filter(b => !b.ida)].every(b => Math.hypot(b.vx, b.vy) < 5)) { mueve = false; [mia, ...bs].forEach(b => { b.vx = b.vy = 0; }); bs.forEach(b => { if (b.sale) b.ida = true; }); mia.x = CX; mia.y = 336; if (tiros >= TIROS || !dentro().length) fuera = true; } }
        rr(c, 0, 0, W, H, 0, '#B98A5A'); c.fillStyle = '#AD7E4F'; for (let k = 0; k < 26; k++) c.fillRect(k * 71 % W, k * 113 % H, 7, 3); c.lineWidth = 5; c.strokeStyle = '#FFF6E0'; c.beginPath(); c.arc(CX, CY, R, 0, 7); c.stroke(); c.setLineDash([8, 7]); c.lineWidth = 3; c.beginPath(); c.moveTo(20, 304); c.lineTo(W - 20, 304); c.stroke(); c.setLineDash([]);
        const j = jalon(); if (j) { const l = Math.hypot(...j); c.strokeStyle = '#E5322D'; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([2, 10]); c.beginPath(); c.moveTo(mia.x, mia.y); c.lineTo(mia.x + j[0] * 1.5, mia.y + j[1] * 1.5); c.stroke(); c.setLineDash([]); rr(c, 60, 384, 180, 8, 4, '#0003'); rr(c, 60, 384, 180 * l / 90, 8, 4, '#E5322D'); }
        for (const b of [...bs, mia]) { if (b.ida) continue; bola(c, b.x + 2, b.y + 4, b.q, '#0003'); bola(c, b.x, b.y, b.q + 1.5, '#1A1210'); bola(c, b.x, b.y, b.q - .5, b.c); c.save(); c.translate(b.x, b.y); c.rotate(b.g + (b.x + b.y) / 22); c.fillStyle = b.w ? '#D5D9DE' : '#FFFDF6'; c.beginPath(); c.ellipse(0, 0, b.q * .72, b.q * .27, 0, 0, 7); c.fill(); c.restore(); bola(c, b.x - b.q * .35, b.y - b.q * .4, b.q * .2, '#fff'); }
        if (fuera) { $('#nota', el).textContent = `Sacaste ${sacadas} de 12${TIROS - tiros ? `, y te sobraron ${TIROS - tiros}` : ''}.`; golpe(z, dentro().length ? '¡RECOJAN!' : '¡TE LLEVASTE TODO!', { tam: 230 }); botonSeguir(el, () => fin([puntos, sacadas, TIROS - tiros])); return false; }
      });
    },
    vale: d => enteros(d, 3, 0, 14) && d[1] <= 12 && d[2] <= 4,
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'Puntos', desempate: [a[2], b[2]], detalle: fila(a[1], 'bolitas afuera', b[1]) + fila(a[2], 'tiros que sobraron', b[2]) }; },
  },
  {
    id: 'globos', nom: 'Mundial de globos', tipo: 'duelo', nuevo: true, lema: 'Que no toque el piso. El primer campeón fue peruano.',
    reglas: ['Toca el globo para mantenerlo arriba. Si le das a un costado, se va para el otro.', 'Cada rato entra otro globo, y después prenden el ventilador.', 'A la tercera vez que uno toca el piso, se acabó. Gana el que aguanta más.'],
    icono: '<path d="M32 4q18 0 18 20 0 16-14 22h-8Q14 40 14 24 14 4 32 4z" fill="var(--rojo)"/><path d="M28 46h8l3 6H25z"/><path d="M32 52q-6 5 0 10" stroke="currentColor" stroke-width="3" fill="none"/><path d="M23 18q2-7 8-7" stroke="var(--papel)" stroke-width="4" fill="none" stroke-linecap="round"/>',
    hacer(el, r, fin) {
      const W = 300, H = 400, PISO = 372, Q = 25, TOPE = 90, COL = ['#E5322D', '#1557D0', '#FFC62B', '#8E2AA8'], sale = Array.from({ length: 40 }, () => r.entre(60, 240)), gs = []; let t = 0, k = 0, caidas = 0, toques = 0, corre = false, fuera = false, dicho = -1; const aire = r() * 6;
      el.innerHTML = `${rondas(3, 0)}<p class="cifra" id="n">0.0</p><canvas class="campo" aria-label="Sala con globos: tócalos para que no caigan"></canvas><p class="nota" id="nota">Toca el globo para empezar.</p>`; const [z, c] = lienzoDe(el, W, H), nace = i => { gs[i] = { x: sale[k++ % 40], y: 90, vx: 0, vy: 0, c: COL[i], g: 0, n: 0 }; }; nace(0);
      z.addEventListener('pointerdown', e => { e.preventDefault(); if (fuera) return; const [x, y] = enLienzo(z, e, W, H), g = gs.filter(g => g && !(g.muere > 0)).map(g => [Math.hypot(g.x - x, g.y - y), g]).sort((a, b) => a[0] - b[0])[0]; if (!g || g[0] > 46) return; if (!corre) { corre = true; $('#nota', el).textContent = 'Que no toque el piso.'; } toques++; g[1].vy = -235; g[1].vx = lim(g[1].vx * .4 + (g[1].x - x) * 5.5, -170, 170); g[1].n = 1; vibra(8); }); z.juego = () => ({ gs, fuera, corre });
      const pinta = v => {
        rr(c, 0, 0, W, H, 0, '#FFE3B8'); rr(c, 0, PISO, W, 30, 0, '#A8683A'); rr(c, 0, PISO - 6, W, 6, 0, '#7A4A26'); rr(c, 24, 40, 66, 50, 3, '#8A5429'); rr(c, 29, 45, 56, 40, 2, '#BFE6FF'); c.fillStyle = '#6FB38A'; c.beginPath(); c.moveTo(29, 85); c.lineTo(50, 60); c.lineTo(64, 74); c.lineTo(74, 64); c.lineTo(85, 85); c.fill(); rr(c, 18, 296, 128, 50, 12, '#D9607A'); rr(c, 10, 316, 144, 48, 12, '#E8798F'); rr(c, 18, 362, 12, 12, 0, '#7A4A26'); rr(c, 134, 362, 12, 12, 0, '#7A4A26'); rr(c, 204, 322, 72, 10, 3, '#8A5429'); rr(c, 210, 332, 8, 40, 0, '#8A5429'); rr(c, 262, 332, 8, 40, 0, '#8A5429'); rr(c, 226, 296, 22, 26, 6, '#1557D0'); c.strokeStyle = '#1E8A4C'; c.lineWidth = 3; for (const q of [-9, 0, 9]) { c.beginPath(); c.moveTo(237, 298); c.lineTo(237 + q, 276); c.stroke(); bola(c, 237 + q, 273, 6, '#FF2E93'); }
        if (v) { c.strokeStyle = '#ffffffaa'; c.lineWidth = 3; for (let q = 0; q < 5; q++) { const x = (t * v * 2.4 + q * 77) % 360, a = v > 0 ? x - 30 : 330 + x % 360 - 360; c.beginPath(); c.moveTo(a, 110 + q * 38); c.lineTo(a + 34, 110 + q * 38); c.stroke(); } }
        for (const g of gs) { if (!g) continue; if (g.muere > 0) { for (let q = 0; q < 8; q++) { const a = q * .785, d = (1 - g.muere) * 60; bola(c, g.x + Math.cos(a) * d, PISO - 24 + Math.sin(a) * d, 4 * g.muere, g.c); } continue; } const s = 1 + g.n * .18; c.save(); c.translate(g.x, g.y); c.rotate(lim(g.vx / 500, -.4, .4)); c.strokeStyle = '#1A1210'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, Q); c.quadraticCurveTo(8, Q + 14, -2, Q + 26); c.stroke(); c.scale(s, 2 - s); c.lineWidth = 3; c.fillStyle = g.c; c.beginPath(); c.ellipse(0, 0, Q - 2, Q + 2, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-5, Q + 8); c.lineTo(5, Q + 8); c.lineTo(0, Q + 1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffffff99'; c.beginPath(); c.ellipse(-9, -9, 5, 8, .5, 0, 7); c.fill(); c.restore(); }
      };
      const acaba = () => { fuera = true; $('#nota', el).textContent = `Aguantaste ${t.toFixed(1)} segundos con ${toques} toques.`; golpe(z, t >= TOPE ? '¡CAMPEÓN MUNDIAL!' : '¡AL PISO!', { tam: 250, color: t >= TOPE ? '#FFC62B' : '#FF7A6E' }); botonSeguir(el, () => fin([Math.min(TOPE * 10, Math.round(t * 10)), Math.min(toques, 2000)])); };
      bucle(z, dt => {
        const v = corre && t > 28 ? Math.sin(t * .7 + aire) * (40 + t) : 0; if (corre) { t += dt; const n = t > 60 ? 4 : t > 36 ? 3 : t > 14 ? 2 : 1; for (let i = 0; i < n; i++) if (!gs[i]) { nace(i); golpe(z, '¡OTRO GLOBO!', { tam: 150, ms: 600, fuerza: 0 }); } if (v && !gs.viento) { gs.viento = true; $('#nota', el).textContent = '¡Prendieron el ventilador!'; } }
        gs.forEach((g, i) => {
          if (!g) return; g.n = Math.max(0, g.n - dt * 5); if (g.muere > 0) { g.muere -= dt * 1.6; if (g.muere <= 0) nace(i); return; } if (!corre) { g.y = 200 + Math.sin(performance.now() / 300) * 8; return; }
          g.vy = Math.min(g.vy + (150 + t * 2.4) * dt, 92 + t * 1.7); g.vx += (v - g.vx) * dt * .8; g.x += g.vx * dt; g.y += g.vy * dt; if (g.x < Q || g.x > W - Q) { g.x = lim(g.x, Q, W - Q); g.vx *= -.75; } if (g.y < Q) { g.y = Q; g.vy = Math.abs(g.vy) * .3; }
          if (g.y > PISO - Q - 4 && !fuera) { caidas++; g.muere = 1; golpe(z, azarDe(['¡PISO!', '¡PUM!', '¡SE CAYÓ!']), { tam: 200, ms: 700, color: '#FF7A6E' }); vibra([140, 50, 90]); avance(t.toFixed(1), 'mal'); $('.rondas', el).outerHTML = rondas(3, caidas); }
        });
        if (corre) { $('#n', el).textContent = t.toFixed(1); if (Math.floor(t) !== dicho) { dicho = Math.floor(t); avance(t.toFixed(0)); } } pinta(v); if (!fuera && (caidas >= 3 || t >= TOPE)) { acaba(); return false; }
      });
    },
    vale: d => enteros(d, 2, 0, 2000) && d[0] <= 900,
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], ver: enSegundos, uni: 'Lo que aguantó', desempate: [a[1], b[1]], detalle: fila(a[1], 'toques', b[1]) }; },
  },
  {
    id: 'baja', nom: 'Esquina, baja', tipo: 'duelo', nuevo: true, lema: 'Baja, baja, baja… y que no te aplaste el techo.',
    reglas: ['Deja el dedo a la izquierda o a la derecha para caminar y ve cayendo de techo en techo.', 'Si te quedas, te pinchas arriba. Si no caes en ninguno, te vas de largo.', 'Los techos con vidrios también pinchan. Tienes 3 vidas y vale cuántos techos bajaste.'],
    icono: '<path d="M4 18h28v7H4zM30 36h30v7H30zM8 54h28v7H8z"/><circle cx="42" cy="26" r="9" fill="var(--rojo)"/><path d="M4 2l6 10 6-10 6 10 6-10 6 10 6-10 6 10 6-10 6 10" fill="none" stroke="currentColor" stroke-width="4"/>',
    hacer(el, r, fin) {
      const W = 300, H = 400, D = 66, Q = 15, TOPE = 90, F = []; for (let i = 0, x = 150, a = false; i < 900; i++) { const d = r.entre(48, 130) * (r() < .5 ? -1 : 1); x = lim(x + (x + d < 44 || x + d > 256 ? -d : d), 44, 256); a = i > 5 && !a && r() < Math.min(.3, .1 + i * .003); F.push({ x, w: Math.max(34, 44 - i * .06), a }); }
      let cam = 0, t = 0, vidas = 3, n = 0, lado = 0, fuera = false, corre = false, salvo = 0, golpeado = 0; const Y = i => 200 + i * D - cam, p = { x: F[0].x, y: Y(0) - Q, vy: 0, en: 0 }, ve = () => Math.min(175, 46 + t * 1.55); retrato(S.yo.m);
      el.innerHTML = `<p class="cifra" id="n">0</p><canvas class="campo" aria-label="Techos que suben: toca a un lado para caminar"></canvas><p class="nota" id="nota">Deja el dedo a un lado para caminar.</p>`; const [z, c] = lienzoDe(el, W, H), dedos = new Map(), mira = () => { lado = [...dedos.values()].at(-1) || 0; if (lado) corre = true; };
      z.addEventListener('pointerdown', e => { e.preventDefault(); try { z.setPointerCapture(e.pointerId); } catch { /* dedo de mentira en las pruebas */ } dedos.set(e.pointerId, enLienzo(z, e, W, H)[0] < W / 2 ? -1 : 1); mira(); }); z.addEventListener('pointermove', e => { if (dedos.has(e.pointerId)) { dedos.set(e.pointerId, enLienzo(z, e, W, H)[0] < W / 2 ? -1 : 1); mira(); } }); ['pointerup', 'pointercancel'].forEach(q => z.addEventListener(q, e => { dedos.delete(e.pointerId); mira(); }));
      const tecla = e => { if (!z.isConnected) { removeEventListener('keydown', tecla); return removeEventListener('keyup', tecla); } const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.type === 'keydown' ? dedos.set('t', d) : dedos.delete('t'); mira(); } }; addEventListener('keydown', tecla); addEventListener('keyup', tecla);
      z.juego = () => ({ p, F, Y, fuera, anda: d => { d ? dedos.set('t', d) : dedos.delete('t'); mira(); corre = true; } });
      const muere = txt => { vidas--; golpe(z, txt, { tam: 210, ms: 720, color: '#FF7A6E', fuerza: .7 }); vibra([160, 50, 90]); avance(n, 'mal'); if (!vidas) { fuera = true; return; } let i = Math.ceil((cam - 20) / D); while (F[i].a) i++; n = Math.max(n, i); p.x = F[i].x; p.y = Y(i) - Q; p.vy = 0; p.en = i; salvo = 1.6; };
      const pinta = () => {
        rr(c, 0, 0, W, H, 0, '#8FD0F7'); c.fillStyle = '#7ABFE8'; for (let k = 0; k < 7; k++) { const x = k * 53 - 20, y = 90 + k * 97 % 200 - cam * .25 % 420; for (const q of [y, y + 420]) c.fillRect(x, q, 40, 260); }
        for (let i = Math.max(0, Math.floor((cam - 220) / D)); i < F.length; i++) { const y = Y(i); if (y > H + 10) break; if (y < -10) continue; const f = F[i]; rr(c, f.x - f.w, y, f.w * 2, 12, 3, f.a ? '#6E3F1C' : '#C9512E'); c.strokeStyle = '#1A1210'; c.lineWidth = 2; if (f.a) { c.fillStyle = '#5FBF7A'; for (let x = f.x - f.w + 2; x < f.x + f.w - 6; x += 11) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y - 13); c.lineTo(x + 10, y); c.closePath(); c.fill(); c.stroke(); } } else { c.beginPath(); for (let x = f.x - f.w + 8; x < f.x + f.w; x += 10) { c.moveTo(x, y + 1); c.lineTo(x, y + 11); } c.stroke(); } }
        c.fillStyle = '#B9C0C9'; c.strokeStyle = '#1A1210'; c.lineWidth = 2; for (let x = 0; x < W; x += 20) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 10, 17); c.lineTo(x + 20, 0); c.closePath(); c.fill(); c.stroke(); } for (let k = 0; k < 3; k++) { bola(c, 264 + k * 0 - (2 - k) * 20 + 14, 34, 7, '#1A1210'); bola(c, 264 - (2 - k) * 20 + 14, 34, 5, k < vidas ? '#E5322D' : '#FFFDF6'); }
        if (!(salvo > 0 && Math.floor(salvo * 9) % 2)) { c.save(); c.translate(p.x, p.y); c.rotate(p.en < 0 ? lado * .25 : Math.sin(t * 16) * .08 * Math.abs(lado)); enMedio(c, retrato(S.yo.m), 0, -5, 42, 47); c.restore(); }
      };
      bucle(z, dt => {
        const paso = dt / 2; for (let k = 0; k < 2 && corre && !fuera; k++) {
          t += paso; salvo = Math.max(0, salvo - paso); const sube = ve() * paso; cam += sube; const antes = p.y + Q; p.x = lim(p.x + lado * 178 * paso, Q, W - Q);
          if (p.en >= 0) { const f = F[p.en]; p.y = Y(p.en) - Q; if (Math.abs(p.x - f.x) > f.w + 7) { p.dejo = p.en; p.en = -1; p.vy = 30; } }
          else { p.vy = Math.min(p.vy + 820 * paso, 340); p.y += p.vy * paso; const i = F.findIndex((f, i) => { const y = Y(i); return i !== p.dejo && y > -20 && antes <= y + sube + 2 && p.y + Q >= y && Math.abs(p.x - f.x) <= f.w + 7; }); if (i >= 0) { p.en = i; p.y = Y(i) - Q; p.vy = 0; if (i > n) { n = i; $('#n', el).textContent = n; salta($('#n', el)); avance(n, 'bien'); vibra(8); } if (F[i].a && !salvo) muere('¡VIDRIOS!'); } }
          if (fuera) break; if (p.y - Q < 14) { if (salvo) { p.en = -1; p.y = 14 + Q; p.vy = 60; } else muere('¡TE PINCHASTE!'); } else if (p.y > H + 24) muere('¡TE FUISTE DE LARGO!');
        }
        pinta(); if (fuera || t >= TOPE) { fuera = true; $('#n', el).textContent = n; $('#nota', el).textContent = `Bajaste ${n} techos en ${Math.round(t)} segundos.`; if (vidas) golpe(z, '¡LLEGASTE!', { tam: 230 }); botonSeguir(el, () => fin([Math.min(n, 899), vidas])); return false; }
      });
    },
    vale: d => enteros(d, 2, 0, 899) && d[1] <= 3,
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'Techos', desempate: [a[1], b[1]], detalle: fila(a[1], 'vidas que le quedaron', b[1]) }; },
  },
  {
    id: 'picas', nom: 'Picas y fijas', tipo: 'duelo', nuevo: true, lema: 'El de la última hoja del cuaderno.',
    reglas: ['Hay un número secreto de 4 cifras, del 1 al 8 y sin repetir. Es el mismo para todos.', 'Fija: esa cifra está y en su sitio. Pica: está, pero en otro sitio.', 'Tienes 10 intentos. Gana el que lo saca en menos; si empatan, el más rápido.'],
    icono: '<rect x="6" y="6" width="52" height="52" rx="6"/><circle cx="20" cy="22" r="6" fill="var(--rojo)"/><circle cx="38" cy="22" r="6" fill="var(--rojo)"/><circle cx="20" cy="42" r="5" fill="none" stroke="var(--papel)" stroke-width="3.500"/><path d="M32 42h18" stroke="var(--papel)" stroke-width="5" stroke-linecap="round"/>',
    hacer(el, r, fin) {
      const N = 10, clave = r.baraja([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4), hechos = []; let va = [], fuera = false; const ini = performance.now();
      el.innerHTML = `<div class="intentos">${Array.from({ length: N }, (_, i) => `<p data-n="${i}"><i>${i + 1}</i><b></b><span></span></p>`).join('')}</div><p class="nota leyenda"><u class="fija"></u> fija: en su sitio <u class="pica"></u> pica: en otro sitio</p><div class="casillas">${'<b></b>'.repeat(4)}</div><div class="teclado8">${[1, 2, 3, 4, 5, 6, 7, 8].map(k => `<button data-c="${k}">${k}</button>`).join('')}</div><div class="dos"><button class="grande" id="borra">Borrar</button><button class="grande" id="prueba4">Probar</button></div>`;
      const pinta = () => { $$('.casillas b', el).forEach((b, i) => { b.textContent = va[i] ?? ''; b.classList.toggle('es', i === va.length); }); $$('[data-c]', el).forEach(b => { b.disabled = fuera || va.includes(+b.dataset.c) || va.length > 3; }); $('#borra', el).disabled = fuera || !va.length; $('#prueba4', el).disabled = fuera || va.length < 4; $$('.intentos p', el).forEach((p, i) => p.classList.toggle('toca', i === hechos.length && !fuera)); };
      $$('[data-c]', el).forEach(b => b.onclick = () => { va.push(+b.dataset.c); vibra(8); pinta(); }); $('#borra', el).onclick = () => { va.pop(); pinta(); };
      $('#prueba4', el).onclick = () => {
        const [f, p] = picasDe(va, clave), q = $(`[data-n="${hechos.length}"]`, el); $('b', q).textContent = va.join(' '); $('span', q).innerHTML = '<u class="fija"></u>'.repeat(f) + '<u class="pica"></u>'.repeat(p) || '<em>nada</em>'; anima(q, [{ scale: .7 }, { scale: 1.06 }, { scale: 1 }], { duration: 220 }); hechos.push(va); va = []; const ya = f === 4; avance(`${hechos.length}/${N}`, ya ? 'bien' : ''); vibra(ya ? [40, 30, 120] : 20);
        if (ya || hechos.length === N) { fuera = true; const n = ya ? hechos.length : N + 1, ds = Math.min(9000, Math.round((performance.now() - ini) / 100)); golpe($('.casillas', el), ya ? '¡CUATRO FIJAS!' : '¡NO SALIÓ!', { tam: 230, color: ya ? '#FFC62B' : '#FF7A6E' }); $('.teclado8', el).remove(); $('.dos', el).remove(); $$('.casillas b', el).forEach((b, i) => { b.textContent = clave[i]; b.className = 'abierta'; }); $('.leyenda', el).textContent = ya ? `Lo sacaste en ${n} ${n === 1 ? 'intento' : 'intentos'}.` : 'El número era este.'; botonSeguir(el, () => fin([n, ds])); return; } pinta();
      }; $('.casillas', el).juego = () => ({ hechos, fuera, clave }); pinta();
    },
    vale: d => enteros(d, 2, 1, 9000) && d[0] <= 11,
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], menos: true, ver: v => v > 10 ? 'No' : String(v), uni: 'Intentos', desempate: [a[1], b[1]], detalle: fila(enSegundos(a[1]), 'pensando', enSegundos(b[1])) }; },
  },
  { id: 'remate', nom: 'El remate', tipo: 'vivo', nuevo: true, lema: 'Ofrece mucho, ofrece poco… o hazle pagar de más.',
    reglas: ['Se rematan 7 cosas, una por una. Cada uno tiene 7 billetes, del 1 al 7, y usa uno cada vez.', 'Escogen a escondidas. El que ofreció más se lleva la cosa; los dos pierden su billete.', 'Si ofrecen igual, se junta con la que sigue. Gana el que suma más.'],
    icono: '<path d="M10 24L30 6l14 15-20 18z"/><path d="M32 28l24 25-6 6-25-25z" fill="var(--rojo)"/><path d="M4 52h26v8H4z"/>' },
  { id: 'piedritas', nom: 'Las piedritas', tipo: 'vivo', nuevo: true, lema: 'El Bantumi de los Nokia. Fácil de jugar, bravo de ganar.',
    reglas: ['Toca uno de tus huecos: sus piedritas se reparten de a una hacia la derecha, pasando por tu casa.', 'Si la última cae en tu casa, juegas otra vez. Si cae en un hueco tuyo vacío, te llevas las de enfrente.', 'Gana el que junta más en su casa. Tienen 20 segundos por jugada.'],
    icono: '<rect x="2" y="14" width="60" height="36" rx="15"/><g fill="var(--papel)"><circle cx="20" cy="25" r="6"/><circle cx="36" cy="25" r="6"/><circle cx="20" cy="40" r="6"/></g><circle cx="36" cy="40" r="6" fill="var(--rojo)"/><rect x="47" y="21" width="9" height="22" rx="4.500" fill="var(--rojo)"/>' },
];
JUEGOS.push(...ANTIGUOS); ANTIGUOS.forEach(j => { JUEGO[j.id] = j; }); FINOS.push('sapo', 'yaxes', 'bolitas', 'globos', 'baja');
CATEGORIAS.find(c => c[0] === 'Malicia')[1].unshift('remate'); CATEGORIAS.push(['De antes', ['sapo', 'bolitas', 'yaxes', 'globos', 'baja', 'piedritas', 'picas', 'cuadros']]);
Object.assign(EMPIEZA, { picas: '0/10' }); Object.assign(UNI, { remate: 'Puntos', piedritas: 'Piedritas' });

const LOTES = ['Una licuadora sin tapa', 'El loro que insulta', 'La guitarra del tío', 'Un televisor de los gordos', 'Una sola sayonara', 'El toro de Pucará', 'La bicicleta sin freno', 'Un saco de papas', 'La camiseta del 82', 'El celular con yapa', 'Un colchón con historia', 'La olla de la abuela', 'El cuadro de los perritos', 'Un pasaje a Huancayo'];
const lotesDe = r => { const n = r.baraja(LOTES); return r.baraja([1, 2, 3, 4, 5, 6, 7]).map((v, i) => [v, n[i]]); };
// Las piedritas: huecos 0–5 y casa 6 del anfitrión; 7–12 y casa 13 del invitado. Devuelve por dónde pasa, cómo queda y si repite.
const CASA = [6, 13], tablero0 = () => Array.from({ length: 14 }, (_, i) => i % 7 === 6 ? 0 : 4), huecosDe = q => [0, 1, 2, 3, 4, 5].map(i => q * 7 + i);
function siembra(T0, q, h) {
  const T = [...T0], pasa = []; let n = T[h], i = h; T[h] = 0; while (n--) { do i = (i + 1) % 14; while (i === CASA[1 - q]); T[i]++; pasa.push(i); }
  const otra = i === CASA[q], ef = 12 - i; let come = 0; if (!otra && huecosDe(q).includes(i) && T[i] === 1 && T[ef]) { come = T[ef] + 1; T[CASA[q]] += come; T[i] = T[ef] = 0; }
  const fin = [0, 1].some(k => huecosDe(k).every(j => !T[j])); if (fin) [0, 1].forEach(k => huecosDe(k).forEach(j => { T[CASA[k]] += T[j]; T[j] = 0; })); return { T, pasa, otra, come, fin, ultima: i };
}

Object.assign(VIVOS, {
  async remate(x) {
    const { el, rol } = x, lotes = lotesDe(x.r), mano = [[1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6, 7]], pts = [0, 0], cosas = [0, 0], det = []; let junta = [];
    for (let i = 0; i < 7; i++) {
      junta.push(lotes[i]); const vale = junta.reduce((s, l) => s + l[0], 0), mia = mano[rol], suya = mano[1 - rol];
      el.innerHTML = `${rondas(7, i)}<div class="lote"><span>${junta.length > 1 ? `Van ${junta.length} juntas` : 'Se remata'}</span><b>${esc(junta.at(-1)[1])}${junta.length > 1 ? ` y ${junta.length - 1} más` : ''}</b><strong>${vale} ${vale === 1 ? 'punto' : 'puntos'}</strong></div><div class="ofertas"><div>${mascara(x.yo.m)}<span id="oa" class="billete7">?</span></div><div>${mascara(x.otro.m)}<span id="ob" class="billete7">?</span></div></div><h2 id="tit">¿Cuánto ofreces?</h2><div class="barra"><i id="ba"></i></div><div class="billetes7">${[1, 2, 3, 4, 5, 6, 7].map(k => `<button data-c="${k}" ${mia.includes(k) ? '' : 'disabled'}>${k}</button>`).join('')}</div><p class="nota">A ${esc(x.otro.n)} le quedan: ${suya.join(', ')}</p>`;
      const a = await new Promise(ok => { const para = conReloj(el, 20000, () => ok(azarDe(mia))); $$('[data-c]', el).forEach(b => b.onclick = () => { para(); ok(+b.dataset.c); }); }); x.sigo(); $$('[data-c]', el).forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', +b.dataset.c === a); }); $('#oa', el).textContent = a; $('#tit', el).textContent = `Falta ${x.otro.n}`;
      const b = await x.cambia('r' + i, a); x.sigo(); if (!suya.includes(b)) throw Error('jugada'); mano[rol] = mia.filter(k => k !== a); mano[1 - rol] = suya.filter(k => k !== b); await espera(250); x.sigo(); $('#ob', el).textContent = b; salta($('#oa', el)); salta($('#ob', el));
      const [p, s] = orden(rol, a, b), g = quienGana([p, s]), nombre = junta.length > 1 ? `${junta.length} cosas` : junta[0][1]; det.push([String(p), `${nombre} (${vale})`, String(s), g]);
      if (g < 0) { $('#tit', el).textContent = i < 6 ? 'Iguales. Se junta con la que sigue' : 'Iguales. No es de nadie'; golpe($('.lote', el), '¡EMPATE!', { tam: 170, fuerza: 0 }); vibra(60); }
      else { pts[g] += vale; cosas[g] += junta.length; junta = []; const mio = g === rol; $('#tit', el).textContent = mio ? '¡Vendido! Es tuyo' : `Vendido a ${x.otro.n}`; golpe($('.lote', el), mio ? '¡VENDIDO!' : azarDe(['¡TE LO QUITÓ!', '¡SE LO LLEVÓ!']), { tam: 220, color: mio ? '#FFC62B' : '#FF7A6E', fuerza: .8 }); vibra(mio ? [30, 30, 90] : [160, 40, 80]); $(mio ? '#oa' : '#ob', el).classList.add('gana7'); if (!mio) dolor($('.ofertas .mascara', el), x.yo.m, 1200); x.van(pts, mio ? 'bien' : 'mal'); }
      await espera(2300); x.sigo();
    }
    return { pts, uni: UNI.remate, gana: quienGana(pts), det };
  },
  async piedritas(x) {
    const { el, rol } = x, q0 = q => q === rol ? x.yo : x.otro, mejor = [0, 0], repite = [0, 0]; let T = tablero0(), q = x.r.entre(0, 1), n = 0, fin = false, otra = false;
    // Cada uno ve los suyos abajo: los del otro van arriba y al revés, como sentados frente a frente.
    const yo = huecosDe(rol), el2 = huecosDe(1 - rol).reverse(); $('#vs').hidden = true;
    el.innerHTML = `<h2 id="tit"></h2><div class="barra"><i id="ba"></i></div><div class="deel">${mascara(x.otro.m)}<span>${esc(x.otro.n)}</span></div><div class="piedras f${rol}m"><b class="casa14 suya" data-h="${CASA[1 - rol]}"></b><div>${el2.map(h => `<button data-h="${h}" disabled></button>`).join('')}${yo.map(h => `<button data-h="${h}" class="mio"></button>`).join('')}</div><b class="casa14 mia" data-h="${CASA[rol]}"></b></div><div class="deel yo">${mascara(x.yo.m)}<span>Tú</span></div><p class="nota" id="nota">Los tuyos son los de abajo. Van hacia la derecha.</p>`;
    const h = i => $(`[data-h="${i}"]`, el), pinta = (T, viva = -1) => T.forEach((k, i) => { const e = h(i), casa = i % 7 === 6; e.innerHTML = casa ? `<strong>${k}</strong>` : `<span>${Array.from({ length: Math.min(k, 9) }, (_, j) => `<i style="--a:${j < 6 ? j * 360 / Math.min(k, 6) : j * 120}deg;--d:${k === 1 ? 0 : j < 6 ? 6 + Math.min(k, 6) : 4}px"></i>`).join('')}</span><small>${k}</small>`; e.classList.toggle('viva', i === viva); }); pinta(T);
    while (!fin && n < 200) {
      const mio = q === rol, puede = huecosDe(q).filter(i => T[i]); $('#tit', el).textContent = mio ? otra ? '¡Otra vez tú!' : 'Te toca' : otra ? `${x.otro.n} repite` : `Le toca a ${x.otro.n}`; $('.piedras', el).classList.toggle('mia', mio); yo.forEach(i => { h(i).disabled = !mio || !T[i]; }); let c;
      if (mio) { c = await new Promise(ok => { const para = conReloj(el, 20000, () => ok(azarDe(puede))); yo.forEach(i => { h(i).onclick = () => { para(); ok(i); }; }); }); x.sigo(); yo.forEach(i => { h(i).onclick = null; h(i).disabled = true; }); x.manda('m' + n, c); }
      else { const para = conReloj(el, 20000, () => {}); c = await x.recibe('m' + n); x.sigo(); para(); if (!puede.includes(c)) throw Error('jugada'); }
      n++; const R = siembra(T, q, c), V = [...T], antes = T[CASA[q]]; V[c] = 0; pinta(V, c); await espera(170); x.sigo(); for (const i of R.pasa) { V[i]++; pinta(V, i); vibra(7); await espera(R.pasa.length > 8 ? 95 : 150); x.sigo(); }
      if (R.come) { await espera(180); x.sigo(); golpe(h(R.ultima), `¡+${R.come}!`, { tam: 160, ms: 700, color: mio ? '#FFC62B' : '#FF7A6E', fuerza: .5 }); vibra(mio ? [30, 30, 80] : 140); await espera(260); x.sigo(); }
      T = R.T; pinta(T); mejor[q] = Math.max(mejor[q], T[CASA[q]] - antes); if (R.otra) { repite[q]++; salta(h(CASA[q])); } fin = R.fin; otra = R.otra; if (!R.otra) q = 1 - q; await espera(R.fin ? 500 : 260); x.sigo();
    }
    const pts = CASA.map(i => T[i]), g = quienGana(pts); $('#tit', el).textContent = g < 0 ? 'Mitad y mitad' : g === rol ? '¡Más piedras que nadie!' : `${x.otro.n} juntó más`; golpe($('.piedras', el), g < 0 ? '¡EMPATE!' : g === rol ? '¡GANASTE!' : '¡TE GANÓ!', { tam: 240, ms: 1200, color: g === rol ? '#FFC62B' : '#FF7A6E' }); if (g === rol) confeti(coloresDe(x.yo.m), 50, centro($('.piedras', el))); await espera(2000); x.sigo();
    return { pts, uni: UNI.piedritas, gana: g, det: [[String(mejor[0]), 'su mejor jugada', String(mejor[1]), quienGana(mejor)], [String(repite[0]), 'veces que repitió', String(repite[1]), -1]] };
  },
});
