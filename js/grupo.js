// El grupo: de 2 a 6 personas en la misma sala, jugando a la vez, cada una en su celular.
// No hay dueño: cada celular guarda el pique completo y se lo pasa a los demás cuando ve que no tienen lo mismo.
// Todo lo que se comparte solo crece (quién está listo, qué sacó, quién se salió), así que juntar dos versiones siempre da lo mismo.
const MAX_GRUPO = 6, TOPE = 40;
// Los juegos donde cada uno juega lo suyo. [cómo se escribe el puntaje, qué se cuenta, 1 si gana el más bajo]
const MIDE = { cucas: [String, 'Puntos'], combi: [String, 'Puntos'], tinta: [String, 'Puntos'], globo: [String, 'Puntos'], tacho: [String, 'Bolas que entraron'], reloj: [v => seg(v), 'Error total', 1], hilo: [v => (v / 10).toFixed(1) + ' s', 'Tiempo', 1], memo: [String, 'Vueltas completas'], ojo: [String, 'Puntos'], copia: [v => v + '%', 'Parecido'],
  gallito: [String, 'Postes en el mejor vuelo'], piso: [String, 'Pisos'], punto: [String, 'Puntos'], vuelto: [String, 'Clientes atendidos'], cuy: [String, 'Veces que lo encontró'], jerga: [String, 'Puntos'],
  ampay: [enSegundos, 'Tiempo', 1], corte: [String, 'Puntos'], cola: [String, 'En la cola al final'], tubos: [enSegundos, 'Tiempo', 1],
  zapateo: [String, 'Pasos'], plata: [v => 'S/ ' + v, 'Plata'], alcancia: [String, 'Puntos'], bodega: [String, 'Puntos'],
  sapo: [String, 'Puntos'], bolitas: [String, 'Puntos'], yaxes: [String, 'Yaxes'], globos: [enSegundos, 'Lo que aguantó'], baja: [String, 'Techos'], picas: [v => v > 10 ? 'nada' : v + ' int.', 'Intentos', 1] };
const DE_GRUPO = Object.keys(MIDE);
const CAT_GRUPO = CATEGORIAS.map(([n, l]) => [n, l.filter(g => MIDE[g])]).filter(c => c[1].length);
let grupo = null;
const G = () => S.grupos[S.gr];
const uVale = u => typeof u === 'string' && /^[a-z0-9][\w:-]{3,23}$/i.test(u);
const grupoVale = c => /^g[a-z0-9]{10}$/.test(c);
const puedeElegir = () => S.gr ? !!grupo?.presentes().length : conectado();
const enLista = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`;

// --- Cuentas -------------------------------------------------------------------------
const ultima = pq => pq?.rs.at(-1);
const completa = R => R.q.every(u => R.d[u] || R.f[u]);
function mejor(R, a, b) { const x = R.f[a] ? null : R.d[a], y = R.f[b] ? null : R.d[b]; if (!x || !y) return x ? 1 : y ? -1 : 0; const k = x[0] - y[0] || x[1] - y[1]; return MIDE[R.g][2] ? -k : k; }
const vencidos = (R, u) => R.q.filter(o => mejor(R, u, o) > 0).length; // un punto por cada uno al que le ganas
// El que llega tarde empieza con lo mismo que el último, para que no pague por llegar tarde.
function tabla(pq) {
  const t = {}; (pq?.rs || []).filter(completa).forEach(R => { const v = Object.values(t), piso = v.length ? Math.min(...v) : 0; R.q.forEach(u => { t[u] ??= piso; }); R.q.forEach(u => { t[u] += vencidos(R, u); }); });
  return Object.entries(t).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}
function coleros(pq) { const t = tabla(pq), min = t.at(-1)?.[1]; return t.filter(x => x[1] === min).map(x => x[0]); }
const votos = R => R.q.filter(u => R.v[u]).length, mayoria = R => Math.floor(R.q.length / 2) + 1;
const cerrado = pq => { const R = ultima(pq); return !!R && completa(R) && (pq.rs.length >= TOPE || votos(R) >= mayoria(R) && coleros(pq).length === 1); };

// --- Juntar lo que sabe cada celular ----------------------------------------------------
const canon = x => Array.isArray(x) ? x.map(canon) : x && typeof x === 'object' ? Object.keys(x).sort().map(k => [k, canon(x[k])]) : x;
const huella = g => { let h = 2166136261; for (const c of JSON.stringify([canon(g.pq), g.hist.map(x => [x.id, x.pag])])) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
function limpiaRonda(r) {
  if (!r || !idVale(r.id) || !DE_GRUPO.includes(r.g) || typeof r.s !== 'string' || !Array.isArray(r.q) || r.q.length < 2 || r.q.length > MAX_GRUPO || !r.q.every(uVale)) return null;
  const q = [...new Set(r.q)].sort(), si = o => Object.fromEntries(q.filter(u => o?.[u]).map(u => [u, 1])), n = x => Number.isFinite(x) ? x : 0;
  return { id: r.id, g: r.g, s: r.s.slice(0, 20), por: uVale(r.por) ? r.por : q[0], q, l: si(r.l), f: si(r.f), v: si(r.v), d: Object.fromEntries(q.filter(u => Array.isArray(r.d?.[u])).map(u => { const d = r.d[u]; return [u, [n(d[0]), n(d[1]), lim(Math.trunc(n(d[2])), 0, 99), typeof d[3] === 'string' && /^[\w~-]{2,1200}$/.test(d[3]) ? d[3] : '']]; })) };
}
function limpiaPique(p) {
  if (!p || !idVale(p.id) || !Number.isInteger(p.n) || p.n < 1 || typeof p.c !== 'string' || !Array.isArray(p.rs) || !p.rs.length || p.rs.length > TOPE) return null;
  const rs = p.rs.map(limpiaRonda); return rs.every(Boolean) ? { id: p.id, n: p.n, c: p.c.slice(0, 90), rs } : null;
}
function mezcla(g, E) {
  if (!E || typeof E !== 'object') return; const p = limpiaPique(E.pq), mio = g.pq;
  Object.entries(E.gente || {}).slice(0, 20).forEach(([u, x]) => { if (uVale(u) && !g.gente[u] && Array.isArray(x) && typeof x[0] === 'string' && mascaraVale(x[1])) g.gente[u] = { n: x[0].slice(0, 14), m: x[1] }; });
  if (p && (!mio || p.n > mio.n || p.n === mio.n && p.id < mio.id)) g.pq = p;
  else if (p && p.id === mio.id) p.rs.forEach((r, k) => {
    const a = mio.rs[k]; if (!a) { if (k === mio.rs.length) mio.rs.push(r); return; }
    if (a.id !== r.id) { if (r.id < a.id) { mio.rs.length = k; mio.rs.push(r); } return; }
    ['l', 'f', 'v'].forEach(c => Object.assign(a[c], r[c])); Object.entries(r.d).forEach(([u, d]) => { a.d[u] ??= d; });
  });
  (Array.isArray(E.hist) ? E.hist : []).slice(0, 12).forEach(h => {
    if (!h || !idVale(h.id) || !uVale(h.u) || typeof h.c !== 'string' || !Number.isInteger(h.n)) return;
    const a = g.hist.find(x => x.id === h.id); if (a) a.pag = a.pag || h.pag ? 1 : 0; else g.hist.push({ id: h.id, n: h.n, c: h.c.slice(0, 90), u: h.u, pag: h.pag ? 1 : 0 });
  });
  ordena(g);
}
function ordena(g) { g.hist.sort((a, b) => b.n - a.n || (a.id < b.id ? -1 : 1)); g.hist.length = Math.min(g.hist.length, 12); g.pq?.rs.slice(0, -1).forEach(R => Object.values(R.d).forEach(d => { d[3] = ''; })); }

// --- La conexión -----------------------------------------------------------------------
class Grupo {
  constructor(cod) {
    Object.assign(this, { cod, tema: 'realtime:picon2-' + cod, ses: nuevoId(6), nace: Date.now(), viva: true, dentro: false, aca: {}, va: null, corre: null, vueltas: 0, desde: Date.now(), lleno: 0 });
    this.conecta(); this.pulso = setInterval(() => this.late(), 3000);
    this.vuelve = () => { if (document.visibilityState !== 'visible') return; this.ws.readyState > 1 ? this.conecta() : this.late(); }; document.addEventListener('visibilitychange', this.vuelve);
  }
  conecta() {
    clearTimeout(this.reintento); const ws = this.ws = new WebSocket(`${VIVO.url}?apikey=${VIVO.clave}&vsn=1.0.0`); this.dentro = false; this.oido = Date.now();
    ws.onopen = () => ws.send(JSON.stringify({ topic: this.tema, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, postgres_changes: [], private: false } }, ref: '1', join_ref: '1' }));
    ws.onclose = () => { if (this.ws !== ws || !this.viva) return; this.dentro = false; clearTimeout(this.reintento); this.reintento = setTimeout(() => this.conecta(), 1200); }; ws.onerror = () => ws.close();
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
    if (Date.now() - this.oido > 40000) { const w = this.ws; this.conecta(); w.close(); return; }
    this.sigo(); if (this.dentro) this.desde = Date.now(); const mudo = Date.now() - this.desde;
    senal(this.dentro ? '' : mudo > 15000 ? 'No conecta. Revisa tu internet.' : mudo > 2500 ? 'Conectando…' : ''); pasa();
  }
  envia(o) { if (this.dentro && this.ws.readyState === 1 && S.yo) this.ws.send(JSON.stringify({ topic: this.tema, event: 'broadcast', payload: { type: 'broadcast', event: 'j', payload: { ...o, de: S.yo.u, ses: this.ses } }, ref: null })); }
  sigo(todo) { const g = G(); if (!g) return; this.envia({ t: 'sigo', n: S.yo.n, m: S.yo.m, e: Date.now() - this.nace, h: huella(g), va: this.va, ...(todo ? { E: { pq: g.pq, hist: g.hist, gente: Object.fromEntries(Object.entries(g.gente).map(([u, x]) => [u, [x.n, x.m]])) } } : {}) }); if (todo) this.conto = Date.now(); }
  cuenta() { if (this.cola) return; this.cola = setTimeout(() => { this.cola = 0; if (this.viva) this.sigo(true); }, Math.max(80 + Math.random() * 350, 1200 - (Date.now() - (this.conto || 0)))); }
  // Los demás que están ahora mismo, del que lleva más rato al recién llegado.
  presentes() { return Object.keys(this.aca).filter(u => Date.now() - this.aca[u].visto < 9500).sort((a, b) => this.aca[b].e - this.aca[a].e || (a < b ? -1 : 1)).slice(0, MAX_GRUPO - 1); }
  llega(p) {
    const g = G(); if (!p || !g || !uVale(p.de) || typeof p.ses !== 'string') return; const e = Number.isFinite(p.e) ? p.e : 0, mio = Date.now() - this.nace;
    if (p.de === S.yo.u) { if (p.t === 'sigo' && p.ses !== this.ses && (e < mio || e === mio && p.ses > this.ses)) { cierraGrupo(true); repetido(); } return; }
    const a = this.aca[p.de];
    if (p.t === 'sigo') {
      if (typeof p.n !== 'string' || !p.n.trim() || !mascaraVale(p.m)) return; const estaba = a && Date.now() - a.visto < 9500;
      this.aca[p.de] = { ...a, visto: Date.now(), e: e + 0 }; const q = g.gente[p.de], era = q?.m; g.gente[p.de] = { n: p.n.slice(0, 14), m: p.m }; if (q && (era !== p.m || q.n !== p.n)) otraCara(era, p.m);
      // Séptimo: el que acaba de llegar se va.
      const otros = Object.values(this.aca).filter(x => Date.now() - x.visto < 9500); if (otros.length >= MAX_GRUPO && otros.every(x => x.e > mio) && !ultima(g.pq)?.q.includes(S.yo.u)) { const c = this.cod; dejaGrupo(); delete S.grupos[c]; guarda(); return aviso('El grupo está lleno', 'Ya hay seis adentro. Arma otro grupo o espera a que alguien salga.'); }
      if (!estaba) { this.sigo(); if (vista && this.saludo) pista(`Entró ${g.gente[p.de].n}`, 2000); } this.saludo = true;
      if (p.m === S.yo.m && S.yo.u > p.de) { cambiaCara(libreDesde(0, Object.values(g.gente).map(x => x.m))); pista(`Ese personaje ya lo tiene ${g.gente[p.de].n}. Te tocó ${MASCARAS[S.yo.m].n}`, 4000); }
      this.alVa(p.de, p.va); if (p.E) { mezcla(g, p.E); guarda(); } if (p.h !== huella(g)) this.cuenta(); pasa();
    } else if (!a) return;
    else if (p.t === 'va') { a.visto = Date.now(); this.alVa(p.de, p.va); }
    else if (p.t === 'chau') { a.visto = 0; pasa(); }
    else if (p.t === 'tira' && COSAS[p.k] && Date.now() - (a.tiro || 0) > 350) {
      a.tiro = Date.now(); const cara = u => $(`.corro [data-u="${u}"] .mascara`), n = g.gente[p.de]?.n; if (p.a === S.yo.u) { pista(`${n} te tiró ${COSAS[p.k].n}`, 1500); if (!cara(p.a)) return recibeTiro(p.k); }
      if (uVale(p.a) && cara(p.a)) lanza(p.k, cara(p.de), cara(p.a));
    }
  }
  alVa(u, x) { if (!x || !idVale(x.k) || typeof x.v !== 'string') return; this.aca[u].va = { k: x.k, v: x.v.slice(0, 9) }; pintaVsG(); pintaCorro(); }
  cierra() { this.viva = false; clearInterval(this.pulso); clearTimeout(this.reintento); clearTimeout(this.cola); document.removeEventListener('visibilitychange', this.vuelve); setTimeout(() => this.ws.close(), 150); }
}
function cierraGrupo(callado) { if (!grupo) return; if (!callado) grupo.envia({ t: 'chau' }); grupo.cierra(); grupo = null; senal(''); }
function dejaGrupo() { cierraGrupo(); S.gr = null; }
function entraGrupo(cod) { if (S.gr !== cod) { dejaSala(); dejaGrupo(); S.gr = cod; S.grupos[cod] ??= { cod, gente: {}, pq: null, hist: [], ts: Date.now() }; } guarda(); vistaGrupo(); }
const conGrupo = cod => conPerfil(() => entraGrupo(cod));
const linkGrupo = cod => `${DIRECCION}#${cod}`;
function invitado(cod) { const m = portada(null, '<h1>Te están esperando</h1><p>Es un grupo: juegan todos a la vez, cada uno en su celular. El último paga.</p><button class="grande" id="ir">Entrar al grupo</button>'); $('#ir', m).onclick = () => conGrupo(cod); }

// --- El hilo del juego -------------------------------------------------------------------
function mueve() { ordena(G()); G().ts = Date.now(); guarda(); grupo?.sigo(true); pasa(); }
// Mira cómo está el grupo y lleva a la pantalla que toca.
function pasa() {
  const s = grupo, g = G(); if (!s || !g) return; const pq = g.pq, R = ultima(pq), yo = S.yo.u, juego = R && R.q.includes(yo) && !R.f[yo];
  if (pq && cerrado(pq) && !g.hist.some(h => h.id === pq.id)) { g.hist.push({ id: pq.id, n: pq.n, c: pq.c, u: coleros(pq)[0], pag: 0 }); ordena(g); guarda(); }
  if (juego && !completa(R) && !R.d[yo]) return s.corre?.id === R.id ? s.corre.mira?.() : void corre(R);
  if (s.corre) { s.corre = null; if (!juego || !completa(R)) { vistaGrupo(); pista(R?.f[yo] ? 'Siguieron sin ti' : '', 3000); return; } }
  if (R && completa(R) && R.q.includes(yo) && g.vio !== R.id) { g.vio = R.id; guarda(); if (juego) return finRonda(R); }
  if (pq && cerrado(pq) && g.vioFin !== pq.id) { g.vioFin = pq.id; guarda(); return finPique(pq); }
  if (vista === 'sala' && $('.engrupo') && s.pintado !== firmaGrupo()) vistaGrupo(true); else if ($('.esperag') && s.pintado !== firmaGrupo()) vistaEspera(R); else pintaCorro();
  $('nav [data-v=lista]').disabled = !puedeElegir(); if (vista === 'salas') refresca();
}
function lanzaJuego(j, c) {
  const g = G(), pq = g.pq, R = ultima(pq), otros = grupo?.presentes() || []; if (!otros.length) return vistaGrupo(); if (R && !completa(R)) { vistaGrupo(); return pista('Ya hay un juego en curso', 2500); }
  const r = { id: nuevoId(), g: j, s: nuevoId(), por: S.yo.u, q: [S.yo.u, ...otros].sort(), l: {}, f: {}, v: {}, d: {} };
  if (pq && !cerrado(pq)) pq.rs.push(r); else g.pq = { id: nuevoId(), n: (pq?.n || 0) + 1, c, rs: [r] }; mueve();
}
const quien = u => u === S.yo.u ? S.yo : G().gente[u] || { n: 'Alguien', m: 0 };
const ausentes = l => { const p = grupo?.presentes() || []; return l.filter(u => u !== S.yo.u && !p.includes(u)); };
const botonSin = (R, faltan, que) => { const a = ausentes(faltan); return a.length ? `<button class="enlace" id="sin">${que} sin ${esc(enLista(a.map(u => quien(u).n)))}</button>` : ''; };
const armaSin = (R, faltan) => { if ($('#sin')) $('#sin').onclick = () => { ausentes(faltan()).forEach(u => { R.f[u] = 1; }); mueve(); }; };
const enGrupo = t => t.replace('salen los dos', 'salen todos').replace('A los dos les', 'A todos les').replace('Los dos tienen', 'Todos tienen');

async function corre(R) {
  const s = grupo, g = G(), yo = S.yo.u, c = s.corre = { id: R.id }, J = JUEGO[R.g], sigo = () => { if (grupo !== s || s.corre !== c) throw 'corte'; };
  s.va = null; if (g.int?.id !== R.id) g.int = { id: R.id, n: 0 }; const vuelvo = g.int.n > 0; navigator.wakeLock?.request('screen').catch(() => {}); $('#hoja').hidden = true; $('#hoja').innerHTML = '';
  try {
    if (!vuelvo) {
      const m = ver(`<div class="reglas arranque"><div class="corro mini">${R.q.map(u => `<div data-u="${u}">${mascara(quien(u).m)}<span>${esc(quien(u).n)}</span></div>`).join('')}</div><h1>${J.nom}</h1><p class="pena">El último del pique: <b>${esc(g.pq.c)}</b></p><div id="c">${R.l[yo] ? '' : `<ol>${J.reglas.map(x => `<li>${enGrupo(x)}</li>`).join('')}</ol><button class="grande" id="ok">Ya, vamos</button>`}</div></div>`, { clase: 'pagina' });
      vibra(120); if (R.por !== yo && !R.l[yo]) pista(`${quien(R.por).n} eligió ${J.nom}`, 2600);
      const faltan = () => R.q.filter(u => !R.l[u] && !R.f[u]);
      await new Promise(ok => {
        c.mira = () => { $$('.corro [data-u]', m).forEach(d => d.classList.toggle('listo', !!R.l[d.dataset.u])); if (!R.l[yo]) return; if (!faltan().length) { c.mira = null; return ok(); } const h = `<p class="espera">Falta ${esc(enLista(faltan().map(u => quien(u).n)))}</p>${botonSin(R, faltan(), 'Empezar')}`; if (c.h !== h) { c.h = h; $('#c', m).innerHTML = h; armaSin(R, faltan); } };
        if ($('#ok', m)) $('#ok', m).onclick = () => { R.l[yo] = 1; mueve(); }; c.mira();
      }); sigo();
      for (const n of ['3', '2', '1']) { $('#c', m).innerHTML = `<p class="cuenta">${n}</p>`; await espera(800); sigo(); }
    }
    g.int.n++; guarda(); const m = ver('<div class="juego"></div>', { clase: 'jugando' }), mio = turno; m.classList.add('ensala'); s.va = { k: R.id, v: EMPIEZA[R.g] || '0' }; pintaVsG(R); s.envia({ t: 'va', va: s.va });
    // Con seis a la vez se avisa una vez por segundo: alcanza y no satura.
    let ultimo = 0, cola; alAvanzar = v => { s.va = { k: R.id, v: v.slice(0, 9) }; pintaVsG(R); clearTimeout(cola); cola = setTimeout(() => { ultimo = Date.now(); if (grupo === s) s.envia({ t: 'va', va: s.va }); }, Math.max(0, 1000 - (Date.now() - ultimo))); };
    const [d, z] = await new Promise(ok => J.hacer($('.juego', m), azar(R.s + R.g), (d, z) => { if (turno === mio) ok([d, z]); })); sigo();
    const k = J.cuenta({ ...R, p: [S.yo, S.yo], d: [d, d] }); R.d[yo] = [k.pts[0], k.desempate?.[0] ?? 0, g.int.n - 1, z || '']; s.corre = null; if (!completa(R)) vistaEspera(R); mueve();
  } catch (e) { if (e !== 'corte') throw e; }
}
function salGrupo() { const R = ultima(G().pq); grupo.corre = null; if (R) R.f[S.yo.u] = 1; pista(''); mueve(); vistaGrupo(); }

// --- Pantallas ----------------------------------------------------------------------------
const enJuego = u => { const va = u === S.yo.u ? grupo?.va : grupo?.aca[u]?.va; return va?.k === ultima(G()?.pq)?.id ? va.v : null; };
function pintaVsG(R = ultima(G()?.pq)) { // las caras con su puntaje, arriba mientras juegas
  const v = $('#vs'); if (!grupo?.corre || !$('.jugando')) return; const l = [S.yo.u, ...R.q.filter(u => u !== S.yo.u)];
  if (v.hidden || v.dataset.p !== R.id) { v.hidden = false; v.dataset.p = R.id; v.className = 'seis'; v.innerHTML = l.map(u => `<span data-u="${u}">${mascara(quien(u).m)}<b></b></span>`).join(''); }
  l.forEach(u => { const e = $(`[data-u="${u}"]`, v); if (!e) return; const b = $('b', e), t = R.f[u] ? '–' : R.d[u] ? MIDE[R.g][0](R.d[u][0]) : enJuego(u) ?? '…', x = t.replace(/ (s|ms|rayas?)$/, ''); e.classList.toggle('ya', !!R.d[u]); if (b.textContent !== x) { const era = b.textContent; b.textContent = x; if (era) salta(b); } });
}
function letrero(u) {
  const g = G(), R = ultima(g.pq), va = R && !completa(R) && R.q.includes(u), n = tabla(g.pq).find(x => x[0] === u)?.[1];
  if (va) return R.f[u] ? 'se salió' : R.d[u] ? `sacó ${MIDE[R.g][0](R.d[u][0])}` : ausentes([u]).length ? 'sin señal' : enJuego(u) != null ? `va ${enJuego(u)}` : 'jugando';
  return ausentes([u]).length ? 'no está' : g.pq && !cerrado(g.pq) ? n === undefined ? 'recién llega' : `${n} ${n === 1 ? 'punto' : 'puntos'}` : 'conectado';
}
const corro = l => `<div class="corro n${l.length}">${l.map(u => `<button data-u="${u}" data-mundo="${mundoDe(quien(u).m)}" aria-label="${u === S.yo.u ? 'Tú: cambiar de personaje' : 'Tirarle algo a ' + esc(quien(u).n)}">${mascara(quien(u).m)}<b>${esc(quien(u).n)}</b><small></small></button>`).join('')}</div>`;
function pintaCorro() { $$('.corro button[data-u]').forEach(b => { const u = b.dataset.u, e = $('small', b), t = letrero(u); b.classList.toggle('lejos', ausentes([u]).length > 0); if (e.textContent !== t) { const era = e.textContent; e.textContent = t; if (era) salta(e); } }); }
function armaCorro(m, tope = Infinity) {
  pintaCorro(); $$('.corro button[data-u]', m).forEach(b => b.onclick = () => {
    const u = b.dataset.u; if (u === S.yo.u) return hojaCaras(); if (ausentes([u]).length) return pista(`${quien(u).n} no está ahora`, 1800); if (tope <= 0) return pista('Ya no tienes nada más que tirar', 1800); if (Date.now() - ultimoTiro < 450) return;
    ultimoTiro = Date.now(); tope--; const k = Math.floor(Math.random() * COSAS.length); grupo.envia({ t: 'tira', a: u, k }); lanza(k, $(`.corro [data-u="${S.yo.u}"] .mascara`, m), $('.mascara', b));
  });
}
const firmaGrupo = () => { const g = G(), R = ultima(g.pq), p = grupo?.presentes() || []; return JSON.stringify([[...p].sort(), Object.values(g.gente).map(x => [x.n, x.m]), S.yo.m, S.yo.n, g.pq?.id, g.pq?.rs.length, R && [completa(R), votos(R), Object.keys(R.f), Object.keys(R.d)]]); };
function vistaGrupo(quieta) {
  const g = G(); if (grupo?.cod !== S.gr) { cierraGrupo(); grupo = new Grupo(S.gr); } grupo.pintado = firmaGrupo();
  const pq = g.pq, R = ultima(pq), otros = grupo.presentes(), abierto = pq && !cerrado(pq), juegan = R && !completa(R), l = [S.yo.u, ...new Set([...(abierto ? tabla(pq).map(x => x[0]) : []), ...(juegan ? R.q : []), ...otros].filter(u => u !== S.yo.u))].sort((a, b) => ausentes([a]).length - ausentes([b]).length).slice(0, MAX_GRUPO);
  const colas = abierto && !juegan ? coleros(pq) : [], url = linkGrupo(g.cod), txt = `🥊 Habla, soy ${S.yo.n}. Armé un grupo en Picón, entran hasta seis:`, wa = c => `<a class="${c}" id="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt + '\n' + url)}">`;
  const invita = `<button class="enlace" id="cop">Copiar el link</button>`, R1 = R && R.q.includes(S.yo.u);
  const abajo = juegan ? `<h1>${JUEGO[R.g].nom}</h1><p>${R1 && R.d[S.yo.u] ? 'Tú ya terminaste. Falta el resto.' : 'Están jugando. Entras en el siguiente.'}</p>${botonSin(R, R.q.filter(u => !R.d[u] && !R.f[u]), 'Cerrar')}`
    : !otros.length ? `<h1>${Object.keys(g.gente).length ? 'Falta gente' : 'Tu grupo está listo'}</h1><p>Mándales el link. Entran hasta seis y con dos ya se juega.</p>${wa('grande')}Mandar por WhatsApp</a><div class="juntos">${invita}<button class="enlace" id="otras">Ir a otra sala</button></div>`
    : `${abierto ? `<p class="enjuego">${colas.length === 1 ? `Va último ${colas[0] === S.yo.u ? 'tú mismo' : esc(quien(colas[0]).n)}` : 'Empate en el último puesto'}: <b>${esc(pq.c)}</b></p>` : '<h1>¿A qué jugamos?</h1><p>Elige cualquiera y les sale a todos. El último del pique paga.</p>'}<button class="grande" id="ir">Elegir juego</button><div class="juntos">${otros.length < MAX_GRUPO - 1 ? `${wa('enlace')}Invitar a otro</a>` : '<span></span>'}${abierto && R1 && !R.f[S.yo.u] && colas.length === 1 ? `<button class="enlace" id="fin" ${R.v[S.yo.u] ? 'disabled' : ''}>${votos(R) ? `Terminar pique (${votos(R)} de ${mayoria(R)})` : 'Terminar pique'}</button>` : ''}</div>`;
  const m = ver(`<section class="cartel engrupo">${corro(l)}${otros.length ? '<p class="nota">Toca una cara y tírale algo.</p>' : ''}</section><section class="hoy">${abajo}</section>`, { nav: 'sala', clase: 'inicio' + (quieta === true ? ' quieta' : '') });
  armaCorro(m); const pon = (i, f) => { if ($(i, m)) $(i, m).onclick = f; }; pon('#ir', listaGrupo); pon('#cop', e => copia(e.target, txt + '\n' + url, url)); pon('#otras', vistaSalas);
  pon('#fin', () => { R.v[S.yo.u] = 1; mueve(); if (!cerrado(pq)) pista(`Falta que otro diga que sí`, 2500); }); if (juegan) armaSin(R, () => R.q.filter(u => !R.d[u] && !R.f[u]));
}
function vistaEspera(R) {
  grupo.pintado = firmaGrupo(); const faltan = () => R.q.filter(u => !R.d[u] && !R.f[u]);
  const m = ver(`<div class="reglas esperag"><h1>¡Listo!</h1><p class="espera">Falta ${esc(enLista(faltan().map(u => quien(u).n)))}</p>${corro(R.q)}<p class="nota">Toca al que sigue jugando y tírale algo para que falle.</p>${botonSin(R, faltan(), 'Cerrar')}</div>`, { clase: 'pagina quieta' }); armaCorro(m, 6); armaSin(R, faltan);
}
const listaGrupo = () => {
  if (!puedeElegir()) return vistaGrupo(); const pq = G().pq, abierto = pq && !cerrado(pq);
  pestana = Math.min(pestana, CAT_GRUPO.length - 1); const m = ver(rejilla('¿A qué jugamos?', CAT_GRUPO), { nav: 'lista', clase: 'pagina' });
  const elige = g => abierto ? lanzaJuego(g) : eligeCastigo(g, 'El último del pique…', 'Que empiece', c => lanzaJuego(g, c), CASTIGOS_GRUPO);
  armaRejilla(m, elige, CAT_GRUPO);
};
const CASTIGOS_GRUPO = ['Paga el próximo delivery', 'Invita el pollo a la brasa', 'Invita el chifa la próxima vez que se vean', 'Invita la próxima salchipapa', 'Muestra su última captura de pantalla', 'No se queja de nada hasta mañana', 'Responde una pregunta con la firme, sin floro', 'Reconoce por escrito que perdió', 'Muestra la canción que más escuchó este mes', 'Pasa el último meme que guardó, sea cual sea', 'Se queda con la chapa que le ponga el grupo, un día', 'No usa emojis en 24 horas', 'Debe un favor al que ganó, y se cobra cuando sea', 'Pone la foto de perfil que elija el grupo, por 24 horas', 'Lava los platos la próxima vez que se junten', 'Invita un antojo de hasta S/ 20'];
const puesto = (l, i, igual) => { while (i && igual(l[i], l[i - 1])) i--; return i + 1; };
const podio = l => `<ol class="podio">${l.map(x => `<li class="${x.p === 1 ? 'uno' : ''} ${x.yo ? 'yo' : ''}"><i>${x.p}</i>${mascara(quien(x.u).m, x.p === 1 ? 'gana' : x.cola ? 'pierde' : 'normal')}<span>${esc(quien(x.u).n)}${x.nota ? `<small>${x.nota}</small>` : ''}</span>${x.dib || ''}<b>${x.t}</b></li>`).join('')}</ol>`;
function fiesta(m, gano, perdio) { if (gano) { vibra([60, 40, 60, 40, 140]); setTimeout(() => confeti(coloresDe(S.yo.m)), 300); } else if (perdio) { const c = $('.podio .yo .mascara', m); vibra([140, 60, 220]); [350, 650, 950].forEach((ms, i) => setTimeout(() => c?.isConnected && lanza([0, 1, 3][i], null, c, 40), ms)); } }
function finRonda(R) {
  const pq = G().pq, l = [...R.q].sort((a, b) => mejor(R, b, a)), igual = (a, b) => !mejor(R, a, b), prim = l.filter(u => igual(u, l[0])), J = JUEGO[R.g], colas = coleros(pq), t = tabla(pq), lien = d => `<svg class="lienzo" viewBox="0 0 64 64"><path d="${d}"/></svg>`;
  const m = ver(`<div class="fin"><h1>${prim.length === l.length ? 'Empate. Qué piña.' : prim.length > 1 ? 'Empate arriba' : `Ganó ${esc(quien(prim[0]).n)}`}</h1><p class="nota">${MIDE[R.g][1]} en ${J.nom}</p>${R.g === 'copia' ? `<div class="original">${lien(camino(J.modelo(azar(R.s + R.g))))}<span>El original</span></div>` : ''}
    ${podio(l.map((u, i) => { const d = R.f[u] ? null : R.d[u], v = vencidos(R, u); return { u, yo: u === S.yo.u, p: puesto(l, i, igual), cola: igual(u, l.at(-1)), t: d ? MIDE[R.g][0](d[0]) : 'se fue', nota: `+${v}, lleva ${t.find(x => x[0] === u)?.[1] ?? 0}${d?.[2] ? '. ¡Ampay! Se salió y volvió' : ''}`, dib: d?.[3] ? lien(camino(deTrazo(d[3]))) : '' }; }))}
    <p class="pena">${colas.length === 1 ? `Va último ${colas[0] === S.yo.u ? 'tú mismo' : esc(quien(colas[0]).n)}` : 'Empate en el último puesto'}: <b>${esc(pq.c)}</b></p><button class="grande" id="ir">Seguir</button></div>`, { clase: 'pagina' });
  $('#ir', m).onclick = () => vistaGrupo(); fiesta(m, prim.length < l.length && prim.includes(S.yo.u), !prim.includes(S.yo.u) && igual(S.yo.u, l.at(-1)));
}
function finPique(pq) {
  const t = tabla(pq), u = coleros(pq)[0], igual = (a, b) => a[1] === b[1];
  const m = ver(`<div class="fin"><h1>${u === S.yo.u ? 'Te toca pagar' : `Paga ${esc(quien(u).n)}`}</h1><p class="pena"><b>${esc(pq.c)}</b></p>${podio(t.slice(0, 8).map((x, i) => ({ u: x[0], yo: x[0] === S.yo.u, p: puesto(t, i, igual), cola: x[0] === u, t: x[1] })))}<p class="nota">${pq.rs.length === 1 ? 'Un juego' : `${pq.rs.length} juegos`}. Queda apuntado en el marcador del grupo.</p><button class="grande" id="ir">Otro pique</button></div>`, { clase: 'pagina' });
  $('#ir', m).onclick = listaGrupo; fiesta(m, t[0][0] === S.yo.u, u === S.yo.u);
}
function marcadorGrupo(quieta) {
  const g = G(), pq = g.pq, abierto = pq && !cerrado(pq), t = tabla(pq), igual = (a, b) => a[1] === b[1], deben = g.hist.filter(h => !h.pag);
  const m = ver(`<h1 class="titulo">Marcador del grupo</h1>${abierto && t.length ? `<p class="enjuego caja">Pique en curso. El último: <b>${esc(pq.c)}</b></p>${podio(t.slice(0, 8).map((x, i) => ({ u: x[0], yo: x[0] === S.yo.u, p: puesto(t, i, igual), cola: x[1] === t.at(-1)[1], t: x[1] })))}` : '<p>No hay pique en curso.</p>'}<h2>Deudas</h2>${deben.length ? `<ul class="deudas">${deben.map(h => `<li><span><b>${h.u === S.yo.u ? 'Tú' : esc(quien(h.u).n)}</b>${esc(h.c)}</span><button data-p="${h.id}">${h.u === S.yo.u ? 'Ya pagué' : 'Ya pagó'}</button></li>`).join('')}</ul>` : '<p>Nadie debe nada. Qué raro.</p>'}<button class="enlace" id="irme">Borrar este grupo de mi celular</button>`, { nav: 'marcador', clase: 'pagina' + (quieta === true ? ' quieta' : '') });
  $$('[data-p]', m).forEach(b => b.onclick = () => { g.hist.find(h => h.id === b.dataset.p).pag = 1; mueve(); marcadorGrupo(true); });
  $('#irme', m).onclick = e => { if (!e.target.dataset.si) { e.target.dataset.si = 1; e.target.textContent = '¿Seguro? Toca otra vez y se borra'; return; } const c = S.gr; dejaGrupo(); delete S.grupos[c]; guarda(); vistaSala(); };
}
// La tarjeta de cada grupo en «Salas».
const nombreGrupo = g => Object.values(g.gente).slice(0, 5).map(x => x.n);
function comoVaGrupo(g) { if (g.cod === S.gr && grupo?.presentes().length) return ['Están adentro', 1]; if (loEspera(g.cod)) return ['Hay alguien adentro', 1]; const d = g.hist.filter(h => !h.pag); return [g.pq && !cerrado(g.pq) ? 'Pique en curso' : d.some(h => h.u === S.yo?.u) ? 'Debes algo' : Object.keys(g.gente).length ? 'Sin pique en curso' : 'Falta que alguien entre']; }
const grupos = () => Object.values(S.grupos).sort((a, b) => (b.cod === S.gr) - (a.cod === S.gr) || b.ts - a.ts);
const tarjetaGrupo = g => { const n = nombreGrupo(g), [t, vivo] = comoVaGrupo(g), c = Object.values(g.gente).slice(0, 3); return `<li class="grupal"><button data-gr="${g.cod}"><div>${c.length ? c.map(x => mascara(x.m)).join('') : '<i>?</i>'}</div><span><b>${n.length ? esc(enLista(n)) : 'Grupo nuevo'}</b><small class="${vivo ? 'conectado' : ''}">${t}</small></span></button></li>`; };
