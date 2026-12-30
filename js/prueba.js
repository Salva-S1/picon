// La sala de pruebas: solo para el que abrió el link privado (acá está solo su huella). Se juega contra un robot que habla igual que el otro celular, sin internet de por medio.
// Mientras se prueba, S es una copia aparte: nada de lo que pasa acá se guarda, ni en el celular ni en la nube, ni toca el marcador de verdad.
const HUELLA_PRUEBA = '82cfcb0d690f428e30c64d7a941165f254c8b7cc4263e5a2dc8ced4a2e6c3b49';
const ROBOT = { u: 'zzzzzrobot', n: 'Robot' }; // empieza con z: así el que prueba siempre es el anfitrión
const QUIEN_GANA = [['yo', 'Gano yo'], ['robot', 'Gana el robot'], ['nadie', 'Empate'], ['suerte', 'A la suerte']];
const caraRobot = () => libreDesde(12, [S.yo.m]);
let deVerdad = null, quiero = 'suerte';

async function daPrueba(llave) {
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(llave)))].map(b => b.toString(16).padStart(2, '0')).join(''); if (h !== HUELLA_PRUEBA) return false;
  S.admin = llave; guarda(); return true;
}
async function abrePrueba(llave) { const si = await daPrueba(llave); si ? conPerfil(entraPrueba) : vistaSala(); }
const botonPrueba = () => S.admin ? '<button class="enlace" id="prueba">Sala de pruebas</button>' : '';
function armaPrueba(m) { const b = $('#prueba', m); if (b) b.onclick = entraPrueba; }
async function entraPrueba() {
  if (S.prueba) return; guarda(); if (S.cta?.sucio) await Promise.race([sube(), espera(2500)]); if (S.prueba) return; // lo de verdad se sube antes de apartarlo
  cierraSala(); cierraGrupo(); deVerdad = S; quiero = 'suerte';
  S = { ...enBlanco(), prueba: true, yo: copiaDe(S.yo), admin: S.admin, conPreg: S.conPreg }; S.sala = { cod: 'zzzzprueba', con: ROBOT.u, ts: Date.now() }; S.riv[ROBOT.u] = { g: 0, p: 0, e: 0, n: ROBOT.n, m: caraRobot(), ts: Date.now() };
  $('#marca').textContent = 'Prueba'; document.body.classList.add('prueba'); vistaSala(); hojaPrueba();
}
function salPrueba(callado) {
  if (!S.prueba || !deVerdad) return; cierraSala(); const h = $('#hoja'); h.hidden = true; h.innerHTML = ''; S = deVerdad; deVerdad = null; firmaYo = JSON.stringify(S.yo); $('#marca').textContent = 'Picón'; document.body.classList.remove('prueba'); pista('');
  if (S.cta?.sucio) porSubir(); if (!callado) { vistaSala(); baja(); }
}
// Los controles. Se abren tocando «Prueba», arriba a la izquierda, también en pleno juego.
function hojaPrueba() {
  const h = $('#hoja'), jugando = !!(sala?.P && !sala.fin), cierra = () => { h.hidden = true; h.innerHTML = ''; };
  h.innerHTML = `<div role="dialog" aria-label="Sala de pruebas" class="controles"><h1>Sala de pruebas</h1><p>Juegas contra un robot. Nada de acá se guarda ni cuenta en tu marcador.</p><h2>¿Quién gana?</h2><div class="gana" role="group">${QUIEN_GANA.map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === quiero}">${t}</button>`).join('')}</div>
    ${jugando ? '<button class="grande" id="salta">Saltar al resultado</button>' : '<button class="grande" id="hc">Seguir</button>'}<div class="juntos">${jugando ? '<button class="enlace" id="hc">Seguir jugando</button>' : ''}<button class="enlace" id="fuera">Salir de pruebas</button></div><p class="nota">Vuelve acá tocando «Prueba», arriba.</p></div>`; h.hidden = false;
  h.onclick = e => { if (e.target === h) cierra(); }; $('#hc', h).onclick = cierra; $('#fuera', h).onclick = () => salPrueba();
  $$('[data-k]', h).forEach(b => b.onclick = () => { quiero = b.dataset.k; $$('[data-k]', h).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  if (jugando) $('#salta', h).onclick = () => { cierra(); saltaJuego(); };
}

// --- Jugadas de mentira ------------------------------------------------------------------
// Una jugada cualquiera de cada juego, que pase su propia comprobación. «k» es qué tan bueno es, de 0 a 1.
const ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), veces = (n, f) => Array.from({ length: n }, (_, i) => f(i)), hasta = (k, tope) => lim(Math.round(tope * k * (.7 + Math.random() * .6)), 0, tope);
const barcosAlAzar = () => { for (;;) { const c = BARCOS.flatMap(n => { const h = Math.random() < .5, i = ent(0, 24); return veces(n, k => i + k * (h ? 1 : 5)); }); if (JUEGO.naval.valeTrampa(c)) return c; } };
const PALABRAS = [['CEBICHE', 'Se come'], ['MACHU PICCHU', 'Está bien arriba'], ['COMBI', 'Sube, sube'], ['MAZAMORRA', 'De postre'], ['SAYONARA', 'Va en el pie'], ['HUANCAINA', 'Papa a la…']];
const FALSA = {
  reloj: (k, P) => ({ m: P.d1.m, r: P.d1.m.map(m => lim(m + ent(-1, 1) * ent(0, Math.round(2600 * (1 - k)) + 20), 0, 20000)) }),
  torres: (k, P) => { const s = [0, 0, 0, 0, 0]; veces(20, () => { s[Math.random() < k ? P.d1.v.indexOf(Math.max(...P.d1.v.filter((v, i) => s[i] < 6 && i !== P.d1.rev))) : ent(0, 4)]++; }); return { v: P.d1.v, rev: P.d1.rev, s }; },
  copia: k => ({ s: hasta(k, 100) }), ojo: (k, P) => ({ o: P.d1.o, r: veces(5, () => hasta(k, 100)) }), globo: (k, P) => ({ k: P.d1.k, r: veces(5, () => Math.random() < .2 ? 0 : hasta(k, 90)) }),
  tinta: k => [hasta(k, 45), hasta(1 - k, 9)], memo: k => [hasta(k, 16), ent(60, 700)], combi: k => [hasta(k, 900), hasta(k, 40)], cucas: k => [hasta(k, 36), hasta(k, 5), hasta(1 - k, 4)], tacho: k => veces(8, () => +(Math.random() < k)),
  hilo: k => [ent(22, 160) + Math.round((1 - k) * 700), hasta(1 - k, 9)], gallito: k => veces(3, () => hasta(k, 40)), piso: k => { const n = hasta(k, 45); return [n, ent(0, n)]; }, punto: k => [hasta(k, 40), hasta(1 - k, 9), hasta(1 - k, 9)], vuelto: k => [hasta(k, 25), hasta(1 - k, 9)], cuy: k => [hasta(k, 8), ent(5, 400)],
  jerga: k => veces(10, () => Math.random() < k ? ent(40, 100) : 0),
  ampay: k => [Math.round(ent(35, 260) * (3 - 2 * k)), hasta(1 - k, 9)], corte: k => [hasta(k, 80), hasta(k, 24), hasta(1 - k, 9)], cola: k => { const n = hasta(k, 60); return [ent(Math.floor(n / 2), n), n]; }, tubos: k => [Math.round(ent(35, 420) * (3 - 2 * k)), ent(30, 120), 3],
};
const TRAMPA = {
  minas: () => [[0, 1, 2].reduce(l => { let i; do i = ent(0, 15); while (l.includes(i)); return [...l, i]; }, []).sort((a, b) => a - b), '¡Bip bip, perdiste!'],
  mentira: () => { const c = veces(5, () => ent(1, 10)); return [c, c.map(x => Math.random() < .5 ? x : ent(5, 10)), veces(5, () => ent(0, 5))]; }, naval: barcosAlAzar, palabra: () => azarDe(PALABRAS),
};
const JUGADA = { minas: k => [hasta(k, 13), +(Math.random() > k)], mentira: () => veces(5, () => ent(0, 1)), naval: k => [lim(25 - hasta(k, 18), 7, 25)], palabra: k => [hasta(k, 6), ent(12, 200)] };
// Lo que se necesita saber del reto para inventar la jugada sin haberlo jugado (los tiempos del reloj, las torres…): sale de la misma semilla que usa el juego.
function reto(P) {
  const r = azar(P.s + P.g); if (P.g === 'reloj') return { m: [r.entre(420, 750), r.entre(350, 900), r.entre(500, 950)].map(x => x * 10) }; if (P.g === 'torres') return { v: r.baraja([1, 2, 3, 4, 5]), rev: r.entre(0, 4) };
  if (P.g === 'ojo') { const o = r.baraja([0, 1, 2, 3, 4]); return { o }; } if (P.g === 'globo') return { k: r.baraja([0, 1, 2, [0, 1][Math.floor(r() * 2)], 2]) }; return {};
}
const queGane = c => quiero === 'suerte' || c.gana === (quiero === 'yo' ? 0 : quiero === 'robot' ? 1 : -1);
// Prueba jugadas hasta que el resultado sea el pedido. Si con lo que hiciste no se puede (sacaste cero y pediste ganar), queda la más pareja.
function busca(arma) { let mejor, dif = Infinity; for (let i = 0; i < 800; i++) { const { d, c } = arma(Math.random()); if (queGane(c)) return d; const x = c.gana < 0 ? -1 : Math.abs(c.pts[0] - c.pts[1]); if (x < dif) { mejor = d; dif = x; } } return mejor; }
const cuentaDe = (P, d) => P.g === 'copia' ? { pts: d.map(x => x.s), gana: quienGana(d.map(x => x.s)) } : resultado({ ...P, d, v: undefined }, []);
// El dibujo del robot en Copia bamba: el original, más temblado mientras peor le salió.
const garabato = (P, s) => aTrazo(JUEGO.copia.modelo(azar(P.s + P.g)).map(t => simplifica(t, .7).map(p => p.map(n => lim(Math.round(n + (Math.random() - .5) * (100 - s) / 6), 0, 63)))));

function saltaJuego() {
  const s = sala, P = s?.P; if (!P || s.fin) return; const J = JUEGO[P.g]; let t = [];
  s.corrida = {}; s.jugando = ''; alAvanzar = null; s.robot.para(); if (!P.p?.length) P.p = [S.yo, s.otro];
  if (VIVOS[P.g]) { const [a, b] = quiero === 'nadie' ? [1, 1] : quiero === 'yo' || quiero === 'suerte' && Math.random() < .5 ? [3, 1] : [1, 3]; P.v = { pts: [a, b], uni: UNI[P.g], gana: a === b ? -1 : a > b ? 0 : 1, det: [['—', 'saltado', '—', -1]] }; }
  else if (J.tipo === 'duelo') { const d1 = reto(P); P.d = busca(() => { const d = [0, 1].map(() => FALSA[P.g](Math.random(), { d1 })); if (quiero === 'nadie') d[1] = copiaDe(d[0]); return { d, c: cuentaDe(P, d) }; }); if (P.g === 'copia') t = P.d.map(x => garabato(P, x.s)); }
  else { const T = [TRAMPA[P.g](), TRAMPA[P.g]()]; if (quiero === 'nadie') T[1] = copiaDe(T[0]); P.d = busca(() => { const j = [0, 1].map(() => JUGADA[P.g](Math.random())); if (quiero === 'nadie') j[1] = copiaDe(j[0]); const d = [T[0], { j: j[0], t: T[1] }, j[1]]; return { d, c: cuentaDe(P, d) }; }); }
  cierraPartida(s, t);
}

// --- El robot -------------------------------------------------------------------------------
class SalaPrueba extends Sala {
  conecta() { this.robot ??= new Robot(this); this.ws = { readyState: 1, send() {}, close() {} }; this.dentro = true; this.oido = Date.now(); setTimeout(() => this.viva && this.late(), 40); }
  late() { this.oido = Date.now(); if (this.listo) this.robot.dice({ t: 'sigo', n: 0 }); super.late(); }
  envia(o) { const c = copiaDe(o); setTimeout(() => this.viva && this.robot.oye(c), 30); }
  cierra() { this.robot.para(); super.cierra(); }
}
class Robot {
  constructor(s) { Object.assign(this, { s, ses: 'robot1', n: 0, m: caraRobot(), q: null, relojes: [] }); }
  dice(o) { if (this.s.viva && sala === this.s) this.s.llega({ ...o, de: ROBOT.u, ses: this.ses }); }
  manda(k, v) { this.dice({ t: 'm', i: this.n++, k, v }); }
  // Todo lo que hace dentro de un juego se apunta acá: si el juego se corta, se olvida.
  luego(ms, f) { this.relojes.push(setTimeout(f, ms)); }
  para() { this.relojes.forEach(clearTimeout); this.relojes = []; this.q = null; }
  oye(o) {
    if (o.t === 'hola') { if (o.te !== this.ses) this.dice({ t: 'hola', n: ROBOT.n, m: this.m, te: this.s.ses, na: 0 }); return; }
    if (o.t === 'va') return this.va(o.va);
    if (o.t === 'tira') { if (Math.random() < .6) setTimeout(() => this.dice({ t: 'tira', k: ent(0, COSAS.length - 1) }), 800); return; }
    if (o.t !== 'm') return; const { k, v } = o;
    if (k === 'par') return this.manda('par', { n: 0, P: null }); if (k === 'res') return this.manda('res', { id: '', h: false });
    if (k === 'conpreg') return this.manda('conpreg', 1); if (k === 'cara') { if (v[1] === this.m) this.manda('cara', [ROBOT.n, this.m = libreDesde(this.m + 1)]); return; }
    if (k === 'cie') return void setTimeout(() => this.manda('sicie', v), 1100); if (k === 'non') return this.para();
    if (k === 'jue') { this.para(); this.q = v; return; }
    if (this.q && k.startsWith(this.q.id)) this.juega(k.slice(8), v);
  }
  // Su marcador en vivo es el tuyo con un poco de retraso: así se ve moverse en todos los juegos.
  va(x) { const id = this.q?.id; if (!x || !id || !x.k.startsWith(id)) return; if (x.k[8] === 's' && this.q.g === 'soga') return this.jala(x); this.luego(1300, () => this.dice({ t: 'va', va: x, g: 'bien' })); }
  juega(k, v) {
    const s = this.s, P = s.P, { id, g } = this.q, J = JUEGO[g], pasa = (ms, k, v) => this.luego(ms, () => this.manda(id + k, typeof v === 'function' ? v() : v));
    if (k === 'k') return this.manda(id + 'k', {});
    if (k === 'ini') { pasa(500, 'ini', 0); if (J.tipo === 'trampa' && !VIVOS[g]) pasa(4500, 't', { d: this.trampa = TRAMPA[g](), z: '', i: 0 }); this.vivo = {}; if (g === 'cuatro') this.cuatro(P); if (g === 'stop') this.stop(P); if (g === 'michi') this.michi(P); if (g === 'ultima') this.ultima(P); if (!VIVOS[g]) this.luego(9000, () => { if (s.P === P && !s.fin) this.dice({ t: 'tira', k: ent(0, COSAS.length - 1) }); }); return; }
    if (k === 't' && J.tipo === 'trampa' && !VIVOS[g]) { this.mia = v.d; return; }
    if (k === 'd') { const d = busca(n => { const d = quiero === 'nadie' ? copiaDe(v.d) : FALSA[g](n, { d1: v.d }); return { d, c: cuentaDe(P, [v.d, d]) }; }); return pasa(2600, 'd', { d, z: g === 'copia' ? garabato(P, d.s) : '', i: 0 }); }
    if (k === 'j') { const d = busca(n => { const j = quiero === 'nadie' ? copiaDe(v.d) : JUGADA[g](n); return { d: j, c: cuentaDe(P, [this.mia, { j, t: this.trampa }, v.d]) }; }); return pasa(2600, 'j', { d, z: '', i: 0 }); }
    this[g + '_']?.(k[0], +k.slice(1), v, pasa);
  }
  // Los de frente a frente contestan jugada por jugada. gana(): si esta le toca al robot.
  gana() { return quiero === 'yo' ? false : quiero === 'robot' ? true : Math.random() < .5; }
  ya_(k, i, v, pasa) { if (k === 'a') pasa(60, 'a' + i, 1); if (k === 't') pasa(350, 't' + i, quiero === 'nadie' ? v : v >= 1000 ? (this.gana() ? ent(300, 600) : v) : this.gana() ? Math.max(1, v - ent(15, 90)) : Math.min(1500, v + ent(15, 160))); }
  ykp_(k, i, v, pasa) { pasa(500, 'y' + i, Math.random() < .25 ? v : (v + (this.gana() ? 1 : 2)) % 3); }
  mira(k, ms) { [0, 1300, 2600].forEach(x => this.luego(ms + x, () => this.manda(this.q.id + 'o', { k, o: ent(0, 2) }))); }
  penal_(k, i, v, pasa) { if (k !== 'p') return; const pateo = i % 2 === 1, igual = pateo ? !this.gana() : this.gana(); pasa(600, 'p' + i, igual ? v : (v + ent(1, 2)) % 3); if (!pateo) this.mira(i + 1, 4300); }
  jala(x) { const f = this.vivo.f ??= quiero === 'nadie' ? 1 : this.gana() ? 1.25 : .7; this.luego(200, () => this.dice({ t: 'va', va: { k: x.k, v: String(Math.round(+x.v * f) || 0), y: 0 } })); }
  soga_(k, i, v, pasa) { if (k === 'i') { this.vivo.f = null; pasa(60, 'i' + i, 1); } if (k === 'f') { const f = this.vivo.f ?? 1; pasa(300, 'f' + i, Math.round(v * f) + (f > 1 ? 1 : 0)); } }
  // Cuatro en raya: gana si puede, tapa si hace falta y si no, tira por el centro. Con «Gano yo» ni gana ni tapa.
  cuatro(P) { this.T = veces(7, () => []); this.t = azar(P.s + P.g + 'vivo').entre(0, 1); if (this.t === 1) this.luego(4600, () => this.tiraCuatro(0)); }
  hace4(c, q) { const T = this.T, f = T[c].push(q) - 1, de = (a, b) => T[a]?.[b], si = [[1, 0], [0, 1], [1, 1], [1, -1]].some(([a, b]) => { let n = 1; for (const s of [1, -1]) for (let k = 1; de(c + a * k * s, f + b * k * s) === q; k++) n++; return n > 3; }); T[c].pop(); return si; }
  tiraCuatro(n) { const l = [3, 2, 4, 1, 5, 0, 6].filter(c => this.T[c].length < 6); if (!l.length) return; const listo = quiero !== 'yo', c = (listo ? l.find(c => this.hace4(c, 1)) ?? l.find(c => this.hace4(c, 0)) : undefined) ?? azarDe(l.filter(c => listo || !this.hace4(c, 1)).slice(0, listo ? 3 : 7)) ?? l[0]; const acaba = this.hace4(c, 1); this.T[c].push(1); this.manda(this.q.id + 'm' + n, c); if (acaba) this.T = null; }
  cuatro_(k, n, c) { if (k !== 'm' || !this.T) return; const acaba = this.hace4(c, 0); this.T[c].push(0); if (acaba) return; this.luego(1100, () => this.T && this.tiraCuatro(n + 1)); }
  // Michi con trampa: igual que Cuatro en raya. Lleva su propia cuenta del tablero, ronda por ronda.
  michi(P) { this.e = azar(P.s + P.g + 'vivo').entre(0, 1); this.w = [0, 0]; this.ronda3(0, 3700); }
  ronda3(i, ms) { this.i3 = i; this.T = Array(9).fill(-1); this.c3 = [[], []]; if ((i + this.e) % 2 === 1) this.luego(ms + 900, () => this.tira3(i * 100)); }
  hace3(c, q) { const v = this.c3[q].length === 3 ? this.c3[q][0] : -1; return TRES.some(l => l.includes(c) && l.every(k => k === c || k !== v && this.T[k] === q)); }
  pon3(n, c, q) { const gana = this.hace3(c, q); if (this.c3[q].length === 3) this.T[this.c3[q].shift()] = -1; this.T[c] = q; this.c3[q].push(c); if (!gana && n % 100 < 59) return false; if (gana) this.w[q]++; if (Math.max(...this.w) < 2 && this.i3 < 4) this.ronda3(this.i3 + 1, 2400); return true; }
  tira3(n) { const l = this.T.map((_, c) => c).filter(c => this.T[c] < 0), listo = quiero !== 'yo', c = (listo ? l.find(c => this.hace3(c, 1)) ?? l.find(c => this.hace3(c, 0)) : undefined) ?? azarDe(l.filter(c => listo || !this.hace3(c, 1))) ?? l[0]; this.manda(this.q.id + 'm' + n, c); this.pon3(n, c, 1); }
  michi_(k, n, c) { if (k === 'm' && !this.pon3(n, c, 0)) this.luego(1000, () => this.tira3(n + 1)); }
  // La última: el dado sale de la semilla, así que sabe qué viene. Solo lo aprovecha si pediste que gane él; si pediste ganar tú, se planta muy rápido.
  ultima(P) { const r = azar(P.s + P.g + 'vivo'), U = this.U = { r, q: r.entre(0, 1), p: [0, 0], a: 0, n: 0 }; U.d = r.entre(1, 6); if (U.q === 1) this.luego(4700, () => this.tiraU()); }
  haceU(d) { const U = this.U; U.n++; if (!d) { U.p[U.q] += U.a; U.a = 0; U.q = 1 - U.q; return 2300; } const v = U.d; U.d = U.r.entre(1, 6); if (v === 1) { U.a = 0; U.q = 1 - U.q; return 2900; } U.a += v; return U.p[U.q] + U.a >= META ? 0 : 1700; }
  sigueU(d) { const ms = this.haceU(d); if (ms && this.U.q === 1) this.luego(ms, () => this.tiraU()); }
  tiraU() { const U = this.U, d = !U.a ? 1 : quiero === 'yo' ? +(U.d === 1) : quiero === 'robot' ? +(U.d !== 1) : +(U.a < 14); this.manda(this.q.id + 'd' + U.n, d); this.sigueU(d); }
  ultima_(k, n, d) { if (k === 'd' && n === this.U?.n) this.sigueU(d); }
  stop(P) { this.L = azar(P.s + P.g + 'vivo').uno([...'ABCDEFGLMNPRST']); if (quiero !== 'yo') this.luego(50000, () => this.manda(this.q.id + 'stop', 1)); }
  stop_(k, i, v, pasa) { if (k === 'p') pasa(700, 'p', veces(5, x => quiero === 'yo' && x > 1 ? '' : this.L + azarDe(['obotín', 'atatán', 'iriquí', 'uchufleta', 'equetéi']))); if (k === 'v') pasa(1300, 'v', veces(5, () => quiero === 'robot' ? 0 : quiero === 'suerte' ? +(Math.random() < .75) : 1)); }
}
