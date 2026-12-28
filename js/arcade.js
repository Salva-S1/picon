// Seis juegos más, todos de los que cada uno juega lo suyo: sirven de a dos y en grupo.
const botonSeguir = (el, listo) => { const b = document.createElement('button'); b.className = 'grande'; b.id = 'ok'; b.textContent = 'Seguir'; b.onclick = listo; el.append(b); };
const soles = c => 'S/ ' + (c / 100).toFixed(2);

// Jerga: [palabra, lo que es, tres floros]
const JERGA = [
  ['jato', 'Casa', 'Gato grande', 'Un rato', 'Zapato viejo'], ['chamba', 'Trabajo', 'Cartera', 'Baile', 'Chompa'], ['jama', 'Comida', 'Pijama', 'Cama', 'Mentira'], ['luca', 'Un sol', 'Un loco', 'La luz', 'Una pelea'],
  ['una china', '50 céntimos', '5 soles', 'Una naranja', 'Un chifa'], ['un ferro', '10 céntimos', 'Un carro viejo', '10 soles', 'Un candado'], ['una gamba', '100 soles', '10 soles', 'Un langostino', 'Una pierna'], ['tombo', 'Policía', 'Tambor', 'Una caída', 'Borracho'],
  ['jatear', 'Dormir', 'Robar', 'Correr', 'Comer'], ['misio', 'Sin plata', 'Misterioso', 'Muy creyente', 'Enfermo'], ['pituco', 'De plata y creído', 'Chiquito', 'Resfriado', 'Bien bailarín'], ['roche', 'Vergüenza', 'Una piedra', 'Un beso', 'Mucho ruido'],
  ['estar piña', 'Tener mala suerte', 'Estar guapo', 'Tener sueño', 'Estar apretado'], ['chela', 'Cerveza', 'Hermana', 'Chamarra', 'Rubia'], ['un tono', 'Una fiesta', 'Un perfume', 'Una pintura', 'Un regaño'], ['la yapa', 'Un poquito más, gratis', 'La abuela', 'Una cachetada', 'El último asiento'],
  ['al toque', 'De inmediato', 'Con cuidado', 'Tocando la puerta', 'Más o menos'], ['estar asado', 'Estar molesto', 'Estar bronceado', 'Estar lleno', 'Estar cansado'], ['monse', 'Aburrido, sin gracia', 'Un cura', 'Muy elegante', 'Millonario'], ['lorna', 'El sonso del grupo', 'Una tía', 'La más bonita', 'Un pescado frito'],
  ['pulpín', 'Chiquillo sin experiencia', 'Pulpo chico', 'Buen nadador', 'Tacaño'], ['arrugar', 'Echarse para atrás', 'Planchar mal', 'Envejecer', 'Apretar fuerte'], ['choro', 'Ladrón', 'Llorón', 'Cantante', 'Chismoso'], ['floro', 'Palabreo para convencer', 'Un ramo', 'Perfume barato', 'Una canción'],
  ['figureti', 'El que quiere salir en todo', 'Un tipo de fideo', 'Un álbum de figuritas', 'El que dibuja bien'], ['sapear', 'Mirar lo que no te importa', 'Saltar', 'Nadar', 'Tener hambre'], ['lenteja', 'Lento', 'Miope', 'Con plata', 'Flaco'], ['la caña', 'El carro', 'El bastón', 'El techo', 'La borrachera'],
  ['huarique', 'Sitio escondido donde se come rico', 'Un huaico chico', 'Un baile de la sierra', 'Un perro sin pelo'], ['calichín', 'Jugador novato', 'Pared mal pintada', 'Zapatilla chica', 'Árbitro vendido'], ['tirar dedo', 'Delatar a alguien', 'Tocar el timbre', 'Votar', 'Escribir en el celular'], ['chancón', 'Muy estudioso', 'Gordito', 'Peleador', 'Cochino'],
  ['chibolo', 'Muchachito', 'Un chicle', 'Un chichón', 'Un caramelo'], ['un cuero', 'Persona guapa', 'Persona dura', 'Billetera vacía', 'Pelota vieja'], ['estar templado', 'Estar enamorado', 'Tener fiebre', 'Estar tranquilo', 'Estar abrigado'], ['sacar la vuelta', 'Ser infiel', 'Ganar la carrera', 'Dar el cambio', 'Perderse en la combi'],
  ['achorado', 'Desafiante, bravo', 'Con mucho calor', 'Tímido', 'Mojado'], ['ampayar', 'Pillar a alguien', 'Dar permiso', 'Pagar a medias', 'Abrazar'], ['jalar un curso', 'Desaprobarlo', 'Matricularse', 'Dictarlo', 'Pasarlo raspando'], ['huachafo', 'De mal gusto', 'Del campo', 'Un sombrero', 'Muy fino'],
  ['manyar', 'Entender', 'Pelar fruta', 'Dormir la siesta', 'Pagar'], ['está tranca', 'Está difícil', 'Está cerrado', 'Está cerca', 'Está barato'], ['jironear', 'Pasear por el Jirón de la Unión', 'Dar vueltas en la cama', 'Cobrar pasajes', 'Cortar tela'], ['vitrinear', 'Mirar tiendas sin comprar', 'Limpiar ventanas', 'Presumir', 'Romper un vidrio'],
  ['la lompa', 'El pantalón', 'La frente', 'La combi', 'La sopa'], ['las tabas', 'Los zapatos', 'Las sillas', 'Los dientes', 'Las cartas'], ['la cana', 'La cárcel', 'La abuela', 'La comisaria', 'La esquina'], ['el fercho', 'El chofer', 'El fierro', 'El feo', 'El primo Fernando'],
  ['un chape', 'Un beso', 'Un golpe', 'Una moneda falsa', 'Un chapuzón'], ['serruchar el piso', 'Hacer quedar mal a otro para quitarle el puesto', 'Bailar toda la noche', 'Mudarse', 'Arrastrar los pies'],
];
const PALITO = '<path d="M6 94L94 6" stroke="#C99A55" stroke-width="5" stroke-linecap="round"/>';
const anticucho = color => `<svg viewBox="0 0 100 100" aria-hidden="true">${PALITO}<g fill="${color}" stroke="#1A1210" stroke-width="3.500"><rect x="16" y="56" width="27" height="25" rx="8" transform="rotate(-45 30 69)"/><rect x="36" y="36" width="27" height="25" rx="8" transform="rotate(-45 50 49)"/><rect x="56" y="16" width="27" height="25" rx="8" transform="rotate(-45 70 29)"/></g></svg>`;

const ARCADE = [
  {
    id: 'gallito', nom: 'Vuela, gallito', tipo: 'duelo', nuevo: true, lema: 'Toca para aletear y no te comas los postes.',
    reglas: ['Toca la pantalla para que el gallito aletee.', 'Pasa por el hueco entre los postes. Cada uno suma 1.', 'Tienes 3 vuelos y vale el mejor.'],
    icono: '<path d="M10 36c0-14 10-22 24-22 4-10 14-10 18-4 6 1 8 7 6 13l4 5-7 3c-2 14-12 22-25 22C18 53 10 46 10 36z"/><circle cx="46" cy="22" r="4" fill="var(--papel)"/><path d="M18 34q10-8 20 2-8 10-20-2z" fill="var(--rojo)"/><path d="M26 52v9M36 52v9" stroke="currentColor" stroke-width="4"/>',
    hacer(el, r, fin) {
      const W = 300, H = 400, postes = Array.from({ length: 80 }, (_, i) => ({ x: 330 + i * 168, y: r.entre(95, 275), h: Math.max(100, 138 - i * 2.2) })), res = [];
      el.innerHTML = `${rondas(3, 0)}<p class="cifra" id="n">0</p><canvas class="campo" aria-label="Toca para aletear"></canvas><p class="nota" id="nota">Toca para empezar a volar.</p>`;
      const [z, c] = lienzoDe(el, W, H); let y, v, cam, pasa, estado = 'lista', ala = 0, muerto = 0;
      const nace = () => { y = 180; v = 0; cam = 0; pasa = 0; estado = 'lista'; $('#n', el).textContent = 0; $('.rondas', el).outerHTML = rondas(3, res.length); };
      const aletea = () => { if (estado === 'lista') { estado = 'vuela'; $('#nota', el).textContent = 'Toques cortitos.'; } if (estado === 'vuela') { v = -315; ala = 1; vibra(8); } };
      z.addEventListener('pointerdown', e => { e.preventDefault(); aletea(); }); z.juego = () => ({ y, v, estado, aletea, meta: postes[pasa] });
      const pinta = () => {
        rr(c, 0, 0, W, H, 0, '#D8F1FF'); c.fillStyle = '#6FB38A'; c.beginPath(); c.moveTo(0, H); for (let q = 0; q <= 6; q++) c.lineTo(q * 60 - (cam * .3) % 60, q % 2 ? 250 : 320); c.lineTo(W, H); c.fill(); rr(c, 0, 382, W, 18, 0, '#3B3743');
        for (const p of postes) { const x = p.x - cam; if (x < -40) continue; if (x > W + 40) break; const a = p.y - p.h / 2, b = p.y + p.h / 2; rr(c, x - 21, -10, 42, a + 10, 6, '#7A3B17'); rr(c, x - 26, a - 16, 52, 16, 5, '#E5322D'); rr(c, x - 21, b, 42, H, 6, '#7A3B17'); rr(c, x - 26, b, 52, 16, 5, '#FFC62B'); }
        c.save(); c.translate(80, y); c.rotate(estado === 'cae' ? 1.3 : lim(v / 620, -.5, .8)); c.fillStyle = '#1A1210'; c.beginPath(); c.moveTo(-12, -3); c.lineTo(-31, -8); c.lineTo(-29, 9); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#1A1210';
        const o = (a, b, w, h, k) => { c.fillStyle = k; c.beginPath(); c.ellipse(a, b, w, h, 0, 0, 7); c.fill(); c.stroke(); }; o(0, 2, 18, 13, '#F0521E'); o(12, -10, 13, 12, '#FF6A2B'); o(-4, 3 - ala * 9, 10, 6 + ala * 5, '#1A1210'); bola(c, 16, -11, 4.5, '#fff'); bola(c, 17, -11, 2.2, '#1A1210'); c.fillStyle = '#FFC62B'; c.beginPath(); c.moveTo(23, -12); c.lineTo(33, -7); c.lineTo(22, -4); c.fill(); c.restore();
      };
      const cae = () => { estado = 'cae'; muerto = 0; v = -160; res.push(pasa); golpe(z, azarDe(['¡PAF!', '¡AUCH!', '¡PLOP!']), { tam: 200, color: '#FF7A6E' }); vibra([120, 40, 80]); avance(Math.max(...res), 'mal'); $('#nota', el).textContent = res.length < 3 ? `Pasaste ${pasa}. Te ${res.length === 2 ? 'queda 1 vuelo' : 'quedan 2 vuelos'}.` : `Tu mejor vuelo: ${Math.max(...res)}.`; };
      nace(); bucle(z, dt => {
        ala = Math.max(0, ala - dt * 5);
        if (estado === 'vuela') { v += 1050 * dt; y += v * dt; cam += Math.min(190, 128 + pasa * 2.2) * dt; const p = postes[pasa]; if (!p) { cae(); return true; }
          if (Math.abs(p.x - cam - 80) < 36 && (y - 11 < p.y - p.h / 2 || y + 12 > p.y + p.h / 2) || y > 372 || y < -40) cae();
          else if (p.x - cam < 42) { pasa++; $('#n', el).textContent = pasa; salta($('#n', el)); avance(Math.max(pasa, ...res), 'bien'); } }
        else if (estado === 'cae') { v += 1300 * dt; y = Math.min(374, y + v * dt); if ((muerto += dt) > 1.1) { if (res.length === 3) { pinta(); botonSeguir(el, () => fin(res)); return false; } nace(); } }
        else y = 180 + Math.sin(performance.now() / 240) * 7;
        pinta();
      });
    },
    vale: d => enteros(d, 3, 0, 80),
    cuenta(P) { const m = P.d.map(d => Math.max(...d)), s = P.d.map(d => d.reduce((a, b) => a + b)); return { pts: m, uni: 'Postes en el mejor vuelo', desempate: s, detalle: [0, 1, 2].map(i => fila(P.d[0][i], `vuelo ${i + 1}`, P.d[1][i])).join('') }; },
  },
  {
    id: 'piso', nom: 'Un piso más', tipo: 'duelo', nuevo: true, lema: 'Construye sin permiso. Lo que sobra, se cae.',
    reglas: ['El piso va de un lado al otro: toca para soltarlo.', 'Lo que queda en el aire se cae y el siguiente sale más chico.', 'Si lo clavas justito, no pierdes nada.'],
    icono: '<path d="M10 46h44v14H10z"/><path d="M14 30h36v14H14z" fill="var(--rojo)"/><path d="M20 14h30v14H20z"/><path d="M28 2h30v10H28z" fill="var(--rojo)"/><path d="M18 50h6v6h-6zM30 50h6v6h-6zM42 50h6v6h-6zM28 18h5v6h-5zM39 18h5v6h-5z" fill="var(--papel)"/>',
    hacer(el, r, fin) {
      const W = 300, H = 400, A = 32, COL = ['#E5322D', '#FFC62B', '#1E8A4C', '#1557D0', '#FF2E93', '#19A99B', '#F07B1E'], lado = r.entre(0, 1), T = [{ x: 70, w: 160 }]; let n = 0, justos = 0, t = 0, cam = 0, fuera = false, trozos = [];
      el.innerHTML = '<p class="cifra" id="n">0</p><canvas class="campo" aria-label="Toca para soltar el piso"></canvas><p class="nota" id="nota">Toca cuando esté encima.</p>';
      const [z, c] = lienzoDe(el, W, H), w = () => T.at(-1).w, vel = () => Math.min(330, 125 + n * 7), rec = () => W + 20 - w(), x = () => { const q = (t * vel()) % (2 * rec()), p = q < rec() ? q : 2 * rec() - q; return -10 + ((n + lado) % 2 ? rec() - p : p); };
      const suelta = () => {
        if (fuera || t < .12) return; const b = T.at(-1), a = x(), d = a - b.x, alto = n + 1;
        if (Math.abs(d) >= b.w) { trozos.push({ x: a, w: b.w, y: alto, v: 0, k: alto }); fuera = true; golpe(z, '¡SE CAYÓ!', { tam: 250, color: '#FF7A6E' }); vibra([160, 50, 120]); avance(n, 'mal'); $('#nota', el).textContent = `${n} ${n === 1 ? 'piso' : 'pisos'}, ${justos} ${justos === 1 ? 'justito' : 'justitos'}.`; return setTimeout(() => el.isConnected && botonSeguir(el, () => fin([n, justos])), 700); }
        if (Math.abs(d) < 5) { T.push({ x: b.x, w: b.w }); justos++; golpe(z, '¡JUSTITO!', { tam: 150, ms: 500, fuerza: 0 }); vibra([20, 20, 40]); }
        else { const x0 = Math.max(a, b.x), x1 = Math.min(a, b.x) + b.w; T.push({ x: x0, w: x1 - x0 }); trozos.push({ x: d > 0 ? x1 : a, w: Math.abs(d), y: alto, v: 0, k: alto }); vibra(25); }
        n++; t = 0; $('#n', el).textContent = n; salta($('#n', el)); avance(n, 'bien'); if (n >= 99) { fuera = true; botonSeguir(el, () => fin([n, justos])); }
      };
      z.addEventListener('pointerdown', e => { e.preventDefault(); suelta(); }); z.juego = () => ({ d: x() - T.at(-1).x, suelta, fuera });
      const casa = (a, y, an, k) => { rr(c, a, y, an, A - 2, 3, COL[k % 7]); c.fillStyle = '#FFF6E0'; for (let q = a + 10; q + 12 < a + an; q += 24) c.fillRect(q, y + 8, 12, 13); };
      bucle(z, dt => {
        t += dt; cam += (Math.max(0, n - 5) * A - cam) * Math.min(1, dt * 7); const Y = k => 350 - k * A + cam;
        rr(c, 0, 0, W, H, 0, '#FFB59A'); bola(c, 238, 70 + cam * .05, 30, '#FFE36B'); c.fillStyle = '#C97B5C'; c.beginPath(); c.moveTo(0, 340 + cam * .4); c.lineTo(70, 240 + cam * .4); c.lineTo(140, 320 + cam * .4); c.lineTo(230, 215 + cam * .4); c.lineTo(300, 310 + cam * .4); c.lineTo(300, 400); c.lineTo(0, 400); c.fill(); rr(c, 0, 380 + cam, W, 40, 0, '#3B3743');
        T.forEach((p, k) => { const y = Y(k); if (y < H && y > -A) casa(p.x, y, p.w, k); }); trozos = trozos.filter(p => { p.v += 900 * dt; p.b = (p.b || 0) + p.v * dt; const y = Y(p.y) + p.b; if (y < H) casa(p.x, y, p.w, p.k); return y < H; });
        if (!fuera) { casa(x(), Y(n + 1), w(), n + 1); } else if (!trozos.length) return false;
      });
    },
    vale: d => enteros(d, 2, 0, 99) && d[1] <= d[0],
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'Pisos', desempate: [a[1], b[1]], detalle: fila(a[1], 'justitos', b[1]) }; },
  },
  {
    id: 'punto', nom: 'Al punto', tipo: 'duelo', nuevo: true, lema: 'Anticuchos: ni crudos ni carbón.',
    reglas: ['Saca cada anticucho cuando esté doradito y echando humo: 1 punto.', 'Si lo sacas crudo, 1 menos.', 'Si se te quema, 1 menos. Son 35 segundos.'],
    icono: '<path d="M6 58L58 6" stroke="currentColor" stroke-width="4"/><rect x="10" y="34" width="18" height="17" rx="5" transform="rotate(-45 19 43)"/><rect x="23" y="21" width="18" height="17" rx="5" transform="rotate(-45 32 30)" fill="var(--rojo)"/><rect x="36" y="8" width="18" height="17" rx="5" transform="rotate(-45 45 17)"/>',
    async hacer(el, r, fin) {
      const DURA = 35000, res = [0, 0, 0], total = () => res[0] - res[1] - res[2], plan = Array.from({ length: 6 }, (_, i) => { const l = []; for (let t = i * 450 + r() * 900; t < DURA - 2500;) { const T = Math.round((3900 - t / 20) * (.65 + r() * .6)); l.push([t, T]); t += T + 700 + r() * 1300; } return l; });
      const ini = performance.now(), sitio = plan.map(() => ({ k: 0, e: '' }));
      el.innerHTML = `<div class="barra"><i id="ba"></i></div><p class="cifra" id="n">0</p><div class="tablero parrilla">${plan.map((_, i) => `<button class="casilla" data-i="${i}" aria-label="Parrilla ${i + 1}"></button>`).join('')}</div><p class="nota" id="nota">Espera a que echen humo.</p>`;
      $('#ba', el).animate([{ width: '100%' }, { width: '0%' }], { duration: DURA, fill: 'forwards' });
      const pon = (b, e) => { b.dataset.e = e; b.innerHTML = e ? anticucho({ crudo: '#F08A8A', medio: '#C9604A', listo: '#8A4A1E', negro: '#26211F' }[e]) + (e === 'listo' ? '<i class="humo">~ ~</i>' : '') : ''; };
      const anota = (k, b, txt) => { res[k]++; $('#n', el).textContent = total(); avance(total(), k ? 'mal' : 'bien'); golpe(b, txt, { tam: 130, ms: 500, color: k ? '#FF7A6E' : '#FFC62B', fuerza: 0 }); k ? sacude($('#n', el), 12) : salta($('#n', el)); vibra(k ? 120 : 25); };
      const sigue = i => { sitio[i].k++; sitio[i].e = ''; pon($(`[data-i="${i}"]`, el), ''); };
      $$('[data-i]', el).forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); const i = +b.dataset.i, q = sitio[i].e; if (!q || q === 'negro') return; q === 'listo' ? anota(0, b, azarDe(['¡JUGOSO!', '¡AL PUNTO!', '¡QUÉ RICO!'])) : anota(1, b, '¡CRUDO!'); sigue(i); }));
      await new Promise(ok => { const reloj = setInterval(() => {
        if (!el.isConnected) return clearInterval(reloj); const t = performance.now() - ini; if (t > DURA) { clearInterval(reloj); return ok(); }
        plan.forEach((l, i) => { const s = sitio[i], p = l[s.k]; if (!p || t < p[0]) return; const f = (t - p[0]) / p[1], e = f < .35 ? 'crudo' : f < .62 ? 'medio' : f < 1 ? 'listo' : 'negro', b = $(`[data-i="${i}"]`, el); if (f > 1 + 550 / p[1]) return sigue(i); if (e === s.e) return; s.e = e; pon(b, e); if (e === 'negro') anota(2, b, '¡CARBÓN!'); });
      }, 60); });
      el.innerHTML = `<h2>¡Se acabó el carbón!</h2><p class="cifra enorme">${total()}</p><p>${res[0]} al punto, ${res[1]} ${res[1] === 1 ? 'crudo' : 'crudos'} y ${res[2]} ${res[2] === 1 ? 'quemado' : 'quemados'}</p><button class="grande" id="ok">Seguir</button>`; $('#ok', el).onclick = () => fin(res);
    },
    vale: d => enteros(d, 3, 0, 150),
    cuenta(P) { const [a, b] = P.d; return { pts: [a, b].map(d => d[0] - d[1] - d[2]), uni: 'Puntos', detalle: fila(a[0], 'al punto', b[0]) + fila(a[1], 'crudos', b[1]) + fila(a[2], 'quemados', b[2]) }; },
  },
  {
    id: 'vuelto', nom: 'El vuelto', tipo: 'duelo', nuevo: true, lema: 'Hay cola y nadie tiene sencillo.',
    reglas: ['Sale lo que cuesta y con cuánto te pagan: junta el vuelto exacto.', 'Cuando llegas justo, pasa el siguiente.', 'Si te pasas, empiezas esa cuenta de nuevo. Son 45 segundos.'],
    icono: '<circle cx="24" cy="26" r="20"/><circle cx="42" cy="42" r="19" fill="var(--papel)"/><circle cx="42" cy="42" r="16" fill="var(--rojo)"/><path d="M47 35q-9-4-9 2 0 4 5 5t5 5q0 6-10 2" stroke="var(--papel)" stroke-width="3.500" fill="none"/>',
    async hacer(el, r, fin) {
      const COSITAS = ['un caldo de gallina', 'dos picarones', 'una chicha', 'un pan con chicharrón', 'tres tamales', 'una salchipapa', 'un emoliente', 'un marciano', 'un ceviche de carretilla', 'una raspadilla'].map(x => x.replace('un marciano', 'un marciano')), MON = [10, 20, 50, 100, 200, 500, 1000, 2000];
      const plan = Array.from({ length: 60 }, (_, i) => { const paga = i < 3 ? [500, 1000][r.entre(0, 1)] : i < 8 ? [1000, 2000][r.entre(0, 1)] : [2000, 5000][r.entre(0, 1)], paso = i < 3 ? 50 : 10; return [r.entre(Math.ceil(paga * .2 / paso), Math.floor(paga * .9 / paso)) * paso, paga, r.uno(COSITAS)]; }); let k = 0, va = 0, mal = 0, vivo = true;
      el.innerHTML = `<div class="barra"><i id="ba"></i></div><div class="cuentita"><p id="cli"></p><p><span>Cuesta</span><b id="cu"></b></p><p><span>Paga con</span><b id="pa"></b></p><p class="das"><span>Le das</span><b id="va"></b></p></div><div class="monedas">${MON.map(m => `<button data-c="${m}" class="${m >= 1000 ? 'billete' : m >= 200 ? 'dorada' : ''}">${m < 100 ? m + ' cts' : 'S/ ' + m / 100}</button>`).join('')}</div><button class="enlace" id="cero">Empezar esta cuenta de nuevo</button>`;
      const pinta = () => { const [cu, pa, q] = plan[k]; $('#cli', el).textContent = `Cliente ${k + 1}: ${q}`; $('#cu', el).textContent = soles(cu); $('#pa', el).textContent = soles(pa); $('#va', el).textContent = soles(va); };
      $$('[data-c]', el).forEach(b => b.addEventListener('pointerdown', e => {
        e.preventDefault(); if (!vivo) return; const [cu, pa] = plan[k]; va += +b.dataset.c; anima(b, [{ scale: 1 }, { scale: .86 }, { scale: 1 }], { duration: 140 }); vibra(8);
        if (va === pa - cu) { k++; va = 0; avance(k, 'bien'); golpe($('.cuentita', el), azarDe(['¡EXACTO!', '¡GRACIAS, CASERO!', '¡SIGUIENTE!']), { tam: 170, ms: 480, fuerza: 0 }); vibra([20, 20, 40]); if (k >= plan.length) vivo = false; }
        else if (va > pa - cu) { mal++; va = 0; avance(k, 'mal'); golpe($('.cuentita', el), '¡TE PASASTE!', { tam: 190, color: '#FF7A6E', ms: 600 }); sacude($('.cuentita', el), 10); vibra(140); }
        if (vivo) pinta();
      })); $('#cero', el).onclick = () => { va = 0; pinta(); };
      pinta(); $('#ba', el).animate([{ width: '100%' }, { width: '0%' }], { duration: 45000, fill: 'forwards' }); await espera(45000); if (!el.isConnected) return; vivo = false;
      el.innerHTML = `<h2>¡Cerró el puesto!</h2><p class="cifra enorme">${k}</p><p>${k === 1 ? 'cliente atendido' : 'clientes atendidos'}. Te pasaste ${mal} ${mal === 1 ? 'vez' : 'veces'}.</p><button class="grande" id="ok">Seguir</button>`; $('#ok', el).onclick = () => fin([k, Math.min(mal, 500)]);
    },
    vale: d => enteros(d, 2, 0, 500) && d[0] <= 60,
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'Clientes atendidos', desempate: [-a[1], -b[1]], detalle: fila(a[1], 'veces que se pasó', b[1]) }; },
  },
  {
    id: 'cuy', nom: '¿Dónde está el cuy?', tipo: 'duelo', nuevo: true, lema: 'Como en la tómbola: no le quites el ojo.',
    reglas: ['El cuy se mete en una caja y las cajas se mezclan.', 'Toca la caja donde está. Son 8 rondas.', 'Cada vez hay más cajas y van más rápido. Si empatan, gana el que decidió antes.'],
    icono: '<path d="M8 26h48v32H8z"/><path d="M8 26l6-10h36l6 10z" fill="var(--rojo)"/><path d="M22 58V46q0-10 10-10t10 10v12z" fill="var(--papel)"/>',
    async hacer(el, r, fin) {
      const plan = Array.from({ length: 8 }, (_, i) => { const n = i < 2 ? 3 : i < 5 ? 4 : 5; return { n, en: r.entre(0, n - 1), ms: Math.max(165, 430 - i * 38), m: Array.from({ length: 5 + i }, () => { const a = r.entre(0, n - 1); let b = r.entre(0, n - 2); if (b >= a) b++; return [a, b]; }) }; }); let bien = 0, pensado = 0;
      const CAJA = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 34h84v58H8z" fill="#C98A4B" stroke="#1A1210" stroke-width="4"/><path d="M4 18h92v20H4z" fill="#E5322D" stroke="#1A1210" stroke-width="4"/><path d="M42 18h16v74H42z" fill="#FFC62B" stroke="#1A1210" stroke-width="3"/></svg>', CUY = `<svg viewBox="0 0 100 100" aria-hidden="true">${BICHOS[2]}</svg>`;
      for (let i = 0; i < 8; i++) {
        const { n, en, ms, m } = plan[i], an = 100 / n, lugar = Array.from({ length: n }, (_, k) => k);
        el.innerHTML = `${rondas(8, i)}<h2 id="tit">Míralo bien</h2><div class="cajas">${lugar.map(k => `<button data-k="${k}" style="width:${an}%;left:${k * an}%" aria-label="Caja" disabled>${k === en ? `<span class="cuy">${CUY}</span>` : ''}<span class="tapa">${CAJA}</span></button>`).join('')}</div><p class="nota" id="nota">&nbsp;</p>`;
        const cs = $$('[data-k]', el), tapa = (b, arriba, dura = 320) => $('.tapa', b).animate([{ translate: arriba ? '0 0' : '0 -78%' }, { translate: arriba ? '0 -78%' : '0 0' }], { duration: dura, fill: 'forwards', easing: 'ease-in-out' });
        tapa(cs[en], true, 200); await espera(1000); if (!el.isConnected) return; tapa(cs[en], false); await espera(450); $('#tit', el).textContent = '¡No parpadees!'; $('.cuy', el).style.visibility = 'hidden';
        for (const [a, b] of m) {
          const x = cs[lugar.indexOf(a)], y = cs[lugar.indexOf(b)], ix = lugar.indexOf(a), iy = lugar.indexOf(b); [lugar[ix], lugar[iy]] = [b, a];
          [[x, a, b, -1], [y, b, a, 1]].forEach(([q, de, ha, s]) => { q.style.left = `${ha * an}%`; q.style.zIndex = s > 0 ? 2 : 1; q.animate([{ left: `${de * an}%`, translate: '0 0' }, { left: `${(de + ha) / 2 * an}%`, translate: `0 ${s * 26}px`, scale: s > 0 ? 1.1 : .9 }, { left: `${ha * an}%`, translate: '0 0' }], { duration: ms, easing: 'linear' }); });
          await espera(ms + 45); if (!el.isConnected) return;
        }
        $('#tit', el).textContent = '¿Dónde está?'; cs.forEach(b => { b.disabled = false; }); $('.cajas', el).bien = en; const t0 = performance.now(), k = await new Promise(ok => cs.forEach((b, q) => b.onclick = () => ok(q))); if (!el.isConnected) return; pensado += Math.min(300, Math.round((performance.now() - t0) / 100)); cs.forEach(b => { b.disabled = true; });
        $('.cuy', el).style.visibility = ''; tapa(cs[k], true, 200); if (k !== en) setTimeout(() => el.isConnected && tapa(cs[en], true, 200), 350); if (k === en) { bien++; golpe(cs[k], '¡AHÍ ESTÁ!', { tam: 170 }); vibra([20, 20, 60]); } else { sacude(cs[k], 12); golpe(cs[k], '¡VACÍA!', { tam: 150, color: '#FF7A6E' }); vibra(140); } avance(bien, k === en ? 'bien' : 'mal'); $('#nota', el).textContent = `Llevas ${bien} de ${i + 1}.`; await espera(1300); if (!el.isConnected) return;
      }
      el.innerHTML = `<h2>${bien > 6 ? '¡Qué ojo!' : bien > 3 ? 'Nada mal' : 'El cuy te vaciló'}</h2><p class="cifra enorme">${bien}/8</p><button class="grande" id="ok">Seguir</button>`; $('#ok', el).onclick = () => fin([bien, pensado]);
    },
    vale: d => enteros(d, 2, 0, 2400) && d[0] <= 8,
    cuenta(P) { const [a, b] = P.d; return { pts: [a[0], b[0]], uni: 'Veces que lo encontró', desempate: [-a[1], -b[1]], detalle: fila((a[1] / 10).toFixed(1) + ' s', 'decidiendo', (b[1] / 10).toFixed(1) + ' s') }; },
  },
  {
    id: 'jerga', nom: 'Habla, causa', tipo: 'duelo', nuevo: true, lema: 'Jerga peruana. A ver quién tiene calle.',
    reglas: ['Sale una palabra y cuatro significados. Uno es la firme y tres son floro.', 'Son 10, con 9 segundos cada una.', 'Mientras más rápido, más puntos: hasta 100. Si fallas, cero.'],
    icono: '<path d="M6 8h40v26H24L12 46V34H6z"/><path d="M52 22h8v24h-6v10L42 46H28v-6h24z" fill="var(--rojo)"/><circle cx="17" cy="21" r="3" fill="var(--papel)"/><circle cx="26" cy="21" r="3" fill="var(--papel)"/><circle cx="35" cy="21" r="3" fill="var(--papel)"/>',
    async hacer(el, r, fin) {
      const plan = r.baraja(JERGA).slice(0, 10).map(j => ({ j, o: r.baraja([1, 2, 3, 4]) })), res = [], total = () => res.reduce((a, b) => a + b, 0);
      for (let i = 0; i < 10; i++) {
        const { j, o } = plan[i], t0 = performance.now(); el.innerHTML = `${rondas(10, i)}<div class="barra"><i id="ba"></i></div><h2 class="palabrota">«${j[0]}»</h2><div class="opciones">${o.map(k => `<button data-o="${k}">${j[k]}</button>`).join('')}</div><p class="nota" id="nota">Llevas ${total()}.</p>`;
        const ba = $('#ba', el).animate([{ width: '100%' }, { width: '0%' }], { duration: 9000, fill: 'forwards' }), k = await Promise.race([new Promise(ok => $$('[data-o]', el).forEach(b => b.onclick = () => ok(+b.dataset.o))), espera(9000).then(() => 0)]); if (!el.isConnected) return; ba.pause();
        const s = k === 1 ? lim(Math.round(100 - (performance.now() - t0 - 1200) / 9000 * 60), 40, 100) : 0; res.push(s); avance(total(), s ? 'bien' : 'mal'); $$('[data-o]', el).forEach(b => { b.disabled = true; const q = +b.dataset.o; if (q === 1) b.classList.add('bien'); else if (q === k) b.classList.add('mal'); });
        const b = $(`[data-o="${k || 1}"]`, el); if (s) { salta(b); golpe(b, `+${s}`, { tam: 120, ms: 600, fuerza: 0 }); vibra(30); } else { sacude(b, 10); vibra(140); } $('#nota', el).textContent = s ? `La firme. Llevas ${total()}.` : k ? 'Puro floro, pues.' : 'Se te fue el tiempo.'; await espera(s ? 900 : 1600); if (!el.isConnected) return;
      }
      const b = res.filter(Boolean).length; el.innerHTML = `<h2>${b > 8 ? '¡Tienes calle!' : b > 5 ? 'Te defiendes' : 'Te falta barrio'}</h2><p class="cifra enorme">${total()}</p><p>${b} de 10</p><button class="grande" id="ok">Seguir</button>`; $('#ok', el).onclick = () => fin(res);
    },
    vale: d => enteros(d, 10, 0, 100),
    cuenta(P) { const [a, b] = P.d, n = d => d.filter(Boolean).length; return { pts: P.d.map(d => d.reduce((x, y) => x + y)), uni: 'Puntos', detalle: fila(n(a), 'acertadas', n(b)) }; },
  },
];
JUEGOS.push(...ARCADE); ARCADE.forEach(j => { JUEGO[j.id] = j; }); FINOS.push(...ARCADE.map(j => j.id));
