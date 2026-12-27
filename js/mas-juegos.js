// Segunda tanda de juegos (27/12/2026). Mismas piezas que en juegos.js.
const LADOS = ['a la izquierda', 'al centro', 'a la derecha'];
const arco = (pelota = '', guante = '') => `<div class="arco"><svg viewBox="0 0 300 190" aria-hidden="true"><path d="M20 150V16h260v134" fill="none" stroke="var(--tinta)" stroke-width="9" stroke-linejoin="round"/>
  <path d="M46 22v124M72 22v124M98 22v124M124 22v124M150 22v124M176 22v124M202 22v124M228 22v124M254 22v124M26 44h248M26 70h248M26 96h248M26 122h248" stroke="var(--tinta)" stroke-width="1.500" opacity=".35"/><path d="M0 151h300v39H0z" fill="var(--verde)"/>
  <g class="guante" style="--x:${guante === '' ? 0 : (guante - 1) * 86}px"><path d="M128 74q-8-14 3-17l7 10V48q5-6 9 0v14-18q5-6 9 0v18-14q5-5 9 0v17q9-4 9 5-2 20-16 27h-18q-9-6-12-23z" fill="var(--rojo)" stroke="var(--papel)" stroke-width="3"/></g>
  <g class="pelota ${pelota === '' ? '' : 'va'}" style="--x:${pelota === '' ? 0 : (pelota - 1) * 86}px"><circle cx="150" cy="168" r="15" fill="#fff" stroke="#1A1210" stroke-width="3"/><path d="M150 160l8 6-3 9h-10l-3-9z" fill="#1A1210"/></g></svg>
  ${[0, 1, 2].map(k => `<button data-z="${k}" aria-label="${LADOS[k]}"></button>`).join('')}</div>`;

const MANOS = ['Piedra', 'Papel', 'Tijera'];
const MANO = [
  '<path d="M10 40 18 20l18-8 18 12 2 20-14 12H20z"/><path d="M20 26l14-6 8 6" stroke="var(--papel)" stroke-width="3" fill="none"/>',
  '<path d="M14 6h26l12 12v40H14z"/><path d="M22 24h20M22 34h20M22 44h13" stroke="var(--papel)" stroke-width="4"/>',
  '<path d="M18 6l18 32-6 6L14 12zM46 6L28 38l6 6 16-32z"/><circle cx="20" cy="50" r="8" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="44" cy="50" r="8" fill="none" stroke="currentColor" stroke-width="6"/>',
];
const mano = i => `<svg viewBox="0 0 64 64" aria-hidden="true">${MANO[i]}</svg>`;

const BARCOS = [3, 2, 2];
const enBarcos = c => [c.slice(0, 3), c.slice(3, 5), c.slice(5, 7)];
const recto = l => { const d = l[1] - l[0]; return (d === 1 && Math.floor(l[0] / 5) === Math.floor(l.at(-1) / 5) || d === 5) && l.every((x, i) => x === l[0] + d * i); };

const TINTAS = [['ROJO', '#D92B26'], ['AZUL', '#1557D0'], ['VERDE', '#1E7A42'], ['MORADO', '#7A2E8E']];
const limpiaPalabra = t => t.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ').replace(/[^A-ZÑ ]/g, '').replace(/ +/g, ' ').trim();

JUEGOS.push(
  {
    id: 'penal', nom: 'Penales', tipo: 'trampa', lema: 'Mira para un lado y patea para el otro. O no.',
    reglas: ['Pateas 5 penales: eliges a dónde va la pelota y para dónde miras.', 'Tu rival tapa: solo ve para dónde miras y se lanza.', 'Después cambian. Si empatan, decide el último penal distinto.'],
    icono: '<circle cx="32" cy="34" r="24"/><path d="M32 22l11 8-4 13H25l-4-13z" fill="var(--papel)"/><path d="M32 22V11M43 30l11-4M39 43l7 10M25 43l-7 10M21 30l-11-4" stroke="var(--papel)" stroke-width="4"/>',
    preparar(el, r, fin) {
      const tiro = [], ojos = [];
      const paso = i => {
        if (i === 5) return fin([tiro, ojos]);
        let t = -1, o = 1;
        el.innerHTML = `${rondas(5, i)}<h2>¿A dónde pateas?</h2>${arco()}<p>¿Y para dónde miras?</p><div class="tres">${['Izquierda', 'Centro', 'Derecha'].map((x, k) => `<button data-o="${k}">${x}</button>`).join('')}</div><p id="nota" class="nota">Toca el arco para elegir.</p><button class="grande" id="ok" disabled>Patear</button>`;
        const pinta = () => {
          $$('[data-z]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.z === t)); $$('[data-o]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.o === o));
          if (t >= 0) { $('#ok', el).disabled = false; $('#nota', el).textContent = t === o ? 'Miras y pateas al mismo lado. ¡Qué tal raza!' : `Miras ${LADOS[o]} y pateas ${LADOS[t]}.`; }
        };
        $$('[data-z]', el).forEach(b => b.onclick = () => { t = +b.dataset.z; pinta(); }); $$('[data-o]', el).forEach(b => b.onclick = () => { o = +b.dataset.o; pinta(); });
        $('#ok', el).onclick = () => { tiro.push(t); ojos.push(o); paso(i + 1); }; pinta();
      };
      paso(0);
    },
    responder(el, [tiro, ojos], r, fin, rival) {
      const j = []; let goles = 0;
      const paso = i => {
        if (i === 5) return fin(j);
        el.innerHTML = `${rondas(5, i)}<div class="mesa">${mascara(rival.m, ['izq', 'cen', 'der'][ojos[i]], 'media')}<div class="bocadillo"><b>${esc(rival.n)}</b> mira ${LADOS[ojos[i]]}.</div></div><div id="a">${arco()}</div><h2 id="tit">¿A dónde te lanzas?</h2><p class="nota" id="nota">Goles que te metieron: ${goles}</p><button class="grande" id="ok" disabled>Toca el arco</button>`;
        $$('[data-z]', el).forEach(b => b.onclick = async () => {
          const z = +b.dataset.z, gol = z !== tiro[i]; j.push(z); if (gol) goles++;
          $('#a', el).innerHTML = arco(tiro[i], z); $$('[data-z]', el).forEach(x => x.disabled = true); await espera(450);
          $('#tit', el).textContent = gol ? '¡Golazo!' : '¡Tapadón!'; $('#nota', el).textContent = `Pateó ${LADOS[tiro[i]]}. Van ${goles}.`;
          const ok = $('#ok', el); ok.disabled = false; ok.textContent = i < 4 ? 'Siguiente penal' : 'Seguir'; ok.onclick = () => paso(i + 1);
        });
      };
      paso(0);
    },
    valeTrampa: t => Array.isArray(t) && enteros(t[0], 5, 0, 2) && enteros(t[1], 5, 0, 2),
    valeJugada: j => enteros(j, 5, 0, 2),
    cuenta(P) {
      const g = [[P.d[0][0], P.d[1].j], [P.d[1].t[0], P.d[2]]].map(([t, z]) => t.map((x, i) => +(x !== z[i])));
      return { pts: g.map(l => l.reduce((a, b) => a + b)), uni: 'Goles', desempate: g.map(l => l.reduce((a, b, i) => a + b * 2 ** i, 0)), detalle: g[0].map((x, i) => fila(x ? 'Gol' : 'Tapado', `penal ${i + 1}`, g[1][i] ? 'Gol' : 'Tapado', x === g[1][i] ? -1 : x ? 0 : 1)).join('') };
    },
  },
  {
    id: 'ykp', nom: 'Yan ken po', tipo: 'duelo', lema: 'Cinco manos en secreto y una es tu fija.',
    reglas: ['Armas tus 5 manos de una sola vez.', 'Cada mano la usas 2 veces nomás.', 'Marca tu fija: si la ganas, vale 3 puntos. Las demás, 1.'],
    icono: MANO[2],
    hacer(el, r, fin) {
      const m = []; let t = 0;
      el.innerHTML = `<h2>Arma tus 5 manos</h2><div class="manos" id="s"></div><p class="nota">Toca «×3» en tu fija. Toca una mano para sacarla.</p><div class="tres" id="q">${MANOS.map((x, k) => `<button class="mano" data-k="${k}">${mano(k)}${x}</button>`).join('')}</div><button class="grande" id="ok" disabled></button>`;
      const pinta = () => {
        $('#s', el).innerHTML = [0, 1, 2, 3, 4].map(i => `<div><button class="hueco" data-i="${i}" aria-label="Mano ${i + 1}: ${m[i] == null ? 'vacía' : MANOS[m[i]]}">${m[i] == null ? i + 1 : mano(m[i])}</button><button class="triple" data-t="${i}" aria-pressed="${i === t}" aria-label="La mano ${i + 1} vale triple">×3</button></div>`).join('');
        $$('[data-i]', el).forEach(b => b.onclick = () => { if (+b.dataset.i < m.length) { m.splice(+b.dataset.i, 1); pinta(); } });
        $$('[data-t]', el).forEach(b => b.onclick = () => { t = +b.dataset.t; pinta(); });
        $$('[data-k]', el).forEach(b => b.disabled = m.length === 5 || m.filter(x => x === +b.dataset.k).length > 1);
        $('#ok', el).disabled = m.length < 5; $('#ok', el).textContent = m.length < 5 ? `Te faltan ${5 - m.length}` : '¡Yan ken po!';
      };
      $$('[data-k]', el).forEach(b => b.onclick = () => { m.push(+b.dataset.k); pinta(); });
      $('#ok', el).onclick = () => fin({ m, t }); pinta();
    },
    vale: d => d && enteros(d.m, 5, 0, 2) && [0, 1, 2].every(k => d.m.filter(x => x === k).length < 3) && Number.isInteger(d.t) && d.t >= 0 && d.t < 5,
    cuenta(P) {
      const pts = [0, 0], [a, b] = P.d;
      const detalle = a.m.map((x, i) => { const y = b.m[i], g = x === y ? -1 : (x - y + 3) % 3 === 1 ? 0 : 1; if (g >= 0) pts[g] += P.d[g].t === i ? 3 : 1; return fila(MANOS[x] + (a.t === i ? ' ×3' : ''), 'contra', MANOS[y] + (b.t === i ? ' ×3' : ''), g); }).join('');
      return { pts, uni: 'Puntos', detalle };
    },
  },
  {
    id: 'naval', nom: 'Batalla naval', tipo: 'trampa', lema: 'Esconde tus barcos y húndele los suyos.',
    reglas: ['Escondes 3 barcos en 25 casilleros.', 'Tu rival dispara hasta hundirte todo.', 'Gana el que gaste menos disparos.'],
    icono: '<path d="M6 40h52l-8 16H14z"/><path d="M18 36V24h18v12M26 20V8h5v12M40 36v-8h8v8"/>',
    preparar(el, r, fin) {
      let c = [], acostado = true;
      el.innerHTML = `<h2 id="tit"></h2><div class="tablero mar">${Array.from({ length: 25 }, (_, i) => `<button class="casilla" aria-label="Casillero ${i + 1}" data-i="${i}"></button>`).join('')}</div><p class="nota" id="nota">Toca dónde empieza el barco.</p><div class="tres"><button id="gira"></button><button id="azar">A la suerte</button><button id="borra">Borrar</button></div><button class="grande" id="ok">Listo, así queda</button>`;
      const cual = () => c.length === 0 ? 0 : c.length === 3 ? 1 : c.length === 5 ? 2 : 3;
      const pon = (i, h) => { const n = BARCOS[cual()], l = Array.from({ length: n }, (_, k) => i + k * (h ? 1 : 5)); if (!l.every(x => x < 25 && !c.includes(x)) || !recto(l)) return false; c.push(...l); return true; };
      const pinta = () => { const k = cual(); $$('.casilla', el).forEach((b, i) => b.classList.toggle('barco', c.includes(i))); $('#tit', el).textContent = k < 3 ? `Barco ${k + 1} de 3: ocupa ${BARCOS[k]}` : 'Flota lista'; $('#gira', el).textContent = acostado ? 'Echado' : 'Parado'; $('#ok', el).disabled = k < 3; $('#borra', el).disabled = !c.length; };
      $$('.casilla', el).forEach(b => b.onclick = () => { if (cual() > 2) return; const ok = pon(+b.dataset.i, acostado); $('#nota', el).textContent = ok ? (cual() > 2 ? 'Si no te convence, borra y arma otra.' : 'Toca dónde empieza el barco.') : 'Ahí no entra. Prueba en otro lado o voltéalo.'; pinta(); });
      $('#gira', el).onclick = () => { acostado = !acostado; pinta(); }; $('#borra', el).onclick = () => { c = []; pinta(); };
      $('#azar', el).onclick = () => { c = []; while (cual() < 3) pon(Math.floor(Math.random() * 25), Math.random() < .5); $('#nota', el).textContent = 'Si no te convence, borra y arma otra.'; pinta(); };
      $('#ok', el).onclick = () => fin(c); pinta();
    },
    responder(el, c, r, fin, rival) {
      const barcos = enBarcos(c), dado = new Set(); let n = 0;
      el.innerHTML = `<h2>La flota de ${esc(rival.n)}</h2><p id="nota">Son 3 barcos: uno de 3 y dos de 2.</p><div class="tablero mar">${Array.from({ length: 25 }, (_, i) => `<button class="casilla" aria-label="Casillero ${i + 1}" data-i="${i}"></button>`).join('')}</div><p class="cifra" id="n">0</p><p class="nota">disparos</p><button class="grande" id="ok" disabled>Quedan 3 barcos</button>`;
      $$('.casilla', el).forEach(b => b.onclick = () => {
        const i = +b.dataset.i; if (dado.has(i) || c.every(x => dado.has(x))) return;
        dado.add(i); $('#n', el).textContent = ++n; const s = barcos.find(l => l.includes(i)); if (s) avance(`${c.filter(x => dado.has(x)).length}/7`, 'bien'); else avance(`${c.filter(x => dado.has(x)).length}/7`);
        if (!s) { b.classList.add('agua'); $('#nota', el).textContent = 'Agua, pe.'; return; }
        b.classList.add('tocado'); const hundido = s.every(x => dado.has(x)); if (hundido) { s.forEach(x => $(`[data-i="${x}"]`, el).classList.add('hundido')); vibra(120); sacude($('.tablero', el)); golpe(b, '¡HUNDIDO!', { tam: 190 }); } else golpe(b, '¡PUM!', { tam: 105, ms: 600 });
        $('#nota', el).textContent = hundido ? '¡Hundido, causa!' : '¡Le diste!';
        const q = barcos.filter(l => !l.every(x => dado.has(x))).length, ok = $('#ok', el); ok.textContent = q ? `${q === 1 ? 'Queda 1 barco' : `Quedan ${q} barcos`}` : 'Seguir';
        if (!q) { ok.disabled = false; ok.onclick = () => fin([n]); }
      });
    },
    valeTrampa: t => enteros(t, 7, 0, 24) && new Set(t).size === 7 && enBarcos(t).every(recto),
    valeJugada: j => enteros(j, 1, 7, 25),
    cuenta(P) { const pts = [P.d[2][0], P.d[1].j[0]]; return { pts, uni: 'Disparos usados', menos: true, detalle: fila(pts[0] - 7, 'tiros al agua', pts[1] - 7) + fila(Math.round(700 / pts[0]) + '%', 'puntería', Math.round(700 / pts[1]) + '%') }; },
  },
  {
    id: 'palabra', nom: 'Palabra secreta', tipo: 'trampa', lema: 'Escríbele una palabra que le cueste sacar.',
    reglas: ['Escribes una palabra o frase corta y le dejas una pista.', 'Tu rival la saca letra por letra, con 6 vidas.', 'Gana el que termine con más vidas. Si empatan, el que se demoró menos.'],
    icono: '<rect x="4" y="18" width="17" height="28" rx="3"/><rect x="24" y="18" width="17" height="28" rx="3" fill="var(--rojo)"/><rect x="44" y="18" width="17" height="28" rx="3"/><path d="M29 28q3-5 7-1t-3 8m0 4v2" stroke="var(--papel)" stroke-width="3" fill="none"/>',
    preparar(el, r, fin) {
      el.innerHTML = `<h2>Tu palabra secreta</h2><label for="pal">Palabra o frase, hasta 20 letras</label><input id="pal" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false"><label for="pis">Pista</label><input id="pis" maxlength="40" autocomplete="off" placeholder="Algo que solo ustedes entiendan"><p class="huecos" id="v"></p><p class="nota" id="nota">Que sea algo que tu rival conozca, pe.</p><button class="grande" id="ok" disabled>Listo, así queda</button>`;
      const lee = () => limpiaPalabra($('#pal', el).value).slice(0, 20).trim();
      $('#pal', el).oninput = () => { const p = lee(), n = p.replace(/ /g, '').length; $('#v', el).textContent = p; $('#ok', el).disabled = n < 3; $('#nota', el).textContent = n && n < 3 ? 'Mínimo 3 letras.' : 'Que sea algo que tu rival conozca, pe.'; };
      $('#ok', el).onclick = () => fin([lee(), $('#pis', el).value.trim()]);
    },
    responder(el, [pal, pista], r, fin, rival) {
      let vidas = 6; const usadas = new Set(), ini = Date.now();
      el.innerHTML = `<p>${pista ? `Pista de ${esc(rival.n)}: <b>${esc(pista)}</b>` : `${esc(rival.n)} no te dejó pista. Arréglatelas.`}</p><p class="huecos" id="h"></p><p id="vi" class="vidas"></p><div class="teclas">${[...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'].map(l => `<button data-l="${l}">${l}</button>`).join('')}</div><button class="grande" id="ok" disabled>Toca una letra</button>`;
      const pinta = () => { $('#h', el).innerHTML = pal.split(' ').map(w => `<span>${[...w].map(l => `<i>${usadas.has(l) || !vidas ? l : '&nbsp;'}</i>`).join('')}</span>`).join(''); $('#vi', el).textContent = vidas === 1 ? 'Te queda 1 vida' : `Te quedan ${vidas} vidas`; };
      $$('[data-l]', el).forEach(b => b.onclick = () => {
        const l = b.dataset.l; usadas.add(l); b.disabled = true; const bien = pal.includes(l); b.classList.add(bien ? 'si' : 'no'); if (!bien) { vidas--; sacude($('#h', el)); } pinta(); if (bien) salta($('#h', el)); avance(vidas === 1 ? '1 vida' : `${vidas} vidas`, bien ? 'bien' : 'mal');
        const gana = [...pal].every(x => x === ' ' || usadas.has(x)); if (!gana && vidas) return;
        $$('[data-l]', el).forEach(x => x.disabled = true); $('#vi', el).textContent = gana ? '¡La sacaste!' : 'Te quedaste sin vidas.'; golpe($('#h', el), gana ? '¡BRAVAZO!' : '¡FUISTE!', { tam: 210, color: gana ? '#FFC62B' : '#FF7A6E' });
        const ok = $('#ok', el); ok.disabled = false; ok.textContent = 'Seguir'; const s = lim(Math.round((Date.now() - ini) / 1000), 0, 9999); ok.onclick = () => fin([vidas, s]);
      });
      pinta();
    },
    valeTrampa: t => Array.isArray(t) && typeof t[0] === 'string' && /^[A-ZÑ ]{3,20}$/.test(t[0]) && t[0].trim().length > 2 && typeof t[1] === 'string' && t[1].length <= 40,
    valeJugada: j => enteros(j, 2, 0, 9999) && j[0] < 7,
    cuenta(P) {
      const j = [P.d[2], P.d[1].j], tocó = [P.d[1].t[0], P.d[0][0]];
      return { pts: j.map(x => x[0]), uni: 'Vidas que quedaron', desempate: j.map(x => x[0] ? -x[1] : 0), detalle: `<p class="nota">${esc(P.p[0].n)} tenía que sacar <b>${esc(tocó[0])}</b></p><p class="nota">${esc(P.p[1].n)} tenía que sacar <b>${esc(tocó[1])}</b></p>` + fila(j[0][1] + ' s', 'se demoró', j[1][1] + ' s') };
    },
  },
  {
    id: 'globo', nom: 'Que no reviente', tipo: 'duelo', lema: 'Infla, infla… pero no te pases.',
    reglas: ['Deja el dedo para inflar. Mientras más grande, más puntos.', 'Si revienta, cero. A los dos les tocan los mismos 5 globos.', 'El rojo revienta al toque, el azul aguanta y el morado es una tómbola.'],
    icono: '<path d="M32 4c13 0 21 9 21 20S42 46 32 46 11 35 11 24 19 4 32 4zM27 46h10l3 6H24z"/><path d="M32 52q-6 5 0 10" stroke="currentColor" stroke-width="3" fill="none"/><path d="M20 20q2-7 9-8" stroke="var(--papel)" stroke-width="4" fill="none" stroke-linecap="round"/>',
    async hacer(el, r, fin) {
      const tipos = { rojo: ['#D92B26', 14, 48], azul: ['#1557D0', 45, 100], morado: ['#7A2E8E', 12, 100] }, res = [];
      const plan = r.baraja(['rojo', 'azul', 'morado', r.uno(['rojo', 'azul']), 'morado']).map(k => [k, r.entre(tipos[k][1], tipos[k][2])]);
      for (let i = 0; i < 5; i++) {
        const [k, tope] = plan[i], total = res.reduce((a, b) => a + b, 0);
        el.innerHTML = `${rondas(5, i)}<p>Llevas <b>${total}</b></p><p class="cifra" id="n">0</p><svg class="globo" viewBox="0 0 200 200" aria-hidden="true"><g id="g"><path d="M100 22c40 0 64 28 64 62s-32 70-64 70-64-36-64-70 24-62 64-62zM88 153h24l8 14H80z" fill="${tipos[k][0]}"/><path d="M66 74q5-24 28-29" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".7"/></g></svg><p id="nota" class="nota">Globo ${k}.</p><div class="dos"><button class="grande claro" id="inf">Inflar</button><button class="grande" id="ok" disabled>Cobrar</button></div>`;
        await new Promise(sigue => {
          let v = 0, reloj, fuera = false; const inf = $('#inf', el), ok = $('#ok', el), tam = () => $('#g', el).setAttribute('transform', `translate(100 167) scale(${.28 + v * .0072}) translate(-100 -167)`); tam();
          const suelta = () => clearInterval(reloj);
          const cierra = boom => { fuera = true; suelta(); res.push(boom ? 0 : v); avance(res.reduce((a, b) => a + b), boom ? 'mal' : 'bien'); if (boom) { golpe($('.globo', el), '¡PUM!', { tam: 220, color: '#FF7A6E' }); confeti([tipos[k][0], '#FFF6E0'], 50, centro($('.globo', el))); sacude(el, 7); } else salta($('#n', el)); inf.disabled = true; ok.disabled = true; $('#nota', el).textContent = boom ? 'Eso pasa por la angurria.' : `Reventaba en ${tope}. ${tope - v < 8 ? '¡Uy, justito!' : tope - v > 30 ? 'Arrugaste.' : ''}`; if (boom) { $('#n', el).textContent = '¡PUM!'; $('#g', el).innerHTML = `<path d="M100 60l10 26 26-12-12 26 28 10-28 10 12 26-26-12-10 28-10-28-26 12 12-26-28-10 28-10-12-26 26 12z" fill="${tipos[k][0]}"/>`; $('#g', el).removeAttribute('transform'); vibra(200); }
            setTimeout(() => { ok.disabled = false; ok.textContent = i < 4 ? 'Siguiente globo' : 'Seguir'; ok.onclick = sigue; }, 500); };
          const sopla = () => { if (fuera) return; v++; if (v >= tope) return cierra(true); $('#n', el).textContent = v; ok.disabled = false; tam(); };
          inf.addEventListener('pointerdown', e => { e.preventDefault(); suelta(); sopla(); if (!fuera) reloj = setInterval(sopla, 48); });
          ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => inf.addEventListener(n, suelta)); inf.oncontextmenu = e => e.preventDefault(); inf.onclick = e => { if (e.detail === 0) sopla(); };
          ok.onclick = () => { if (!fuera && v) cierra(false); };
        });
      }
      fin({ k: plan.map(p => Object.keys(tipos).indexOf(p[0])), r: res });
    },
    vale: d => d && enteros(d.k, 5, 0, 2) && enteros(d.r, 5, 0, 100),
    cuenta(P) { const [a, b] = P.d.map(d => d.r), x = v => v || '¡Pum!'; return { pts: [a, b].map(l => l.reduce((p, q) => p + q)), uni: 'Puntos', detalle: a.map((v, i) => fila(x(v), 'globo ' + ['rojo', 'azul', 'morado'][P.d[0].k[i]], x(b[i]), v === b[i] ? -1 : v > b[i] ? 0 : 1)).join('') }; },
  },
  {
    id: 'tinta', nom: 'No te paltees', tipo: 'duelo', lema: 'Dice rojo, pero está en azul. Tranqui nomás.',
    reglas: ['Si arriba dice «Tinta», toca el color de la letra.', 'Si arriba dice «Palabra», toca el color que dice la palabra.', 'Son 30 segundos. Si le das, 1 más. Si fallas, 1 menos.'],
    icono: '<path d="M32 4q19 24 19 38a19 19 0 0 1-38 0Q13 28 32 4z"/><path d="M22 42q1 9 10 10" stroke="var(--papel)" stroke-width="4" fill="none" stroke-linecap="round"/>',
    async hacer(el, r, fin) {
      el.innerHTML = '<div class="reglas"><p class="cifra enorme" id="c">3</p></div>'; for (const n of [3, 2, 1]) { $('#c', el).textContent = n; await espera(600); }
      let b = 0, m = 0, w, t, tinta, listo = false;
      el.innerHTML = `<div class="barra"><i id="ba"></i></div><h2 id="que"></h2><div class="letrero" id="le"></div><p class="nota" id="nota">&nbsp;</p><div class="colores">${TINTAS.map(([n, c], k) => `<button data-k="${k}" style="background:${c}">${n[0] + n.slice(1).toLowerCase()}</button>`).join('')}</div>`;
      const nueva = () => { const a = w, z = t; do { w = r.entre(0, 3); t = r.entre(0, 3); } while (w === t || (w === a && t === z)); tinta = r() < .6; $('#que', el).textContent = tinta ? 'Tinta' : 'Palabra'; $('#que', el).className = tinta ? '' : 'otra'; $('#le', el).textContent = TINTAS[w][0]; anima($('#le', el), [{ scale: .82 }, { scale: 1 }], { duration: 130 }); $('#le', el).style.color = TINTAS[t][1]; };
      $$('[data-k]', el).forEach(x => pulsa(x, () => { if (listo) return; const bien = +x.dataset.k === (tinta ? t : w); bien ? b++ : m++; avance(b - m, bien ? 'bien' : 'mal'); if (!bien) sacude($('#le', el), 8, 260); $('#nota', el).textContent = `${bien ? 'Bien' : 'Fallaste'}. Vas ${b - m}.`; nueva(); }));
      nueva(); $('#ba', el).animate([{ width: '100%' }, { width: '0%' }], { duration: 30000, fill: 'forwards' }); await espera(30000); listo = true;
      el.innerHTML = `<h2>¡Se acabó!</h2><p class="cifra enorme">${b - m}</p><p>${b} bien y ${m} mal</p><button class="grande" id="ok">Seguir</button>`; $('#ok', el).onclick = () => fin([Math.min(b, 300), Math.min(m, 300)]);
    },
    vale: d => enteros(d, 2, 0, 300),
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0] - a[1], b[0] - b[1]], uni: 'Puntos', detalle: fila(a[0], 'le dio', b[0]) + fila(a[1], 'falló', b[1]) }; },
  },
  {
    id: 'memo', nom: 'Memorión', tipo: 'duelo', lema: 'Repite la secuencia. Una mala y fuiste.',
    reglas: ['Se prenden los colores y tú los repites en orden.', 'En cada vuelta sale uno más y va más rápido.', 'A los dos les toca lo mismo. Gana el que llegue más lejos; si empatan, el que se demoró menos.'],
    icono: '<rect x="6" y="6" width="24" height="24" rx="5"/><rect x="34" y="6" width="24" height="24" rx="5" fill="var(--rojo)"/><rect x="6" y="34" width="24" height="24" rx="5" fill="var(--azul)"/><rect x="34" y="34" width="24" height="24" rx="5"/>',
    async hacer(el, r, fin) {
      const sec = [r.entre(0, 3)]; for (let i = 1; i < 30; i++) sec.push(r() < .25 ? sec[i - 1] : r.entre(0, 3));
      el.innerHTML = `<h2 id="tit">Mira bien</h2><p class="cifra" id="n">0</p><div class="focos">${TINTAS.map(([n, c], k) => `<button data-k="${k}" aria-label="${n.toLowerCase()}" style="--c:${c}"></button>`).join('')}</div><p class="nota" id="nota">&nbsp;</p><button class="grande" id="ok">Empezar</button>`;
      const ok = $('#ok', el), luz = async (k, ms) => { const b = $(`[data-k="${k}"]`, el); b.classList.add('luz'); await espera(ms); b.classList.remove('luz'); };
      await new Promise(s => ok.onclick = s); ok.disabled = true;
      let nivel = 0, ms = 0, vivo = true;
      while (vivo && nivel < 30) {
        const v = Math.max(170, 430 - nivel * 22); $('#tit', el).textContent = 'Mira bien'; ok.textContent = 'Espérate'; await espera(500);
        for (const k of sec.slice(0, nivel + 1)) { await luz(k, v); await espera(v * .35); }
        $('#tit', el).textContent = 'Te toca'; ok.textContent = 'Repite la secuencia'; const ini = Date.now();
        vivo = await new Promise(res => {
          let i = 0; const bs = $$('[data-k]', el), quita = x => { bs.forEach(b => b.onpointerdown = null); clearTimeout(tarde); res(x); };
          let tarde = setTimeout(() => quita(false), 15000);
          bs.forEach(b => b.onpointerdown = e => { e.preventDefault(); const k = +b.dataset.k; luz(k, 130); clearTimeout(tarde); if (k !== sec[i]) return quita(false); if (++i > nivel) return quita(true); tarde = setTimeout(() => quita(false), 15000); });
        });
        ms += Date.now() - ini; if (vivo) { nivel++; $('#n', el).textContent = nivel; salta($('#n', el)); avance(nivel, 'bien'); if (nivel % 5 === 0) golpe($('.focos', el), `¡VAN ${nivel}!`, { tam: 190 }); } else { sacude($('.focos', el), 12); avance(nivel, 'mal'); }
      }
      $('#tit', el).textContent = vivo ? '¡De taquito!' : 'Hasta ahí nomás'; ok.disabled = false; ok.textContent = 'Seguir'; ok.onclick = () => fin([nivel, lim(Math.round(ms / 100), 0, 99999)]);
    },
    vale: d => enteros(d, 2, 0, 99999) && d[0] <= 30,
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'Vueltas completas', desempate: [-a[1], -b[1]], detalle: fila((a[1] / 10).toFixed(1) + ' s', 'pensando', (b[1] / 10).toFixed(1) + ' s') }; },
  },
);
JUEGOS.forEach(j => { JUEGO[j.id] = j; });
const DE_MALICIA = ['minas', 'mentira', 'torres', 'penal', 'ykp', 'naval', 'palabra'];
