// Los juegos. Cada uno es una pieza suelta:
//   tipo 'duelo'  → los dos hacen lo mismo:            hacer(el, r, fin)
//   tipo 'trampa' → uno le prepara algo al otro:       preparar(el, r, fin) y responder(el, trampa, r, fin, rival)
//   vale(dato)    → comprueba lo que llega en el enlace
//   cuenta(P)     → { pts:[a,b], uni, desempate?, menos?, detalle }
const enteros = (l, n, a, b) => Array.isArray(l) && l.length === n && l.every(x => Number.isInteger(x) && x >= a && x <= b);
const seg = ms => (ms / 1000).toFixed(2) + ' s';
const rondas = (n, i) => `<div class="rondas" aria-label="Ronda ${i + 1} de ${n}">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'ya' : k === i ? 'es' : ''}"></i>`).join('')}</div>`;
const fila = (a, t, b, g) => `<div class="fila"><b class="${g === 0 ? 'gana' : ''}">${a}</b><span>${t}</span><b class="${g === 1 ? 'gana' : ''}">${b}</b></div>`;
const pulsa = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); fn(e); });

const FRASES = ['Te lo juro', 'A que no dudas', 'Yo no floreo', 'Tú sabrás', 'Por mi mamá', 'Confía, pe'];

// En la sala, cada juego va avisando cómo le va: avance(valor, 'bien' | 'mal', lo que le regala al rival).
let alAvanzar = null;
const avance = (v, g = '', y = 0) => alAvanzar?.(String(v), g, y);

const JUEGOS = [
  {
    id: 'minas', nom: 'Campo minado', tipo: 'trampa', lema: 'Escóndele tres bombas donde sabes que va a pisar.',
    reglas: ['Le escondes 3 bombas a tu rival.', 'Cada casillero libre vale más que el anterior.', 'El que pisa bomba se va con cero.'],
    icono: '<circle cx="30" cy="38" r="19"/><path d="M42 24l6-7" stroke="currentColor" stroke-width="6"/><path d="M50 6v8M58 14h-8M56 8l-5 5" stroke="var(--rojo)" stroke-width="4"/>',
    preparar(el, r, fin) {
      const puestas = new Set();
      el.innerHTML = `<h2>Esconde 3 bombas</h2><div class="tablero">${Array.from({ length: 16 }, (_, i) => `<button class="casilla" aria-label="Casillero ${i + 1}" data-i="${i}"></button>`).join('')}</div>
        <label for="grito">Lo que va a leer si explota</label><input id="grito" maxlength="40" autocomplete="off" placeholder="¡Ya fuiste, causa!"><button class="grande" id="ok" disabled>Faltan 3</button>`;
      $$('.casilla', el).forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (puestas.has(i)) puestas.delete(i); else if (puestas.size < 3) puestas.add(i);
        b.classList.toggle('bomba', puestas.has(i));
        $('#ok', el).disabled = puestas.size < 3;
        $('#ok', el).textContent = puestas.size < 3 ? `Faltan ${3 - puestas.size}` : 'Listo, así queda';
      });
      $('#ok', el).onclick = () => fin([[...puestas].sort((a, b) => a - b), $('#grito', el).value.trim() || '¡Ya fuiste, causa!']);
    },
    responder(el, [bombas, grito], r, fin, rival) {
      let n = 0, fuera = false;
      const suma = () => n * (n + 1) / 2;
      el.innerHTML = `<h2>${esc(rival.n)} te minó la cancha</h2><p class="cifra" id="van">0</p><p id="aviso">Hay 3 bombas. El primer casillero vale 1.</p>
        <div class="tablero">${Array.from({ length: 16 }, (_, i) => `<button class="casilla" aria-label="Casillero ${i + 1}" data-i="${i}"></button>`).join('')}</div><button class="grande" id="ok" disabled>Ahí nomás</button>`;
      const cierra = boom => {
        fuera = true;
        bombas.forEach(i => $(`[data-i="${i}"]`, el).classList.add('bomba'));
        $('#aviso', el).textContent = boom ? `«${grito}»` : `Te llevas ${suma()}. Asu, mira dónde estaban.`;
        if (boom) { $('#van', el).textContent = '¡FUISTE!'; el.classList.add('tiembla'); vibra(300); golpe($('.pisada', el), '¡PUM!', { tam: 230, color: '#FF7A6E', ms: 1100 }); confeti(['#1A1210', '#D92B26', '#FFC62B'], 60, centro($('.pisada', el))); avance('¡Pum!', 'mal'); }
        const b = $('#ok', el); b.disabled = false; b.textContent = 'Seguir'; b.onclick = () => fin([n, boom ? 1 : 0]);
      };
      $$('.casilla', el).forEach(b => b.onclick = () => {
        if (fuera || b.classList.contains('libre')) return;
        if (bombas.includes(+b.dataset.i)) { b.classList.add('pisada'); return cierra(true); }
        n++; b.classList.add('libre'); b.textContent = '+' + n;
        $('#van', el).textContent = suma(); salta($('#van', el)); avance(suma(), 'bien'); $('#ok', el).disabled = false; $('#ok', el).textContent = `Ahí nomás, me llevo ${suma()}`;
        $('#aviso', el).textContent = `El siguiente vale ${n + 1}.`;
        if (n === 13) cierra(false);
      });
      $('#ok', el).onclick = () => cierra(false);
    },
    valeTrampa: t => Array.isArray(t) && enteros(t[0], 3, 0, 15) && new Set(t[0]).size === 3 && typeof t[1] === 'string',
    valeJugada: j => enteros(j, 2, 0, 13) && j[1] < 2,
    cuenta(P) {
      const j = [P.d[2], P.d[1].j], pts = j.map(([n, b]) => b ? 0 : n * (n + 1) / 2);
      return { pts, uni: 'Puntos', desempate: j.map(x => x[0]), detalle: fila(j[0][0], 'casilleros pisados', j[1][0]) + fila(j[0][1] ? '¡Bum!' : 'Entero', 'terminó', j[1][1] ? '¡Bum!' : 'Entero') };
    },
  },
  {
    id: 'reloj', nom: 'Reloj malogrado', tipo: 'duelo', lema: 'Páralo justito. El reloj no te va a ayudar en nada.',
    reglas: ['Te doy un tiempo y tú lo paras justito.', 'Primero se tapa, después no hay reloj y al final marca cualquier cosa.', 'Gana el que se equivoque por menos.'],
    icono: '<circle cx="32" cy="36" r="22"/><path d="M26 6h12v8H26z"/><path d="M32 36V22M32 36l9 6" stroke="var(--papel)" stroke-width="5" stroke-linecap="round"/>',
    async hacer(el, r, fin) {
      const res = [], modos = ['El reloj se tapa a los 2 segundos', 'Sin reloj, puro cálculo', 'Este reloj está malogrado'];
      const metas = [r.entre(420, 750), r.entre(350, 900), r.entre(500, 950)].map(x => x * 10), prisa = r.uno([.68, .76, 1.28, 1.42]);
      for (let i = 0; i < 3; i++) {
        el.innerHTML = `${rondas(3, i)}<h2>Páralo en ${seg(metas[i])}</h2><p>${modos[i]}</p><p class="cifra enorme" id="t">0.00</p><button class="boton-redondo" id="b">Empezar</button><p id="nota" class="nota">&nbsp;</p>`;
        const b = $('#b', el), t = $('#t', el);
        await new Promise(sigue => {
          let ini = 0, fin_ = 0, cuadro;
          const pinta = () => {
            const ms = performance.now() - ini;
            if (ms > 20000) return para();
            t.textContent = i === 0 ? (ms < 2000 ? (ms / 1000).toFixed(2) : '?') : i === 1 ? '?' : (ms * prisa / 1000).toFixed(2);
            cuadro = requestAnimationFrame(pinta);
          };
          const para = () => {
            cancelAnimationFrame(cuadro); fin_ = Math.round(performance.now() - ini); res.push(lim(fin_, 0, 20000));
            const e = fin_ - metas[i], tot = res.reduce((a, x, k) => a + Math.abs(x - metas[k]), 0); avance((tot / 1000).toFixed(2) + ' s', Math.abs(e) < 250 ? 'bien' : 'mal'); if (Math.abs(e) < 60) { golpe(t, '¡JUSTITO!', { tam: 200 }); confeti(['#FFC62B', '#FFF6E0', '#D92B26'], 40, centro(t)); } else salta(t); t.textContent = (fin_ / 1000).toFixed(2);
            $('#nota', el).textContent = Math.abs(e) < 60 ? '¡Justito!' : `${e > 0 ? 'Te pasaste por' : 'Te faltó'} ${seg(Math.abs(e))}`;
            b.textContent = i < 2 ? 'Siguiente' : 'Listo'; b.disabled = true;
            setTimeout(() => { b.disabled = false; pulsa(b, sigue); }, 500);
          };
          const toca = e => { e.preventDefault(); if (fin_) return; if (!ini) { ini = performance.now(); b.textContent = '¡Para!'; b.classList.add('vivo'); pinta(); } else if (performance.now() - ini > 250) para(); };
          b.addEventListener('pointerdown', toca);
        });
      }
      fin({ m: metas, r: res });
    },
    vale: d => d && enteros(d.m, 3, 1000, 20000) && enteros(d.r, 3, 0, 20000),
    cuenta(P) {
      const e = P.d.map(d => d.r.map((x, i) => Math.abs(x - d.m[i]))), s = e.map(l => l.reduce((a, b) => a + b));
      return { pts: s, ver: seg, uni: 'Error total', menos: true, detalle: ['tapado', 'sin reloj', 'malogrado'].map((t, i) => fila(seg(e[0][i]), t, seg(e[1][i]), e[0][i] === e[1][i] ? -1 : e[0][i] < e[1][i] ? 0 : 1)).join('') };
    },
  },
  {
    id: 'mentira', nom: 'Puro floro', tipo: 'trampa', lema: 'Cinco cartas. Di la firme o mete floro.',
    reglas: ['Ves tu carta y dices un número: la firme o puro floro.', 'Si te cree, te llevas lo que dijiste. Si te ampaya, se lo lleva tu rival.', 'Si duda y era la firme, te llevas 3 de yapa.'],
    icono: '<rect x="8" y="12" width="28" height="42" rx="5" transform="rotate(-10 22 33)"/><rect x="28" y="10" width="28" height="42" rx="5" fill="var(--rojo)" transform="rotate(9 42 31)"/><path d="M38 24q4-7 9-1t-4 9v3m-1 5v3" stroke="var(--papel)" stroke-width="4" fill="none"/>',
    preparar(el, r, fin) {
      const cartas = Array.from({ length: 5 }, () => r.entre(1, 10)), frases = r.baraja([0, 1, 2, 3, 4, 5]).slice(0, 3), dice = [], pone = [];
      const paso = i => {
        if (i === 5) return fin([cartas, dice, pone]);
        let n = cartas[i], f = frases[0];
        el.innerHTML = `${rondas(5, i)}<div class="mesa"><div class="carta">${cartas[i]}</div><p>Solo la ves tú.<br>¿Qué le vas a decir?</p></div>
          <div class="numeros" role="group" aria-label="Número que dices">${Array.from({ length: 10 }, (_, k) => `<button data-n="${k + 1}">${k + 1}</button>`).join('')}</div>
          <div class="chips" role="group" aria-label="Frase">${frases.map(k => `<button data-f="${k}">${FRASES[k]}</button>`).join('')}</div><button class="grande" id="ok"></button>`;
        const pinta = () => {
          $$('[data-n]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n));
          $$('[data-f]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === f));
          $('#ok', el).textContent = n === cartas[i] ? `Decir la firme: ${n}` : `Florear: decir ${n}`;
        };
        $$('[data-n]', el).forEach(b => b.onclick = () => { n = +b.dataset.n; pinta(); });
        $$('[data-f]', el).forEach(b => b.onclick = () => { f = +b.dataset.f; pinta(); });
        $('#ok', el).onclick = () => { dice.push(n); pone.push(f); paso(i + 1); };
        pinta();
      };
      paso(0);
    },
    responder(el, [real, dice, pone], r, fin, rival) {
      const j = []; let mios = 0, suyos = 0;
      const paso = i => {
        if (i === 5) return fin(j);
        el.innerHTML = `${rondas(5, i)}<p class="marcadorcito">Tú <b>${mios}</b> · ${esc(rival.n)} <b>${suyos}</b></p>
          <div class="mesa">${mascara(rival.m, 'normal', 'media')}<div class="bocadillo"><b>Es un ${dice[i]}.</b> ${FRASES[pone[i]]}.</div></div>
          <div class="carta tapada" id="c">?</div><p id="nota" class="nota">&nbsp;</p><div class="dos"><button class="grande claro" id="si">Te creo</button><button class="grande" id="no">¡Puro floro!</button></div>`;
        const elige = cree => {
          j.push(cree ? 1 : 0); const verdad = real[i] === dice[i], c = $('#c', el);
          c.textContent = real[i]; c.classList.remove('tapada');
          if (cree) suyos += dice[i]; else if (verdad) suyos += dice[i] + 3; else mios += dice[i];
          const ampay = !cree && !verdad; avance(mios, ampay ? 'bien' : 'mal', suyos); if (ampay) golpe(c, '¡AMPAY!', { tam: 190 }); else if (cree && !verdad) { golpe(c, '¡FLORO!', { tam: 180, color: '#FF7A6E' }); sacude($('.mesa', el)); }
          $('#nota', el).textContent = cree ? (verdad ? `Era la firme. +${dice[i]} para ${rival.n}.` : `Te floreó. +${dice[i]} para ${rival.n}.`) : (verdad ? `Era la firme, por dudar. +${dice[i] + 3} para ${rival.n}.` : `¡Ampay! +${dice[i]} para ti.`);
          $('.dos', el).innerHTML = `<button class="grande" id="ok">${i < 4 ? 'Siguiente carta' : 'Seguir'}</button>`; $('#ok', el).onclick = () => paso(i + 1);
        };
        $('#si', el).onclick = () => elige(true); $('#no', el).onclick = () => elige(false);
      };
      paso(0);
    },
    valeTrampa: t => Array.isArray(t) && enteros(t[0], 5, 1, 10) && enteros(t[1], 5, 1, 10) && enteros(t[2], 5, 0, 5),
    valeJugada: j => enteros(j, 5, 0, 1),
    cuenta(P) {
      const pts = [0, 0], cola = [0, 0], pilla = [0, 0];
      [[0, P.d[0], P.d[1].j], [1, P.d[1].t, P.d[2]]].forEach(([quien, [real, dice], j]) => j.forEach((cree, i) => {
        const verdad = real[i] === dice[i];
        if (cree) { pts[quien] += dice[i]; if (!verdad) cola[quien]++; } else if (verdad) pts[quien] += dice[i] + 3; else { pts[1 - quien] += dice[i]; pilla[1 - quien]++; }
      }));
      return { pts, uni: 'Puntos', detalle: fila(cola[0], 'floros que pasaron', cola[1]) + fila(pilla[0], 'floros ampayados', pilla[1]) };
    },
  },
  {
    id: 'ya', nom: '¡Al toque!', tipo: 'duelo', lema: 'Toca solo cuando salga «¡YA!». Te va a querer engañar.',
    reglas: ['Toca la pantalla apenas salga «¡YA!».', 'Salen palabras parecidas. Si caes, un segundo más.', 'Gana el que sume menos tiempo en 5 rondas.'],
    icono: '<path d="M36 4 12 36h16l-6 24 28-36H32z"/>',
    async hacer(el, r, fin) {
      const cebos = ['¡YO!', '¡VA!', 'YA CASI', '¡AY!', 'TODAVÍA NO', '¡YAK!', '¡Y A…', 'AHORA NO', '¡LLA!', '¡YE!', 'YA PE', 'YA FUE', '¡YAPA!', '¡YAPE!', 'ESPERA'], colores = ['c1', 'c2', 'c3', 'c4'], res = [];
      const plan = Array.from({ length: 5 }, () => Array.from({ length: r.entre(1, 4) }, () => [r.uno(cebos), r.entre(550, 1250), r.uno(colores)]));
      const ultimo = plan.map(() => r.uno(colores));
      el.innerHTML = `${rondas(5, 0)}<button class="panel c0" id="p"><span>Toca para empezar</span></button><p id="nota" class="nota">Alista el pulgar.</p>`;
      const p = $('#p', el), pon = (t, c) => { p.className = 'panel ' + c; p.firstChild.textContent = t; };
      const toque = ms => new Promise(ok => {
        const t = setTimeout(() => { p.removeEventListener('pointerdown', f); ok(0); }, ms), ini = performance.now();
        const f = e => { e.preventDefault(); clearTimeout(t); p.removeEventListener('pointerdown', f); ok(Math.max(1, Math.round(performance.now() - ini))); };
        p.addEventListener('pointerdown', f);
      });
      while (!await toque(60000));
      for (let i = 0; i < 5; i++) {
        $('.rondas', el).outerHTML = rondas(5, i); pon('…', 'c0'); let malo = '', t = 0;
        if (await toque(r.entre(700, 1300))) malo = 'nada';
        for (const [txt, ms, c] of malo ? [] : plan[i]) { pon(txt, c); if (await toque(ms)) { malo = txt; break; } }
        if (!malo) { pon('¡YA!', ultimo[i]); await new Promise(requestAnimationFrame); t = await toque(1500) || 1500; if (t < 110) malo = 'pronto'; }
        res.push(malo ? 1000 : Math.min(t, 1500));
        pon(malo ? '+1 s' : t >= 1500 ? 'Te dormiste' : `${t} ms`, malo || t >= 1500 ? 'mal' : 'bien');
        $('#nota', el).textContent = malo === 'nada' ? 'Todavía no salía nada.' : malo === 'pronto' ? 'Nadie es tan rápido: eso fue de chiripa.' : malo ? `Decía «${malo}». Caíste.` : t >= 1500 ? 'Ese sí era un «¡YA!».' : t < 300 ? 'Asu, qué rápido.' : 'Ahí nomás.';
        await espera(1300);
      }
      fin(res);
    },
    vale: d => enteros(d, 5, 1, 1500),
    cuenta(P) {
      const s = P.d.map(l => l.reduce((a, b) => a + b));
      return { pts: s, ver: x => x + ' ms', uni: 'Tiempo total', menos: true, detalle: fila(Math.min(...P.d[0]) + ' ms', 'mejor toque', Math.min(...P.d[1]) + ' ms') + fila(P.d[0].filter(x => x === 1000).length, 'veces que cayó', P.d[1].filter(x => x === 1000).length) };
    },
  },
  {
    id: 'torres', nom: 'Cinco torres', tipo: 'duelo', lema: 'Reparte 20 soldados y adivina qué va a hacer.',
    reglas: ['Cada torre se la lleva el que mande más gente.', 'En la torre al revés gana el que mande menos, pero mínimo uno.', 'Cada uno elige sin sapear al otro. Si empatan, no se la lleva nadie.'],
    icono: '<path d="M10 58V22h8v7h7v-7h14v7h7v-7h8v36H40V46q0-8-8-8t-8 8v12z"/><path d="M32 22V6l14 5-14 5" fill="var(--rojo)"/>',
    hacer(el, r, fin) {
      const v = r.baraja([1, 2, 3, 4, 5]), rev = r.entre(0, 4), s = [0, 0, 0, 0, 0];
      el.innerHTML = `<h2>Te quedan <span id="q">20</span></h2><div class="torres">${v.map((x, i) => `<div class="torre ${i === rev ? 'reves' : ''}"><span class="vale">${x}<small>${x === 1 ? 'punto' : 'puntos'}</small></span><button class="fuerte" data-m="${i}" aria-label="Mandar un soldado a la torre de ${x}"><b>0</b></button>${i === rev ? '<em>al revés</em>' : '<em>&nbsp;</em>'}<button class="menos" data-r="${i}" aria-label="Quitar uno de la torre de ${x}">−</button></div>`).join('')}</div>
        <p class="nota">Toca una torre para mandar un soldado. Si dejas el dedo, van más.</p><button class="grande" id="ok" disabled>Reparte los 20</button>`;
      const pinta = () => {
        const q = 20 - s.reduce((a, b) => a + b); $('#q', el).textContent = q; avance(`${20 - q}/20`);
        $$('.fuerte b', el).forEach((b, i) => { b.textContent = s[i]; b.parentNode.style.setProperty('--n', s[i]); });
        $('#ok', el).disabled = q > 0; $('#ok', el).textContent = q ? `Te faltan ${q}` : '¡Con todo!';
      };
      const suma = (i, k) => { if (k > 0 && s.reduce((a, b) => a + b) >= 20 || s[i] + k < 0) return; s[i] += k; pinta(); };
      let rep; const quieto = () => clearInterval(rep);
      $$('[data-m],[data-r]', el).forEach(b => {
        const i = +(b.dataset.m ?? b.dataset.r), k = b.dataset.m ? 1 : -1;
        b.onclick = e => { if (e.detail === 0) suma(i, k); };
        b.addEventListener('pointerdown', () => { suma(i, k); quieto(); const t0 = Date.now(); rep = setInterval(() => Date.now() - t0 > 350 && suma(i, k), 110); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, quieto));
        b.oncontextmenu = e => e.preventDefault();
      });
      $('#ok', el).onclick = () => { quieto(); fin({ v, rev, s }); };
    },
    vale: d => d && enteros(d.v, 5, 1, 5) && Number.isInteger(d.rev) && enteros(d.s, 5, 0, 20) && d.s.reduce((a, b) => a + b) === 20,
    cuenta(P) {
      const { v, rev } = P.d[0], [a, b] = P.d.map(d => d.s), pts = [0, 0];
      const detalle = v.map((x, i) => {
        let g = a[i] === b[i] ? -1 : a[i] > b[i] ? 0 : 1;
        if (i === rev && g >= 0) g = !a[i] ? 1 : !b[i] ? 0 : 1 - g;
        if (g >= 0) pts[g] += x;
        return fila(a[i], `torre de ${x}${i === rev ? ' (al revés)' : ''}`, b[i], g);
      }).join('');
      return { pts, uni: 'Puntos', detalle };
    },
  },
  {
    id: 'copia', nom: 'Copia bamba', tipo: 'duelo', lema: 'Ves un dibujo 4 segundos y sacas tu copia de memoria.',
    reglas: ['Mira bien el dibujo: a los 4 segundos se va.', 'Cópialo con el dedo. Tienes 40 segundos y poquita tinta.', 'Al final salen los dos y se ve cuál está más bamba.'],
    icono: '<path d="M10 54l5-17L42 10l12 12-27 27z"/><path d="M37 15l12 12" stroke="var(--papel)" stroke-width="4"/>',
    modelo(r) {
      const f = r.uno(FIGURAS), gira = r() < .5, [x, y] = r.uno([[8, 8], [56, 8], [57, 57], [7, 57]]);
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), sale = [];
      for (const [d, esp] of [[f, gira], [r.uno(DETALLES)(x, y), false]]) {
        // Se mide trazo a trazo para que un salto entre líneas no cuente como línea.
        for (const t of trozos(d)) { p.setAttribute('d', t); const L = p.getTotalLength(), n = Math.max(2, Math.ceil(L / 1.5)); sale.push(Array.from({ length: n + 1 }, (_, k) => { const q = p.getPointAtLength(L * k / n); return [esp ? 64 - q.x : q.x, q.y]; })); }
      }
      return sale;
    },
    async hacer(el, r, fin) {
      const modelo = this.modelo(r);
      el.innerHTML = `<h2 id="tit">Míralo bien</h2><div class="barra"><i id="b"></i></div><svg class="lienzo" viewBox="0 0 64 64" id="z"><path d="${camino(modelo)}"/></svg><p class="nota" id="nota">Ojo con el detalle de la esquina.</p><div class="dos"><button class="grande claro" id="des" disabled>Borrar último</button><button class="grande" id="ok" disabled>Listo</button></div>`;
      const z = $('#z', el), b = $('#b', el), TINTA = 190;
      b.animate([{ width: '100%' }, { width: '0%' }], { duration: 4000, fill: 'forwards' }); await espera(4000);
      let trazos = [], vivo = null, acabado = false, reloj;
      const gastada = () => trazos.reduce((a, t) => a + t.length + 1, 0);
      const pinta = () => { z.innerHTML = `<path d="${camino(vivo ? [...trazos, vivo] : trazos)}"/>`; $('#des', el).disabled = !trazos.length; $('#ok', el).disabled = !trazos.length; $('#nota', el).textContent = `Tinta: ${Math.max(0, Math.round(100 - gastada() / TINTA * 100))}%`; };
      $('#tit', el).textContent = 'Ahora tú, de memoria'; pinta();
      const punto = e => { const c = z.getBoundingClientRect(); return [lim((e.clientX - c.left) / c.width * 64, 0, 63), lim((e.clientY - c.top) / c.height * 64, 0, 63)]; };
      z.addEventListener('pointerdown', e => { if (acabado || gastada() >= TINTA) return; e.preventDefault(); z.setPointerCapture(e.pointerId); vivo = [punto(e)]; pinta(); });
      z.addEventListener('pointermove', e => { if (!vivo) return; const q = punto(e), u = vivo.at(-1); if (Math.hypot(q[0] - u[0], q[1] - u[1]) > .7) { vivo.push(q); pinta(); } });
      const suelta = () => { if (!vivo) return; const t = simplifica(vivo, .7).slice(0, Math.max(0, TINTA - gastada())); if (t.length === 1) t.push([lim(t[0][0] + 1, 0, 63), t[0][1]]); if (t.length) trazos.push(t.map(q => q.map(Math.round))); vivo = null; pinta(); avance(`${trazos.length} ${trazos.length === 1 ? 'raya' : 'rayas'}`); };
      z.addEventListener('pointerup', suelta); z.addEventListener('pointercancel', suelta);
      $('#des', el).onclick = () => { trazos.pop(); pinta(); };
      const acaba = () => {
        if (acabado) return; suelta(); acabado = true; clearTimeout(reloj);
        const s = parecido(modelo, trazos); avance(s + '%', s >= 50 ? 'bien' : 'mal'); if (s >= 60) golpe(z, '¡IGUALITO!', { tam: 200 });
        $('#tit', el).textContent = `${s}% de parecido`; z.innerHTML = `<path class="molde" d="${camino(modelo)}"/><path d="${camino(trazos)}"/>`; $('#nota', el).textContent = 'En gris, el original.';
        $('.dos', el).innerHTML = '<button class="grande" id="sig">Seguir</button>'; $('#sig', el).onclick = () => fin({ s }, trazos.length ? aTrazo(trazos) : '');
      };
      $('#ok', el).onclick = acaba; reloj = setTimeout(acaba, 40000);
      b.animate([{ width: '100%' }, { width: '0%' }], { duration: 40000, fill: 'forwards' });
    },
    vale: d => d && Number.isInteger(d.s) && d.s >= 0 && d.s <= 100,
    cuenta(P, trazos = []) {
      const mini = (d, t) => `<figure><svg class="lienzo" viewBox="0 0 64 64"><path d="${d}"/></svg><figcaption>${t}</figcaption></figure>`;
      const orig = camino(this.modelo(azar(P.s + P.g)));
      return { pts: P.d.map(d => d.s), ver: x => x + '%', uni: 'Parecido', detalle: `<div class="galeria">${trazos[0] ? mini(camino(deTrazo(trazos[0])), esc(P.p[0].n)) : ''}${mini(orig, 'El original')}${trazos[1] ? mini(camino(deTrazo(trazos[1])), esc(P.p[1].n)) : ''}</div>` };
    },
  },
  {
    id: 'ojo', nom: 'Al ojo', tipo: 'duelo', lema: 'Calcula al ojo. Todos se creen buenos en esto.',
    reglas: ['Cinco cálculos al ojo: puntos, ángulos, vasos, líneas y círculos.', 'Mueve la barra y listo. No hay números que te soplen.', 'Mientras más cerca, más puntos: 100 por ronda.'],
    icono: '<path d="M4 34q28-34 56 0-28 34-56 0z"/><circle cx="32" cy="34" r="11" fill="var(--papel)"/><circle cx="32" cy="34" r="5"/>',
    async hacer(el, r, fin) {
      const res = [], svg = (c, extra = '') => `<svg class="escena" viewBox="0 0 300 200" ${extra}>${c}</svg>`;
      const T = {
        linea: () => { const M = r.uno([200, 500, 850, 1200]), n = Math.round(M * (r.entre(12, 88) / 100)); return { t: `Pon la marca en el ${n}`, meta: n / M, peso: 5, pinta: (v, s) => svg(`<path d="M20 110h260" class="trazo"/><path d="M20 96v28M280 96v28" class="trazo"/><text x="20" y="150">0</text><text x="280" y="150" text-anchor="end">${M}</text><path d="M${20 + v * 260} 104l-11-24h22z" fill="var(--rojo)"/>${s != null ? `<path d="M${20 + s * 260} 78v46" class="sol"/>` : ''}`), sol: `Era ahí: ${n} de ${M}.` }; },
        puntos: () => {
          const n = r.entre(17, 74), ps = []; let k = 0; while (ps.length < n && k++ < 9000) { const q = [12 + r() * 276, 12 + r() * 176]; if (ps.every(p => Math.hypot(p[0] - q[0], p[1] - q[1]) > 15)) ps.push(q); }
          const N = ps.length, dib = ps.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5.500"/>`).join('');
          return { t: '¿Cuántos puntos había?', antes: svg(dib), meta: N / 100, peso: 5 * 40 / N, pinta: (v, s) => svg(s != null ? dib : `<text x="150" y="130" text-anchor="middle" class="num">${Math.round(v * 100)}</text>`), sol: `Eran ${N}.` };
        },
        angulo: () => { const g = r.entre(4, 34) * 5, p = a => `${150 + 118 * Math.cos(a * Math.PI)} ${165 - 118 * Math.sin(a * Math.PI)}`; return { t: `Abre un ángulo de ${g}°`, meta: g / 180, peso: 5, pinta: (v, s) => svg(`<path d="M150 165H270M150 165L${p(v)}" class="trazo"/>${s != null ? `<path d="M150 165L${p(s)}" class="sol"/>` : ''}`), sol: `La línea roja son ${g}°.` }; },
        vaso: () => { const h = r.entre(15, 88); return { t: `Llena el vaso al ${h}% de su altura`, meta: h / 100, peso: 5, pinta: (v, s) => { const y = k => 185 - k * 165, a = k => 32 + k * 34; return svg(`<path d="M${150 - a(0)} 185L${150 - a(v)} ${y(v)}H${150 + a(v)}L${150 + a(0)} 185z" fill="var(--azul)"/><path d="M84 20l34 165h64l34-165" class="trazo"/>${s != null ? `<path d="M${140 - a(s)} ${y(s)}h${2 * a(s) + 20}" class="sol"/>` : ''}`); }, sol: `La raya es el ${h}%.` }; },
        circulo: () => { const k = r.uno([2, 3, .5]), base = k > 1 ? 40 : 62, bien = base * Math.sqrt(k); return { t: `Haz que el rojo sea ${k === 2 ? 'el doble' : k === 3 ? 'el triple' : 'la mitad'} del azul`, meta: bien / 90, peso: 6, pinta: (v, s) => svg(`<circle cx="72" cy="100" r="${base}" fill="var(--azul)"/><circle cx="205" cy="100" r="${Math.max(2, v * 90)}" fill="var(--rojo)"/>${s != null ? `<circle cx="205" cy="100" r="${bien}" class="sol"/>` : ''}`), sol: 'Se cuenta todo el círculo, no solo el ancho.' }; },
      };
      const orden = r.baraja(Object.keys(T));
      for (let i = 0; i < 5; i++) {
        const x = T[orden[i]](), v0 = r.uno([.03, .97]);
        if (x.antes) {
          el.innerHTML = `${rondas(5, i)}<h2>Cuenta los puntos</h2><p>Los ves un segundo y medio nomás.</p><div id="e">${svg('')}</div><button class="grande" id="ver">A ver</button>`;
          await new Promise(ok => $('#ver', el).onclick = ok); $('#ver', el).disabled = true; $('#e', el).innerHTML = x.antes; await espera(1500);
        }
        el.innerHTML = `${rondas(5, i)}<h2>${x.t}</h2><div id="e">${x.pinta(v0)}</div><input type="range" id="v" min="0" max="1000" value="${v0 * 1000}" aria-label="${x.t}"><p id="nota" class="nota">&nbsp;</p><button class="grande" id="ok" disabled>Mueve la barra</button>`;
        const v = $('#v', el), ok = $('#ok', el);
        v.oninput = () => { $('#e', el).innerHTML = x.pinta(v.value / 1000); ok.disabled = false; ok.textContent = 'Ahí nomás'; };
        await new Promise(s => ok.onclick = s);
        const pts = lim(Math.round(100 - Math.abs(v.value / 1000 - x.meta) * 100 * x.peso), 0, 100); res.push(pts); avance(res.reduce((a, b) => a + b), pts >= 60 ? 'bien' : 'mal'); if (pts >= 90) golpe($('#e', el), '¡JUSTITO!', { tam: 190 }); else if (pts < 15) golpe($('#e', el), azarDe(['¡QUÉ PIÑA!', '¡NADA QUE VER!']), { tam: 190, color: '#FF7A6E' });
        v.disabled = true; $('#e', el).innerHTML = x.pinta(v.value / 1000, x.meta); $('#nota', el).textContent = `Sacas ${pts} de 100. ${x.sol}`; ok.textContent = i < 4 ? 'Siguiente' : 'Seguir';
        await new Promise(s => ok.onclick = s);
      }
      fin({ o: orden.map(k => Object.keys(T).indexOf(k)), r: res });
    },
    vale: d => d && enteros(d.o, 5, 0, 4) && enteros(d.r, 5, 0, 100),
    cuenta(P) {
      const n = ['la línea', 'los puntos', 'el ángulo', 'el vaso', 'el círculo'], [a, b] = P.d.map(d => d.r);
      return { pts: [a, b].map(l => l.reduce((x, y) => x + y)), uni: 'Puntos', detalle: a.map((x, i) => fila(x, n[P.d[0].o[i]], b[i], x === b[i] ? -1 : x > b[i] ? 0 : 1)).join('') };
    },
  },
];
const JUEGO = Object.fromEntries(JUEGOS.map(j => [j.id, j]));

// --- Dibujo ---------------------------------------------------------------
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const camino = ts => ts.map(t => 'M' + t.map(p => p.map(n => +n.toFixed(1)).join(' ')).join('L')).join('');
const aTrazo = ts => ts.map(t => t.map(([x, y]) => ABC[x] + ABC[y]).join('')).join('~');
const deTrazo = s => s.split('~').filter(t => t.length > 1).map(t => t.match(/../g).map(p => [ABC.indexOf(p[0]), ABC.indexOf(p[1])]));
// Parte un dibujo en trazos sueltos, pasando los «m» a coordenadas absolutas (todas las figuras usan M mayúscula).
const trozos = d => d.split(/(?=M)/).filter(Boolean);
function simplifica(p, e) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let m = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = L ? Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]); if (d > m) [m, k] = [d, i]; }
  return m > e ? [...simplifica(p.slice(0, k + 1), e).slice(0, -1), ...simplifica(p.slice(k), e)] : [a, b];
}
// Parecido 0-100: distancia media entre los dos dibujos, sin castigar que esté movido o a otro tamaño.
// Medido el 27/12/2026 con copias simuladas: buena ~79, regular ~59, sin el detalle ~46, una raya cualquiera ~11.
function parecido(A, B) {
  if (!B.length) return 0;
  const puntos = ts => { const s = []; for (const t of ts) for (let i = 0; i < t.length - 1; i++) { const [a, b] = [t[i], t[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let k = 0; k < n; k++) s.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return s; };
  const norma = s => { const c = [0, 1].map(k => s.reduce((a, p) => a + p[k], 0) / s.length), e = Math.sqrt(s.reduce((a, p) => a + (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2, 0) / s.length) || 1; return s.map(p => [(p[0] - c[0]) / e, (p[1] - c[1]) / e]); };
  const a = norma(puntos(A)), b = norma(puntos(B)), media = (x, y) => x.reduce((s, p) => s + Math.min(...y.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))), 0) / x.length;
  if (b.length < 4) return 0;
  return lim(Math.round(100 * Math.exp(-6.5 * Math.max(0, (media(a, b) + media(b, a)) / 2 - .03))), 0, 100);
}
