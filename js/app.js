// La aplicación: entrar a la sala, elegir juego y castigo, resultado y marcador. Todo se guarda solo en el celular de cada uno.
const DIRECCION = location.origin + location.pathname.replace(/index\.html$/, '');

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
let S = { yo: null, duelos: {}, riv: {}, sala: null };
try { S = { ...S, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { /* sin memoria: se juega igual */ }
const guarda = () => {
  const ids = Object.keys(S.duelos).sort((a, b) => S.duelos[b].ts - S.duelos[a].ts);
  ids.slice(60).forEach(i => { if (S.duelos[i].pagada !== false) delete S.duelos[i]; });
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { /* idem */ }
};
// Los que ya jugaban antes de que existiera la sala caen solos en la misma, sin link: su código sale de los dos.
if (S.v !== 2) {
  S.v = 2; delete S.int; S.sala = null; Object.keys(S.duelos).forEach(i => { if (S.duelos[i].est !== 'hecho') delete S.duelos[i]; });
  const vale = u => /^[a-z0-9]{10}$/.test(u); if (S.yo && vale(S.yo.u)) Object.entries(S.riv).filter(([u]) => vale(u)).sort((a, b) => b[1].ts - a[1].ts).forEach(([u, r], i) => { r.cod = [S.yo.u, u].sort().map(x => x.slice(0, 5)).join(''); if (!i) S.sala = { cod: r.cod, con: u }; });
  if (S.yo) guarda();
}

const hoy = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
// Un juego por día: 22 días sin repetir. El ciclo empezó el 27/12/2026; los juegos nuevos se agregan siempre al final.
const CICLO = ['ojo', 'penal', 'reloj', 'mentira', 'ya', 'ykp', 'copia', 'naval', 'globo', 'minas', 'tinta', 'torres', 'memo', 'palabra',
  'combi', 'dudo', 'tacho', 'cuatro', 'cucas', 'stop', 'hilo', 'soga'];
const diaN = d => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 27)) / 864e5);
const juegoDe = (d = new Date()) => JUEGO[CICLO[((diaN(d) % CICLO.length) + CICLO.length) % CICLO.length]];
const necesita = P => JUEGO[P.g].tipo === 'duelo' ? 2 : 3;
const copiaDe = o => JSON.parse(JSON.stringify(o));

// --- Comprobar lo que llega del otro celular ----------------------------------
function comprueba(P) {
  const J = JUEGO[P.g], persona = p => p && /^[\w:-]{4,24}$/.test(p.u) && typeof p.n === 'string' && Number.isInteger(p.m) && p.m >= 0 && p.m < MASCARAS.length;
  if (!J || J.tipo === 'vivo' || !Array.isArray(P.d) || P.d.length < 1 || P.d.length > (J.tipo === 'duelo' ? 2 : 3) || !Array.isArray(P.p) || !persona(P.p[0]) || (P.p[1] && !persona(P.p[1])) || (P.d.length > 1 && !P.p[1])) throw Error('datos');
  if (J.tipo === 'duelo' ? !P.d.every(J.vale) : !(J.valeTrampa(P.d[0]) && (!P.d[1] || (J.valeJugada(P.d[1].j) && J.valeTrampa(P.d[1].t))) && (!P.d[2] || J.valeJugada(P.d[2])))) throw Error('jugada');
  if (!/^[a-z0-9]{8}$/.test(P.id)) throw Error('id');
  delete P.v; // lo que se jugó por partes siempre se vuelve a contar acá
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
  $('nav').hidden = !nav || !S.yo; $('nav [data-v=lista]').disabled = !conectado();
  $$('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === nav ? 'page' : 'false'));
  $('#deudas').textContent = deudas || ''; $('#salir').hidden = !!nav;
  return m;
}
const elRival = () => S.riv[S.sala?.con];
const tanteo = r => `<p class="tanteo"><span>${esc(S.yo.n)}</span><b>${r.g}</b><i>a</i><b>${r.p}</b><span>${esc(r.n)}<small class="conectado" ${conectado() ? '' : 'hidden'}>conectado</small></span></p>`;
const portada = (r, abajo, quieta) => { const yo = S.yo, m = ver(`<section class="cartel">${ring(yo?.m ?? 0, r?.m ?? (yo?.m === 1 ? 0 : 1))}${r ? tanteo(r) : ''}</section><section class="hoy">${abajo}</section>`, { nav: 'sala', clase: 'inicio' + (quieta === true ? ' quieta' : '') }); peleaEnPortada(m); return m; };

// La pestaña Sala: sin sala, esperando al otro o ya los dos adentro.
function vistaSala(quieta) {
  if (!S.sala) return sinSala();
  conectaSala(); const si = sala.pintado = conectado(), r = elRival(), url = `${DIRECCION}#${S.sala.cod}`;
  if (si) {
    const J = juegoDe(), man = new Date(); man.setDate(man.getDate() + 1); const hecho = Object.values(S.duelos).some(d => d.P.s === 'd' + hoy() && d.P.g === J.id);
    const m = portada(r, `<p class="cuando">El reto del ${DIAS[new Date().getDay()]}</p><h1>${J.nom}</h1><p>${J.lema}</p><button class="grande" id="ir">${hecho ? 'Elegir otro juego' : 'Jugar'}</button>${hecho ? `<p class="nota">Mañana toca ${juegoDe(man).nom}.</p>` : '<button class="enlace" id="otro">Elegir otro juego</button>'}`, quieta);
    if (quieta === true) $$('.tanteo b', m).forEach(salta);
    $('#ir', m).onclick = () => hecho ? lista() : castigo(J.id, 'd' + hoy()); if (!hecho) $('#otro', m).onclick = lista; return;
  }
  const n = r && esc(r.n), txt = r ? '🥊 Te espero en Picón. Entra:' : '🥊 Habla, ¿un Picón? Entra a mi sala y jugamos los dos a la vez:', medias = r && S.sala.P && S.duelos[S.sala.P.id]?.est !== 'hecho' && JUEGO[S.sala.P.g];
  const m = portada(r, `<h1>${r ? `Falta ${n}` : 'Tu sala está lista'}</h1><p>${medias ? `Dejaron ${medias.nom} a medias. Sigue apenas entre.` : r ? 'Que abra Picón y listo: ya no necesita el link.' : 'Mándale el link. Apenas entre, eligen juego.'}</p><a class="grande" id="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt + '\n' + url)}">${r ? 'Avisarle por WhatsApp' : 'Mandar por WhatsApp'}</a><div class="juntos"><button class="enlace" id="cop">Copiar el link</button><button class="enlace" id="deja">${r ? 'Jugar con otra persona' : 'Cerrar la sala'}</button></div>`, quieta);
  $('#cop', m).onclick = e => copia(e.target, txt + '\n' + url, url);
  $('#deja', m).onclick = () => { cierraSala(); S.sala = null; guarda(); sinSala(); };
}
function sinSala(cod) {
  const ant = S.yo && !cod ? Object.values(S.riv).filter(r => r.cod).sort((a, b) => b.ts - a.ts).slice(0, 2) : [];
  const m = portada(null, `<h1>${cod ? 'Te están esperando' : 'Píquense a distancia'}</h1><p>${cod ? 'Entra a la sala y jueguen los dos a la vez.' : 'Los dos a la vez, cada uno en su celular. El que pierde, paga.'}</p><button class="grande" id="ir">${cod ? 'Entrar a la sala' : 'Crear una sala'}</button>${ant.map((r, i) => `<button class="grande claro" data-r="${i}">Volver con ${esc(r.n)}</button>`).join('')}${cod ? '' : '<p class="nota">¿Te mandaron un link? Ábrelo y entras de frente.</p>'}`);
  $('#ir', m).onclick = () => conPerfil(() => entra(cod || nuevoId(10)));
  $$('[data-r]', m).forEach(b => b.onclick = () => entra(ant[b.dataset.r].cod));
}
function entra(cod) {
  if (S.sala?.cod !== cod) { cierraSala(); S.sala = { cod, con: Object.keys(S.riv).find(u => S.riv[u].cod === cod) }; guarda(); }
  vistaSala();
}
async function copia(b, todo, url) { try { await navigator.clipboard.writeText(todo); b.textContent = 'Copiado'; } catch { b.parentNode.insertAdjacentHTML('afterend', `<input readonly aria-label="Link" value="${esc(url)}">`); b.parentNode.nextSibling.select(); } }

// Los juegos van en tres pestañas para que todo entre sin bajar.
let pestana = 0;
const rejilla = t => `<h1 class="titulo">${t}</h1><div class="pestanas" role="tablist">${CATEGORIAS.map(([n], i) => `<button role="tab" data-cat="${i}" aria-selected="${i === pestana}">${n}</button>`).join('')}</div>${CATEGORIAS.map(([, l], i) => `<div class="lista" data-panel="${i}" ${i === pestana ? '' : 'hidden'}>${l.map(g => { const j = JUEGO[g], estreno = j.nuevo && !Object.values(S.duelos).some(d => d.P.g === g); return `<button data-g="${g}"><svg viewBox="0 0 64 64" aria-hidden="true">${j.icono}</svg><span><b>${j.nom}</b></span>${estreno ? '<em>nuevo</em>' : ''}</button>`; }).join('')}</div>`).join('')}<button class="enlace" id="suerte">Que decida la suerte</button>`;
function armaRejilla(m, elige) {
  $$('[data-cat]', m).forEach(b => b.onclick = () => { pestana = +b.dataset.cat; $$('[data-cat]', m).forEach(q => q.setAttribute('aria-selected', q === b)); $$('[data-panel]', m).forEach(p => p.hidden = +p.dataset.panel !== pestana); });
  $$('[data-g]', m).forEach(b => b.onclick = () => elige(b.dataset.g)); $('#suerte', m).onclick = () => elige(azarDe(CATEGORIAS.flatMap(c => c[1])));
}
function lista() { if (!conectado()) return vistaSala(); armaRejilla(ver(rejilla('¿A qué jugamos?'), { nav: 'lista', clase: 'pagina' }), g => castigo(g)); }
function castigo(g, semilla) {
  if (!conectado()) return vistaSala(); sala.envia({ t: 'mira', g });
  const J = JUEGO[g], n = esc(sala.otro.n); let cuatro = azar(nuevoId()).baraja(CASTIGOS).slice(0, 4), sel = 0;
  const m = ver(`<div class="elegido"><svg viewBox="0 0 64 64" aria-hidden="true">${J.icono}</svg><div><h1>${J.nom}</h1><p>${J.lema}</p></div></div><div class="cab"><h2>El que pierde…</h2><button class="enlace" id="mas">Dame otros</button></div><div class="castigos" id="cs"></div>
    <label for="propio">O pon el tuyo</label><input id="propio" maxlength="90" autocomplete="off"><button class="grande" id="ok">Retar a ${n}</button>`, { clase: 'pagina' });
  const pinta = () => { $('#cs', m).innerHTML = cuatro.map((c, i) => `<button data-c="${i}" aria-pressed="${i === sel && !$('#propio', m).value.trim()}">${c}</button>`).join(''); $$('[data-c]', m).forEach(b => b.onclick = () => { sel = +b.dataset.c; $('#propio', m).value = ''; pinta(); }); };
  pinta(); $('#propio', m).oninput = pinta;
  $('#mas', m).onclick = () => { cuatro = azar(nuevoId()).baraja(CASTIGOS.filter(c => !cuatro.includes(c))).slice(0, 4); sel = 0; pinta(); $$('.castigos button', m).forEach((b, i) => anima(b, [{ rotate: 'x 90deg', opacity: 0 }, { rotate: 'x 0deg', opacity: 1 }], { duration: 260, delay: i * 60, fill: 'backwards' })); };
  $('#ok', m).onclick = () => propone(g, $('#propio', m).value.trim() || cuatro[sel], semilla);
}
function marcador(quieta) {
  const rs = Object.values(S.riv).filter(r => r.g + r.p + r.e || r === elRival()).sort((a, b) => b.ts - a.ts), ds = Object.values(S.duelos).filter(d => d.est === 'hecho').sort((a, b) => b.ts - a.ts);
  const deben = ds.filter(d => d.pagada === false), yo = S.yo;
  const quien = d => d.gana === d.rol ? esc(d.P.p[1 - d.rol].n) : 'Tú';
  const m = ver(!ds.length ? `<div class="vacio">${mascara(2, 'pierde', 'grande-m')}<h1>Todavía nadie se picó</h1><p>Cuando terminen su primer reto, acá van a ver quién va ganando y quién debe qué.</p><button class="grande" id="ir">Volver a la sala</button></div>`
    : `<h1 class="titulo">Marcador</h1>${rs.slice(0, 3).map(r => `<div class="versus">${mascara(yo.m, r.g >= r.p ? 'gana' : 'pierde', 'media')}<p><b>${r.g}</b><span>a</span><b>${r.p}</b></p>${mascara(r.m, r.p >= r.g ? 'gana' : 'pierde', 'media')}<span>${esc(yo.n)}</span><small>${r.e ? `${r.e} ${r.e === 1 ? 'empate' : 'empates'}` : ''}${r === elRival() ? `<em class="conectado" ${conectado() ? '' : 'hidden'}>en vivo</em>` : ''}</small><span>${esc(r.n)}</span></div>`).join('')}
      <h2>Deudas</h2>${deben.length ? `<ul class="deudas">${deben.map(d => `<li><span><b>${quien(d)}</b>${esc(d.P.c)}</span><button data-p="${d.P.id}">${d.gana === d.rol ? 'Ya pagó' : 'Ya pagué'}</button></li>`).join('')}</ul>` : '<p>Nadie debe nada. Qué raro.</p>'}
      <h2>Últimos retos</h2><ul class="ultimos">${ds.slice(0, 6).map(d => `<li><button data-d="${d.P.id}"><span>${JUEGO[d.P.g].nom}</span><b>${d.gana < 0 ? 'Empate' : d.gana === d.rol ? 'Ganaste' : 'Perdiste'}</b></button></li>`).join('')}</ul>`, { nav: 'marcador', clase: 'pagina' + (quieta === true ? ' quieta' : '') });
  if (quieta === true) $$('.versus b', m).forEach(salta);
  if (!ds.length) return $('#ir', m).onclick = vistaSala;
  $$('[data-p]', m).forEach(b => b.onclick = () => { S.duelos[b.dataset.p].pagada = true; guarda(); mandaEstado(); b.disabled = true; b.closest('li').classList.add('pagada'); vibra(40); setTimeout(() => vista === 'marcador' && marcador(true), QUIETO.matches ? 0 : 900); });
  $$('[data-d]', m).forEach(b => b.onclick = () => { const d = S.duelos[b.dataset.d]; final(d.P, d.t, d.rol); });
}
function perfil(listo) {
  let sel = 0;
  const m = ver(`<h1 class="titulo">Elige tu máscara</h1><div class="mascaras" role="group" aria-label="Máscaras">${MASCARAS.map((x, i) => `<button data-m="${i}">${mascara(i)}<span>${x.n}</span></button>`).join('')}</div>
    <label for="nombre">Tu nombre o chapa</label><input id="nombre" maxlength="14" autocomplete="off"><button class="grande" id="ok">Listo, vamos</button>`, { clase: 'pagina' });
  const pinta = () => $$('[data-m]', m).forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === sel)); pinta();
  $$('[data-m]', m).forEach(b => b.onclick = () => { sel = +b.dataset.m; pinta(); });
  $('#ok', m).onclick = () => { const n = $('#nombre', m).value.trim(); if (!n) { $('#nombre', m).focus(); return $('#nombre', m).placeholder = 'Pon tu nombre, pe'; } listo({ u: nuevoId(10), n, m: sel }); };
}
const conPerfil = fn => S.yo ? fn() : perfil(p => { S.yo = p; guarda(); fn(); });

// --- Resultado ------------------------------------------------------------------
function registra(P, t, rol, c) {
  if (S.duelos[P.id]?.est === 'hecho') return false;
  const o = P.p[1 - rol], r = S.riv[o.u] || { g: 0, p: 0, e: 0 };
  if (c.gana < 0) r.e++; else if (c.gana === rol) r.g++; else r.p++;
  S.riv[o.u] = { ...r, n: o.n, m: o.m, ts: Date.now() };
  S.duelos[P.id] = { P: copiaDe(P), t, rol, est: 'hecho', gana: c.gana, pagada: c.gana < 0 ? null : false, ts: Date.now() };
  guarda(); mandaEstado(); return true;
}
function final(P, t, rol) {
  const c = resultado(P, t), J = JUEGO[P.g], g = c.gana, [a, b] = P.p, nuevo = registra(P, t, rol, c); // la fiesta es solo la primera vez que se ve
  const chiv = P.i.map((n, k) => n ? `${esc(P.p[k].n)} se salió y volvió${n === 1 ? '' : ` ${n} veces`}.` : '').filter(Boolean).join(' ');
  const m = ver(`<div class="fin"><div class="esquinas"><div class="${g < 0 ? '' : g ? 'cayo' : 'gano'}">${mascara(a.m, g === 0 ? 'gana' : g === 1 ? 'pierde' : 'normal')}<span>${esc(a.n)}</span><b>${c.ver(c.pts[0])}</b></div><div class="${g < 0 ? '' : g ? 'gano' : 'cayo'}">${mascara(b.m, g === 1 ? 'gana' : g === 0 ? 'pierde' : 'normal')}<span>${esc(b.n)}</span><b>${c.ver(c.pts[1])}</b></div></div>
    <h1>${g < 0 ? 'Empate. Qué piña.' : `Ganó ${esc(P.p[g].n)}`}</h1><p class="nota">${c.uni} en ${J.nom}</p>
    ${g < 0 ? '' : `<p class="pena">Le toca a ${esc(P.p[1 - g].n)}: <b>${esc(P.c)}</b></p>`}<div class="detalle">${c.detalle}</div>${chiv ? `<p class="chivatazo">¡Ampay! ${chiv}</p>` : ''}
    <div class="dos"><button class="grande" id="vol">Volver al marcador</button></div></div>`, { clase: 'pagina' });
  $('#vol', m).onclick = marcador; if (nuevo) celebra(m, P, g, rol);
}
function aviso(a, b) { const m = ver(`<div class="reglas">${mascara(2, 'pierde', 'grande-m')}<h1>${a}</h1><p>${b}</p><button class="grande" id="ok">Volver</button></div>`, { clase: 'pagina' }); $('#ok', m).onclick = vistaSala; }

// --- Entrar -----------------------------------------------------------------------
function arranca() {
  const h = location.hash.slice(1); if (h) history.replaceState(null, '', location.pathname + location.search);
  if (/^[a-z0-9]{10}$/.test(h)) { if (sala?.cod === h && sala.P) return; return S.yo ? entra(h) : sinSala(h); }
  if (h.includes('.')) return aviso('Este link es de antes', 'Ahora se juega en vivo: entren los dos a la misma sala. Crea la tuya y manda el link nuevo.');
  vistaSala();
}
$$('nav button').forEach(b => b.onclick = () => ({ sala: vistaSala, lista, marcador })[b.dataset.v]());
$('#salir').onclick = $('#marca').onclick = () => { if (sala?.P && !sala.fin) return abandona(); if (sala) suelta(); vistaSala(); };
addEventListener('hashchange', arranca);
arranca();
