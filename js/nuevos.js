// Ocho juegos más. En cuatro cada uno juega lo suyo (tipo «duelo»); los otros cuatro son frente a frente (tipo «vivo», con su parte en VIVOS).
const rr = (c, x, y, w, h, q, color) => { c.fillStyle = color; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, q) : c.rect(x, y, w, h); c.fill(); };
const bola = (c, x, y, q, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); };
function lienzoDe(el, W, H) { const z = $('canvas', el), k = Math.min(2, devicePixelRatio || 1); z.width = W * k; z.height = H * k; z.style.aspectRatio = `${W}/${H}`; z.style.maxWidth = `calc(60dvh * ${W / H})`; const c = z.getContext('2d'); c.scale(k, k); return [z, c]; }
// Bucle de dibujo que se apaga solo cuando se sale de la pantalla.
function bucle(z, paso) { let antes = performance.now(); const f = ya => { if (!z.isConnected) return; const dt = Math.min(.05, (ya - antes) / 1000); antes = ya; if (paso(dt) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }

const CUCA = '<g stroke="#1A1210" stroke-width="4" stroke-linecap="round" fill="none"><path d="M26 34L10 24M24 50H6M26 64L10 76M74 34l16-10M76 50h18M74 64l16 12M42 16Q36 4 24 6M58 16Q64 4 76 6"/></g><ellipse cx="50" cy="52" rx="27" ry="36" fill="#7A3B17"/><path d="M50 30v56" stroke="#1A1210" stroke-width="3"/><path d="M26 40q24-14 48 0" stroke="#1A1210" stroke-width="3" fill="none"/><circle cx="42" cy="25" r="4" fill="#fff"/><circle cx="58" cy="25" r="4" fill="#fff"/>';
const BICHOS = [CUCA, CUCA.replace('#7A3B17', '#FFC62B'), '<ellipse cx="50" cy="58" rx="38" ry="30" fill="#D98A3D"/><path d="M50 28q-22 0-28 26 14 20 28 18z" fill="#FFF1CF"/><circle cx="24" cy="32" r="9" fill="#B5682A"/><circle cx="76" cy="32" r="9" fill="#B5682A"/><circle cx="38" cy="50" r="5" fill="#1A1210"/><circle cx="62" cy="50" r="5" fill="#1A1210"/><path d="M45 60h10l-5 6z" fill="#E5322D"/><path d="M46 68h8v8h-8z" fill="#fff" stroke="#1A1210" stroke-width="2"/>'];

JUEGOS.push(
  {
    id: 'combi', nom: 'La combi', tipo: 'duelo', nuevo: true, lema: 'Esquiva huecos y mototaxis. ¡Sube, sube, que hay sitio!',
    reglas: ['Toca a la izquierda o a la derecha para cambiar de carril.', 'Cada metro suma 1 y cada pasajero suma 10.', 'Va cada vez más rápido. Si chocas, ahí quedas.'],
    icono: '<path d="M8 16q0-6 6-6h36q8 0 10 10l2 14v14H8z"/><path d="M14 18h12v12H14zM30 18h12v12H30zM46 18h5l4 12h-9z" fill="var(--papel)"/><path d="M8 36h54v5H8z" fill="var(--rojo)"/><circle cx="20" cy="49" r="8"/><circle cx="48" cy="49" r="8"/><circle cx="20" cy="49" r="3" fill="var(--papel)"/><circle cx="48" cy="49" r="3" fill="var(--papel)"/>',
    hacer(el, r, fin) {
      // La pista sale de la semilla: a los dos les toca la misma. El carril libre se corre de a uno: siempre hay salida.
      const filas = []; let D = 26, libre = 1; for (let i = 0; i < 420; i++) { libre = lim(libre + r.entre(-1, 1), 0, 2); const dos = r() < Math.min(.78, .2 + i * .014), otros = [0, 1, 2].filter(k => k !== libre), saca = r.entre(0, 1), o = (dos ? otros : [otros[saca]]).map(k => [k, r.entre(0, 2)]), sitio = r() < .5 ? libre : otros[1 - saca]; filas.push({ d: D, o, p: r() < .5 && !o.some(q => q[0] === sitio) ? sitio : -1 }); D += 10 + Math.min(6, i * .09) + r() * 3; }
      el.innerHTML = '<p class="cifra" id="n">0</p><canvas class="campo" aria-label="Pista de tres carriles"></canvas><p class="nota" id="nota">Toca a un lado o al otro de la pista.</p>';
      const W = 300, H = 400, [z, c] = lienzoDe(el, W, H), xs = q => 62 + q * 88, Y = 322, E = 14; let carril = 1, x = 1, m = 0, t = 0, pas = 0, dicho = -1, fuera = false;
      const mueve = k => { if (!fuera) carril = lim(carril + k, 0, 2); }, puntos = () => Math.floor(m) + pas * 10;
      z.addEventListener('pointerdown', e => { e.preventDefault(); const q = z.getBoundingClientRect(); mueve(e.clientX < q.left + q.width / 2 ? -1 : 1); });
      const tecla = e => { if (!z.isConnected) return removeEventListener('keydown', tecla); if (e.key === 'ArrowLeft') mueve(-1); if (e.key === 'ArrowRight') mueve(1); }; addEventListener('keydown', tecla);
      const estorbo = (tipo, a, b) => {
        if (tipo === 0) { c.fillStyle = '#15121A'; c.beginPath(); c.ellipse(a, b, 29, 19, 0, 0, 7); c.fill(); c.fillStyle = '#4B4038'; c.beginPath(); c.ellipse(a + 3, b + 4, 20, 11, 0, 0, 7); c.fill(); }
        else if (tipo === 1) { rr(c, a - 20, b - 24, 40, 46, 9, '#1557D0'); rr(c, a - 15, b - 18, 30, 26, 5, '#FFC62B'); rr(c, a - 25, b + 8, 8, 16, 3, '#1A1210'); rr(c, a + 17, b + 8, 8, 16, 3, '#1A1210'); rr(c, a - 4, b - 33, 8, 14, 3, '#1A1210'); }
        else { rr(c, a - 23, b - 32, 46, 64, 11, '#7A2E8E'); rr(c, a - 17, b - 16, 34, 13, 4, '#CFE8FF'); rr(c, a - 17, b + 14, 34, 9, 4, '#CFE8FF'); }
      };
      const pinta = () => {
        rr(c, 0, 0, W, H, 0, '#8B7A66'); rr(c, 18, 0, 264, H, 0, '#3B3743'); c.fillStyle = '#FFF1CF'; const s = (m * E) % 48; for (let q = -1; q < 10; q++) { c.fillRect(104, q * 48 + s, 5, 26); c.fillRect(192, q * 48 + s, 5, 26); }
        for (const f of filas) { const y = Y - (f.d - m) * E; if (y < -60) break; if (y > H + 60) continue; f.o.forEach(([k, tipo]) => estorbo(tipo, xs(k), y)); if (f.p >= 0) { const a = xs(f.p); bola(c, a, y - 13, 9, '#C98455'); rr(c, a - 9, y - 5, 18, 21, 6, '#1E8A4C'); c.strokeStyle = '#C98455'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(a + 8, y); c.lineTo(a + 17, y - 17); c.stroke(); } }
        c.save(); c.translate(xs(x), Y); c.rotate((carril - x) * .22); rr(c, -26, 20, 9, 16, 3, '#1A1210'); rr(c, 17, 20, 9, 16, 3, '#1A1210'); rr(c, -26, -30, 9, 16, 3, '#1A1210'); rr(c, 17, -30, 9, 16, 3, '#1A1210'); rr(c, -23, -38, 46, 78, 10, '#FFFDF6'); rr(c, -23, -8, 46, 8, 0, '#E5322D'); rr(c, -23, 3, 46, 5, 0, '#FFC62B'); rr(c, -18, -30, 36, 14, 4, '#7FB6E8'); rr(c, -16, 24, 32, 9, 3, '#7FB6E8'); c.restore();
      };
      const acaba = choque => {
        fuera = true; if (choque) { golpe(z, '¡CHOQUE!', { tam: 270, color: '#FF7A6E', ms: 1100, fuerza: 1.4 }); destello(); salpica(...centro(z), ['#FFFDF6', '#E5322D', '#FFC62B', '#7FB6E8'], 30, 1.3); vibra([200, 60, 160]); } avance(puntos(), choque ? 'mal' : 'bien'); $('#nota', el).textContent = `${Math.floor(m)} metros y ${pas} ${pas === 1 ? 'pasajero' : 'pasajeros'}.`;
        const b = document.createElement('button'); b.className = 'grande'; b.id = 'ok'; b.textContent = 'Seguir'; b.onclick = () => fin([Math.floor(m), pas]); el.append(b);
      };
      bucle(z, dt => {
        if (fuera) return false; t += dt; m += Math.min(27, 9 + t * .42) * dt; x += (carril - x) * Math.min(1, dt * 16);
        for (const f of filas) { const q = f.d - m; if (q > 4) break; if (Math.abs(q) > 2.4) continue; if (f.o.some(([k]) => Math.abs(x - k) < .6)) { pinta(); acaba(true); return false; } if (f.p >= 0 && Math.abs(x - f.p) < .6) { f.p = -1; pas++; salta($('#n', el)); vibra(20); avance(puntos(), 'bien'); } }
        pinta(); const n = puntos(); if (n !== dicho) { $('#n', el).textContent = n; if (Math.floor(n / 10) !== Math.floor(dicho / 10)) avance(n); dicho = n; } if (t > 75) { acaba(false); return false; }
      });
    },
    vale: d => enteros(d, 2, 0, 3000),
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0] + a[1] * 10, b[0] + b[1] * 10], uni: 'Puntos', detalle: fila(a[0], 'metros', b[0]) + fila(a[1], 'pasajeros', b[1]) }; },
  },
  {
    id: 'cucas', nom: 'Sayonarazo', tipo: 'duelo', nuevo: true, lema: 'Mata cucarachas a sayonarazos. Al cuy ni lo toques.',
    reglas: ['Toca las cucarachas antes de que se escondan: 1 punto.', 'La dorada vale 3, pero se va volando.', 'Si le das al cuy, pierdes 2. Son 25 segundos.'],
    icono: '<path d="M32 4c11 0 15 11 13 22-1 9-1 13 0 20 1 9-5 15-13 15s-14-6-13-15c1-7 1-11 0-20C17 15 21 4 32 4z"/><path d="M32 18c-7 5-10 11-11 19M32 18c7 5 10 11 11 19" stroke="var(--rojo)" stroke-width="5" fill="none" stroke-linecap="round"/>',
    async hacer(el, r, fin) {
      const plan = [], ult = []; for (let t = 500; t < 23600;) { const k = 1 - t / 24000, q = r(), tipo = q < .7 ? 0 : q < .8 ? 1 : 2; let c; do c = r.entre(0, 11); while (ult.includes(c)); ult.push(c); if (ult.length > 5) ult.shift(); plan.push([t, c, tipo, Math.round((620 + 520 * k) * (tipo === 1 ? .72 : 1))]); t += 300 + 420 * k + r() * 120; }
      const mata = [0, 0, 0], total = () => mata[0] + mata[1] * 3 - mata[2] * 2, hay = new Map();
      el.innerHTML = `<div class="barra"><i id="ba"></i></div><p class="cifra" id="n">0</p><div class="tablero cocina">${Array.from({ length: 12 }, (_, i) => `<button class="casilla" data-i="${i}" aria-label="Mayólica ${i + 1}"></button>`).join('')}</div><p class="nota" id="nota">¡Dale con la sayonara!</p>`;
      const quita = i => { hay.delete(i); const b = $(`[data-i="${i}"]`, el); if (b) b.innerHTML = ''; };
      $$('[data-i]', el).forEach(b => b.addEventListener('pointerdown', e => {
        e.preventDefault(); const i = +b.dataset.i, h = hay.get(i); if (!QUIETO.matches) { const [x, y] = centro(b), d = suelto(cosa(2), x, y, 88); acabaCon(d, d.animate([{ scale: 2.3, rotate: '70deg', opacity: .5 }, { scale: '1.25 .8', rotate: '-12deg', opacity: 1, offset: .3 }, { scale: '1.25 .8', rotate: '-12deg', opacity: 1, offset: .55 }, { scale: '.9 1.2', rotate: '-40deg', translate: '18px -34px', opacity: 0 }], { duration: 270 })); }
        if (!h) return; mata[h.tipo]++; quita(i); $('#n', el).textContent = total(); avance(total(), h.tipo === 2 ? 'mal' : 'bien'); vibra(h.tipo === 2 ? 160 : 25);
        if (h.tipo === 2) { golpe(b, '¡AL CUY NO!', { tam: 180, color: '#FF7A6E' }); sacude($('#n', el), 16); $('#nota', el).textContent = 'Pobre cuy. Menos 2.'; } else { golpe(b, h.tipo ? '¡DORADA!' : azarDe(['¡PLAF!', '¡TOMA!', '¡ZAS!']), { tam: h.tipo ? 140 : 100, ms: 420 }); salta($('#n', el)); salpica(...centro(b), h.tipo ? ['#FFC62B', '#FFF1CF'] : ['#7A3B17', '#FFF1CF'], h.tipo ? 12 : 5, .6); $('#nota', el).textContent = h.tipo ? 'Más 3.' : 'Una menos.'; }
      }));
      $('#ba', el).animate([{ width: '100%' }, { width: '0%' }], { duration: 25000, fill: 'forwards' });
      plan.forEach(([t, i, tipo, dura]) => setTimeout(() => { if (!el.isConnected) return; const h = { tipo }; hay.set(i, h); const b = $(`[data-i="${i}"]`, el); b.dataset.t = tipo; b.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${BICHOS[tipo]}</svg>`; setTimeout(() => { if (el.isConnected && hay.get(i) === h) quita(i); }, dura); }, t));
      await espera(25000); if (!el.isConnected) return;
      el.innerHTML = `<h2>¡Se acabó!</h2><p class="cifra enorme">${total()}</p><p>${mata[0]} cucarachas, ${mata[1]} ${mata[1] === 1 ? 'dorada' : 'doradas'} y ${mata[2]} ${mata[2] === 1 ? 'golpe' : 'golpes'} al cuy</p><button class="grande" id="ok">Seguir</button>`; $('#ok', el).onclick = () => fin(mata);
    },
    vale: d => enteros(d, 3, 0, 120),
    cuenta(P) { const [a, b] = P.d, p = d => d[0] + d[1] * 3 - d[2] * 2; return { pts: [p(a), p(b)], uni: 'Puntos', detalle: fila(a[0], 'cucarachas', b[0]) + fila(a[1], 'doradas', b[1]) + fila(a[2], 'golpes al cuy', b[2]) }; },
  },
  {
    id: 'tacho', nom: 'Al tacho', tipo: 'duelo', nuevo: true, lema: 'Ocho bolas de papel, un tacho y bastante viento.',
    reglas: ['Jala la bola para atrás y suéltala, como honda.', 'Fíjate en el viento: cambia en cada tiro.', 'Son 8 tiros. Si empatan, gana la mejor racha.'],
    icono: '<path d="M14 26h36l-4 34H18z"/><path d="M10 20h44v7H10z" fill="var(--rojo)"/><path d="M25 34l2 20M39 34l-2 20" stroke="var(--papel)" stroke-width="4"/><path d="M27 4l9-2 7 6-3 9-10 1-5-7z"/>',
    async hacer(el, r, fin) {
      const plan = Array.from({ length: 8 }, (_, i) => ({ bx: r.entre(140, 262), by: i % 2 ? r.entre(170, 270) : 322, v: i ? r.entre(-4, 4) : 0 })), res = [], W = 300, H = 360, X0 = 50, Y0 = 268, G = 620;
      el.innerHTML = '<div id="ro"></div><h2 id="tit"></h2><canvas class="campo" aria-label="Tira la bola de papel al tacho"></canvas><p class="nota" id="nota">Jala la bola para atrás y suelta.</p>'; const [z, c] = lienzoDe(el, W, H);
      for (let i = 0; i < 8; i++) {
        const { bx, by, v } = plan[i], alto = by - 48, viento = v * 26; $('#ro', el).innerHTML = rondas(8, i); $('#tit', el).textContent = v ? `Viento ${v < 0 ? '←' : '→'} ${Math.abs(v)}` : 'Sin viento';
        const metio = await new Promise(ok => {
          let tira = null, vuela = null, papel = 0, adentro = false, botes = 0, listo = false;
          const donde = e => { const q = z.getBoundingClientRect(); return [(e.clientX - q.left) / q.width * W, (e.clientY - q.top) / q.height * H]; }, fuerza = () => { let dx = tira.a[0] - tira.b[0], dy = tira.a[1] - tira.b[1]; const l = Math.hypot(dx, dy), k = l > 95 ? 95 / l : 1; return [dx * k, dy * k]; };
          z.onpointerdown = e => { if (vuela) return; e.preventDefault(); try { z.setPointerCapture(e.pointerId); } catch { /* da igual */ } tira = { a: donde(e), b: donde(e) }; };
          z.onpointermove = e => { if (tira) tira.b = donde(e); };
          z.onpointerup = z.onpointercancel = () => { if (!tira) return; const [dx, dy] = fuerza(); tira = null; if (Math.hypot(dx, dy) < 14) return; vuela = { x: X0, y: Y0, vx: dx * 6.2, vy: dy * 6.2 }; };
          const cierra = si => { if (listo) return; listo = true; setTimeout(() => ok(si), 650); };
          bucle(z, dt => {
            rr(c, 0, 0, W, H, 0, '#CFE3EE'); rr(c, 0, 322, W, 38, 0, '#B98A5A'); c.fillStyle = '#ffffffaa'; for (let k = 0; k < 9; k++) { const a = ((k * 61 + performance.now() * .02 * v) % 330 + 330) % 330 - 15, l = 8 + Math.abs(v) * 7; if (v) c.fillRect(a, 24 + k * 31 % 220, l, 3); }
            if (by < 322) { rr(c, bx - 36, by, 72, 9, 3, '#7A4A22'); rr(c, bx - 30, by + 9, 7, 322 - by - 9, 0, '#7A4A22'); rr(c, bx + 23, by + 9, 7, 322 - by - 9, 0, '#7A4A22'); }
            if (vuela && !adentro) for (let s = 0; s < 4; s++) {
              const h = dt / 4, y0 = vuela.y; vuela.vx += viento * h; vuela.vy += G * h; vuela.x += vuela.vx * h; vuela.y += vuela.vy * h; papel += h * 9; const q = Math.abs(vuela.x - bx);
              if (vuela.vy > 0 && y0 < alto && vuela.y >= alto) { if (q < 19) { adentro = true; cierra(true); break; } if (q < 30) { vuela.y = alto - 1; vuela.vy *= -.38; vuela.vx += Math.sign(vuela.x - bx) * 45; } }
              else if (vuela.y > alto + 4 && vuela.y < by && q < 29) { vuela.x = bx + Math.sign(vuela.x - bx) * 29; vuela.vx *= -.4; }
              if (vuela.y > 312) { vuela.y = 312; vuela.vy *= -.36; vuela.vx *= .55; if (++botes > 1) cierra(false); } if (vuela.x < -20 || vuela.x > W + 20) cierra(false);
            }
            if (adentro) { vuela.x += (bx - vuela.x) * .2; vuela.y = Math.min(by - 14, vuela.y + 260 * dt); }
            const papelito = (x, y) => { c.save(); c.translate(x, y); c.rotate(papel); c.fillStyle = '#fff'; c.strokeStyle = '#8E8778'; c.lineWidth = 2; c.beginPath(); [[-11, -3], [-4, -11], [6, -9], [11, 0], [7, 9], [-3, 11], [-10, 6]].forEach((q, k) => k ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-5, -4); c.lineTo(3, 1); c.lineTo(-2, 6); c.stroke(); c.restore(); };
            if (vuela) papelito(vuela.x, vuela.y);
            c.fillStyle = '#4A5A66'; c.beginPath(); c.moveTo(bx - 25, alto); c.lineTo(bx + 25, alto); c.lineTo(bx + 19, by); c.lineTo(bx - 19, by); c.fill(); rr(c, bx - 28, alto - 4, 56, 8, 3, '#E5322D'); c.fillStyle = '#ffffff44'; c.fillRect(bx - 12, alto + 10, 4, 30); c.fillRect(bx + 8, alto + 10, 4, 30);
            if (!vuela) { let x = X0, y = Y0; if (tira) { const [dx, dy] = fuerza(); x -= dx * .45; y -= dy * .45; c.fillStyle = '#D92B26'; for (let k = 1; k < 9; k++) { const s = k * .045; bola(c, X0 + dx * 6.2 * s + viento * s * s / 2, Y0 + dy * 6.2 * s + G * s * s / 2, 4 - k * .3, '#D92B26'); } c.strokeStyle = '#1A1210'; c.lineWidth = 3; c.beginPath(); c.moveTo(X0 - 14, Y0 + 4); c.lineTo(x, y); c.lineTo(X0 + 14, Y0 + 4); c.stroke(); } rr(c, X0 - 17, Y0, 6, 54, 2, '#7A4A22'); rr(c, X0 + 11, Y0, 6, 54, 2, '#7A4A22'); papelito(x, y); }
            return !listo || adentro;
          });
        });
        if (!el.isConnected) return; res.push(metio ? 1 : 0); const n = res.reduce((a, b) => a + b), seguidas = res.length - 1 - res.lastIndexOf(0); avance(n, metio ? 'bien' : 'mal');
        golpe(z, metio ? (seguidas > 2 ? `¡${seguidas} SEGUIDAS!` : azarDe(['¡ADENTRO!', '¡BRAVAZO!', '¡LIMPIECITO!'])) : azarDe(['¡AFUERA!', '¡QUÉ PIÑA!', '¡NI CERCA!']), { tam: metio ? 215 : 185, color: metio ? '#FFC62B' : '#FF7A6E', ms: 800, fuerza: metio ? .8 : 0 }); if (metio) { confeti(['#FFFDF6', '#FFC62B', '#E5322D'], 22, centro(z)); vibra([30, 20, 70]); } else vibra(70); $('#nota', el).textContent = `Van ${n} de ${res.length}.`; await espera(500);
      }
      const b = document.createElement('button'); b.className = 'grande'; b.id = 'ok'; b.textContent = 'Seguir'; b.onclick = () => fin(res); el.append(b); $('#tit', el).textContent = `${res.reduce((a, b) => a + b)} de 8`; z.onpointerdown = null;
    },
    vale: d => enteros(d, 8, 0, 1),
    cuenta(P) { const n = P.d.map(d => d.reduce((a, b) => a + b)), racha = P.d.map(d => Math.max(...d.join('').split('0').map(s => s.length))); return { pts: n, uni: 'Bolas que entraron', desempate: racha, detalle: fila(racha[0], 'mejor racha', racha[1]) }; },
  },
  {
    id: 'hilo', nom: 'Al hilo', tipo: 'duelo', nuevo: true, lema: 'Del 1 al 25, en orden y sin respirar.',
    reglas: ['Toca los números en orden, del 1 al 25.', 'Si te equivocas, un segundo más.', 'Los dos tienen los mismos números. Gana el más rápido.'],
    icono: '<rect x="4" y="4" width="17" height="17" rx="3" fill="var(--rojo)"/><rect x="24" y="4" width="17" height="17" rx="3"/><rect x="44" y="4" width="17" height="17" rx="3"/><rect x="4" y="24" width="17" height="17" rx="3"/><rect x="24" y="24" width="17" height="17" rx="3" fill="var(--rojo)"/><rect x="44" y="24" width="17" height="17" rx="3"/><rect x="4" y="44" width="17" height="17" rx="3"/><rect x="24" y="44" width="17" height="17" rx="3"/><rect x="44" y="44" width="17" height="17" rx="3" fill="var(--rojo)"/>',
    hacer(el, r, fin) {
      const ns = r.baraja(Array.from({ length: 25 }, (_, i) => i + 1)); let va = 1, ini = 0, mal = 0, reloj;
      el.innerHTML = `<h2>Busca el <span id="b">1</span></h2><p class="cifra" id="t">0.0</p><div class="tablero mar numeritos">${ns.map(n => `<button class="casilla" data-n="${n}"><span style="font-size:${r.entre(19, 31)}px;rotate:${r.entre(-22, 22)}deg">${n}</span></button>`).join('')}</div><p class="nota" id="nota">El reloj corre desde que tocas el 1.</p>`;
      const ds = () => Math.round((performance.now() - ini) / 100) + mal * 10, pinta = () => { if (!el.isConnected) return clearInterval(reloj); $('#t', el).textContent = (ds() / 10).toFixed(1); if (ds() > 1800) acaba(); };
      const acaba = () => { clearInterval(reloj); const q = Math.min(1800, ds()), hechos = va - 1; $$('[data-n]', el).forEach(b => b.disabled = true); $('#t', el).textContent = (q / 10).toFixed(1); $('#nota', el).textContent = mal ? `Con ${mal} ${mal === 1 ? 'falla' : 'fallas'}.` : 'Sin fallar ni una.'; if (hechos === 25) { golpe($('.tablero', el), mal ? '¡LISTO!' : '¡PERFECTO!', { tam: 250 }); confeti(['#FFC62B', '#FFF6E0', '#D92B26'], 40, centro($('.tablero', el))); vibra([40, 30, 120]); } const b = document.createElement('button'); b.className = 'grande'; b.id = 'ok'; b.textContent = 'Seguir'; b.onclick = () => fin([q, mal]); el.append(b); };
      $$('[data-n]', el).forEach(b => b.addEventListener('pointerdown', e => {
        e.preventDefault(); if (b.disabled) return; const n = +b.dataset.n; if (n !== va) { if (ini && n > va) { mal++; sacude(b, 8, 260); vibra(60); avance(`${va - 1}/25`, 'mal'); } return; }
        if (!ini) { ini = performance.now(); reloj = setInterval(pinta, 100); } b.classList.add('libre'); avance(`${va}/25`, 'bien'); if (++va > 25) return acaba(); $('#b', el).textContent = va;
      }));
    },
    vale: d => enteros(d, 2, 0, 1800) && d[0] > 20,
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], menos: true, ver: v => (v / 10).toFixed(1) + ' s', uni: 'Tiempo', desempate: [a[1], b[1]], detalle: fila(a[1], 'fallas', b[1]) }; },
  },
  { id: 'dudo', nom: 'Dudo', tipo: 'vivo', nuevo: true, lema: 'Dados tapados y puro floro. El que duda mal, pierde un dado.',
    reglas: ['Cada uno tiene 5 dados tapados: solo ves los tuyos.', 'Por turnos dicen cuántos hay entre los dos, cada vez más alto. El 1 vale por cualquiera.', '¿No le crees? ¡Dudo! El que se equivoca pierde un dado. Con 3 menos, perdiste.'],
    icono: '<rect x="5" y="22" width="34" height="34" rx="7" transform="rotate(-9 22 39)"/><g fill="var(--papel)"><circle cx="15" cy="33" r="3.500"/><circle cx="29" cy="46" r="3.500"/><circle cx="22" cy="39" r="3.500"/></g><rect x="33" y="8" width="26" height="26" rx="6" fill="var(--rojo)" transform="rotate(12 46 21)"/><circle cx="46" cy="21" r="4" fill="var(--papel)"/>' },
  { id: 'cuatro', nom: 'Cuatro en raya', tipo: 'vivo', nuevo: true, lema: 'El de toda la vida. Junta cuatro antes que el otro.',
    reglas: ['Por turnos, cada uno suelta una ficha.', 'Gana el que junta cuatro: echadas, paradas o en diagonal.', 'Tienen 20 segundos por jugada. Si se acaba, cae a la suerte.'],
    icono: '<rect x="4" y="8" width="56" height="48" rx="7"/><g fill="var(--papel)"><circle cx="16" cy="20" r="5"/><circle cx="32" cy="20" r="5"/><circle cx="48" cy="20" r="5"/><circle cx="16" cy="44" r="5"/></g><g fill="var(--rojo)"><circle cx="16" cy="32" r="5"/><circle cx="32" cy="32" r="5"/><circle cx="48" cy="32" r="5"/><circle cx="32" cy="44" r="5"/><circle cx="48" cy="44" r="5"/></g>' },
  { id: 'soga', nom: 'Jala la soga', tipo: 'vivo', nuevo: true, lema: 'Toca como loco y arrástralo al charco.',
    reglas: ['Cuando diga «¡JALEN!», toca el botón lo más rápido que puedas.', 'Cada ronda dura 8 segundos. Vale con dos dedos.', 'Gana el que se lleva 2 rondas.'],
    icono: '<path d="M2 28q8-6 15 0t15 0 15 0 15 0v9q-8 6-15 0t-15 0-15 0-15 0z"/><path d="M28 20h8v26h-8z" fill="var(--rojo)"/><path d="M20 56q12-8 24 0z"/>' },
  { id: 'stop', nom: '¡Stop!', tipo: 'vivo', nuevo: true, lema: 'Una letra, cinco casilleros y a pelear por si vale o no vale.',
    reglas: ['Sale una letra: llena los 5 casilleros con palabras que empiecen así.', 'El que acaba primero dice ¡STOP! y al otro le quedan 5 segundos.', 'Cada uno revisa las del otro. Bien, 10. Repetida, 5. Floro, cero.'],
    icono: '<path d="M21 4h22l17 17v22L43 60H21L4 43V21z" fill="var(--rojo)"/><path d="M22 36V20q0-3 3-3t3 3v-4q0-3 3-3t3 3v4q0-3 3-3t3 3v17q0 13-10 13-6 0-9-6l-6-9q3-4 7 1z" fill="var(--papel)"/>' },
);
JUEGOS.forEach(j => { JUEGO[j.id] = j; });
const CATEGORIAS = [
  ['Malicia', ['minas', 'mentira', 'dudo', 'torres', 'penal', 'ykp', 'naval', 'palabra']],
  ['Reflejos', ['ya', 'cucas', 'combi', 'soga', 'tinta', 'globo', 'tacho', 'reloj']],
  ['Coco', ['stop', 'cuatro', 'hilo', 'memo', 'ojo', 'copia']],
];
Object.assign(EMPIEZA, { hilo: '0/25', stop: '0/5' });
Object.assign(UNI, { dudo: 'Dados que le quitó al otro', cuatro: 'Partida ganada', soga: 'Rondas ganadas', stop: 'Puntos' });

const PEPAS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dado = (n, cl = '') => `<svg class="dado ${cl}" viewBox="0 0 60 60" aria-label="${n || 'tapado'}"><rect x="2" y="2" width="56" height="56" rx="12"/>${n ? PEPAS[n].map(k => `<circle cx="${14 + k % 3 * 16}" cy="${14 + Math.floor(k / 3) * 16}" r="5.500"/>`).join('') : '<text x="30" y="43" text-anchor="middle">?</text>'}</svg>`;
const sinTilde = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
const TEMAS = ['Nombre', 'Animal', 'País o ciudad', 'Comida', 'Marca', 'Cosa de la casa', 'Peli o serie', 'Famoso', 'Fruta o verdura', 'Trabajo', 'Ropa', 'Cantante o grupo'];

Object.assign(VIVOS, {
  async dudo(x) {
    const { el, rol } = x, dados = [5, 5], det = []; let empieza = x.r.entre(0, 1);
    for (let i = 0; i < 5 && Math.min(...dados) > 2; i++) {
      const mios = Array.from({ length: dados[rol] }, () => 1 + Math.floor(Math.random() * 6)).sort(), total = dados[0] + dados[1]; let dicho = null, quien = empieza, n = 0; x.van(dados);
      const mayor = (a, b) => !b || a.c > b.c || a.c === b.c && a.f > b.f, minimo = d => !d ? { c: 1, f: 2 } : d.f < 6 ? { c: d.c, f: d.f + 1 } : { c: d.c + 1, f: 2 }, tope = d => d && d.c === total && d.f === 6;
      el.innerHTML = `<div class="mesa"><div>${mascara(x.otro.m, 'normal', 'media')}</div><div class="dados" id="suyos">${Array.from({ length: dados[1 - rol] }, () => dado(0, 'tapado')).join('')}</div></div><div class="dicho" id="di"></div><div class="barra"><i id="ba"></i></div><h2 id="tit"></h2><div class="dados" id="mios">${mios.map(d => dado(d, d === 1 ? 'as' : '')).join('')}</div><div id="con"></div>`;
      const pintaDicho = () => { $('#di', el).innerHTML = dicho ? `<span>${quien === rol ? esc(x.otro.n) + ' dice' : 'Dices'}: hay</span><b>${dicho.c}</b>${dado(dicho.f)}` : '<span>Nadie dice nada todavía</span>'; if (dicho) anima($('#di', el), [{ scale: .7 }, { scale: 1.08 }, { scale: 1 }], { duration: 300 }); };
      for (;;) {
        pintaDicho(); $('#tit', el).textContent = quien === rol ? 'Te toca' : `Le toca a ${x.otro.n}`; let j;
        if (quien === rol) {
          j = await new Promise(ok => {
            const base = minimo(dicho); let y = tope(dicho) ? null : { ...base }; const para = conReloj(el, 30000, () => ok(y ? base : { d: 1 }));
            const pinta = () => { $('#con', el).innerHTML = `${y ? `<div class="subir"><button id="menos" aria-label="Menos" ${y.c < 2 || !mayor({ c: y.c - 1, f: 6 }, dicho) ? 'disabled' : ''}>−</button><b>${y.c}</b><button id="mas" aria-label="Más" ${y.c >= total ? 'disabled' : ''}>+</button><div class="caras">${[2, 3, 4, 5, 6].map(f => `<button data-f="${f}" aria-pressed="${f === y.f}" ${mayor({ c: y.c, f }, dicho) ? '' : 'disabled'}>${dado(f)}</button>`).join('')}</div></div>` : ''}<div class="dos"><button class="grande claro" id="dudo" ${dicho ? '' : 'disabled'}>¡Dudo!</button>${y ? `<button class="grande" id="digo">Hay ${y.c} ${dado(y.f)}</button>` : ''}</div>`;
              const ajusta = () => { if (!mayor(y, dicho)) y.f = [2, 3, 4, 5, 6].find(f => mayor({ c: y.c, f }, dicho)); pinta(); };
              if (y) { $('#menos', el).onclick = () => { y.c--; ajusta(); }; $('#mas', el).onclick = () => { y.c++; ajusta(); }; $$('[data-f]', el).forEach(b => b.onclick = () => { y.f = +b.dataset.f; pinta(); }); $('#digo', el).onclick = () => { para(); ok(y); }; }
              $('#dudo', el).onclick = () => { para(); ok({ d: 1 }); }; }; pinta();
          });
          x.sigo(); $('#con', el).innerHTML = ''; x.manda(`j${i}_${n}`, j);
        } else { const para = conReloj(el, 30000, () => {}); $('#con', el).innerHTML = `<p class="nota">El 1 vale por cualquiera. Hay ${total} dados en total.</p>`; j = await x.recibe(`j${i}_${n}`); x.sigo(); para(); if (!j || (j.d ? !dicho : !(Number.isInteger(j.c) && Number.isInteger(j.f) && j.c >= 1 && j.c <= total && j.f >= 2 && j.f <= 6 && mayor(j, dicho)))) throw Error('jugada'); }
        if (j.d) break; dicho = { c: j.c, f: j.f }; quien = 1 - quien; n++;
      }
      // «quien» dudó; el otro había dicho. Se destapan los dados.
      const suyos = await x.cambia('v' + i, mios); x.sigo(); if (!enteros(suyos, dados[1 - rol], 1, 6)) throw Error('jugada'); golpe($('#di', el), '¡DUDO!', { tam: 270, color: '#FF7A6E', ms: 1000, fuerza: 1.2 }); destello(); vibra([120, 40, 120]); await espera(900); x.sigo();
      const bien = d => d === dicho.f || d === 1, hay = [...mios, ...suyos].filter(bien).length, pierde = hay >= dicho.c ? quien : 1 - quien;
      $('#suyos', el).innerHTML = suyos.map(d => dado(d, bien(d) ? 'bien' : '')).join(''); $('#mios', el).innerHTML = mios.map(d => dado(d, bien(d) ? 'bien' : '')).join(''); $$('.dado.bien', el).forEach((d, k) => setTimeout(() => salta(d), 180 * k));
      dados[pierde]--; x.van(dados, pierde === rol ? 'mal' : 'bien'); $('#tit', el).textContent = `${hay === 1 ? 'Había 1' : `Había ${hay}`}. ${pierde === rol ? 'Pierdes un dado' : `${x.otro.n} pierde un dado`}`; $('#con', el).innerHTML = `<p class="nota">${pierde === quien ? 'Era cierto: el que dudó, pierde.' : 'Era puro floro: bien dudado.'}</p>`;
      { const c = $('.mesa .mascara', el), ds = $$(pierde === rol ? '#mios .dado' : '#suyos .dado', el), d = ds[ds.length - 1]; if (pierde !== rol) { confeti(coloresDe(x.yo.m), 40, centro($('#di', el))); dolor(c, x.otro.m, 1400); aplasta(c, 560); } else sacude($('#mios', el), 15); impacto(.8); if (d && !QUIETO.matches) setTimeout(() => { if (!d.isConnected) return; const [x, y] = centro(d), z = suelto(d.outerHTML, x, y, d.getBoundingClientRect().width), g = pierde === rol ? -1 : 1; d.style.visibility = 'hidden'; acabaCon(z, z.animate([{ translate: '0 0', scale: '1 1' }, { scale: '1.7 .5', offset: .1 }, { translate: `${g * 60}px -120px`, rotate: '300deg', offset: .4 }, { translate: `${g * 110}px 620px`, rotate: '900deg' }], { duration: 900, easing: 'linear' })); }, 700); }
      det.push([0, 1].map(q => q === quien ? 'Dudó' : `Dijo ${dicho.c}`)); det[i] = [det[i][0], `había ${hay}`, det[i][1], 1 - pierde]; empieza = pierde; await espera(3300); x.sigo();
    }
    const pts = [5 - dados[1], 5 - dados[0]]; return { pts, uni: UNI.dudo, gana: quienGana(pts), det };
  },
  async cuatro(x) {
    const { el, rol } = x, T = Array.from({ length: 7 }, () => []), empieza = x.r.entre(0, 1), q0 = q => q === rol ? x.yo : x.otro; let gana = -1, n = 0; $('#vs').hidden = true;
    el.innerHTML = `<div class="turnos4">${[0, 1].map(q => `<div data-q="${q}">${mascara(q0(q).m)}<span>${q === rol ? 'Tú' : esc(q0(q).n)}</span><i class="ficha f${q}"></i></div>`).join('')}</div><h2 id="tit"></h2><div class="barra"><i id="ba"></i></div><div class="raya4">${Array.from({ length: 7 }, (_, c) => `<button data-c="${c}" aria-label="Columna ${c + 1}">${'<i></i>'.repeat(6)}</button>`).join('')}</div>`;
    const de = (c, f) => T[c]?.[f], hueco = (c, f) => $(`[data-c="${c}"]`, el).children[5 - f];
    const linea = (c, f) => { const q = de(c, f); for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [[c, f]]; for (const s of [1, -1]) for (let k = 1; de(c + a * k * s, f + b * k * s) === q; k++) l.push([c + a * k * s, f + b * k * s]); if (l.length > 3) return l; } };
    for (; n < 42 && gana < 0; n++) {
      const q = (n + empieza) % 2, mio = q === rol; let c; $('#tit', el).textContent = mio ? 'Te toca' : `Le toca a ${x.otro.n}`; $$('[data-q]', el).forEach(d => d.classList.toggle('activo', +d.dataset.q === q)); $('.raya4', el).classList.toggle('mia', mio);
      if (mio) { c = await new Promise(ok => { const para = conReloj(el, 20000, () => ok(azarDe([0, 1, 2, 3, 4, 5, 6].filter(k => T[k].length < 6)))); $$('[data-c]', el).forEach(b => b.onclick = () => { if (T[+b.dataset.c].length > 5) return sacude(b); para(); ok(+b.dataset.c); }); }); x.sigo(); $$('[data-c]', el).forEach(b => b.onclick = null); x.manda('m' + n, c); }
      else { const para = conReloj(el, 20000, () => {}); c = await x.recibe('m' + n); x.sigo(); para(); if (!Number.isInteger(c) || !T[c] || T[c].length > 5) throw Error('jugada'); }
      const f = T[c].push(q) - 1, h = hueco(c, f); h.className = `f${q}`; anima(h, [{ translate: `0 -${(6 - f) * 110}%` }, { translate: '0 0', offset: .7 }, { translate: '0 -14%', offset: .84 }, { translate: '0 0' }], { duration: 230 + (6 - f) * 38, easing: 'ease-in' }); setTimeout(() => { if (!h.isConnected) return; anima($('.raya4', el), [{ translate: '0 0' }, { translate: '0 7px', scale: '1.01 .985', offset: .2 }, { translate: '0 -3px', offset: .6 }, { translate: '0 0' }], { duration: 190 }); salpica(...centro(h), [q ? '#FFC62B' : '#E5322D'], 4, .45); vibra(25); }, (230 + (6 - f) * 38) * .7);
      const l = linea(c, f); if (l) { gana = q; await espera(450); x.sigo(); l.forEach(([a, b]) => hueco(a, b).classList.add('gano4')); golpe($('.raya4', el), '¡CUATRO!', { tam: 290, ms: 1300, color: mio ? '#FFC62B' : '#FF7A6E', fuerza: 1.35 }); destello(); l.forEach(([a, b], k) => setTimeout(() => salta(hueco(a, b)), 90 * k)); vibra(mio ? [60, 40, 60, 40, 160] : [200, 60, 120]); if (mio) confeti(coloresDe(x.yo.m), 60, centro($('.raya4', el))); else { const c = $(`[data-q="${rol}"] .mascara`, el); dolor(c, x.yo.m, 1500); aplasta(c, 600); } $('#tit', el).textContent = mio ? '¡Cuatro! Es tuya' : `Cuatro de ${x.otro.n}`; }
    }
    if (gana < 0) $('#tit', el).textContent = 'Se llenó. Nadie gana'; await espera(2200); x.sigo();
    const fichas = [0, 1].map(q => String(T.flat().filter(k => k === q).length)); return { pts: [gana === 0 ? 1 : 0, gana === 1 ? 1 : 0], uni: UNI.cuatro, gana, det: [[fichas[0], 'fichas', fichas[1], -1]] };
  },
  async soga(x) {
    const { el, rol, r } = x, pts = [0, 0], det = [], pausas = [r.entre(700, 2000), r.entre(700, 2000), r.entre(700, 2000)];
    for (let i = 0; i < 3 && Math.max(...pts) < 2; i++) {
      el.innerHTML = `${rondas(3, i)}<h2 id="tit">Prepárate…</h2><div class="barra"><i id="ba"></i></div><svg class="cancha" viewBox="0 0 300 130" aria-hidden="true"><path d="M0 96h300v34H0z" fill="#8A5A33"/><ellipse cx="150" cy="104" rx="44" ry="13" fill="#4A2D17"/><ellipse cx="146" cy="101" rx="24" ry="5" fill="#6B4526"/><g id="so"><path d="M-60 62h420" stroke="#D9B36A" stroke-width="8"/><path d="M-60 62h420" stroke="#A67C3A" stroke-width="8" stroke-dasharray="4 9"/><path d="M143 48h14v34l-7-7-7 7z" fill="#E5322D"/><g transform="translate(18 22) scale(.6)">${cara(x.yo.m)}</g><g transform="translate(210 22) scale(.6)">${cara(x.otro.m)}</g></g></svg><button class="jala" id="jala" disabled>¡JALA!</button><p class="nota" id="nota">Tú estás a la izquierda.</p>`;
      x.van(pts); await x.cambia('i' + i, 1); x.sigo(); x.enVivo('s' + i); await espera(pausas[i]); x.sigo();
      let n = 0; const b = $('#jala', el), so = $('#so', el); b.disabled = false; $('#tit', el).textContent = '¡JALEN!'; golpe($('.cancha', el), '¡JALEN!', { tam: 195, ms: 520 }); vibra(90); b.addEventListener('pointerdown', e => { e.preventDefault(); if (b.disabled) return; n++; avance(n); anima(so, [{ rotate: '0deg' }, { rotate: `${n % 2 ? -3.4 : 2.4}deg`, scale: '1.03 .95' }, { rotate: '0deg' }], { duration: 95 }); if (n % 6 === 0) salpica(e.clientX || centro(b)[0], e.clientY || centro(b)[1], ['#FFF6E0', '#FFC62B'], 3, .5); });
      const pos = () => { so.style.translate = `${-lim(n - x.oi('s' + i), -26, 26) * 4}px 0`; }, dib = setInterval(pos, 70); conReloj(el, 8000, () => {}); await espera(8000); clearInterval(dib); x.sigo(); b.disabled = true;
      const s = lim(Math.trunc(+await x.cambia('f' + i, n)) || 0, 0, 400); x.sigo(); n = Math.min(n, 400); const [a, c] = orden(rol, n, s), g = quienGana([a, c]); if (g >= 0) pts[g]++; det.push([String(a), `jalones, ronda ${i + 1}`, String(c), g]);
      so.style.translate = `${g < 0 ? 0 : g === rol ? -124 : 124}px 0`; x.van(pts, g < 0 ? '' : g === rol ? 'bien' : 'mal'); $('#tit', el).textContent = g < 0 ? 'Iguales. Nadie se mueve' : g === rol ? '¡Al charco con todo!' : 'Te arrastró al charco'; $('#nota', el).textContent = `${n} jalones contra ${s}.`; if (g >= 0) { golpe($('.cancha', el), '¡PLOP!', { tam: 230, color: g === rol ? '#FFC62B' : '#FF7A6E', fuerza: g === rol ? .9 : 1.3 }); const [cx, cy] = centro($('.cancha', el)); salpica(cx, cy + 40, ['#4A2D17', '#6B4526', '#8A5A33'], 34, 1.2); vibra(g === rol ? [40, 30, 90] : [220, 50, 120]); } await espera(2400); x.sigo();
    }
    return { pts, uni: UNI.soga, gana: quienGana(pts), det };
  },
  async stop(x) {
    const { el, rol, r } = x, L = r.uno([...'ABCDEFGLMNPRST']), temas = r.baraja(TEMAS).slice(0, 5); x.enVivo('w');
    el.innerHTML = `<div class="letra"><b>${L}</b><div><button class="grande" id="stop" disabled>Llena los 5</button><div class="barra"><i id="ba"></i></div></div></div><div class="casilleros">${temas.map((t, i) => `<label for="w${i}">${t}</label><input id="w${i}" maxlength="22" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="${i < 4 ? 'next' : 'done'}">`).join('')}</div>`;
    const ins = $$('input', el), b = $('#stop', el), bien = t => { const s = sinTilde(t); return s.length > 1 && s[0] === L; };
    const mias = await new Promise(ok => {
      let listo = false; const saca = () => ins.map(i => i.value.trim().slice(0, 22)), acaba = () => { if (listo) return; listo = true; clearTimeout(limite); ok(saca()); }; let limite = setTimeout(acaba, 75000), para = conReloj(el, 75000, () => {});
      ins.forEach((q, i) => { q.oninput = () => { const n = ins.filter(k => bien(k.value)).length; avance(`${n}/5`, 'bien'); q.classList.toggle('mal', q.value.trim().length > 1 && !bien(q.value)); b.disabled = n < 5; b.textContent = n < 5 ? `Faltan ${5 - n}` : '¡STOP!'; }; q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); i < 4 ? ins[i + 1].focus() : b.disabled ? ins.find(k => !bien(k.value))?.focus() : b.click(); } }; });
      b.onclick = () => { x.manda('stop', 1); golpe(b, '¡STOP!', { tam: 280, fuerza: 1.2 }); vibra([60, 30, 120]); acaba(); };
      x.oye('stop', () => { if (listo) return; pista(`${x.otro.n} dijo ¡STOP!`, 4000); golpe($('.letra', el), '¡STOP!', { tam: 210, color: '#FF7A6E', ms: 700, fuerza: 0 }); sacude($('.letra b', el), 14); vibra([120, 50, 120]); clearTimeout(limite); para(); para = conReloj(el, 5000, () => {}); limite = setTimeout(acaba, 5000); });
      ins[0].focus({ preventScroll: true });
    });
    x.sigo(); document.activeElement?.blur(); el.innerHTML = `<h2>¡Manos arriba!</h2><p class="espera">Falta que termine ${esc(x.otro.n)}</p>`;
    const suyas = await x.cambia('p', mias); x.sigo(); if (!Array.isArray(suyas) || suyas.length !== 5 || !suyas.every(t => typeof t === 'string' && t.length <= 22)) throw Error('jugada');
    // Revisión: lo que no empieza con la letra ya sale tachado; lo demás se discute.
    const voto = suyas.map(t => bien(t) ? 1 : 0); el.innerHTML = `<h2>¿Le valen a ${esc(x.otro.n)}?</h2><p class="nota">Con la ${L}. Toca las que sean puro floro.</p><div class="barra"><i id="ba"></i></div><div class="revisa">${suyas.map((t, i) => `<button data-v="${i}" aria-pressed="${!voto[i]}" ${voto[i] ? '' : 'disabled'}><span>${temas[i]}</span><b>${esc(t) || '—'}</b><em>${voto[i] ? 'Vale' : 'No vale'}</em></button>`).join('')}</div><button class="grande" id="ok">Listo, es justo</button>`;
    await new Promise(ok => { const para = conReloj(el, 40000, ok); $('#ok', el).onclick = () => { para(); ok(); }; $$('[data-v]', el).forEach(q => q.onclick = () => { const i = +q.dataset.v; voto[i] = 1 - voto[i]; q.setAttribute('aria-pressed', !voto[i]); $('em', q).textContent = voto[i] ? 'Vale' : 'No vale'; if (!voto[i]) { golpe(q, '¡FLORO!', { tam: 160, color: '#FF7A6E', ms: 520, fuerza: .4 }); sacude(q, 10); vibra(40); } }); });
    x.sigo(); el.innerHTML = `<h2>Sentencia dada</h2><p class="espera">${esc(x.otro.n)} está revisando las tuyas</p>`; const suVoto = await x.cambia('v', voto); x.sigo(); if (!enteros(suVoto, 5, 0, 1)) throw Error('jugada');
    const w = orden(rol, mias, suyas), ok = orden(rol, suVoto.map((v, i) => v && bien(mias[i]) ? 1 : 0), voto), pts = [0, 0];
    const det = temas.map((t, i) => { const igual = sinTilde(w[0][i]) === sinTilde(w[1][i]), p = [0, 1].map(q => ok[q][i] ? (igual && ok[1 - q][i] ? 5 : 10) : 0); pts[0] += p[0]; pts[1] += p[1]; return [w[0][i].slice(0, 14) || '—', t, w[1][i].slice(0, 14) || '—', quienGana(p)]; });
    return { pts, uni: UNI.stop, gana: quienGana(pts), det };
  },
});
