// La sala: los dos juegan a la vez, cada uno en su celular. Supabase solo pasa los mensajes; no se guarda nada allá.
// La clave es la pública («publishable»), hecha para ir a la vista en la página. El proyecto no tiene tablas.
// Tres juegos son frente a frente (VIVOS). Los otros once: cada uno juega lo suyo, el que acaba espera y el resultado sale para los dos.
const VIVO = { url: 'wss://obieccorpeijszdqwgwh.supabase.co/realtime/v1/websocket', clave: 'sb_publishable_gOhnTZ9LIYUdlEYedRx9Og_oQs0yv0B' };
const REGLAS_VIVO = {
  ya: ['Sale el «¡YA!» en los dos celulares.', 'El que reacciona más rápido gana la ronda.', 'Salen palabras parecidas. Si caes, la pierdes.'],
  penal: ['Uno patea y el otro tapa, al mismo tiempo.', 'El que tapa ve en vivo para dónde miras. Floréalo.', 'Si empatan, hay muerte súbita.'],
  ykp: ['Los dos eligen y se destapa a la vez.', 'Tienen 6 segundos por mano.', 'Gana el que llega a 3.'],
};
const esJuego = g => typeof g === 'string' && Object.hasOwn(JUEGO, g);
const parVale = q => esJuego(q?.g) && /^[a-z0-9]{8}$/.test(q.id) && typeof q.s === 'string';
let sala = null;
const mascaraVale = m => Number.isInteger(m) && !!MASCARAS[m];
let borraPista; const pista = (t, ms = 0) => { const r = $('#pista'); clearTimeout(borraPista); r.textContent = t || ''; r.hidden = !t; if (t) anima(r, [{ translate: '0 -40px' }, { translate: '0 5px' }, { translate: '0 0' }], { duration: 320 }); if (ms) borraPista = setTimeout(() => pista(''), ms); };
const senal = t => { const r = $('#red'); r.textContent = t || ''; r.hidden = !t; };
function cierraSala(aviso = true) { if (!sala) return; if (aviso) sala.envia({ t: 'chau' }); sala.cierra(); sala = null; senal(''); pista(''); }

class Sala {
  constructor(codigo, rol, host, callada = false) {
    Object.assign(this, { callada, vas: {}, tema: 'realtime:picon-' + codigo, rol, host, viva: true, dentro: false, otro: null, otroSes: '', vueltas: 0, oye: {} });
    this.desde = Date.now(); this.limpia(); this.conecta(); this.pulso = setInterval(() => this.late(), callada ? 5000 : 2000);
    this.vuelve = () => { if (document.visibilityState === 'visible' && this.viva) { this.ws.readyState > 1 ? this.conecta() : this.late(); } };
    document.addEventListener('visibilitychange', this.vuelve);
    if (!callada) navigator.wakeLock?.request('screen').catch(() => {});
  }
  // Al reconectarse el otro se empieza a contar de cero, pero si hay una partida guardable en curso no se pierde lo recibido.
  limpia() {
    const e = this.esp; Object.assign(this, { ses: nuevoId(6), listo: false, otroSes: '', sal: [], vis: new Set(), ultimo: Date.now() });
    if (this.sigue) return ['par', 'res', 'nva'].forEach(k => { this.ent.delete(k); this.esp.delete(k); });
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
    if (this.callada && document.visibilityState !== 'visible') return;
    if (++this.vueltas % (this.callada ? 3 : 5) === 0 && this.ws.readyState === 1) this.ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: 'h' }));
    if (Date.now() - this.oido > 25000) { const w = this.ws; this.conecta(); w.close(); return; }
    this.listo ? this.envia({ t: 'sigo', n: this.sal.length, va: this.va }) : this.hola();
    if (this.callada) return pintaConectado();
    if (this.dentro) this.desde = Date.now();
    senal(!this.dentro ? (Date.now() - this.desde > 15000 ? 'No conecta. Revisa tu internet o jueguen por turnos.' : 'Conectando…') : this.listo && Date.now() - this.ultimo > 7000 ? `Se le fue la señal a ${this.otro.n}. Esperando…` : '');
  }
  envia(o) { if (this.dentro && this.ws.readyState === 1) this.ws.send(JSON.stringify({ topic: this.tema, event: 'broadcast', payload: { type: 'broadcast', event: 'j', payload: { ...o, de: S.yo.u, ses: this.ses } }, ref: null })); }
  hola() { this.envia({ t: 'hola', n: S.yo.n, m: S.yo.m, te: this.otroSes }); }
  manda(k, v) { const x = { t: 'm', i: this.sal.length, k, v }; this.sal.push(x); this.envia(x); }
  recibe(k) { if (this.ent.has(k)) { const v = this.ent.get(k); this.ent.delete(k); return Promise.resolve(v); } return new Promise((ok, mal) => this.esp.set(k, { ok, mal })); }
  cambia(k, v) { this.manda(k, v); return this.recibe(k); }
  llega(p) {
    if (!p || typeof p.de !== 'string' || p.de === S.yo.u || typeof p.ses !== 'string') return;
    if (this.callada && (p.t === 'llena' || p.t === 'chau')) return;
    if (p.t === 'llena') { if (p.para === S.yo.u) { cierraSala(false); aviso('Esta sala ya está ocupada', 'Ya hay dos jugando. Pide que te manden otro reto.'); } return; }
    if (p.t === 'hola') {
      if (this.host ? p.de !== this.host.u : this.otro && this.otro.u !== p.de) return this.callada ? undefined : this.envia({ t: 'llena', para: p.de });
      if (!/^[\w:-]{4,24}$/.test(p.de) || typeof p.n !== 'string' || !mascaraVale(p.m)) return;
      if (p.ses !== this.otroSes) { if (this.otroSes) this.limpia(); this.otroSes = p.ses; this.otro = { u: p.de, n: p.n.slice(0, 14), m: p.m }; }
      this.ultimo = Date.now(); const meTiene = p.te === this.ses;
      if (!meTiene || !this.listo) this.hola();
      if (meTiene && !this.listo) { this.listo = true; if (!this.callada) senal(''); this.alListo(); }
      return;
    }
    if (p.de !== this.otro?.u || p.ses !== this.otroSes) return;
    this.ultimo = Date.now();
    if (p.t === 'm' && Number.isInteger(p.i) && !this.vis.has(p.i)) { this.vis.add(p.i); const e = this.esp.get(p.k); if (this.oye[p.k]) this.oye[p.k](p.v); else if (e) { this.esp.delete(p.k); e.ok(p.v); } else { this.ent.set(p.k, p.v); if (this.jugando && p.k === this.jugando) pista(`${this.otro.n} ya terminó`, 4000); } }
    else if (p.t === 'va') this.alVa?.(p.va, p.g);
    else if (p.t === 'tira') { if (Date.now() - (this.tiro || 0) > 350 && COSAS[p.k]) { this.tiro = Date.now(); recibeTiro(p.k); pista(`${this.otro.n} te tiró ${COSAS[p.k].n}`, 1500); } }
    else if (p.t === 'sigo') { if (p.va) this.alVa?.(p.va); const f = []; for (let i = 0; i < Math.min(p.n, 2000) && f.length < 40; i++) if (!this.vis.has(i)) f.push(i); if (f.length) this.envia({ t: 'falta', l: f }); }
    else if (p.t === 'falta' && Array.isArray(p.l)) p.l.slice(0, 40).forEach(i => this.sal[i] && this.envia(this.sal[i]));
    else if (p.t === 'chau') { const n = this.otro.n; cierraSala(false); delete S.sala; guarda(); aviso(`${esc(n)} se salió`, 'Mándale otro reto cuando quieras.'); }
  }
  cierra() { this.viva = false; clearInterval(this.pulso); clearTimeout(this.reintento); document.removeEventListener('visibilitychange', this.vuelve); setTimeout(() => this.ws.close(), 150); }
}

// --- Pantallas ----------------------------------------------------------------
const salaFresca = () => S.sala && Date.now() - S.sala.ts < 72e5;
// Lo que ya jugué en esta partida queda en mi celular: si se cierra la página, al volver no se repite.
const anota = (P, rol) => { const m = S.sala?.P.vivo === P.vivo && S.sala.mem?.id === P.id ? S.sala.mem : { id: P.id, dicho: {}, int: {} }; S.sala = { P: copiaDe(P), rol, ts: Date.now(), mem: m }; guarda(); };
const abreVivo = (g, s) => conPerfil(() => castigo({ id: nuevoId(), vivo: nuevoId(12), g, s, p: [S.yo, null], d: [], i: [0, 0] }, []));
function compruebaVivo(P) {
  const q = P.p?.[0]; if (!/^[a-z0-9]{12}$/.test(P.vivo) || !esJuego(P.g) || !q || !/^[\w:-]{4,24}$/.test(q.u) || typeof q.n !== 'string' || !mascaraVale(q.m) || !/^[a-z0-9]{8}$/.test(P.id)) throw Error('vivo');
  return { id: P.id, vivo: P.vivo, g: P.g, s: String(P.s).slice(0, 20), c: String(P.c || '').slice(0, 90), x: String(P.x || '').slice(0, 60), p: [{ u: q.u, n: q.n.slice(0, 14), m: q.m }, null], d: [], i: [0, 0] };
}
// El que invita espera en la sala; el link lleva el código.
function abreSala(P) {
  anota(P, 0); if (vinculo?.listo) vinculo.manda('reto', empaqueta(P)); const url = DIRECCION + '#' + empaqueta(P), txt = `🥊 Habla, te reto EN VIVO a «${JUEGO[P.g].nom}». El que pierde: ${P.c}. Entra al toque, te estoy esperando:`;
  const m = ver(`<div class="reglas">${mascara(S.yo.m, 'gana', 'grande-m')}<h1>Sala lista</h1><p>Mándale el link y regresa acá. Apenas entre, juegan los dos a la vez.</p><a class="grande" id="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt + '\n' + url)}">Mandar por WhatsApp</a><button class="grande claro" id="cop">Copiar el link</button><p class="espera" id="est">Esperando a tu rival</p></div>`, { clase: 'pagina' });
  $('#cop', m).onclick = e => copia(e.target, txt + '\n' + url, url);
  conecta(P, 0);
}
function entraVivo(P) {
  const q = P.p[0];
  if (S.yo?.u === q.u) return salaFresca() && S.sala.P.vivo === P.vivo ? abreSala(S.sala.P) : aviso('Este reto es tuyo', 'Mándaselo a tu rival, que le toca entrar.');
  if (salaFresca() && S.sala.P.vivo === P.vivo && S.sala.rol === 1) return vuelveSala();
  const m = ver(`<div class="reglas">${mascara(q.m, 'normal', 'grande-m')}<p>${esc(q.n)} te reta <b>en vivo</b> a</p><h1>${JUEGO[P.g].nom}</h1>${P.x ? `<div class="bocadillo">${esc(P.x)}</div>` : ''}<p class="pena">El que pierde: <b>${esc(P.c)}</b></p><button class="grande" id="ok">Ya, vamos</button></div>`, { clase: 'pagina' });
  const va = () => { anota(P, 1); esperaVivo(P); conecta(P, 1); };
  $('#ok', m).onclick = () => S.yo ? va() : perfil(p => { S.yo = p; guarda(); va(); }, { ocupada: q.m });
}
const esperaVivo = P => ver(`<div class="reglas">${mascara(P.p[0].m, 'normal', 'grande-m')}<h1>Entrando a la sala</h1><p class="espera">Esperando a ${esc(P.p[0].n)}</p><p class="nota">Si demora, avísale que abra Picón y vuelva a la sala.</p></div>`, { clase: 'pagina' });
const vuelveSala = () => { const { P, rol } = S.sala; if (!rol) return abreSala(P); esperaVivo(P); conecta(P, 1); };
function conecta(P, rol) {
  cierraSala(false); desvincula(); const s = sala = new Sala(P.vivo, rol, rol ? P.p[0] : null);
  s.P = P;
  // Marcador en vivo: lo que el otro va haciendo llega al momento.
  s.alVa = (x, g) => { if (!x || typeof x.k !== 'string' || typeof x.v !== 'string') return; const nuevo = { v: x.v.slice(0, 9), y: lim(Math.trunc(+x.y) || 0, 0, 999) }, antes = s.vas[x.k]; if (antes?.v === nuevo.v && antes?.y === nuevo.y) return; s.vas[x.k] = nuevo; if (x.k === s.mira) pintaVs(s, '', g || 'bien'); };
  const hecha = () => S.duelos[s.P.id]?.est === 'hecho', toma = q => { s.sigue = null; Object.assign(s.P, { id: q.id, g: q.g, s: q.s.slice(0, 20), d: [], v: undefined }); anota(s.P, rol); };
  // Cada vez que los dos quedan conectados se ponen de acuerdo: qué partida es y quién ya la terminó.
  s.alListo = async () => {
    try {
      let suya;
      if (rol === 0) { s.manda('par', { id: s.P.id, g: s.P.g, s: s.P.s, h: hecha() }); suya = await s.recibe('res'); }
      else { const q = await s.recibe('par'); if (!parVale(q)) return; if (q.id !== s.P.id) toma(q); suya = q.h; s.manda('res', hecha()); }
      const mia = hecha();
      if (VIVOS[s.P.g] && !mia !== !suya) { // frente a frente y solo uno vio el final: se juega otra
        if (rol === 0) { const q = { id: nuevoId(), g: s.P.g, s: nuevoId() }; s.manda('nva', q); toma(q); } else { const q = await s.recibe('nva'); if (!parVale(q)) return; toma(q); }
        return partida(s);
      }
      if (!VIVOS[s.P.g] && S.sala.mem.id === s.P.id) Object.entries(S.sala.mem.dicho).forEach(([k, v]) => s.manda(s.P.id + k, v));
      if (s.sigue === s.P.id) return;
      if (!mia) return partida(s);
      s.fin === s.P.id ? s.reofrece() : cierraPartida(s, S.duelos[s.P.id].t);
    } catch (e) { if (e !== 'corte') throw e; }
  };
}
const orden = (rol, mio, suyo) => rol ? [suyo, mio] : [mio, suyo];
// --- Marcador en vivo, arriba de la pantalla ---------------------------------------
function marcaVs(s, a, b, ga = '', gb = '') {
  const v = $('#vs'); if (v.hidden || v.dataset.p !== s.P.id) { v.hidden = false; v.dataset.p = s.P.id; v.innerHTML = `${mascara(S.yo.m)}<b></b><i></i><b></b>${mascara(s.otro.m)}`; anima(v, [{ translate: '0 -46px' }, { translate: '0 4px' }, { translate: '0 0' }], { duration: 380 }); }
  const n = $$('b', v), c = $$('.mascara', v); v.setAttribute('aria-label', `Tú ${a}, ${s.otro.n} ${b}`);
  [[a, ga, S.yo.m, b], [b, gb, s.otro.m, a]].forEach(([x, g, m, y], i) => {
    if (n[i].textContent !== String(x)) { const era = n[i].textContent; n[i].textContent = x; if (era) salta(n[i]); }
    const va = isNaN(x) || isNaN(y) || +x === +y ? 'normal' : +x > +y ? 'gana' : 'pierde'; if (c[i].dataset.g !== va) { c[i].dataset.g = va; c[i].innerHTML = cara(m, va); }
    if (g === 'mal') sacude(c[i], 6); else if (g === 'bien') anima(c[i], [{ translate: '0 0' }, { translate: '0 -9px' }, { translate: '0 0' }], { duration: 300 });
  });
}
const EMPIEZA = { palabra: '6 vidas', naval: '0/7', torres: '0/20', reloj: '0.00 s', copia: '…' };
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
  Object.assign(P, { p: rol ? [s.otro, S.yo] : [S.yo, s.otro], d: [], i: [0, 0], v: undefined }); anota(P, rol); s.sigue = frente ? null : id; s.fin = null; s.jugando = ''; pista('');
  const mem = S.sala.mem, sigo = () => { if (sala !== s || s.corrida !== yo) throw 'corte'; };
  const dice = (k, v) => { if (!frente) { mem.dicho[k] = v; guarda(); } s.manda(id + k, v); };
  try {
    const vuelvo = !frente && mem.dicho.ini;
    let m = ver(`<div class="reglas arranque"><div class="esquinas">${P.p.map(q => `<div>${mascara(q.m)}<span>${esc(q.n)}</span></div>`).join('')}</div><h1>${J.nom}</h1><div id="c">${vuelvo || directo ? '' : `<ol>${(REGLAS_VIVO[P.g] || J.reglas).map(x => `<li>${x}</li>`).join('')}</ol><button class="grande" id="ok">Ya, vamos</button>`}</div></div>`, { clase: 'pagina' });
    const c = $('#c', m);
    if (!vuelvo) { if (!directo) await new Promise(ok => { $('#ok', m).onclick = ok; }); sigo(); dice('ini', 1); }
    c.innerHTML = `<p class="espera">Falta ${esc(s.otro.n)}</p>`;
    await s.recibe(id + 'ini'); sigo();
    if (Object.keys(mem.dicho).length < 2) for (const n of ['3', '2', '1']) { c.innerHTML = `<p class="cuenta">${n}</p>`; await espera(800); sigo(); }
    let t = [];
    if (frente) {
      m = ver('<div class="juego"></div>', { clase: 'jugando' });
      s.mira = null; const van = (pts, g = '') => marcaVs(s, pts[rol], pts[1 - rol], g, g === 'bien' ? 'mal' : g === 'mal' ? 'bien' : ''); van([0, 0]);
      P.v = await frente({ van, el: $('.juego', m), r: azar(P.s + P.g + 'vivo'), rol, yo: P.p[rol], otro: P.p[1 - rol], sigo, cambia: (k, x) => s.cambia(id + k, x), recibe: k => s.recibe(id + k), manda: (k, x) => s.manda(id + k, x), oye: (k, f) => { s.oye[id + k] = f; } });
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
  } catch (e) { if (e === 'corte') return; if (e.message !== 'jugada') throw e; cierraSala(); delete S.sala; guarda(); aviso('Algo no cuadra', 'La jugada llegó malograda. Armen otra sala.'); }
}
function cierraPartida(s, t) {
  const P = copiaDe(s.P), rol = s.rol, id = P.id; s.sigue = null; s.fin = id; let dos, mia = '', suya = '';
  let tirados = 0; s.mira = null; s.va = null; const antes = S.riv[s.otro.u], era = antes ? [antes.g, antes.p] : [0, 0];
  // En el resultado, arriba va la cuenta total entre los dos; y si le tocas la máscara al otro, le cae algo.
  const total = (x = S.riv[s.otro.u]) => { if (sala === s && s.fin === id && $('.fin')) marcaVs(s, x.g, x.p); };
  const muestra = () => { final(P, t, rol, false); dos = $('.fin .dos'); const c = $$('.fin .esquinas>div')[1 - rol]; c.classList.add('blanco'); c.insertAdjacentHTML('beforeend', `<button class="tirale" aria-label="Tirarle algo a ${esc(s.otro.n)}">${cosa(0)}</button>`); let ultimo = 0; c.onclick = () => { if (tirados > 25 || Date.now() - ultimo < 450) return; ultimo = Date.now(); tirados++; const k = Math.floor(Math.random() * COSAS.length); s.envia({ t: 'tira', k }); lanza(k, $('.tirale', c), $('.mascara', c), 54); }; total(); };
  muestra(); marcaVs(s, ...era); setTimeout(total, 1100); anota(P, rol);
  // Los dos comparan marcadores, por si a uno le faltaban retos.
  const r = S.riv[s.otro.u]; s.manda(id + 'k', [r.g, r.p, r.e]);
  s.recibe(id + 'k').then(k => { if (!enteros(k, 3, 0, 9999)) return; const x = S.riv[s.otro.u]; Object.assign(x, { g: Math.max(x.g, k[1]), p: Math.max(x.p, k[0]), e: Math.max(x.e, k[2]) }); guarda(); setTimeout(total, 1200); }).catch(() => {});
  const arranca = q => { delete s.oye[id + 'pro']; delete s.oye[id + 'ace']; s.directo = q.g === P.g; Object.assign(s.P, { id: q.id, g: q.g, s: q.s }); partida(s); };
  const acepta = g => { const q = { id: nuevoId(), g, s: nuevoId() }; s.manda(id + 'ace', q); arranca(q); };
  const pide = g => { if (suya) return acepta(g); mia = g; s.manda(id + 'pro', g); if (!dos.isConnected) muestra(); dos.className = ''; dos.innerHTML = `<p class="espera">Esperando que ${esc(s.otro.n)} acepte</p>`; };
  const menu = () => {
    dos.innerHTML = '<button class="grande" id="rev">Revancha</button><button class="grande claro" id="cam">Otro juego</button>'; $('#rev', dos).onclick = () => pide(P.g);
    $('#cam', dos).onclick = () => { const m = ver(rejilla('¿Cuál quieres?') + '<button class="enlace" id="vol">Volver al resultado</button>', { clase: 'pagina' }); $('#vol', m).onclick = () => { muestra(); menu(); }; $$('[data-g]', m).forEach(b => b.onclick = () => pide(b.dataset.g)); };
  };
  const oye = (k, f) => { const e = s.ent.get(id + k); s.oye[id + k] = f; if (e !== undefined) { s.ent.delete(id + k); f(e); } };
  s.reofrece = () => { if (mia) s.manda(id + 'pro', mia); };
  menu();
  oye('pro', g => { if (!esJuego(g)) return; suya = g; if (mia) return rol === 0 ? acepta(mia) : undefined; if (!dos.isConnected) muestra(); dos.className = ''; dos.innerHTML = `<p class="pide">${esc(s.otro.n)} quiere ${g === P.g ? 'la revancha' : 'jugar ' + JUEGO[g].nom}</p><button class="grande" id="si">Ya, vamos</button>`; $('#si', dos).onclick = () => acepta(g); });
  oye('ace', q => { if (parVale(q)) arranca({ id: q.id, g: q.g, s: q.s.slice(0, 20) }); });
}

// --- La pestaña Marcador, también en vivo -------------------------------------------
// Si los dos tienen Picón abierto (sin estar en una sala), se conectan solos: resultados, cuenta y deudas se ponen al día.
let vinculo = null;
const rivalDeLejos = () => Object.entries(S.riv).filter(([u]) => !u.startsWith('mesa:')).sort((a, b) => b[1].ts - a[1].ts)[0]?.[0];
const conectado = () => !!vinculo?.listo && Date.now() - vinculo.ultimo < 13000;
const pintaConectado = () => $$('.conectado').forEach(e => { const no = !conectado(); if (e.hidden !== no) { e.hidden = no; if (!no) salta(e); } });
function desvincula() { vinculo?.cierra(); vinculo = null; }
function vincula() {
  const u = CASA && !sala && S.yo && rivalDeLejos(); if (!u) return; if (vinculo?.u === u) return pintaConectado(); desvincula();
  const s = vinculo = new Sala('par-' + [S.yo.u, u].sort().join('-'), 0, { u }, true); s.u = u;
  s.alListo = () => { mandaEstado(); pintaConectado(); }; s.oye.est = x => recibeEstado(u, x);
  // Si reta con la app abierta en los dos, el reto aparece solo: no hace falta el link.
  s.oye.reto = h => { try { const P = compruebaVivo(desempaqueta(String(h))); if (P.p[0].u !== u) return; vista ? (vibra(120), entraVivo(P)) : pista(`${P.p[0].n} te está retando`, 4000); } catch { /* reto malogrado: queda el link */ } };
}
function mandaEstado() {
  if (!vinculo?.listo) return; const u = vinculo.u, r = S.riv[u], ds = Object.values(S.duelos).filter(d => d.est === 'hecho' && d.P.p.some(q => q?.u === u)).sort((a, b) => b.ts - a.ts);
  vinculo.manda('est', { r: [r.g, r.p, r.e], pag: ds.filter(d => d.pagada).slice(0, 30).map(d => d.P.id), d: ds.slice(0, 6).map(d => ({ ts: d.ts, P: { ...copiaDe(d.P), k: undefined } })) });
}
// Un resultado que llega del otro celular se vuelve a comprobar antes de guardarlo.
function limpiaResultado(P, u) {
  const v = P?.v; if (!esJuego(P?.g) || !Array.isArray(P.p) || !P.p[0] || !P.p[1] || !P.p.some(q => q.u === u) || !P.p.some(q => q.u === S.yo.u)) return null;
  if (!VIVOS[P.g] || !v) { P = comprueba(P); return P.d.length === necesita(P) ? P : null; }
  if (!/^[a-z0-9]{8}$/.test(P.id) || !P.p.every(q => typeof q.n === 'string' && mascaraVale(q.m)) || !enteros(v.pts, 2, 0, 99) || ![-1, 0, 1].includes(v.gana) || !Array.isArray(v.det) || v.det.length > 20) return null;
  return { id: P.id, g: P.g, s: String(P.s).slice(0, 20), c: String(P.c || '').slice(0, 90), x: '', p: P.p.map(q => ({ u: q.u, n: q.n.slice(0, 14), m: q.m })), d: [], i: [0, 0], v: { pts: v.pts, gana: v.gana, uni: { ya: 'Rondas ganadas', penal: 'Goles', ykp: 'Puntos' }[P.g], det: v.det.map(f => [0, 1, 2].map(i => String(f?.[i] ?? '').slice(0, 14)).concat([0, 1].includes(f?.[3]) ? f[3] : -1)) } };
}
function recibeEstado(u, x) {
  const r = S.riv[u]; if (!r || !x) return; let cambio = false, dicho = '';
  if (Array.isArray(x.d)) x.d.slice(0, 6).forEach(q => { try { const P = limpiaResultado(q?.P, u); if (!P || S.duelos[P.id]?.est === 'hecho') return; const gana = resultado(P, []).gana; S.duelos[P.id] = { P, t: [], rol: P.p.findIndex(z => z.u === S.yo.u), est: 'hecho', gana, pagada: gana < 0 ? null : false, ts: Math.min(Date.now(), +q.ts || Date.now()) }; cambio = true; dicho = `Llegó un resultado de ${r.n}`; } catch { /* no cuadra: se ignora */ } });
  if (enteros(x.r, 3, 0, 9999)) { const y = [Math.max(r.g, x.r[1]), Math.max(r.p, x.r[0]), Math.max(r.e, x.r[2])]; if (y[0] !== r.g || y[1] !== r.p || y[2] !== r.e) { [r.g, r.p, r.e] = y; cambio = true; } }
  if (Array.isArray(x.pag)) x.pag.slice(0, 30).forEach(id => { const d = typeof id === 'string' && Object.hasOwn(S.duelos, id) && S.duelos[id]; if (d && d.pagada === false) { d.pagada = true; cambio = true; dicho = 'Una deuda menos'; } });
  if (!cambio) return; guarda(); if (dicho) pista(dicho, 2600);
  if (vista === 'marcador') marcador(true); else if (vista === 'inicio') inicio(true);
}

// --- Los tres frente a frente ------------------------------------------------------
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
      $('#a', el).innerHTML = arco(tiro, guante); await espera(420); x.sigo(); const mia = pateo === gol; x.van(pts, mia ? 'bien' : 'mal'); golpe($('.arco', el), gol ? '¡GOOOL!' : '¡TAPADÓN!', { tam: 230, ms: 1200, color: mia ? '#FFC62B' : '#FF7A6E' }); if (mia) confeti(coloresDe(x.yo.m), 40, centro($('.arco', el))); else sacude($('.arco', el));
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
      $('#mb', el).innerHTML = mano(s); $('#tit', el).textContent = g < 0 ? '¡Po! Iguales' : g === x.rol ? '¡Po! Es tuya' : `¡Po! Para ${x.otro.n}`; $('.choque', el).className = 'choque'; x.van(pts, g < 0 ? '' : g === x.rol ? 'bien' : 'mal'); salta($('#ma', el)); salta($('#mb', el)); if (g >= 0) { const c = $(g === x.rol ? '#mb' : '#ma', el); golpe(c, azarDe(['¡ZAS!', '¡PUM!', '¡TOMA!']), { tam: 140 }); sacude(c, 13); } $('#nota', el).textContent = `${MANOS[m]} contra ${MANOS[s].toLowerCase()}.`; await espera(1900); x.sigo();
    }
    return { pts, uni: 'Puntos', gana: quienGana(pts), det };
  },
};
