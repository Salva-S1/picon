// La aplicación: pantallas, turnos, marcador y deudas. Todo se guarda solo en el móvil de cada uno.
const BASE = 'https://salva-s1.github.io/picon/';
const CASA = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.hostname.endsWith('github.io');
const DIRECCION = location.hostname.endsWith('github.io') ? BASE : location.origin + location.pathname;

// Reglas: ningún castigo obliga a levantarse ni da vergüenza ajena (nada de cantar, acentos o imitar).
// Todos empiezan con lo que hace el que pierde, para que calcen con «El que pierde: …» y «Le toca a Ana: …».
const CASTIGOS = [
  'Paga el próximo delivery', 'Invita el pollo a la brasa',
  'Se aguanta la película que elija el otro, sin quejarse', 'Le da la razón en la próxima pelea por tonterías',
  'Debe un favor, y se cobra cuando sea', 'Muestra su última captura de pantalla',
  'No se queja de nada hasta mañana', 'No elige serie en una semana',
  'Responde una pregunta con la firme, sin floro', 'Deja que el otro le ponga el fondo de pantalla por 24 horas',
  'Invita un antojo de hasta S/ 20', 'Regala el último bocado la próxima vez que coman juntos',
  'Reconoce por escrito que perdió', 'Le deja la música al otro en la próxima llamada',
  'Muestra la canción que más escuchó este mes', 'Cuenta algo que todavía no le contó',
  'Se queda con la chapa que le ponga el otro en el chat, un día', 'Invita el chifa la próxima vez que se vean',
  'Come lo que elija el otro en el próximo pedido', 'Pasa el último meme que guardó, sea cual sea',
  'Juega lo que diga el otro toda la semana', 'No usa emojis en 24 horas',
  'Escribe primero todos los días por una semana', 'Invita la próxima salchipapa',
];

const CLAVE = 'pique1';
let S = { yo: null, duelos: {}, riv: {}, int: {} };
try { S = { ...S, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { /* sin memoria: se juega igual */ }
const guarda = () => {
  const ids = Object.keys(S.duelos).sort((a, b) => S.duelos[b].ts - S.duelos[a].ts);
  ids.slice(60).forEach(i => { if (S.duelos[i].pagada !== false) delete S.duelos[i]; });
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { /* idem */ }
};

const hoy = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
// Un juego por día: 14 días sin repetir, alternando habilidad y malicia. El ciclo empezó el 27/12/2026.
const CICLO = ['ojo', 'penal', 'reloj', 'mentira', 'ya', 'ykp', 'copia', 'naval', 'globo', 'minas', 'tinta', 'torres', 'memo', 'palabra'];
const diaN = d => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 27)) / 864e5);
const juegoDe = (d = new Date()) => JUEGO[CICLO[((diaN(d) % 14) + 14) % 14]];
const necesita = P => JUEGO[P.g].tipo === 'duelo' ? 2 : 3;
const copiaDe = o => JSON.parse(JSON.stringify(o));

// --- Comprobar lo que llega en un enlace ------------------------------------
function comprueba(P) {
  const J = JUEGO[P.g], persona = p => p && /^[\w:-]{4,24}$/.test(p.u) && typeof p.n === 'string' && Number.isInteger(p.m) && p.m >= 0 && p.m < MASCARAS.length;
  if (!J || !Array.isArray(P.d) || P.d.length < 1 || P.d.length > (J.tipo === 'duelo' ? 2 : 3) || !Array.isArray(P.p) || !persona(P.p[0]) || (P.p[1] && !persona(P.p[1])) || (P.d.length > 1 && !P.p[1])) throw Error('datos');
  if (J.tipo === 'duelo' ? !P.d.every(J.vale) : !(J.valeTrampa(P.d[0]) && (!P.d[1] || (J.valeJugada(P.d[1].j) && J.valeTrampa(P.d[1].t))) && (!P.d[2] || J.valeJugada(P.d[2])))) throw Error('jugada');
  if (!/^[a-z0-9]{8}$/.test(P.id)) throw Error('id');
  delete P.v; delete P.vivo; // lo del modo en vivo nunca llega por un link normal
  P.p.forEach(p => { if (p) p.n = p.n.slice(0, 14); });
  P.c = String(P.c || '').slice(0, 90); P.x = String(P.x || '').slice(0, 60); P.s = String(P.s).slice(0, 20);
  P.i = [0, 1].map(k => lim(Math.trunc(+P.i?.[k]) || 0, 0, 99));
  P.k = Array.isArray(P.k) ? [0, 1, 2].map(k => lim(Math.trunc(+P.k[k]) || 0, 0, 9999)) : null;
  return P;
}
function resultado(P, t) {
  if (P.v) return { ...P.v, ver: x => x, detalle: P.v.det.map(([a, x, b, g]) => fila(esc(a), esc(x), esc(b), g)).join('') };
  const c = JUEGO[P.g].cuenta(P, t); let [a, b] = c.pts;
  if (a === b && c.desempate) [a, b] = c.desempate;
  c.gana = a === b ? -1 : (a > b) !== !!c.menos ? 0 : 1; c.ver ??= x => x;
  return c;
}

// --- Pantallas ----------------------------------------------------------------
let vista = ''; // la pestaña que se está viendo, si es una
let turno = 0; // cambia con cada pantalla: así un juego abandonado no puede volver a aparecer
function ver(html, { nav = '', clase = '' } = {}) {
  turno++; vista = nav; alAvanzar = null; $('#vs').hidden = true;
  const m = $('main'); m.className = clase; m.innerHTML = html; m.scrollTop = 0;
  const deudas = Object.values(S.duelos).filter(d => d.pagada === false).length;
  $('nav').hidden = !nav;
  $$('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === nav ? 'page' : 'false'));
  $('#deudas').textContent = deudas || ''; $('#salir').hidden = !!nav;
  return m;
}
const rivalPrincipal = () => Object.entries(S.riv).sort((a, b) => b[1].ts - a[1].ts)[0]?.[1];
const pendiente = () => Object.values(S.duelos).filter(d => d.est === 'enviado').sort((a, b) => b.ts - a.ts)[0];

function inicio(quieta) {
  const J = juegoDe(), man = new Date(); man.setDate(man.getDate() + 1);
  const r = rivalPrincipal(), yo = S.yo, p = pendiente(), hecho = Object.values(S.duelos).some(d => d.P.s === 'd' + hoy() && d.P.g === J.id);
  const m = ver(`<section class="cartel">${ring(yo?.m ?? 0, r?.m ?? (yo?.m === 1 ? 0 : 1))}
      ${r ? `<p class="tanteo"><span>${esc(yo.n)}</span><b>${r.g}</b><i>a</i><b>${r.p}</b><span>${esc(r.n)}<small class="conectado" hidden>conectado</small></span></p>` : ''}</section>
    <section class="hoy"><p class="cuando">El reto del ${DIAS[new Date().getDay()]}</p><h1>${J.nom}</h1><p>${J.lema}</p>
      <button class="grande" id="ir">${hecho ? 'Jugar otro' : 'Jugar'}</button>${CASA && salaFresca() ? '<button class="grande claro" id="vuelve">Volver a la sala</button>' : ''}
      ${p ? `<button class="enlace" id="otra">${p.P.p[1] ? esc(p.P.p[1].n) : 'Tu rival'} todavía no juega ${JUEGO[p.P.g].nom}. Mandar otra vez</button>` : `<p class="nota">Mañana toca ${juegoDe(man).nom}.</p>`}</section>`, { nav: 'inicio', clase: 'inicio' + (quieta === true ? ' quieta' : '') });
  peleaEnPortada(m); vincula(); if (quieta === true) $$('.tanteo b', m).forEach(salta);
  if ($('#vuelve', m)) $('#vuelve', m).onclick = vuelveSala;
  $('#ir', m).onclick = () => hecho ? lista() : modo(J.id, 'd' + hoy());
  if (p) $('#otra', m).onclick = () => enviar(p.P, p.t, p.rol);
}
const rejilla = t => `<h1 class="titulo">${t}</h1><div class="lista">${[['De malicia', true], ['De habilidad', false]].map(([t, si]) => `<div><h2>${t}</h2>${JUEGOS.filter(j => DE_MALICIA.includes(j.id) === si).map(j => `<button data-g="${j.id}"><svg viewBox="0 0 64 64" aria-hidden="true">${j.icono}</svg><b>${j.nom}</b></button>`).join('')}</div>`).join('')}</div>`;
function lista() {
  const m = ver(rejilla('¿A qué jugamos?'), { nav: 'lista', clase: 'pagina' }); vincula();
  $$('[data-g]', m).forEach(b => b.onclick = () => modo(b.dataset.g, nuevoId()));
}
// ¿Están los dos ahorita? Entonces juegan a la vez. Si no, por turnos con links.
function modo(g, s) {
  if (!CASA) return reta(g, s);
  const J = JUEGO[g], m = ver(`<div class="reglas"><svg viewBox="0 0 64 64" aria-hidden="true">${J.icono}</svg><h1>${J.nom}</h1><p>${J.lema}</p><div class="modos"><button id="vivo"><b>Los dos a la vez</b>Le mandas el link y juegan al mismo tiempo. El resultado les sale a los dos.</button><button id="turnos"><b>Por turnos</b>Si ahorita no puede. Juegas tú y el otro juega cuando quiera.</button></div></div>`, { clase: 'pagina' });
  $('#vivo', m).onclick = () => abreVivo(g, s); $('#turnos', m).onclick = () => reta(g, s);
}
function marcador(quieta) {
  const rs = Object.values(S.riv).sort((a, b) => b.ts - a.ts), ds = Object.values(S.duelos).filter(d => d.est === 'hecho').sort((a, b) => b.ts - a.ts);
  const deben = ds.filter(d => d.pagada === false), yo = S.yo;
  const quien = d => d.gana === d.rol ? esc(d.P.p[1 - d.rol].n) : 'Tú';
  const m = ver(!rs.length ? `<div class="vacio">${mascara(2, 'pierde', 'grande-m')}<h1>Todavía nadie se picó</h1><p>Cuando terminen su primer reto, acá van a ver quién va ganando y quién debe qué.</p><button class="grande" id="ir">Ver los juegos</button></div>`
    : `<h1 class="titulo">Marcador</h1>${rs.slice(0, 3).map(r => `<div class="versus">${mascara(yo.m, r.g >= r.p ? 'gana' : 'pierde', 'media')}<p><b>${r.g}</b><span>a</span><b>${r.p}</b></p>${mascara(r.m, r.p >= r.g ? 'gana' : 'pierde', 'media')}<span>${esc(yo.n)}</span><small>${r.e ? `${r.e} ${r.e === 1 ? 'empate' : 'empates'}` : ''}<em class="conectado" ${r === S.riv[rivalDeLejos()] ? '' : 'data-no'} hidden>en vivo</em></small><span>${esc(r.n)}</span></div>`).join('')}
      <h2>Deudas</h2>${deben.length ? `<ul class="deudas">${deben.map(d => `<li><span><b>${quien(d)}</b>${esc(d.P.c)}</span><button data-p="${d.P.id}">${d.gana === d.rol ? 'Ya pagó' : 'Ya pagué'}</button></li>`).join('')}</ul>` : '<p>Nadie debe nada. Qué raro.</p>'}
      <h2>Últimos retos</h2><ul class="ultimos">${ds.slice(0, 6).map(d => `<li><button data-d="${d.P.id}"><span>${JUEGO[d.P.g].nom}</span><b>${d.gana < 0 ? 'Empate' : d.gana === d.rol ? 'Ganaste' : 'Perdiste'}</b></button></li>`).join('')}</ul>`, { nav: 'marcador', clase: 'pagina' + (quieta === true ? ' quieta' : '') });
  vincula(); if (quieta === true) $$('.versus b', m).forEach(salta);
  if (!rs.length) return $('#ir', m).onclick = lista;
  $$('[data-p]', m).forEach(b => b.onclick = () => { S.duelos[b.dataset.p].pagada = true; guarda(); mandaEstado(); b.disabled = true; b.closest('li').classList.add('pagada'); vibra(40); setTimeout(() => vista === 'marcador' && marcador(true), QUIETO.matches ? 0 : 900); });
  $$('[data-d]', m).forEach(b => b.onclick = () => { const d = S.duelos[b.dataset.d]; final(d.P, d.t, d.rol, false); });
}
function perfil(listo, { otro = false, ocupada = -1, def = null } = {}) {
  let sel = def?.m ?? (ocupada === 0 ? 1 : 0);
  const m = ver(`<h1 class="titulo">${otro ? '¿Y ahora quién juega?' : 'Elige tu máscara'}</h1><div class="mascaras" role="group" aria-label="Máscaras">${MASCARAS.map((x, i) => `<button data-m="${i}" ${i === ocupada ? 'disabled' : ''}>${mascara(i)}<span>${x.n}</span></button>`).join('')}</div>
    <label for="nombre">Tu nombre o chapa</label><input id="nombre" maxlength="14" autocomplete="off" value="${esc(def?.n)}"><button class="grande" id="ok">Listo, vamos</button>`, { clase: 'pagina' });
  const pinta = () => $$('[data-m]', m).forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === sel)); pinta();
  $$('[data-m]', m).forEach(b => b.onclick = () => { sel = +b.dataset.m; pinta(); });
  $('#ok', m).onclick = () => { const n = $('#nombre', m).value.trim(); if (!n) { $('#nombre', m).focus(); return $('#nombre', m).placeholder = 'Pon tu nombre, pe'; } listo({ u: otro ? 'mesa:' + n.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) + 'xxxx'.slice(Math.min(4, n.length)) : S.yo?.u || nuevoId(10), n, m: sel }); };
}
const conPerfil = fn => S.yo ? fn() : perfil(p => { S.yo = p; guarda(); fn(); });

// --- Un pique ------------------------------------------------------------------
const reta = (g, s) => conPerfil(() => pierna({ id: nuevoId(), g, s, p: [S.yo, null], d: [], i: [0, 0] }, [], 0, false));

// Juega la parte que toca. «mesa» = los dos en el mismo móvil.
function pierna(P, t, rol, mesa) {
  const J = JUEGO[P.g], n = P.d.length, rival = P.p[1 - rol];
  const m = ver(`<div class="reglas"><svg viewBox="0 0 64 64" aria-hidden="true">${J.icono}</svg><h1>${J.nom}</h1><ol>${J.reglas.map(x => `<li>${x}</li>`).join('')}</ol><button class="grande" id="ya">${J.tipo === 'trampa' && !n ? 'Armar la trampa' : 'Empezar'}</button><p class="nota">Si te sales y repites, la app te ampaya.</p></div>`, { clase: 'pagina' });
  $('#ya', m).onclick = () => {
    const clave = n ? P.id + n : P.s + P.g; S.int[clave] = (S.int[clave] || 0) + 1; guarda();
    P.i[rol] = Math.max(P.i[rol], Math.min(99, S.int[clave] - 1));
    const lona = () => { const c = ver('<div class="juego"></div>', { clase: 'jugando' }); return $('.juego', c); };
    const sigue = (dato, trazo) => { P.d.push(dato); if (trazo != null) t[rol] = trazo; despues(P, t, rol, mesa); };
    let el = lona(), yo = turno; const si = fn => (...a) => { if (turno === yo) fn(...a); };
    if (J.tipo === 'duelo') return J.hacer(el, azar(P.s + P.g), si(sigue));
    const pon = (luego) => { el = lona(); yo = turno; J.preparar(el, azar(P.s + P.g + rol + P.id), si(luego)); };
    if (n === 0) return pon(sigue);
    J.responder(el, n === 1 ? P.d[0] : P.d[1].t, azar(P.id + n), si(j => {
      if (n === 2) return sigue(j);
      const c = ver(`<div class="reglas">${mascara(rival.m, 'normal', 'grande-m')}<h1>Ahora tu venganza</h1><p>Ármale su trampa a ${esc(rival.n)}.</p><button class="grande" id="v">Armar la trampa</button></div>`, { clase: 'pagina' });
      $('#v', c).onclick = () => pon(t2 => sigue({ j, t: t2 }));
    }), rival);
  };
}
function despues(P, t, rol, mesa) {
  if (P.d.length === 1) return castigo(P, t);
  if (P.d.length === necesita(P)) return final(P, t, mesa ? 0 : rol, true, mesa);
  if (mesa) return pasa(P, t, 0);
  enviar(P, t, rol);
}
function castigo(P, t) {
  let r = azar(nuevoId()), cuatro = r.baraja(CASTIGOS).slice(0, 4), sel = 0;
  const m = ver(`<div class="cab"><h1 class="titulo">El que pierde…</h1><button class="enlace" id="mas">Dame otros</button></div><div class="castigos" id="cs"></div>
    <label for="propio">O pon el tuyo</label><input id="propio" maxlength="90" autocomplete="off"><label for="pulla">Mensaje para tu rival (si quieres)</label><input id="pulla" maxlength="60" autocomplete="off" placeholder="Anda pensando tu excusa"><button class="grande" id="ok">Listo</button>`, { clase: 'pagina' });
  const pinta = () => { $('#cs', m).innerHTML = cuatro.map((c, i) => `<button data-c="${i}" aria-pressed="${i === sel && !$('#propio', m).value.trim()}">${c}</button>`).join(''); $$('[data-c]', m).forEach(b => b.onclick = () => { sel = +b.dataset.c; $('#propio', m).value = ''; pinta(); }); };
  pinta(); $('#propio', m).oninput = pinta;
  $('#mas', m).onclick = () => { cuatro = r.baraja(CASTIGOS.filter(c => !cuatro.includes(c))).slice(0, 4); sel = 0; pinta(); $$('.castigos button', m).forEach((b, i) => anima(b, [{ rotate: 'x 90deg', opacity: 0 }, { rotate: 'x 0deg', opacity: 1 }], { duration: 260, delay: i * 60, fill: 'backwards' })); };
  $('#ok', m).onclick = () => { P.c = $('#propio', m).value.trim() || cuatro[sel]; P.x = $('#pulla', m).value.trim(); P.vivo ? abreSala(P) : enviar(P, t, 0); };
}
const enlace = (P, t, rol) => DIRECCION + '#' + empaqueta({ ...P, trazo: t?.[rol] || '' });
async function copia(b, todo, url) { try { await navigator.clipboard.writeText(todo); b.textContent = 'Copiado'; } catch { b.insertAdjacentHTML('afterend', `<input readonly aria-label="Link" value="${esc(url)}">`); b.nextSibling.select(); } }
function enviar(P, t, rol) {
  const primera = P.d.length === 1, fin = P.d.length === necesita(P), J = JUEGO[P.g], r = P.p[1 - rol];
  if (!fin) { S.duelos[P.id] = { P: copiaDe(P), t, rol, est: 'enviado', ts: Date.now() }; guarda(); }
  const url = enlace(P, t, rol), txt = primera ? `🥊 Habla, te reto a «${J.nom}». El que pierde: ${P.c}.` : fin ? `🥊 Ya salió quién ganó en «${J.nom}». Míralo tú:` : `🥊 Ya jugué tu trampa y te dejé otra. Te toca:`;
  const m = ver(`<div class="reglas">${mascara(P.p[rol].m, 'gana', 'grande-m')}<h1>${primera ? 'Reto listo' : fin ? 'Que se entere' : 'Trampa lista'}</h1>
    <p>${primera ? 'Mándaselo al toque. Hasta que juegue, nadie sabe quién ganó.' : fin ? `${esc(r.n)} todavía no ve el resultado.` : `Falta que juegue ${esc(r.n)}.`}</p>
    ${CASA ? `<a class="grande" id="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt + '\n' + url)}">Mandar por WhatsApp</a><button class="grande claro" id="cop">Copiar el link</button>` : ''}
    ${primera ? `<button class="${CASA ? 'enlace' : 'grande'}" id="mesa">${CASA ? 'Estamos juntos: jugar en este celular' : 'Pasar el celular y jugar'}</button>` : ''}${CASA ? '' : '<p class="nota">Esta es una prueba en un solo celular. Para mandarlo por WhatsApp falta publicarla.</p>'}</div>`, { clase: 'pagina' });
  if (CASA) $('#cop', m).onclick = e => copia(e.target, txt + '\n' + url, url);
  if (primera) $('#mesa', m).onclick = () => perfil(o => { P.p[1] = o; pasa(P, t, 1); }, { otro: true, ocupada: P.p[0].m, def: Object.entries(S.riv).filter(([u, x]) => u.startsWith('mesa:') && x.m !== P.p[0].m).map(x => x[1])[0] });
}
function pasa(P, t, rol) {
  const q = P.p[rol], m = ver(`<div class="reglas">${mascara(q.m, 'normal', 'grande-m')}<h1>Le toca a ${esc(q.n)}</h1><p>Pásale el celular y no sapees.</p><button class="grande" id="ok">Ya lo tengo</button></div>`, { clase: 'pagina' });
  $('#ok', m).onclick = () => pierna(P, t, rol, true);
}
function reto(P, t) {
  const J = JUEGO[P.g], q = P.p[0];
  const m = ver(`<div class="reglas">${mascara(q.m, 'normal', 'grande-m')}<p>${esc(q.n)} te reta a</p><h1>${J.nom}</h1>${P.x ? `<div class="bocadillo">${esc(P.x)}</div>` : ''}<p class="pena">El que pierde: <b>${esc(P.c)}</b></p><button class="grande" id="ok">Ya, vamos</button></div>`, { clase: 'pagina' });
  $('#ok', m).onclick = () => S.yo ? va() : perfil(p => { S.yo = p; guarda(); va(); }, { ocupada: q.m });
  const va = () => { P.p[1] = S.yo; pierna(P, t, 1, false); };
}
function registra(P, t, rol, c) {
  if (S.duelos[P.id]?.est === 'hecho') return false;
  const o = P.p[1 - rol], r = S.riv[o.u] || { g: 0, p: 0, e: 0 };
  if (c.gana < 0) r.e++; else if (c.gana === rol) r.g++; else r.p++;
  // El enlace trae el marcador del otro móvil: si a este le faltan piques, se pone al día.
  if (P.k) { r.g = Math.max(r.g, P.k[rol]); r.p = Math.max(r.p, P.k[1 - rol]); r.e = Math.max(r.e, P.k[2]); }
  S.riv[o.u] = { ...r, n: o.n, m: o.m, ts: Date.now() };
  P.k = rol ? [r.p, r.g, r.e] : [r.g, r.p, r.e];
  S.duelos[P.id] = { P: copiaDe(P), t, rol, est: 'hecho', gana: c.gana, pagada: c.gana < 0 ? null : false, ts: Date.now() };
  guarda(); mandaEstado(); return true;
}
function final(P, t, rol, avisar, mesa) {
  const c = resultado(P, t), J = JUEGO[P.g], g = c.gana, [a, b] = P.p, mio = rol >= 0;
  const nuevo = mio ? registra(P, t, rol, c) : true; // la fiesta es solo la primera vez que se ve
  const chiv = P.i.map((n, k) => n ? `${esc(P.p[k].n)} lo repitió ${n === 1 ? 'una vez' : n + ' veces'}.` : '').filter(Boolean).join(' ');
  const m = ver(`<div class="fin"><div class="esquinas"><div class="${g < 0 ? '' : g ? 'cayo' : 'gano'}">${mascara(a.m, g === 0 ? 'gana' : g === 1 ? 'pierde' : 'normal')}<span>${esc(a.n)}</span><b>${c.ver(c.pts[0])}</b></div><div class="${g < 0 ? '' : g ? 'gano' : 'cayo'}">${mascara(b.m, g === 1 ? 'gana' : g === 0 ? 'pierde' : 'normal')}<span>${esc(b.n)}</span><b>${c.ver(c.pts[1])}</b></div></div>
    <h1>${g < 0 ? 'Empate. Qué piña.' : `Ganó ${esc(P.p[g].n)}`}</h1><p class="nota">${c.uni} en ${J.nom}</p>
    ${g < 0 ? '' : `<p class="pena">Le toca a ${esc(P.p[1 - g].n)}: <b>${esc(P.c)}</b></p>`}<div class="detalle">${c.detalle}</div>${chiv ? `<p class="chivatazo">¡Ampay! ${chiv}</p>` : ''}
    <div class="dos">${avisar && !mesa && CASA ? '<button class="grande" id="av">Mandárselo</button>' : ''}<button class="grande ${avisar && !mesa && CASA ? 'claro' : ''}" id="rev">${g < 0 ? 'Desempatar' : 'Revancha'}</button></div></div>`, { clase: 'pagina' });
  if ($('#av', m)) $('#av', m).onclick = () => enviar(P, t, rol);
  $('#rev', m).onclick = lista; if (nuevo) celebra(m, P, g, rol);
}

// --- Abrir un enlace --------------------------------------------------------------
function abre(txt) {
  let P; try { P = desempaqueta(txt); if (P.vivo) return entraVivo(compruebaVivo(P)); P = comprueba(P); } catch { return aviso('Este link está malogrado', 'Capaz se cortó al copiarlo. Pide que te lo manden otra vez.'); }
  const n = P.d.length, yo = S.yo ? P.p.findIndex(p => p?.u === S.yo.u) : -1, g = S.duelos[P.id], t = g?.t ? [...g.t] : [], autor = (n - 1) % 2;
  if (P.trazo) t[autor] = P.trazo; delete P.trazo;
  if (g?.est === 'hecho') return final(g.P, t, g.rol, false);
  if (n === necesita(P)) return final(P, t, yo, false);
  if (g && g.P.d.length >= n) return enviar(g.P, g.t, g.rol);
  if (n === 1) return yo === 0 ? aviso('Este reto es tuyo', 'Mándaselo a tu rival, que le toca jugar.') : reto(P, t);
  if (yo !== 0) return aviso('Este turno no es tuyo', `Le toca a ${esc(P.p[0].n)}. Si eres tú, abre el link en el celular con el que mandaste el reto.`);
  const r = P.p[1], m = ver(`<div class="reglas">${mascara(r.m, 'gana', 'grande-m')}<h1>${esc(r.n)} se vengó</h1><p>Te dejó su trampa. Acá se decide todo.</p><button class="grande" id="ok">Con todo</button></div>`, { clase: 'pagina' });
  $('#ok', m).onclick = () => pierna(P, t, 0, false);
}
function aviso(a, b) { const m = ver(`<div class="reglas">${mascara(2, 'pierde', 'grande-m')}<h1>${a}</h1><p>${b}</p><button class="grande" id="ok">Volver al inicio</button></div>`, { clase: 'pagina' }); $('#ok', m).onclick = inicio; }
function arranca() {
  const h = location.hash.slice(1);
  if (h.includes('.')) { history.replaceState(null, '', location.pathname + location.search); cierraSala(false); abre(h); } else inicio();
}

$$('nav button').forEach(b => b.onclick = () => ({ inicio, lista, marcador })[b.dataset.v]());
$('#salir').onclick = $('#marca').onclick = () => { if (sala) { cierraSala(); delete S.sala; guarda(); } inicio(); };
addEventListener('hashchange', arranca);
arranca();
