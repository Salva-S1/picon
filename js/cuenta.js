// El usuario: un nombre y una clave de 4 números. Con eso se entra desde cualquier celular y vuelve todo.
// El celular sigue siendo lo primero (se puede jugar aunque se caiga esto); en Supabase queda una copia que se junta con la de cada celular.
// Lo del servidor está en servidor/cuentas.sql. La clave no se guarda en el celular: queda una llave propia de ese celular (S.cta.k).
const NUBE = 'https://obieccorpeijszdqwgwh.supabase.co/rest/v1/rpc/picon_';
async function nube(f, datos, alSalir) {
  const cuerpo = JSON.stringify(Object.fromEntries(Object.entries(datos).map(([k, v]) => ['p_' + k, v]))); if (alSalir && cuerpo.length > 60000) alSalir = false; // lo que se manda al cerrar tiene tope
  const r = await fetch(NUBE + f, { method: 'POST', headers: { apikey: VIVO.clave, 'Content-Type': 'application/json' }, body: cuerpo, keepalive: !!alSalir, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw Error('nube ' + r.status); return r.json();
}
const paraEntrar = n => String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 20); // «José» y «jose» son el mismo
const claveVale = k => /^\d{4}$/.test(k);
const enBlanco = () => ({ v: 3, yo: null, duelos: {}, riv: {}, piques: {}, sala: null, salas: {}, grupos: {} });
const jugados = riv => Object.values(riv || {}).reduce((t, r) => t + (r.g || 0) + (r.p || 0) + (r.e || 0), 0);

// --- Qué se guarda y cómo se junta ------------------------------------------------------
// Las partidas a medias se quedan en su celular; lo demás va todo.
const soloSala = s => s ? { cod: s.cod, con: s.con, ts: s.ts, n: s.n } : null;
function paraNube() {
  const d = Object.values(S.duelos).filter(x => x.est === 'hecho').sort((a, b) => b.ts - a.ts).slice(0, 20);
  return copiaDe({ v: S.v, yo: S.yo, yots: S.yots || 0, riv: S.riv, piques: S.piques, duelos: Object.fromEntries(d.map(x => [x.P.id, { ...x, t: [] }])), sala: soloSala(S.sala), salas: Object.fromEntries(Object.values(S.salas).map(s => [s.cod, soloSala(s)])), grupos: S.grupos, gr: S.gr || null, conPreg: S.conPreg || null, admin: S.admin || null, pvistas: S.pvistas || [], pcuando: S.pcuando || {} });
}
let firmaYo; const ponYo = (yo, ts) => { S.yo = yo; S.yots = ts || 0; firmaYo = JSON.stringify(yo); };
// Lo de la nube y lo de este celular: las cuentas solo suben, así que se queda la más alta de cada una y nada se suma dos veces.
function juntaNube(R) {
  if (!R || typeof R !== 'object') return; const max = (a, b) => Math.max(a || 0, b || 0);
  if (R.yo && (!S.yo || (R.yots || 0) > (S.yots || 0))) ponYo(R.yo, R.yots);
  Object.entries(R.riv || {}).forEach(([u, r]) => { const y = S.riv[u]; S.riv[u] = y ? { ...((r.ts || 0) > (y.ts || 0) ? r : y), g: max(r.g, y.g), p: max(r.p, y.p), e: max(r.e, y.e), ts: max(r.ts, y.ts) } : r; });
  if (S.yo) delete S.riv[S.yo.u];
  Object.entries(R.piques || {}).forEach(([k, q]) => { const y = S.piques[k]; if (!y) S.piques[k] = q; else { y.pts = [max(y.pts[0], q.pts[0]), max(y.pts[1], q.pts[1])]; y.fin ||= q.fin; y.pag ||= q.pag; } });
  Object.entries(R.duelos || {}).forEach(([k, d]) => { if (S.duelos[k]?.est !== 'hecho') S.duelos[k] = d; });
  const libre = !S.sala && !S.gr; if (libre && R.gr && R.grupos?.[R.gr]) S.gr = R.gr; else if (libre && R.sala) S.sala = R.sala;
  [R.sala, ...Object.values(R.salas || {})].forEach(s => { if (s && s.cod !== S.sala?.cod && !S.salas[s.cod]) S.salas[s.cod] = s; });
  Object.entries(R.grupos || {}).forEach(([c, g]) => { if (S.grupos[c]) mezcla(S.grupos[c], g); else S.grupos[c] = g; });
  if (typeof S.conPreg !== 'string' && R.conPreg) S.conPreg = R.conPreg; if (!S.admin && R.admin) S.admin = R.admin; S.pvistas = [...new Set([...(R.pvistas || []), ...(S.pvistas || [])])];
  S.pcuando ??= {}; Object.entries(R.pcuando || {}).forEach(([i, ts]) => { S.pcuando[i] = max(S.pcuando[i], ts); });
}
// Lo que los demás tienen anotado de mí. Ellos lo ven al revés. Así vuelve un puntaje aunque el otro no esté conectado.
const abiertaCon = u => [S.sala, ...Object.values(S.salas)].some(s => s?.con === u && s.P && S.duelos[s.P.id]?.est !== 'hecho');
function juntaOtros(l) {
  if (S.yo && Array.isArray(l)) l.forEach(o => {
    const q = gente([[o?.yo?.u, o?.yo?.n, o?.yo?.m]])[0], r = o?.r; if (!q || !r || q.u === S.yo.u) return; const ts = Math.min(Date.now(), +r.ts || 0), y = S.riv[q.u] ??= { g: 0, p: 0, e: 0, ts }, a = abiertaCon(q.u);
    y.n = q.n; y.m = q.m; if (/^[a-z0-9]{10}$/.test(r.cod) && (!y.cod || ts > y.ts && S.sala?.con !== q.u)) y.cod = r.cod; y.ts = Math.max(y.ts, ts);
    if (enteros([r.g, r.p, r.e], 3, 0, 9999) && !a) { y.g = Math.max(y.g, r.p); y.p = Math.max(y.p, r.g); y.e = Math.max(y.e, r.e); }
    juntaPiques(q.u, o.q, a, 60);
  });
}

// --- Subir y bajar -------------------------------------------------------------------------
let subiendo = false, turnoSube, ultimoSubido = '', bajo = 0, intentos = 0;
const anota = () => { if (!S.prueba) try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { /* sin memoria */ } };
// guarda() llama acá cada vez que algo cambia; se sube junto, un momento después.
function porSubir() { if (!S.cta) return; S.cta.sucio = 1; clearTimeout(turnoSube); turnoSube = setTimeout(sube, 1500); }
async function sube(alSalir) {
  const c = S.cta; if (!c?.sucio || subiendo) return; subiendo = true; clearTimeout(turnoSube); let otra = 0;
  try {
    const d = paraNube(), t = JSON.stringify(d);
    if (t !== ultimoSubido) {
      const r = await nube('guarda', { nombre: c.n, llave: c.k, rev: c.rev, datos: d }, alSalir === true); if (S.cta !== c) return;
      if (r.error === 'llave') return pierdeCuenta();
      if (r.error === 'rev') { c.rev = r.rev; ultimoSubido = ''; juntaNube(r.datos); anota(); repinta(); otra = 200; return; } // otro celular guardó antes: se junta y se vuelve a subir
      if (r.error) throw Error(r.error);
      c.rev = r.rev; ultimoSubido = t; if (c.u !== d.yo?.u) { c.u = d.yo?.u; bajo = 0; setTimeout(baja, 0); } // cambió de usuario: hay que ver qué tienen anotado de este
    }
    intentos = 0; if (JSON.stringify(paraNube()) === ultimoSubido) delete c.sucio; else otra = 1500; anota();
  } catch { otra = Math.min(60000, 3000 * 2 ** intentos++); } finally { subiendo = false; if (otra && S.cta === c) { clearTimeout(turnoSube); turnoSube = setTimeout(sube, otra); } }
}
async function baja() {
  const c = S.cta; if (!c || Date.now() - bajo < 15000) return; bajo = Date.now();
  try {
    const r = await nube('lee', { nombre: c.n, llave: c.k, rev: c.rev }); if (S.cta !== c) return; if (r.error === 'llave') return pierdeCuenta(); if (r.error) return;
    const u = S.yo.u, antes = JSON.stringify(paraNube()); if (r.datos) { c.rev = r.rev; juntaNube(r.datos); } juntaOtros(r.otros); if (JSON.stringify(paraNube()) === antes) return anota();
    guarda(); if (S.yo.u !== u) { cierraSala(); cierraGrupo(); vistaSala(); } else repinta();
  } catch { bajo = 0; }
}
function repinta() { if (vista === 'marcador') marcador(true); else if (vista === 'salas') vistaSalas(true); else if (vista === 'sala' && !S.gr) vistaSala(true); else if (vista) pintaYo(); }
// Solo pasa si ya entró en muchos celulares: este se quedó sin llave y pide la clave de nuevo. Lo guardado acá no se toca.
function pierdeCuenta() { const v = S.cta?.v; S.cta = null; anota(); if (vista) cuenta(vistaSala, v); pista('Vuelve a poner tu clave', 4000); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sube(true); else baja(); });

// --- La pantalla: nombre y clave ----------------------------------------------------------
let sinClave = false; // dijo «Ahora no»: se le vuelve a pedir la próxima vez que abra
function cuenta(listo, puesto) {
  const viejo = S.yo && !S.cta, n0 = puesto ?? (viejo ? S.yo.n : ''), m = ver(`<section class="cartel">${ring(S.yo?.m ?? 0, S.yo?.m === 1 ? 0 : 1)}</section><section class="hoy"><h1>${viejo ? 'Ponle una clave' : 'Entra a Picón'}</h1><p>${viejo ? 'Con tu nombre y 4 números entras desde cualquier celular y no pierdes nada.' : '¿Primera vez? Invéntate una clave de 4 números. La próxima entras con lo mismo.'}</p>
    <form id="fc" novalidate><div><label for="nombre">Tu nombre</label><input id="nombre" name="username" maxlength="14" autocomplete="username" autocapitalize="words" spellcheck="false" value="${esc(n0)}"></div><div><label for="clave">Tu clave</label><input id="clave" name="password" type="password" inputmode="numeric" maxlength="4" placeholder="4 números" autocomplete="current-password"></div><p class="nota" id="mal" role="alert"></p><button class="grande" id="ok">${viejo ? 'Guardar' : 'Entrar'}</button></form>${viejo ? '<button class="enlace" id="luego">Ahora no</button>' : ''}</section>`, { clase: 'inicio' });
  $('#salir').hidden = true; const mal = t => { $('#mal', m).textContent = t; const b = $('#ok', m); b.disabled = false; b.textContent = viejo ? 'Guardar' : 'Entrar'; };
  if (viejo) $('#luego', m).onclick = () => { sinClave = true; listo(); };
  $('#fc', m).onsubmit = async e => {
    e.preventDefault(); const n = $('#nombre', m).value.trim(), k = $('#clave', m).value.trim(); if (!paraEntrar(n)) { mal('Pon tu nombre, pe.'); return $('#nombre', m).focus(); } if (!claveVale(k)) { mal('La clave son 4 números.'); return $('#clave', m).focus(); }
    const b = $('#ok', m); b.disabled = true; b.textContent = 'Un momento…'; $('#mal', m).textContent = ''; navigator.storage?.persist?.().catch(() => {}); const t = turno;
    try {
      const r = await nube('entra', { nombre: paraEntrar(n), clave: k }); if (t !== turno) return;
      if (r.error === 'no') return S.yo ? await creaCuenta(n, k, listo, mal) : perfil(async p => { ponYo(p, Date.now()); await creaCuenta(n, k, listo, x => { S.yo = null; cuenta(listo, n); $('#mal').textContent = x; }); }, null, { n, atras: () => cuenta(listo, n) });
      if (r.error === 'clave') return mal(`Ya hay un «${n}» y esa no es su clave. Si no eres tú, usa otro nombre.`);
      if (r.error === 'espera') return mal(`Muchos intentos. Prueba de nuevo en ${r.min === 1 ? 'un minuto' : `${r.min} minutos`}.`);
      if (r.error) throw Error(r.error); const x = entraCuenta(r, n); if (x) return mal(x); listo();
    } catch { if (t !== turno) return; mal('No hay señal. Prueba de nuevo.'); if (!viejo && !$('#sin', m)) { $('.hoy', m).insertAdjacentHTML('beforeend', '<button class="enlace" id="sin">Jugar sin clave por ahora</button>'); $('#sin', m).onclick = () => { sinClave = true; S.yo ? listo() : perfil(p => { ponYo(p, Date.now()); guarda(); listo(); }); }; } }
  };
}
async function creaCuenta(n, k, listo, mal) {
  let r; try { r = await nube('crea', { nombre: paraEntrar(n), clave: k, datos: paraNube() }); } catch { return mal('No hay señal. Prueba de nuevo.'); }
  if (r.error) return mal(r.error === 'existe' ? 'Ese nombre lo acaban de tomar. Usa otro.' : 'No se pudo guardar. Prueba con otro nombre.');
  S.cta = { n: paraEntrar(n), v: n, k: r.llave, rev: r.rev, u: S.yo.u }; bajo = Date.now(); juntaOtros(r.otros); guarda(); listo(); pista('Usuario creado', 2500);
}
// Entró bien. Si este celular estaba en blanco, se trae todo; si ya había algo suyo, se junta.
function entraCuenta(r, n) {
  const D = r.datos, mio = S.yo, preg = S.conPreg, admin = S.admin, mismo = mio && paraEntrar(mio.n) === paraEntrar(n); if (!D?.yo) return 'Ese usuario está vacío. Usa otro nombre.';
  if (mio && mio.u !== D.yo.u && jugados(S.riv)) {
    if (!mismo) return `Este celular es de ${mio.n}. Ponle clave a ese usuario primero y después cierra sesión.`;
    const manda = jugados(S.riv) > jugados(D.riv) ? [mio, S.yots] : [D.yo, D.yots]; juntaNube(D); ponYo(manda[0], Date.now()); delete S.riv[S.yo.u]; // la misma persona con dos usuarios: queda el que más ha jugado
  } else if (mio && mio.u === D.yo.u) juntaNube(D);
  else { cierraSala(); cierraGrupo(); S = enBlanco(); juntaNube(D); if (mismo && !jugados(D.riv)) ponYo(mio, Date.now()); // la cuenta está sin estrenar: vale el usuario que eligió
    if (typeof preg === 'string') S.conPreg = preg; if (admin) S.admin = admin; }
  if (MASCARAS[S.yo.m]?.retirado || !mascaraVale(S.yo.m)) S.yo.m = libreDesde((S.yo.m | 0) + 1);
  S.cta = { n: paraEntrar(n), v: n, k: r.llave, rev: r.rev, u: D.yo.u }; bajo = Date.now(); ultimoSubido = ''; juntaOtros(r.otros); guarda(); if (S.yo.u !== D.yo.u) setTimeout(sube, 50); pista(`Hola, ${S.yo.n}`, 2500);
}
const conPerfil = fn => S.yo ? fn() : cuenta(fn);

// --- Mi usuario ---------------------------------------------------------------------------
function miUsuario() {
  const yo = S.yo, c = S.cta, m = ver(`<div class="reglas">${mascara(yo.m, 'gana', 'grande-m')}<h1>Eres ${esc(yo.n)}</h1><p>${c ? `En cualquier otro celular entras con el nombre <b>${esc(c.v)}</b> y tu clave de 4 números.` : 'Todavía no tienes clave. Pónsela y entras desde cualquier celular.'}</p>${c ? '' : '<button class="grande" id="pon">Ponerle clave</button>'}<button class="grande ${c ? '' : 'claro'}" id="cam">Cambiar nombre o personaje</button><div class="juntos">${c ? '<button class="enlace" id="cla">Cambiar clave</button>' : ''}<button class="enlace" id="no">${c ? 'Cerrar sesión' : `No soy ${esc(yo.n)}`}</button></div></div>`, { clase: 'pagina' });
  if (c) $('#cla', m).onclick = nuevaClave; else $('#pon', m).onclick = () => cuenta(vistaSala);
  $('#cam', m).onclick = () => perfil(p => { cambiaCara(p.m, p.n); vistaSala(); }, yo); $('#no', m).onclick = c ? cierraSesion : noSoy;
}
function nuevaClave() {
  const m = ver('<div class="reglas"><h1>Clave nueva</h1><p>Los celulares donde ya entraste siguen igual.</p><form id="fc" novalidate><div><label for="clave">4 números</label><input id="clave" type="password" inputmode="numeric" maxlength="4" autocomplete="new-password"></div><p class="nota" id="mal" role="alert"></p><button class="grande" id="ok">Guardar</button></form></div>', { clase: 'pagina' });
  $('#fc', m).onsubmit = async e => { e.preventDefault(); const k = $('#clave', m).value.trim(), t = turno; if (!claveVale(k)) return $('#mal', m).textContent = 'La clave son 4 números.'; $('#ok', m).disabled = true; try { const r = await nube('cambia_clave', { nombre: S.cta.n, llave: S.cta.k, clave: k }); if (r.error) throw Error(r.error); if (t === turno) miUsuario(); pista('Clave cambiada', 2500); } catch { if (t !== turno) return; $('#mal', m).textContent = 'No se pudo. Prueba de nuevo.'; $('#ok', m).disabled = false; } }; $('#clave', m).focus();
}
async function cierraSesion() {
  const b = $('#no'); if (b) { b.disabled = true; b.textContent = 'Guardando…'; } for (let i = 0; S.cta?.sucio && i < 4; i++) { await sube(); if (S.cta?.sucio) await espera(500); }
  if (S.cta?.sucio) { miUsuario(); return pista('No hay señal: falta guardar algo', 3500); }
  cierraSala(); cierraGrupo(); S = enBlanco(); firmaYo = 'null'; ultimoSubido = ''; anota(); cuenta(vistaSala);
}
