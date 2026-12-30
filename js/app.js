// La aplicación: entrar a la sala, elegir juego y castigo, resultado y marcador. Todo se guarda en el celular de cada uno y, si tiene clave, también en su usuario (cuenta.js).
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
let S = { yo: null, duelos: {}, riv: {}, piques: {}, sala: null };
try { S = { ...S, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { /* sin memoria: se juega igual */ }
const guarda = () => {
  if (S.prueba) return; // en la sala de pruebas no se guarda nada
  const nuevos = l => Object.keys(l).sort((a, b) => l[b].ts - l[a].ts);
  nuevos(S.duelos).slice(60).forEach(i => { delete S.duelos[i]; }); nuevos(S.piques).slice(40).forEach(i => { if (S.piques[i].fin) delete S.piques[i]; });
  const f = JSON.stringify(S.yo); if (f !== firmaYo) { S.yots = Date.now(); firmaYo = f; } if (S.cta) porSubir();
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { /* idem */ }
}; firmaYo = JSON.stringify(S.yo);
// Los que ya jugaban antes de que existiera la sala caen solos en la misma, sin link: su código sale de los dos.
if (!(S.v >= 2)) {
  S.v = 2; delete S.int; S.sala = null; Object.keys(S.duelos).forEach(i => { if (S.duelos[i].est !== 'hecho') delete S.duelos[i]; });
  const vale = u => /^[a-z0-9]{10}$/.test(u); if (S.yo && vale(S.yo.u)) Object.entries(S.riv).filter(([u]) => vale(u)).sort((a, b) => b[1].ts - a[1].ts).forEach(([u, r], i) => { r.cod = [S.yo.u, u].sort().map(x => x.slice(0, 5)).join(''); if (!i) S.sala = { cod: r.cod, con: u }; });
}
// Antes cada juego dejaba su deuda. Las que quedaron sin pagar se juntan en una sola por persona: paga el que debía más.
if (S.v === 2) {
  S.v = 3; const junta = {};
  Object.values(S.duelos).sort((a, b) => a.ts - b.ts).forEach(d => { if (d.pagada === false) { const u = d.P.p[1 - d.rol].u, j = junta[u] ??= { pts: [0, 0], c: ['', ''] }, k = d.gana === d.rol ? 0 : 1; j.pts[k]++; j.c[k] = d.P.c; j.ts = d.ts; } delete d.pagada; });
  if (S.yo) Object.entries(junta).forEach(([u, j]) => { const id = 'v' + [S.yo.u, u].sort().map(x => x.replace(/[^a-z0-9]/g, 'x').padEnd(4, 'x').slice(0, 4)).join('').slice(0, 7); S.piques[id] = { id, u, c: j.c[j.pts[0] > j.pts[1] ? 0 : 1], pts: j.pts, ts: j.ts, fin: true, pag: false }; });
  if (S.yo) guarda();
}
// Si alguien quedó a medias en un juego que ya no existe, esa partida se suelta. El pique sigue igual.
S.salas ??= {}; S.grupos ??= {}; if (S.yo && MASCARAS[S.yo.m]?.retirado) { S.yo.m = libreDesde(S.yo.m + 1, Object.values(S.riv).map(r => r.m)); guarda(); } if (S.gr && !S.grupos[S.gr]) S.gr = null;
if (JUEGO[S.sala?.P?.g]?.retirado && S.duelos[S.sala.P.id]?.est !== 'hecho') { S.sala.P = null; guarda(); }

const hoy = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
// Un juego por día: 47 días sin repetir. El ciclo empezó el 27/12/2026; los juegos nuevos se agregan siempre al final.
const CICLO = ['ojo', 'penal', 'reloj', 'mentira', 'ya', 'ykp', 'copia', 'naval', 'globo', 'minas', 'tinta', 'torres', 'memo', 'palabra',
  'combi', 'tacho', 'cuatro', 'cucas', 'stop', 'hilo', 'soga',
  'gallito', 'jerga', 'punto', 'piso', 'vuelto', 'cuy',
  'ampay', 'michi', 'cola', 'tubos', 'ultima', 'corte',
  'sapo', 'pares', 'plata', 'picas', 'bolitas', 'cuadros', 'bodega', 'yaxes', 'piedritas', 'zapateo', 'globos', 'remate', 'alcancia', 'baja'];
const diaN = d => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 27)) / 864e5);
const juegoDe = (d = new Date()) => JUEGO[CICLO[((diaN(d) % CICLO.length) + CICLO.length) % CICLO.length]];
const necesita = P => JUEGO[P.g].tipo === 'duelo' ? 2 : 3;
const copiaDe = o => JSON.parse(JSON.stringify(o));

// --- Comprobar lo que llega del otro celular ----------------------------------
function comprueba(P) {
  const J = JUEGO[P.g], persona = p => p && /^[\w:-]{4,24}$/.test(p.u) && typeof p.n === 'string' && Number.isInteger(p.m) && p.m >= 0 && p.m < MASCARAS.length;
  if (!J || J.tipo === 'vivo' || !Array.isArray(P.d) || P.d.length < 1 || P.d.length > (J.tipo === 'duelo' ? 2 : 3) || !Array.isArray(P.p) || !persona(P.p[0]) || (P.p[1] && !persona(P.p[1])) || (P.d.length > 1 && !P.p[1])) throw Error('datos');
  if (J.tipo === 'duelo' ? !P.d.every(J.vale) : !(J.valeTrampa(P.d[0]) && (!P.d[1] || (J.valeJugada(P.d[1].j) && J.valeTrampa(P.d[1].t))) && (!P.d[2] || J.valeJugada(P.d[2])))) throw Error('jugada');
  if (!idVale(P.id)) throw Error('id'); if (!idVale(P.q)) P.q = '';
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
  turno++; vista = nav; alAvanzar = null; $('#vs').hidden = true; $('#vs').className = '';
  const m = $('main'); m.className = clase; m.innerHTML = html; m.scrollTop = 0;
  $('nav').hidden = !nav || !S.yo; $('nav [data-v=preguntas]').hidden = !S.conPreg; $('nav [data-v=lista]').disabled = !puedeElegir(); $('nav [data-v=sala]').textContent = S.gr ? 'Grupo' : 'Duelo';
  $$('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === nav ? 'page' : 'false'));
  $('#deudas').textContent = deudas().filter(q => q.u === S.sala?.con).length || ''; vigila(); pintaEsperan(); $('#salir').hidden = !!nav; $('#salir').textContent = sala?.P && !sala.fin || grupo?.corre ? 'Salir' : 'Volver'; $('#yo').hidden = !nav || !S.yo; pintaYo(); if (clase === 'jugando') { $('#hoja').hidden = true; $('#hoja').innerHTML = ''; }
  return m;
}
const pintaYo = () => { ponMundo(S.yo?.m); if (S.yo) $('#yo').innerHTML = `${mascara(S.yo.m)}<span>${esc(S.yo.n)}</span>`; };
// Tu propia cara, con el botoncito para cambiarla.
const CAMBIO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-5l2 2M20 3v5h-5M20 13a8 8 0 0 1-14 5l-2-2M4 21v-5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function tuCara(d) { d.classList.add('mia'); d.insertAdjacentHTML('beforeend', `<button class="tirale" aria-label="Cambiar de personaje">${CAMBIO}</button>`); d.onclick = hojaCaras; }
const elRival = () => S.riv[S.sala?.con];
const tanteo = r => r.fuera ? '' : `<p class="tanteo"><span>${esc(S.yo.n)}</span><b>${r.g}</b><i>a</i><b>${r.p}</b><span>${esc(r.n)}<small class="conectado" ${conectado() ? '' : 'hidden'}>conectado</small></span></p>`;
const portada = (r, abajo, quieta) => { const yo = S.yo, m = ver(`<section class="cartel">${ring(yo?.m ?? (r?.m === 0 ? 1 : 0), r?.m ?? (yo?.m === 1 ? 0 : 1))}${r ? tanteo(r) : ''}${r && conectado() ? `<div class="arsenal" role="group" aria-label="Tirarle algo a ${esc(r.n)}">${COSAS.map((c, k) => `<button data-t="${k}" aria-label="Tirarle ${c.n}">${cosa(k)}</button>`).join('')}</div>` : ''}</section><section class="hoy">${abajo}</section>`, { nav: 'sala', clase: 'inicio' + (quieta === true ? ' quieta' : '') }); peleaEnPortada(m); $$('.arsenal button', m).forEach(b => b.onclick = () => { if (!conectado() || Date.now() - ultimoTiro < 450) return; ultimoTiro = Date.now(); const k = +b.dataset.t; sala.envia({ t: 'tira', k }); m.tira(1, k, b); }); return m; };
let ultimoTiro = 0;

// La pestaña Sala: sin sala, esperando al otro o ya los dos adentro.
function vistaSala(quieta) {
  if (S.gr) return vistaGrupo(quieta); cierraViejos(); if (!S.sala) return sinSala();
  conectaSala(); const si = sala.pintado = conectado(), r = elRival(), url = linkSala(), pq = r && piqueCon(S.sala.con);
  if (si && pq) { // ya están en un pique: cómo va, qué hay en juego y a seguir
    const m = portada(r, `<p class="cuando">Van ${pq.pts[0]} a ${pq.pts[1]} en este pique</p><p class="enjuego">El que pierda: <b>${esc(pq.c)}</b></p><div class="dos"><button class="grande" id="ir">Elegir juego</button><button class="enlace" id="cara">Cambiar de personaje</button></div>`, quieta); $('#cara', m).onclick = hojaCaras; if (quieta === true) $$('.tanteo b', m).forEach(salta);
    $('#ir', m).onclick = lista; return botonTerminar($('.dos', m));
  }
  if (si) {
    const J = juegoDe(), man = new Date(); man.setDate(man.getDate() + 1); const hecho = Object.values(S.duelos).some(d => d.P.s === 'd' + hoy() && d.P.g === J.id);
    const m = portada(r, `<p class="cuando">El reto del ${DIAS[new Date().getDay()]}</p><h1>${J.nom}</h1><p>${J.lema}</p><button class="grande" id="ir">${hecho ? 'Elegir otro juego' : 'Jugar'}</button>${hecho ? `<p class="nota">Mañana toca ${juegoDe(man).nom}.</p><button class="enlace" id="cara">Cambiar de personaje</button>` : '<div class="juntos"><button class="enlace" id="otro">Elegir otro juego</button><button class="enlace" id="cara">Cambiar de personaje</button></div>'}`, quieta);
    $('#cara', m).onclick = hojaCaras;
    if (quieta === true) $$('.tanteo b', m).forEach(salta);
    $('#ir', m).onclick = () => hecho ? lista() : castigo(J.id, 'd' + hoy()); if (!hecho) $('#otro', m).onclick = lista; return;
  }
  const n = r && esc(r.n), txt = r ? '🥊 Te espero en Picón. Entra:' : `🥊 Habla, soy ${S.yo.n}. ¿Un Picón? Entra a mi sala y jugamos los dos a la vez:`, medias = r && S.sala.P && S.duelos[S.sala.P.id]?.est !== 'hecho' && JUEGO[S.sala.P.g];
  const m = portada(r, `<h1>${r ? `Falta ${n}` : 'Tu sala está lista'}</h1><p>${medias ? `Dejaron ${medias.nom} a medias. Sigue apenas entre.` : r ? 'Que abra Picón y listo: ya no necesita el link.' : 'Mándale el link. Apenas entre, eligen juego.'}</p><a class="grande" id="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt + '\n' + url)}">${r ? 'Avisarle por WhatsApp' : 'Mandar por WhatsApp'}</a><div class="juntos"><button class="enlace" id="cop">Copiar el link</button><button class="enlace" id="deja">${r ? 'Ir a otra sala' : 'Cerrar la sala'}</button></div>`, quieta);
  $('#cop', m).onclick = e => copia(e.target, txt + '\n' + url, url);
  $('#deja', m).onclick = () => { if (r) dejaSala(); else { cierraSala(); S.sala = null; } guarda(); sinSala(); };
}
// Abierto como app, los links de WhatsApp van al navegador (en iPhone siempre, y ahí no comparte datos con la app): por eso se pueden pegar.
const esApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const botonPegar = () => esApp() ? '<button class="enlace" id="pegar">Pegar un link</button>' : '';
function armaPegar(m) { const b = $('#pegar', m); if (b) b.onclick = pegaLink; }
function pegaLink() {
  const m = ver(`<div class="reglas"><h1>Pega tu link</h1><p>Sirve tu entrada personal o el link de una sala. Cópialo de WhatsApp y pégalo acá.</p><label for="elink">Link</label><input id="elink" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="nota" id="mal" role="alert"></p><button class="grande" id="ok">Entrar</button><button class="enlace" id="no">Volver</button></div>`, { clase: 'pagina' });
  $('#ok', m).onclick = () => { const h = $('#elink', m).value.match(/#([\w.-]{10,700})/); if (h) location.hash = h[1]; else $('#mal', m).textContent = 'Ese no es un link de Picón. Cópialo completo.'; }; $('#no', m).onclick = vistaSala; $('#elink', m).focus();
}
function sinSala(cod, l = []) { // l: los que ya son de esa sala, según el link
  if (!S.yo && !cod) return cuenta(vistaSala);
  if (S.yo && !cod && salas().length + grupos().length) return vistaSalas(); const h = l[0];
  const m = portada(h ? { ...h, fuera: true } : null, `<h1>${h ? `${esc(h.n)} te espera` : cod ? 'Te están esperando' : 'Píquense a distancia'}</h1><p>${cod ? 'Entra a la sala y jueguen los dos a la vez.' : 'Los dos a la vez, cada uno en su celular. El que pierde, paga.'}</p><button class="grande" id="ir">${cod ? 'Entrar a la sala' : 'Crear una sala'}</button>${cod ? '' : `<button class="enlace" id="varios">Somos más de dos: armar un grupo</button><p class="nota">¿Te mandaron un link? ${esApp() ? 'Pégalo acá y entras.' : 'Ábrelo y entras de frente.'}</p>${botonPegar()}${botonPrueba()}`}`); armaPegar(m); armaPrueba(m); if ($('#varios', m)) $('#varios', m).onclick = () => conGrupo('g' + nuevoId(10));
  $('#ir', m).onclick = () => conPerfil(() => entra(cod || nuevoId(10), h));
}
function entra(cod, otro) {
  if (S.gr) dejaGrupo();
  if (S.sala?.cod !== cod) { dejaSala(); S.sala = S.salas[cod] || { cod, con: Object.keys(S.riv).filter(u => S.riv[u].cod === cod).sort((a, b) => S.riv[b].ts - S.riv[a].ts)[0], ts: Date.now() }; delete S.salas[cod]; }
  if (otro && otro.u !== S.yo.u && !S.sala.con) { S.riv[otro.u] = { g: 0, p: 0, e: 0, ts: Date.now(), ...S.riv[otro.u], n: otro.n, m: otro.m, cod }; S.sala.con = otro.u; }
  guarda(); vistaSala();
}

// --- Las salas: una por cada persona --------------------------------------------------
// La sala en la que estoy es S.sala. Las demás esperan en S.salas, con su partida a medias si la había.
function dejaSala() { cierraSala(); if (S.sala) S.salas[S.sala.cod] = S.sala; S.sala = null; }
function salas() {
  const l = new Map(), mete = (cod, u, s) => { if (!l.has(cod)) l.set(cod, { cod, u, r: S.riv[u], P: s?.P, ts: S.riv[u]?.ts || s?.ts || 0 }); };
  if (S.sala) mete(S.sala.cod, S.sala.con, S.sala);
  Object.entries(S.riv).filter(([, r]) => r.cod).sort((a, b) => b[1].ts - a[1].ts).forEach(([u, r]) => { if (u !== S.sala?.con) mete(r.cod, u, S.salas[r.cod]); });
  Object.values(S.salas).forEach(s => { if (!S.riv[s.con]) mete(s.cod, undefined, s); });
  const [yo, ...mas] = [...l.values()]; return S.sala ? [yo, ...mas.sort((a, b) => loEspera(b.cod) - loEspera(a.cod) || b.ts - a.ts)] : [...l.values()].sort((a, b) => loEspera(b.cod) - loEspera(a.cod) || b.ts - a.ts);
}
function comoVa(x) { // la línea de cada sala: lo más urgente primero
  const aca = x.cod === S.sala?.cod; if (aca && conectado()) return ['Están los dos', 1]; if (loEspera(x.cod)) return ['Te está esperando', 1];
  if (!x.r) return ['Falta que alguien entre']; const pq = piqueCon(x.u), J = x.P && S.duelos[x.P.id]?.est !== 'hecho' && JUEGO[x.P.g], d = deudas().filter(q => q.u === x.u), mias = d.filter(q => q.pts[0] < q.pts[1]).length;
  return [J ? `Dejaron ${J.nom} a medias` : pq ? `Pique en curso, van ${pq.pts[0]} a ${pq.pts[1]}` : mias ? 'Le debes algo' : d.length ? 'Te debe algo' : x.r.g + x.r.p + x.r.e ? 'Sin pique en curso' : 'Todavía no juegan'];
}
const firmaSalas = l => l.map(x => x.cod + x.r?.n + x.r?.m + x.r?.g + x.r?.p + comoVa(x)[0]).join() + grupos().map(g => g.cod + nombreGrupo(g) + comoVaGrupo(g)[0]).join();
let salasVistas = '';
function vistaSalas(quieta) {
  if (S.prueba) return vistaSala(); cierraViejos(); const l = salas(); if (!l.length && !grupos().length) return sinSala(); salasVistas = firmaSalas(l);
  const m = ver(`<h1 class="titulo">Tus salas</h1><p>Toca una y entras.</p><ul class="salas">${grupos().map(tarjetaGrupo).join('')}${l.map(x => { const [t, vivo] = comoVa(x), n = x.r ? esc(x.r.n) : 'Sala nueva'; return `<li ${x.r ? `data-mundo="${mundoDe(x.r.m)}"` : 'class="nueva"'}><button data-s="${x.cod}">${x.r ? mascara(x.r.m) : '<i>?</i>'}<span><b>${n}</b><small class="${vivo ? 'conectado' : ''}">${t}</small></span>${x.r ? `<strong>${x.r.g}<em>a</em>${x.r.p}</strong>` : ''}</button>${x.r ? '' : `<button class="enlace" data-b="${x.cod}">Borrar</button>`}</li>`; }).join('')}</ul><div class="dos"><button class="grande" id="otra">Sala de dos</button><button class="grande claro" id="varios">Grupo hasta 6</button></div>${botonPegar()}${botonPrueba()}`, { nav: 'salas', clase: 'pagina' + (quieta === true ? ' quieta' : '') });
  armaPegar(m); armaPrueba(m); $$('[data-gr]', m).forEach(b => b.onclick = () => entraGrupo(b.dataset.gr)); $('#varios', m).onclick = () => conGrupo('g' + nuevoId(10));
  $$('[data-s]', m).forEach(b => b.onclick = () => entra(b.dataset.s)); $('#otra', m).onclick = () => conPerfil(() => entra(nuevoId(10)));
  $$('[data-b]', m).forEach(b => b.onclick = () => { const c = b.dataset.b; if (S.sala?.cod === c) { cierraSala(); S.sala = null; } delete S.salas[c]; guarda(); vistaSalas(true); });
}

// --- Quién es quién -----------------------------------------------------------------
// El link lleva a los de la sala: [[usuario, nombre, personaje], …]. Terminado en «.0» era la entrada personal del primero: ahora cada uno entra con su clave, pero las viejas siguen abriendo.
const linkSala = () => { const r = elRival(); return `${DIRECCION}#${S.sala.cod}.${aLink([[S.yo.u, S.yo.n, S.yo.m], ...(r && r.g + r.p + r.e ? [[S.sala.con, r.n, r.m]] : [])])}`; };
const gente = l => (Array.isArray(l) ? l : []).slice(0, 2).filter(q => Array.isArray(q) && typeof q[0] === 'string' && /^[a-z0-9]{10}$/.test(q[0]) && typeof q[1] === 'string' && q[1].trim() && mascaraVale(q[2])).map(([u, n, m]) => ({ u, n: n.slice(0, 14), m }));
function soyYo(q, cod, otro) { // un usuario de antes que vuelve: si no tenía clave, se la pone acá mismo
  cierraSala(); ponYo({ u: q.u, n: q.n, m: q.m }, Date.now()); if (S.sala?.cod === cod) S.sala = null; const va = () => { entra(cod, otro?.u === S.yo.u ? null : otro); pista(`Hola, ${S.yo.n}`, 2500); }; if (S.cta || sinClave) return va(); cuenta(va, q.n);
}
function quienEres(cod, l) {
  const m = ver(`<h1 class="titulo">¿Quién eres?</h1><div class="quien">${l.map((q, i) => `<button data-q="${i}">${mascara(q.m)}<span>${esc(q.n)}</span></button>`).join('')}</div><button class="enlace" id="otra">${S.yo && !l.some(q => q.u === S.yo.u) ? `Sigo como ${esc(S.yo.n)}` : 'Soy otra persona'}</button>`, { clase: 'pagina' });
  $$('[data-q]', m).forEach(b => b.onclick = () => { const i = +b.dataset.q; soyYo(l[i], cod, l[1 - i]); });
  $('#otra', m).onclick = () => { if (S.yo && !l.some(q => q.u === S.yo.u)) return entra(cod); S.yo = null; cuenta(() => { entra(cod); if (!jugados(S.riv)) S.sala.nuevo = true; guarda(); }); };
}
// El otro celular dice que en esta sala jugaba alguien más: puede ser la misma persona con el celular en blanco.
function eresTu(c) {
  const m = ver(`<div class="reglas">${mascara(c.m, 'normal', 'grande-m')}<h1>¿Eres ${esc(c.n)}?</h1><p>${esc(sala.otro.n)} ya jugaba con ${esc(c.n)} en esta sala. Si eres tú, recuperas tu puntaje y tus deudas.</p><div class="dos"><button class="grande" id="si">Sí, soy yo</button><button class="grande claro" id="no">No</button></div></div>`, { clase: 'pagina' });
  $('#si', m).onclick = () => { const o = sala.otro, cod = S.sala.cod; sala.envia({ t: 'soy' }); soyYo(c, cod, o); }; $('#no', m).onclick = () => { S.sala.nuevo = true; guarda(); vistaSala(); };
}
function repetido() {
  cierraSala(); const m = ver(`<div class="reglas">${mascara(S.yo.m, 'pierde', 'grande-m')}<h1>${esc(S.yo.n)} entró por otro lado</h1><p>Tu usuario está abierto en otra pestaña o en otro celular. Solo puede estar en uno a la vez.</p><button class="grande" id="ok">Seguir acá</button><button class="enlace" id="no">No soy ${esc(S.yo.n)}</button></div>`, { clase: 'pagina' });
  $('#ok', m).onclick = vistaSala; $('#no', m).onclick = S.cta ? cierraSesion : noSoy;
}
const noSoy = () => { const r = elRival(), cod = S.sala?.cod; cierraSala(); cierraGrupo(); if (cod && r && /^[a-z0-9]{10}$/.test(S.sala.con)) return quienEres(cod, [{ u: S.yo.u, n: S.yo.n, m: S.yo.m }, { u: S.sala.con, n: r.n, m: r.m }]); S.yo = null; cuenta(() => cod ? entra(cod) : vistaSala()); };
async function copia(b, todo, url) { try { await navigator.clipboard.writeText(todo); b.textContent = 'Copiado'; } catch { b.parentNode.insertAdjacentHTML('afterend', `<input readonly aria-label="Link" value="${esc(url)}">`); b.parentNode.nextSibling.select(); } }

// Los juegos van en pestañas, con 10 como máximo en cada una, para que todo entre sin bajar.
let pestana = 0; const TODAS = CATEGORIAS;
const rejilla = (t, CATEGORIAS = TODAS) => `<h1 class="titulo">${t}</h1><div class="pestanas" role="tablist">${CATEGORIAS.map(([n], i) => `<button role="tab" data-cat="${i}" aria-selected="${i === pestana}">${n}</button>`).join('')}</div>${CATEGORIAS.map(([, l], i) => `<div class="lista" data-panel="${i}" ${i === pestana ? '' : 'hidden'}>${l.map(g => { const j = JUEGO[g], estreno = j.nuevo && !Object.values(S.duelos).some(d => d.P.g === g); return `<button data-g="${g}"><svg viewBox="0 0 64 64" aria-hidden="true">${j.icono}</svg><span><b>${j.nom}</b></span>${estreno ? '<em>nuevo</em>' : ''}</button>`; }).join('')}</div>`).join('')}<button class="enlace" id="suerte">Que decida la suerte</button>`;
function armaRejilla(m, elige, CATEGORIAS = TODAS) {
  $$('[data-cat]', m).forEach(b => b.onclick = () => { pestana = +b.dataset.cat; $$('[data-cat]', m).forEach(q => q.setAttribute('aria-selected', q === b)); $$('[data-panel]', m).forEach(p => p.hidden = +p.dataset.panel !== pestana); });
  $$('[data-g]', m).forEach(b => b.onclick = () => elige(b.dataset.g)); $('#suerte', m).onclick = () => elige(azarDe(CATEGORIAS.flatMap(c => c[1])));
}
function lista() { if (S.gr) return listaGrupo(); if (!conectado()) return vistaSala(); cierraViejos(); armaRejilla(ver(rejilla('¿A qué jugamos?'), { nav: 'lista', clase: 'pagina' }), g => castigo(g)); }
function castigo(g, semilla) {
  if (!conectado()) return vistaSala(); if (piqueCon(sala.otro.u)) return propone(g, '', semilla); // el castigo se pone una sola vez por pique
  sala.envia({ t: 'mira', g }); eligeCastigo(g, 'El que pierda el pique…', `Retar a ${esc(sala.otro.n)}`, c => propone(g, c, semilla));
}
function eligeCastigo(g, titulo, boton, listo, todos = CASTIGOS) {
  const J = JUEGO[g]; let cuatro = azar(nuevoId()).baraja(todos).slice(0, 4), sel = 0;
  const m = ver(`<div class="elegido"><svg viewBox="0 0 64 64" aria-hidden="true">${J.icono}</svg><div><h1>${J.nom}</h1><p>${J.lema}</p></div></div><div class="cab"><h2>${titulo}</h2><button class="enlace" id="mas">Dame otros</button></div><div class="castigos" id="cs"></div>
    <label for="propio">O pon el tuyo</label><input id="propio" maxlength="90" autocomplete="off"><button class="grande" id="ok">${boton}</button><p class="nota">Vale para todo el pique: al final paga uno solo.</p>`, { clase: 'pagina' });
  const pinta = () => { $('#cs', m).innerHTML = cuatro.map((c, i) => `<button data-c="${i}" aria-pressed="${i === sel && !$('#propio', m).value.trim()}">${c}</button>`).join(''); $$('[data-c]', m).forEach(b => b.onclick = () => { sel = +b.dataset.c; $('#propio', m).value = ''; pinta(); }); };
  pinta(); $('#propio', m).oninput = pinta;
  $('#mas', m).onclick = () => { cuatro = azar(nuevoId()).baraja(todos.filter(c => !cuatro.includes(c))).slice(0, 4); sel = 0; pinta(); $$('.castigos button', m).forEach((b, i) => anima(b, [{ rotate: 'x 90deg', opacity: 0 }, { rotate: 'x 0deg', opacity: 1 }], { duration: 260, delay: i * 60, fill: 'backwards' })); };
  $('#ok', m).onclick = () => listo($('#propio', m).value.trim() || cuatro[sel]);
}
function marcador(quieta) {
  if (S.gr) return marcadorGrupo(quieta);
  const con = S.sala?.con, r0 = elRival(), rs = r0 && r0.g + r0.p + r0.e ? [r0] : []; // solo la persona con la que estás; lo de las demás se ve al entrar a su sala
  const deben = deudas().filter(q => q.u === con), yo = S.yo, gane = q => q.pts[0] > q.pts[1], abierto = piqueCon(con); cierraViejos();
  const m = ver(!rs.length && !deben.length ? `<div class="vacio">${mascara(2, 'pierde', 'grande-m')}<h1>Todavía nadie se picó</h1><p>Cuando terminen su primer reto, acá van a ver quién va ganando y quién debe qué.</p><button class="grande" id="ir">Volver a la sala</button></div>`
    : `<h1 class="titulo">Marcador</h1>${rs.map(r => `<div class="versus">${mascara(yo.m, r.g >= r.p ? 'gana' : 'pierde', 'media')}<p><b>${r.g}</b><span>a</span><b>${r.p}</b></p>${mascara(r.m, r.p >= r.g ? 'gana' : 'pierde', 'media')}<span>${esc(yo.n)}</span><small>${r.e ? `${r.e} ${r.e === 1 ? 'empate' : 'empates'}` : ''}${r === elRival() ? `<em class="conectado" ${conectado() ? '' : 'hidden'}>en vivo</em>` : ''}</small><span>${esc(r.n)}</span></div>`).join('')}
      ${abierto ? `<p class="enjuego caja">Pique en curso, van ${abierto.pts[0]} a ${abierto.pts[1]}. El que pierda: <b>${esc(abierto.c)}</b></p>` : ''}<h2>Deudas</h2>${deben.length ? `<ul class="deudas">${deben.map(q => `<li><span><b>${gane(q) ? esc(S.riv[q.u]?.n || 'Tu rival') : 'Tú'}</b>${esc(q.c)}<small>Perdió ${Math.max(...q.pts)} a ${Math.min(...q.pts)} el ${DIAS[new Date(q.ts).getDay()]}</small></span><button data-p="${q.id}">${gane(q) ? 'Ya pagó' : 'Ya pagué'}</button></li>`).join('')}</ul>` : '<p>Nadie debe nada. Qué raro.</p>'}`, { nav: 'marcador', clase: 'pagina' + (quieta === true ? ' quieta' : '') });
  if (quieta === true) $$('.versus b', m).forEach(salta);
  if (!rs.length && !deben.length) return $('#ir', m).onclick = vistaSala;
  $$('[data-p]', m).forEach(b => b.onclick = () => { S.piques[b.dataset.p].pag = true; guarda(); mandaEstado(); b.disabled = true; b.closest('li').classList.add('pagada'); vibra(40); setTimeout(() => vista === 'marcador' && marcador(true), QUIETO.matches ? 0 : 900); });
}
// En qué orden se ven. El número de cada uno no cambia nunca, porque es lo que queda guardado en los celulares.
const SEGUIDOS = ['Equeca', 'Jorginho', 'Ricardinho'].map(n => MASCARAS.findIndex(x => x.n === n)), VITRINA = MASCARAS.map((_, i) => i).filter(i => !SEGUIDOS.includes(i) && !MASCARAS[i].retirado); VITRINA.splice(3, 0, ...SEGUIDOS);
// Elegir personaje, como en un juego de pelea: el elegido en grande y abajo todas las caras.
function selector(titulo, sel, suya = -1) {
  const html = `<div class="vitrina"><div class="foto"></div><div><h1>${titulo}</h1><p aria-live="polite"></p></div></div><div class="mascaras" role="group" aria-label="Personajes">${VITRINA.map(i => [MASCARAS[i], i]).map(([x, i]) => `<button data-m="${i}" aria-label="${x.n}${i === suya ? ', ya lo tiene ' + esc(elRival()?.n) : ''}" ${i === suya ? 'disabled' : ''}>${mascara(i)}</button>`).join('')}</div>`;
  const une = (c, alCambiar = () => {}) => {
    const pinta = (nuevo) => { $$('.mascaras button', c).forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === sel)); $('.vitrina .foto', c).innerHTML = mascara(sel, nuevo ? 'gana' : 'normal'); $('.vitrina p', c).textContent = MASCARAS[sel].n; if (nuevo) { anima($('.foto svg', c), [{ scale: '.3 1.5', rotate: '-25deg' }, { scale: '1.35 .7', rotate: '10deg' }, { scale: 1, rotate: '0deg' }], { duration: 380 }); vibra(20); } ponMundo(sel, c.id === 'hoja' ? c.firstElementChild : undefined); alCambiar(sel); };
    pinta(); $$('.mascaras button', c).forEach(b => b.onclick = () => { if (sel === +b.dataset.m) return; sel = +b.dataset.m; pinta(true); });
  };
  return { html, une, get sel() { return sel; } };
}
function perfil(listo, def, nuevo) { // nuevo: usuario que recién se crea; el nombre ya lo puso con su clave
  const suya = elRival()?.m, q = selector('Elige tu personaje', def?.m ?? (suya === 0 ? 1 : 0), sala?.otro?.m);
  const m = ver(`${q.html}
    ${nuevo ? `<p class="nota">Usuario nuevo: <b>${esc(nuevo.n)}</b></p>` : `<label for="nombre">Tu nombre o chapa</label><input id="nombre" maxlength="14" autocomplete="off" value="${esc(def?.n)}">`}<button class="grande" id="ok">Listo, vamos</button>${nuevo ? '<button class="enlace" id="atras">Yo ya tenía usuario</button>' : ''}`, { clase: 'pagina' });
  q.une(m); if (nuevo) { $('#salir').hidden = true; $('#atras', m).onclick = nuevo.atras; }
  $('#ok', m).onclick = () => { const n = nuevo ? nuevo.n : $('#nombre', m).value.trim(); if (!n) { $('#nombre', m).focus(); return $('#nombre', m).placeholder = 'Pon tu nombre, pe'; } $('#ok', m).disabled = true; listo({ u: nuevoId(10), n, m: q.sel }); };
}

// --- Resultado ------------------------------------------------------------------
function registra(P, t, rol, c) {
  if (S.duelos[P.id]?.est === 'hecho') return false;
  const o = P.p[1 - rol], r = S.riv[o.u] || { g: 0, p: 0, e: 0 };
  if (c.gana < 0) r.e++; else if (c.gana === rol) r.g++; else r.p++;
  S.riv[o.u] = { ...r, n: o.n, m: o.m, ts: Date.now() };
  S.duelos[P.id] = { P: copiaDe(P), t, rol, est: 'hecho', gana: c.gana, ts: Date.now() };
  const q = S.piques[P.q]; if (q && !q.fin) { if (c.gana >= 0) q.pts[c.gana === rol ? 0 : 1]++; q.ts = Date.now(); }
  guarda(); mandaEstado(); return true;
}
function final(P, t, rol) {
  const c = resultado(P, t), J = JUEGO[P.g], g = c.gana, [a, b] = P.p, nuevo = registra(P, t, rol, c), pq = S.piques[P.q]; // la fiesta es solo la primera vez que se ve
  const chiv = P.i.map((n, k) => n ? `${esc(P.p[k].n)} se salió y volvió${n === 1 ? '' : ` ${n} veces`}.` : '').filter(Boolean).join(' ');
  const m = ver(`<div class="fin"><div class="esquinas"><div class="${g < 0 ? '' : g ? 'cayo' : 'gano'}">${mascara(a.m, g === 0 ? 'gana' : g === 1 ? 'pierde' : 'normal')}<span>${esc(a.n)}</span><b>${c.ver(c.pts[0])}</b></div><div class="${g < 0 ? '' : g ? 'gano' : 'cayo'}">${mascara(b.m, g === 1 ? 'gana' : g === 0 ? 'pierde' : 'normal')}<span>${esc(b.n)}</span><b>${c.ver(c.pts[1])}</b></div></div>
    <h1>${g < 0 ? 'Empate. Qué piña.' : `Ganó ${esc(P.p[g].n)}`}</h1><p class="nota">${c.uni} en ${J.nom}</p>
    ${pq ? `<p class="pena">${pq.fin ? `Ese pique quedó ${pq.pts[0]} a ${pq.pts[1]}` : quienPaga(pq)}</p>` : ''}<div class="detalle">${c.detalle}</div>${chiv ? `<p class="chivatazo">¡Ampay! ${chiv}</p>` : ''}
    <div class="dos"><button class="grande" id="vol">Volver al marcador</button></div></div>`, { clase: 'pagina' });
  $('#vol', m).onclick = marcador; if (nuevo) celebra(m, P, g, rol);
}
const quienPaga = q => { const [a, b] = q.pts; return a === b ? `Van ${a} a ${b}, el siguiente define: <b>${esc(q.c)}</b>` : `Van ${a} a ${b}. Si terminan ahora, ${a > b ? `le toca a ${esc(S.riv[q.u]?.n || 'tu rival')}` : 'te toca a ti'}: <b>${esc(q.c)}</b>`; };
const esquinas = q => { const r = S.riv[q.u], [a, b] = q.pts; return `<div class="esquinas">${[[S.yo, a, b], [r, b, a]].map(([x, mio, suyo]) => `<div class="${mio > suyo ? 'gano' : 'cayo'}">${mascara(x.m, mio > suyo ? 'gana' : 'pierde')}<span>${esc(x.n)}</span><b>${mio}</b></div>`).join('')}</div>`; };
// Se terminó el pique: una sola deuda.
function vistaCierre(q) {
  pista(''); const r = S.riv[q.u], g = q.pts[0] > q.pts[1] ? 0 : 1, js = Object.values(S.duelos).filter(d => d.P.q === q.id).sort((a, b) => a.ts - b.ts).slice(-6);
  const m = ver(`<div class="fin">${esquinas(q)}<h1>${g ? 'Te toca pagar' : `Paga ${esc(r.n)}`}</h1><p class="pena"><b>${esc(q.c)}</b></p><div class="detalle">${js.map(d => fila(d.gana === d.rol ? 'Tú' : '', JUEGO[d.P.g].nom, d.gana === 1 - d.rol ? esc(r.n) : '', d.gana < 0 ? -1 : d.gana === d.rol ? 0 : 1)).join('')}</div><div class="dos"><button class="grande" id="ir">Otro pique</button><button class="grande claro" id="mar">Ver marcador</button></div></div>`, { clase: 'pagina' });
  $('#ir', m).onclick = lista; $('#mar', m).onclick = marcador; celebra(m, { p: [S.yo, r] }, g, 0);
}
function aviso(a, b) { const m = ver(`<div class="reglas">${mascara(2, 'pierde', 'grande-m')}<h1>${a}</h1><p>${b}</p><button class="grande" id="ok">Volver</button></div>`, { clase: 'pagina' }); $('#ok', m).onclick = vistaSala; }

// --- Entrar -----------------------------------------------------------------------
function arranca() {
  salPrueba(true);
  if (S.yo && !S.cta && !sinClave) return cuenta(arranca); // jugaba desde antes de las claves
  const h = location.hash.slice(1); if (h) history.replaceState(null, '', location.pathname + location.search);
  if (/^p[a-z0-9]{15}$/.test(h)) return void abrePreg(h);
  if (/^a[a-z0-9]{15}$/.test(h)) return void abrePrueba(h);
  if (grupoVale(h)) { if (grupo?.cod === h && grupo.corre) return; return S.yo ? entraGrupo(h) : invitado(h); }
  const L = h.match(/^([a-z0-9]{10})(?:\.([\w-]{8,600}))?(\.0(?:\.(p[a-z0-9]{15}))?)?$/);
  if (L) {
    if (L[4]) daPreg(L[4]).then(si => si && ($('nav [data-v=preguntas]').hidden = false));
    const cod = L[1]; if (sala?.cod === cod && sala.P) return; let l = []; try { l = L[2] ? gente(deLink(L[2])) : []; } catch { /* link cortado: igual sirve la sala */ }
    if (L[3] && l[0]) return !S.yo || S.yo.u === l[0].u ? soyYo(S.yo || l[0], cod, l[1]) : quienEres(cod, [l[0], { u: S.yo.u, n: S.yo.n, m: S.yo.m }]);
    if (S.yo) return l.length === 2 && !l.some(q => q.u === S.yo.u) && S.sala?.cod !== cod ? quienEres(cod, l) : entra(cod, l[0]);
    return l.length === 2 ? quienEres(cod, l) : sinSala(cod, l);
  }
  if (h.includes('.')) return aviso('Este link es de antes', 'Ahora se juega en vivo: entren los dos a la misma sala. Crea la tuya y manda el link nuevo.');
  vistaSala();
}
$$('nav button').forEach(b => b.onclick = () => ({ salas: vistaSalas, sala: vistaSala, lista, preguntas, marcador })[b.dataset.v]());
$('#yo').onclick = hojaCaras; $('#vs').onclick = e => { if (e.target.closest('#vsyo')) hojaCaras(); };
addEventListener('keydown', e => { if (e.key === 'Escape') $('#hc')?.click(); });
$('#marca').onclick = () => S.prueba ? hojaPrueba() : $('#salir').onclick();
$('#salir').onclick = () => { if (grupo?.corre) return salGrupo(); if (sala?.P && !sala.fin) return abandona(); if (sala) suelta(); vistaSala(); };
addEventListener('hashchange', arranca);

// --- La pantalla de carga (está en index.html) --------------------------------------------
// Se va cuando ya están los estilos, las letras y la primera pantalla. Si todo sale guardado del celular, igual se queda un ratito para que no parpadee.
async function listo() {
  await Promise.all($$('link[data-estilo]').map(l => l.media === 'all' ? 0 : new Promise(ok => { l.addEventListener('load', ok); })));
  arranca(); baja(); if (S.cta?.sucio) porSubir(); // quedó algo sin subir la última vez
  await Promise.race([Promise.all(['400 20px Anton', '400 16px Archivo'].map(f => document.fonts.load(f))).catch(() => {}), espera(1500)]);
  const c = $('#carga'); c.style.setProperty('--p', 1); await espera(Math.max(120, QUIETO.matches ? 0 : 550 - performance.now()));
  if (!QUIETO.matches) { c.style.pointerEvents = 'none'; anima($('.diablo', c), [{ scale: 1 }, { scale: 1.35, rotate: '-8deg', offset: .35 }, { scale: 0, rotate: '25deg' }], { duration: 340, fill: 'forwards' }); await anima(c, [{ clipPath: 'circle(150% at 50% 50%)', offset: 0 }, { clipPath: 'circle(75% at 50% 50%)', offset: .4 }, { clipPath: 'circle(0% at 50% 50%)' }], { duration: 360, fill: 'forwards' })?.finished; } c.remove();
  if ('serviceWorker' in navigator && window.caches) navigator.serviceWorker.register('sw.js').then(guardaApp).catch(() => {}); // sin guardado también funciona
}
// La primera vez, lo que ya bajó se guarda en el celular; desde ahí lo reparte sw.js.
async function guardaApp() { const c = await caches.open('picon'); for (const { name: u } of performance.getEntriesByType('resource')) if (u.startsWith(DIRECCION) && /\?v=|\/fuentes\//.test(u) && !await c.match(u)) await c.add(u).catch(() => {}); if (!await c.match(DIRECCION)) await c.add(DIRECCION); }
listo();
