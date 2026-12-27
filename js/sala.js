// La sala: primero entran los dos y después juegan, siempre a la vez y cada uno en su celular.
// Supabase solo pasa los mensajes; no se guarda nada allá. La clave es la pública («publishable»), hecha para ir a la vista; el proyecto no tiene tablas.
// La sala queda guardada en cada celular: la próxima vez basta con abrir Picón.
const VIVO = { url: 'wss://obieccorpeijszdqwgwh.supabase.co/realtime/v1/websocket', clave: 'sb_publishable_gOhnTZ9LIYUdlEYedRx9Og_oQs0yv0B' };
const UNI = { ya: 'Rondas ganadas', penal: 'Goles', ykp: 'Puntos' }; // qué se cuenta en los frente a frente
const EMPIEZA = { palabra: '6 vidas', naval: '0/7', torres: '0/20', reloj: '0.00 s', copia: '…' }; // con qué arranca el marcador en vivo
const esJuego = g => typeof g === 'string' && Object.hasOwn(JUEGO, g);
const parVale = q => esJuego(q?.g) && /^[a-z0-9]{8}$/.test(q.id) && typeof q.s === 'string' && typeof q.c === 'string';
const mascaraVale = m => Number.isInteger(m) && !!MASCARAS[m];
const orden = (rol, mio, suyo) => rol ? [suyo, mio] : [mio, suyo];
let borraPista; const pista = (t, ms = 0) => { const r = $('#pista'); clearTimeout(borraPista); r.textContent = t || ''; r.hidden = !t; if (t) anima(r, [{ translate: '0 -40px' }, { translate: '0 5px' }, { translate: '0 0' }], { duration: 320 }); if (ms) borraPista = setTimeout(() => pista(''), ms); };
const senal = t => { const r = $('#red'); r.textContent = t || ''; r.hidden = !t; };

let sala = null;
const conectado = () => !!sala?.listo && Date.now() - sala.ultimo < 9000;
function cierraSala() { sala?.cierra(); sala = null; senal(''); }
// La pestaña Sala cambia sola cuando el otro entra o se va.
function refresca() { if (vista === 'sala' && sala && sala.pintado !== conectado()) vistaSala(sala.pintado !== undefined); $('nav [data-v=lista]').disabled = !conectado(); if (vista === 'marcador') $$('.conectado').forEach(e => { e.hidden = !conectado(); }); }

class Sala {
  constructor(cod) {
    Object.assign(this, { cod, nace: nuevoId(6), tema: 'realtime:picon2-' + cod, viva: true, dentro: false, otro: null, rol: 0, otroSes: '', vueltas: 0, oye: {}, vas: {}, P: null, sigue: null, fin: null, desde: Date.now(), ultimo: 0 });
    this.limpia(); this.conecta(); this.pulso = setInterval(() => this.late(), 2000);
    this.vuelve = () => { if (document.visibilityState === 'visible' && this.viva) { this.ws.readyState > 1 ? this.conecta() : this.late(); } };
    document.addEventListener('visibilitychange', this.vuelve);
  }
  // Al reconectarse el otro se empieza a contar de cero, pero si hay una partida guardable en curso no se pierde lo recibido.
  limpia() {
    const e = this.esp; Object.assign(this, { ses: nuevoId(6), listo: false, otroSes: '', sal: [], vis: new Set() });
    if (this.sigue) return ['par', 'res'].forEach(k => { this.ent.delete(k); this.esp.delete(k); });
    this.ent = new Map(); this.esp = new Map(); e?.forEach(x => x.mal('corte'));
  }
  conecta() {
    clearTimeout(this.reintento); const ws = this.ws = new WebSocket(`${VIVO.url}?apikey=${VIVO.clave}&vsn=1.0.0`); this.dentro = false; this.oido = Date.now();
    const cae = () => { if (this.ws !== ws || !this.viva) return; this.dentro = false; clearTimeout(this.reintento); this.reintento = setTimeout(() => this.conecta(), 1200); };
    ws.onopen = () => ws.send(JSON.stringify({ topic: this.tema, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, postgres_changes: [], private: false } }, ref: '1', join_ref: '1' }));
    ws.onclose = cae; ws.onerror = () => ws.close();
    ws.onmessage = e => {
      if (this.ws !== ws || !this.viva) return; this.oido = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.event === 'phx_reply' && m.ref === '1') { if (m.payload?.status === 'ok') { this.dentro = true; this.late(); } else ws.close(); }
      else if (m.event === 'broadcast' && m.payload?.payload) this.llega(m.payload.payload);
      else if (m.topic === this.tema && (m.event === 'phx_error' || m.event === 'phx_close')) ws.close();
    };
  }
  late() {
    if (document.visibilityState !== 'visible') return;
    if (++this.vueltas % 5 === 0 && this.ws.readyState === 1) this.ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: 'h' }));
    if (Date.now() - this.oido > 25000) { const w = this.ws; this.conecta(); w.close(); return; }
    const enJuego = this.P && !this.fin; if (!this.listo) this.hola(); else if (enJuego || this.vueltas % 2) this.envia({ t: 'sigo', n: this.sal.length, va: this.va });
    if (this.dentro) this.desde = Date.now(); const mudo = Date.now() - this.desde;
    senal(!this.dentro ? (mudo > 15000 ? 'No conecta. Revisa tu internet.' : mudo > 2500 ? 'Conectando…' : '') : enJuego && !conectado() ? `Se le fue la señal a ${this.otro.n}. Esperando…` : '');
    refresca();
  }
  envia(o) { if (this.dentro && this.ws.readyState === 1) this.ws.send(JSON.stringify({ topic: this.tema, event: 'broadcast', payload: { type: 'broadcast', event: 'j', payload: { ...o, de: S.yo.u, ses: this.ses } }, ref: null })); }
  hola() { this.envia({ t: 'hola', n: S.yo.n, m: S.yo.m, te: this.otroSes }); }
  manda(k, v) { const x = { t: 'm', i: this.sal.length, k, v }; this.sal.push(x); this.envia(x); }
  recibe(k) { if (this.ent.has(k)) { const v = this.ent.get(k); this.ent.delete(k); return Promise.resolve(v); } return new Promise((ok, mal) => this.esp.set(k, { ok, mal })); }
  cambia(k, v) { this.manda(k, v); return this.recibe(k); }
  llega(p) {
    if (!p || typeof p.de !== 'string' || p.de === S.yo.u || typeof p.ses !== 'string') return;
    if (p.t === 'llena') { if (p.para === S.yo.u && !this.listo) { cierraSala(); S.sala = null; guarda(); aviso('Esta sala ya está ocupada', 'Ya hay dos adentro. Pide otro link o crea tu sala.'); } return; }
    if (p.t === 'hola') {
      if (this.otro && this.otro.u !== p.de && conectado()) return this.envia({ t: 'llena', para: p.de });
      if (!/^[\w:-]{4,24}$/.test(p.de) || typeof p.n !== 'string' || !mascaraVale(p.m)) return;
      if (this.otro && this.otro.u !== p.de) { this.sigue = null; this.corrida = null; this.P = null; S.sala.P = null; } // entró otra persona
      if (p.ses !== this.otroSes) { if (this.otroSes) this.limpia(); this.otroSes = p.ses; }
      this.otro = { u: p.de, n: p.n.slice(0, 14) || 'Rival', m: p.m }; this.rol = S.yo.u < p.de ? 0 : 1;
      if (this.rol && p.m === S.yo.m) { S.yo.m = (p.m + 1) % MASCARAS.length; pista(`Esa máscara ya la tiene ${this.otro.n}. Te tocó ${MASCARAS[S.yo.m].n}`, 4000); }
      S.riv[p.de] = { g: 0, p: 0, e: 0, ...S.riv[p.de], n: this.otro.n, m: p.m, cod: this.cod, ts: Date.now() }; S.sala.con = p.de; guarda();
      this.ultimo = Date.now(); const meTiene = p.te === this.ses;
      if (!meTiene || !this.listo) this.hola();
      if (meTiene && !this.listo) { this.listo = true; senal(''); this.alListo(); }
      return;
    }
    if (p.de !== this.otro?.u || p.ses !== this.otroSes) return;
    this.ultimo = Date.now();
    if (p.t === 'm' && Number.isInteger(p.i) && !this.vis.has(p.i)) { this.vis.add(p.i); const e = this.esp.get(p.k); if (this.oye[p.k]) this.oye[p.k](p.v); else if (e) { this.esp.delete(p.k); e.ok(p.v); } else { this.ent.set(p.k, p.v); if (this.jugando && p.k === this.jugando) pista(`${this.otro.n} ya terminó`, 4000); } }
    else if (p.t === 'va') this.alVa(p.va, p.g);
    else if (p.t === 'mira') { if (esJuego(p.g) && vista) pista(`${this.otro.n} está armando ${JUEGO[p.g].nom}`, 3000); }
    else if (p.t === 'tira') { if (Date.now() - (this.tiro || 0) > 350 && COSAS[p.k]) { this.tiro = Date.now(); recibeTiro(p.k); pista(`${this.otro.n} te tiró ${COSAS[p.k].n}`, 1500); } }
    else if (p.t === 'sigo') { if (p.va) this.alVa(p.va); const f = []; for (let i = 0; i < Math.min(p.n, 2000) && f.length < 40; i++) if (!this.vis.has(i)) f.push(i); if (f.length) this.envia({ t: 'falta', l: f }); }
    else if (p.t === 'falta' && Array.isArray(p.l)) p.l.slice(0, 40).forEach(i => this.sal[i] && this.envia(this.sal[i]));
  }
  // Marcador en vivo: lo que el otro va haciendo llega al momento.
  alVa(x, g) {
    if (!x || typeof x.k !== 'string' || typeof x.v !== 'string') return; const nuevo = { v: x.v.slice(0, 9), y: lim(Math.trunc(+x.y) || 0, 0, 999) }, antes = this.vas[x.k]; if (antes?.v === nuevo.v && antes?.y === nuevo.y) return;
    this.vas[x.k] = nuevo; if (x.k === this.mira) pintaVs(this, '', g || 'bien');
  }
  cierra() { this.viva = false; clearInterval(this.pulso); clearTimeout(this.reintento); document.removeEventListener('visibilitychange', this.vuelve); setTimeout(() => this.ws.close(), 150); }
}

// --- Ponerse de acuerdo ------------------------------------------------------------
function conectaSala() {
  if (!S.sala || sala?.cod === S.sala.cod) return; cierraSala(); const s = sala = new Sala(S.sala.cod);
  s.oye.est = recibeEstado;
  s.oye.jue = q => { if (!parVale(q) || !Number.isInteger(q.n)) return; const n = S.sala.n || 0; if (q.n < n || q.n === n && s.rol === 0) return; const igual = s.P && !s.fin && s.P.g === q.g; S.sala.n = q.n;
    if (s.fin && $('.fin')) return s.invita(q); if (!igual) { vibra(120); pista(`${s.otro.n} eligió ${JUEGO[q.g].nom}`, 2600); } empieza(q, igual && s.dije); };
  s.oye.non = q => { if (!Number.isInteger(q?.n) || q.n <= (S.sala.n || 0)) return; S.sala.n = q.n; if (!s.P || s.fin) return; suelta(); vistaSala(); pista(q.jugando ? `${s.otro.n} arrugó` : `${s.otro.n} quiere otro juego`, 3500); };
  // Cada vez que los dos quedan conectados comparan: en qué juego estaban y quién ya lo terminó.
  s.alListo = async () => {
    try {
      mandaEstado(); const q = await s.cambia('par', { n: S.sala.n || 0, P: S.sala.P && { id: S.sala.P.id, g: S.sala.P.g, s: S.sala.P.s, c: S.sala.P.c } }), n = S.sala.n || 0, suyo = parVale(q?.P) ? q.P : null;
      if (Number.isInteger(q?.n) && (q.n > n || q.n === n && s.rol === 1)) { S.sala.n = q.n; if (suyo?.id !== S.sala.P?.id) { if (s.P && !s.fin) suelta(); S.sala.P = suyo ? nuevoP(suyo) : null; } }
      const P = S.sala.P, id = P?.id, hecha = () => !!id && (S.duelos[id]?.est === 'hecho' || s.llego?.id === id), h = await s.cambia('res', { id: id || '', h: hecha() });
      if (id && h?.id === id && !h.h && !hecha()) {
        if (!VIVOS[P.g] && S.sala.mem?.id === id) Object.entries(S.sala.mem.dicho).forEach(([k, v]) => s.manda(id + k, v));
        if (s.sigue === id) return; s.P = P; return partida(s);
      }
      if (id && s.fin === id) return s.reofrece?.();
      if (id && s.llego?.id === id && S.duelos[id]?.est !== 'hecho') { s.P = s.llego; return cierraPartida(s, []); }
      if (s.fin && $('.fin')) return; const estaba = s.P && !s.fin; if (!estaba) pista(`Entró ${s.otro.n}`, 2200); suelta(); if (estaba || vista === 'sala') vistaSala();
    } catch (e) { if (e !== 'corte') throw e; }
  };
}
const nuevoP = q => ({ id: q.id, g: q.g, s: q.s.slice(0, 20), c: q.c.slice(0, 90), x: '', p: [], d: [], i: [0, 0] });
function suelta() { const s = sala; if (S.sala) S.sala.P = null; guarda(); if (s) Object.assign(s, { P: null, sigue: null, corrida: null, fin: null, mira: null, va: null, jugando: '' }); }
function empieza(q, directo) { const s = sala; s.P = nuevoP(q); s.fin = null; s.directo = directo; partida(s); }
function propone(g, c, semilla, directo) { if (!conectado()) return vistaSala(); const q = { id: nuevoId(), g, s: semilla || nuevoId(), c, n: (S.sala.n || 0) + 1 }; S.sala.n = q.n; sala.manda('jue', q); empieza(q, directo); }
function abandona() { const s = sala, jugando = !!$('.jugando'); S.sala.n = (S.sala.n || 0) + 1; s.manda('non', { n: S.sala.n, jugando }); suelta(); pista(''); vistaSala(); }

// --- Marcador en vivo, arriba de la pantalla ---------------------------------------
function marcaVs(s, a, b, ga = '', gb = '') {
  const v = $('#vs'); if (v.hidden || v.dataset.p !== (s.P?.id || 'total')) { v.hidden = false; v.dataset.p = s.P?.id || 'total'; v.innerHTML = `${mascara(S.yo.m)}<b></b><i></i><b></b>${mascara(s.otro.m)}`; anima(v, [{ translate: '0 -46px' }, { translate: '0 4px' }, { translate: '0 0' }], { duration: 380 }); }
  const n = $$('b', v), c = $$('.mascara', v); v.setAttribute('aria-label', `Tú ${a}, ${s.otro.n} ${b}`);
  [[a, ga, S.yo.m, b], [b, gb, s.otro.m, a]].forEach(([x, g, m, y], i) => {
    if (n[i].textContent !== String(x)) { const era = n[i].textContent; n[i].textContent = x; if (era) salta(n[i]); }
    const va = isNaN(x) || isNaN(y) || +x === +y ? 'normal' : +x > +y ? 'gana' : 'pierde'; if (c[i].dataset.g !== va) { c[i].dataset.g = va; c[i].innerHTML = cara(m, va); }
    if (g === 'mal') sacude(c[i], 6); else if (g === 'bien') anima(c[i], [{ translate: '0 0' }, { translate: '0 -9px' }, { translate: '0 0' }], { duration: 300 });
  });
}
function pintaVs(s, ga, gb) {
  const o = s.vas[s.mira] || { v: EMPIEZA[s.P.g] || '0', y: 0 }, yo = s.va?.k === s.mira ? s.va : { v: '…', y: 0 }, mas = (v, y) => y && !isNaN(v) ? +v + y : v; // en Puro floro, lo que floreas también suma
  marcaVs(s, mas(yo.v, o.y), mas(o.v, yo.y), ga, gb);
  const q = $('#suva'); if (q) { q.textContent = `Va ${mas(o.v, yo.y)}`; if (gb) { salta(q); const b = $('#blanco'); gb === 'mal' ? sacude(b, 9) : anima(b, [{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 330 }); } }
}
function enVivo(s, k) { // desde acá, cada avance(…) del juego le llega al otro (como mucho 4 por segundo)
  s.mira = k; s.va = { k, v: EMPIEZA[s.P.g] || '0', y: 0 }; let ultimo = 0, cola; $('main').classList.add('ensala'); pintaVs(s); s.envia({ t: 'va', va: s.va });
  alAvanzar = (v, g, y) => { s.va = { k, v: v.slice(0, 9), y }; pintaVs(s, g, ''); clearTimeout(cola); const falta = 250 - (Date.now() - ultimo), va = s.va; cola = setTimeout(() => { ultimo = Date.now(); if (sala === s) s.envia({ t: 'va', va, g }); }, Math.max(0, falta)); };
}
// Mientras esperas puedes tirarle cosas al que sigue jugando.
const tiros = () => `<div class="tiros" role="group" aria-label="Tirarle algo">${COSAS.map((c, k) => `<button data-t="${k}" aria-label="Tirarle ${c.n}">${cosa(k)}</button>`).join('')}</div><p class="nota" id="quedan">Tírale algo para que falle.</p>`;
function armaTiros(s, quedan) {
  const q = $('#quedan'); let ultimo = 0; $$('.tiros [data-t]').forEach(b => b.onclick = () => { if (!quedan || Date.now() - ultimo < 450) return; ultimo = Date.now(); quedan--; const k = +b.dataset.t; s.envia({ t: 'tira', k }); lanza(k, b, $('#blanco .mascara')); q.textContent = quedan ? `Te quedan ${quedan}.` : 'Ya no tienes nada más que tirar.'; if (!quedan) $$('.tiros button').forEach(x => x.disabled = true); });
}

async function partida(s) {
  const P = s.P, rol = s.rol, id = P.id, J = JUEGO[P.g], frente = VIVOS[P.g], yo = s.corrida = {}, directo = s.directo; s.directo = false;
  Object.assign(P, { p: orden(rol, S.yo, s.otro), d: [], i: [0, 0], v: undefined }); s.dije = false; S.sala.P = P; if (S.sala.mem?.id !== id) S.sala.mem = { id, dicho: {}, int: {} }; if (frente && S.sala.mem.empezo && S.sala.mem.empezo !== s.nace) Object.assign(S.sala.mem, { salio: (S.sala.mem.salio || 0) + 1, empezo: s.nace }); guarda(); navigator.wakeLock?.request('screen').catch(() => {}); s.sigue = frente ? null : id; s.fin = null; s.jugando = ''; pista('');
  const mem = S.sala.mem, sigo = () => { if (sala !== s || s.corrida !== yo) throw 'corte'; };
  const dice = (k, v) => { if (!frente) { mem.dicho[k] = v; guarda(); } s.manda(id + k, v); };
  try {
    const vuelvo = !frente && 'ini' in mem.dicho;
    let m = ver(`<div class="reglas arranque"><div class="esquinas">${P.p.map(q => `<div>${mascara(q.m)}<span>${esc(q.n)}</span></div>`).join('')}</div><h1>${J.nom}</h1><p class="pena">El que pierde: <b>${esc(P.c)}</b></p><div id="c">${vuelvo || directo ? '' : `<ol>${J.reglas.map(x => `<li>${x}</li>`).join('')}</ol><button class="grande" id="ok">Ya, vamos</button>`}</div></div>`, { clase: 'pagina' });
    const c = $('#c', m);
    if (!vuelvo) { if (!directo) await new Promise(ok => { $('#ok', m).onclick = ok; }); sigo(); s.dije = true; dice('ini', frente ? mem.salio || 0 : 0); }
    c.innerHTML = `<p class="espera">Falta ${esc(s.otro.n)}</p>`;
    const salio = await s.recibe(id + 'ini'); sigo(); if (frente) P.i = orden(rol, mem.salio || 0, lim(Math.trunc(+salio) || 0, 0, 99));
    if (Object.keys(mem.dicho).length < 2) for (const n of ['3', '2', '1']) { c.innerHTML = `<p class="cuenta">${n}</p>`; await espera(800); sigo(); }
    let t = [];
    if (frente) {
      mem.empezo = s.nace; guarda(); m = ver('<div class="juego"></div>', { clase: 'jugando' });
      s.mira = null; const van = (pts, g = '') => { s.mira = null; alAvanzar = null; marcaVs(s, pts[rol], pts[1 - rol], g, g === 'bien' ? 'mal' : g === 'mal' ? 'bien' : ''); }; van([0, 0]);
      P.v = await frente({ van, enVivo: k => enVivo(s, id + k), oi: k => +s.vas[id + k]?.v || 0, el: $('.juego', m), r: azar(P.s + P.g + 'vivo'), rol, yo: P.p[rol], otro: P.p[1 - rol], sigo, cambia: (k, x) => s.cambia(id + k, x), recibe: k => s.recibe(id + k), manda: (k, x) => s.manda(id + k, x), oye: (k, f) => { s.oye[id + k] = f; } });
    } else {
      // Un paso: juego lo mío, se lo mando y espero lo del otro. Si ya lo había jugado, no se repite.
      const paso = async (k, vale, listo, falta, juega) => {
        if (!(k in mem.dicho)) {
          const i = mem.int[k] || 0; mem.int[k] = i + 1; guarda(); s.jugando = id + k; if (s.ent.has(id + k)) pista(`${s.otro.n} ya terminó`, 4000);
          const r = await new Promise(ok => { const el = $('.juego', ver('<div class="juego"></div>', { clase: 'jugando' })), mio = turno; if (k !== 't') enVivo(s, id + k); juega(el, (d, z) => { if (turno === mio) ok({ d, z: z ?? '', i }); }); });
          sigo(); s.jugando = ''; dice(k, r);
        }
        if (!s.ent.has(id + k)) { ver(`<div class="reglas"><div id="blanco">${mascara(s.otro.m, 'normal', 'grande-m')}</div><h1>${listo}</h1><p class="espera">${falta}</p>${k !== 't' ? '<p class="cifra" id="suva"></p>' : ''}${tiros()}<p class="nota">Lo tuyo ya quedó guardado.</p></div>`, { clase: 'pagina' }); s.mira = k !== 't' ? id + k : null; if (s.mira) pintaVs(s); armaTiros(s, 6); }
        const x = await s.recibe(id + k); sigo(); if (!x || !vale(x.d)) throw Error('jugada');
        return [mem.dicho[k], { d: x.d, z: /^[\w~-]{2,1200}$/.test(x.z) ? x.z : '', i: lim(Math.trunc(+x.i) || 0, 0, 99) }];
      };
      const n = esc(s.otro.n), termine = ['¡Listo!', `Falta que termine ${n}`];
      if (J.tipo === 'duelo') {
        const [a, b] = await paso('d', d => J.vale(d), ...termine, (el, ok) => J.hacer(el, azar(P.s + P.g), ok));
        P.d = orden(rol, a.d, b.d); t = orden(rol, a.z, b.z); P.i = orden(rol, a.i, b.i);
      } else {
        const [ta, tb] = await paso('t', d => J.valeTrampa(d), 'Trampa lista', `Falta que ${n} arme la suya`, (el, ok) => J.preparar(el, azar(P.s + P.g + rol + id), ok));
        const [ja, jb] = await paso('j', d => J.valeJugada(d), ...termine, (el, ok) => J.responder(el, tb.d, azar(id + (rol ? 1 : 2)), ok, s.otro));
        P.d = rol ? [tb.d, { j: ja.d, t: ta.d }, jb.d] : [ta.d, { j: jb.d, t: tb.d }, ja.d]; P.i = orden(rol, ja.i, jb.i);
      }
    }
    sigo(); cierraPartida(s, t);
  } catch (e) { if (e === 'corte') return; if (e.message !== 'jugada') throw e; abandona(); aviso('Algo no cuadra', 'La jugada llegó malograda. Prueben otra vez.'); }
}
function cierraPartida(s, t) {
  const P = copiaDe(s.P), rol = s.rol, id = P.id; s.sigue = null; s.fin = id; pista(''); let dos, mia = '', suya = '';
  let tirados = 0; s.mira = null; s.va = null; const antes = S.riv[s.otro.u], era = antes ? [antes.g, antes.p] : [0, 0];
  // En el resultado, arriba va la cuenta total entre los dos; y si le tocas la máscara al otro, le cae algo.
  const total = (x = S.riv[s.otro.u]) => { if (sala === s && s.fin === id && $('.fin')) marcaVs(s, x.g, x.p); };
  const muestra = () => { final(P, t, rol); dos = $('.fin .dos'); const c = $$('.fin .esquinas>div')[1 - rol]; c.classList.add('blanco'); c.insertAdjacentHTML('beforeend', `<button class="tirale" aria-label="Tirarle algo a ${esc(s.otro.n)}">${cosa(0)}</button>`); let ultimo = 0; c.onclick = () => { if (tirados > 25 || Date.now() - ultimo < 450) return; ultimo = Date.now(); tirados++; const k = Math.floor(Math.random() * COSAS.length); s.envia({ t: 'tira', k }); lanza(k, $('.tirale', c), $('.mascara', c), 54); }; total(); };
  muestra(); marcaVs(s, ...era); setTimeout(total, 1100); S.sala.P = P; guarda();
  // Los dos comparan marcadores, por si a uno le faltaban retos.
  const r = S.riv[s.otro.u]; s.manda(id + 'k', [r.g, r.p, r.e]);
  s.recibe(id + 'k').then(k => { if (!enteros(k, 3, 0, 9999)) return; const x = S.riv[s.otro.u]; Object.assign(x, { g: Math.max(x.g, k[1]), p: Math.max(x.p, k[0]), e: Math.max(x.e, k[2]) }); guarda(); setTimeout(total, 1200); }).catch(() => {});
  const menu = () => { dos.className = 'dos'; dos.innerHTML = '<button class="grande" id="rev">Revancha</button><button class="grande claro" id="cam">Otro juego</button>'; $('#rev', dos).onclick = () => propone(P.g, P.c, null, true); $('#cam', dos).onclick = () => { suelta(); lista(); }; };
  s.reofrece = null; menu();
  // El otro ya eligió lo que sigue: acá se acepta sin que te corten el resultado de golpe.
  s.invita = q => { s.fin = null; S.sala.P = nuevoP(q); guarda(); vibra(80); dos.className = ''; dos.innerHTML = `<p class="pide">${esc(s.otro.n)} quiere ${q.g === P.g ? 'la revancha' : 'jugar ' + JUEGO[q.g].nom}</p><button class="grande" id="si">${q.g === P.g ? 'Ya, vamos' : 'Ver el reto'}</button>`; $('#si', dos).onclick = () => empieza(q, q.g === P.g); s.P = nuevoP(q); };
}

// --- Resultados, cuenta y deudas: iguales en los dos celulares ------------------------
function mandaEstado() {
  if (!sala?.listo) return; const u = sala.otro.u, r = S.riv[u], ds = Object.values(S.duelos).filter(d => d.est === 'hecho' && d.P.p.some(q => q?.u === u)).sort((a, b) => b.ts - a.ts);
  sala.manda('est', { r: [r.g, r.p, r.e], pag: ds.filter(d => d.pagada).slice(0, 30).map(d => d.P.id), d: ds.slice(0, 6).map(d => ({ ts: d.ts, P: { ...copiaDe(d.P), k: undefined } })) });
}
// Un resultado que llega del otro celular se vuelve a comprobar antes de guardarlo.
function limpiaResultado(P, u) {
  const v = P?.v; if (!esJuego(P?.g) || !Array.isArray(P.p) || !P.p[0] || !P.p[1] || !P.p.some(q => q.u === u) || !P.p.some(q => q.u === S.yo.u)) return null;
  if (!VIVOS[P.g] || !v) { P = comprueba(P); return P.d.length === necesita(P) ? P : null; }
  if (!/^[a-z0-9]{8}$/.test(P.id) || !P.p.every(q => typeof q.n === 'string' && mascaraVale(q.m)) || !enteros(v.pts, 2, 0, 99) || ![-1, 0, 1].includes(v.gana) || !Array.isArray(v.det) || v.det.length > 20) return null;
  return { id: P.id, g: P.g, s: String(P.s).slice(0, 20), c: String(P.c || '').slice(0, 90), x: '', p: P.p.map(q => ({ u: q.u, n: q.n.slice(0, 14), m: q.m })), d: [], i: [0, 1].map(k => lim(Math.trunc(+P.i?.[k]) || 0, 0, 99)), v: { pts: v.pts, gana: v.gana, uni: UNI[P.g], det: v.det.map(f => [0, 1, 2].map(i => String(f?.[i] ?? '').slice(0, 14)).concat([0, 1].includes(f?.[3]) ? f[3] : -1)) } };
}
function recibeEstado(x) {
  const s = sala, u = s.otro.u, r = S.riv[u]; if (!r || !x) return; let cambio = false, dicho = '';
  if (Array.isArray(x.d)) x.d.slice(0, 6).forEach(q => { try { const P = limpiaResultado(q?.P, u); if (!P || S.duelos[P.id]?.est === 'hecho') return; if (P.id === S.sala.P?.id) { s.llego = P; return; } const gana = resultado(P, []).gana; S.duelos[P.id] = { P, t: [], rol: P.p.findIndex(z => z.u === S.yo.u), est: 'hecho', gana, pagada: gana < 0 ? null : false, ts: Math.min(Date.now(), +q.ts || Date.now()) }; cambio = true; dicho = `Llegó un resultado de ${r.n}`; } catch { /* no cuadra: se ignora */ } });
  // Con una partida todavía sin cerrar acá, la cuenta del otro ya la incluye: se espera para no sumarla dos veces.
  const abierta = S.sala.P && S.duelos[S.sala.P.id]?.est !== 'hecho'; if (enteros(x.r, 3, 0, 9999) && !abierta) { const y = [Math.max(r.g, x.r[1]), Math.max(r.p, x.r[0]), Math.max(r.e, x.r[2])]; if (y[0] !== r.g || y[1] !== r.p || y[2] !== r.e) { [r.g, r.p, r.e] = y; cambio = true; } }
  if (Array.isArray(x.pag)) x.pag.slice(0, 30).forEach(id => { const d = typeof id === 'string' && Object.hasOwn(S.duelos, id) && S.duelos[id]; if (d && d.pagada === false) { d.pagada = true; cambio = true; dicho = 'Una deuda menos'; } });
  if (!cambio) return; guarda(); if (dicho) pista(dicho, 2600);
  if (vista === 'marcador') marcador(true); else if (vista === 'sala') vistaSala(true);
}
