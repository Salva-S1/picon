// Preguntas para pelear: se turnan. Uno pregunta, el otro contesta y el que preguntó decide si le cree; cada tercera la responden los dos a la vez.
// Nada queda en el marcador: es para conversar (o discutir). El estado va completo en cada mensaje, así que si uno se cae, al volver sigue donde estaban.
// Las ideas salieron de debates y juegos de Corea, Japón, Brasil, Francia, Estados Unidos y de acá; el texto es nuestro.
const PICANTES = [
  // Ex y pasado
  '¿Todavía sigues a algún ex en redes? ¿Por qué no lo has borrado?', '¿Cuándo fue la última vez que buscaste el perfil de un ex?', 'Si tu ex te escribe «¿cómo estás?», ¿contestas? ¿Me lo cuentas?', '¿Qué hacía mejor tu ex que yo?', '¿Guardas fotos, chats o regalos de alguien de antes?', '¿Le darías la mano a tu ex si te pide un favor grande?', '¿Hay alguien de tu pasado que me debería preocupar?', '¿Alguna vez me llamaste, o casi, con el nombre de otra persona?', '¿Qué versión de una historia me contaste recortada?', '¿Qué dijiste de mí la primera vez que me viste?',
  // Celular y redes
  '¿A quién tienes silenciado o archivado para que no salga en tu pantalla?', '¿Qué chat no te gustaría que lea ahorita?', '¿Quién te reacciona a todas las historias y nunca me lo has comentado?', '¿A quién le darías like si supieras que no me voy a enterar?', '¿Por qué a veces estás en línea y a mí no me contestas?', '¿Cuántas veces has leído mi mensaje en la barra para no dejarme en visto?', '¿Qué fue lo último que borraste de tu celular para que yo no lo vea?', '¿Alguna vez me dijiste «ya me dormí» y seguías en el celular?', '¿Qué publicación mía te dio roche ajeno?', '¿Has revisado mi última conexión? ¿Cuántas veces esta semana?',
  // Amigos y terceros
  '¿Cuál de mis amigos te cae pésimo? Di el nombre.', '¿Cuál de mis amigos te parece más guapo?', '¿Qué amigo tuyo no me pasa ni con agua?', '¿Quién de tu trabajo o tus estudios te parece guapo?', '¿Qué cosas nuestras les cuentas a tus amigos?', 'Si tu mejor amigo me saca la vuelta contigo de testigo, ¿a quién le crees primero?', '¿Alguien te ha coqueteado desde que estamos juntos y no me lo dijiste?', '¿Irías a tomar algo a solas con alguien que gusta de ti si «es solo amistad»?', '¿A qué persona cercana a mí no soportas en las reuniones?', '¿Quién te aconsejó alguna vez que me dejaras?',
  // Familia y plata
  '¿Quién de mi familia te cae peor?', 'Si tu mamá y yo peleamos, ¿de qué lado te pones?', '¿Qué costumbre de mi casa te parece rarísima?', '¿Qué crítica de tu familia sobre mí te guardaste?', '¿Cuánto fue lo más caro que compraste y no me contaste?', '¿Alguna vez mentiste sobre lo que te costó algo?', '¿Qué gasto mío te parece plata botada?', 'Si te ganas 50 mil soles mañana, ¿cuánto me toca?', '¿Quién crees que pone más en esta relación? Con números.', '¿Me prestarías plata sin preguntar para qué?',
  // Peleas pendientes
  '¿Qué pelea me hiciste creer que gané, pero sigues pensando que tenías razón?', '¿Por qué cosa me pediste perdón sin sentirlo?', '¿Qué me sigues sacando en cara por dentro?', '¿Cuál fue la excusa más floro que me has dado?', '¿En qué me mentiste y nunca me di cuenta?', '¿Qué hago que te molesta y te haces el loco para no pelear?', '¿Cuándo fue la última vez que te hiciste el dormido?', '¿Qué plan inventaste para no salir conmigo?', '¿Qué regalo mío no te gustó?', '¿Qué foto mía subirías solo por venganza?', '¿Qué me criticas delante de otros?', '¿En qué discusión reciente sabías que estabas mal y seguiste?',
  // Hábitos
  'Si viviéramos juntos, ¿qué cosa mía no aguantarías ni una semana?', '¿Qué ropa mía botarías hoy mismo?', '¿Qué opinión mía te parece una tontería?', '¿Qué hago mal y me dejo enseñar por todos menos por ti?', '¿Qué comida mía dijiste que estaba rica y era mentira?', '¿Qué chiste mío ya no te da risa?', 'Ponme nota del 1 al 20 como pareja. Y sustenta.', '¿Qué es lo más egoísta que he hecho?', '¿En qué soy más terco de lo que admito?', '¿Qué tema evitas conmigo porque ya sabes cómo termina?',
  // Supuestos
  'Si te ofrecen el trabajo de tu vida en otro país y yo no puedo ir, ¿te vas?', 'Si te doy a elegir: un mes sin celular o un mes sin mí, ¿qué eliges?', 'Si me convierto en cucaracha, ¿me cuidas o me das un sayonarazo?', 'Si nos perdemos en la sierra y hay un solo pan, ¿cómo lo repartes?', 'Si pudieras cambiar una sola cosa de mí, ¿cuál sería?', 'Si terminamos, ¿quién se queda con los amigos en común?', 'Si te enteras de algo feo de mí por otra persona, ¿me preguntas o investigas?', 'Si hago un viaje de amigos de dos semanas, ¿qué me prohibirías?', 'Si me quedo sin chamba un año, ¿me aguantas?', 'Si mi mejor amigo te confiesa que gusta de ti, ¿me lo dices el mismo día?',
];
// Los dos contestan a la vez. Con 1 al final se elige persona; sin él, si está bien o no.
const DE_A_DOS = [
  ['En la mesa, tu pareja le ayuda a tu amigo a separar una hojita pegada de su comida. ¿Normal?'], ['Tu pareja le pela los langostinos a otra persona porque «no sabe pelarlos». ¿Normal?'], ['Tu pareja le sube el cierre de la casaca a tu amigo. ¿Normal?'], ['Prestarle tu casaca a alguien que tiene frío, estando tu pareja al lado. ¿Normal?'], ['Seguir siendo pata de tu ex. ¿Normal?'], ['Darle like a la foto en ropa de baño de alguien que no conoces. ¿Normal?'], ['Ir al cine a solas con un amigo que antes te gustaba. ¿Normal?'], ['Borrar un chat «para que no se malinterprete». ¿Normal?'],
  ['Ver el siguiente capítulo de la serie que veían juntos. ¿Se perdona?'], ['Compartir audífonos en el bus con alguien del trabajo. ¿Normal?'], ['Tener a tu pareja sin foto en redes «porque eres reservado». ¿Normal?'], ['Pedir la clave del celular. ¿Normal?'], ['Contarle a tu mamá las peleas de pareja. ¿Normal?'], ['Dividir la cuenta exacta, con céntimos. ¿Normal?'], ['Irte a dormir peleado. ¿Normal?'], ['Decir «haz lo que quieras» cuando no quieres que lo haga. ¿Normal?'], ['Dar tiempo en una relación. ¿Existe?'], ['Llegar media hora tarde y decir «ya estoy en camino» desde tu cama. ¿Normal?'], ['Comerse lo último que quedaba sin preguntar. ¿Normal?'], ['Que tu pareja vaya solo a una boda donde está su ex. ¿Normal?'], ['Hablar todos los días con un amigo que te confesó que le gustabas. ¿Normal?'], ['Bailar pegado con otra persona en un tono. ¿Normal?'], ['Mentir para evitar una pelea. ¿Se vale?'], ['Que un coqueteo solo por chat cuente como sacar la vuelta. ¿De acuerdo?'],
  ['¿Quién es más celoso, pero jura que no?', 1], ['¿Quién empieza las peleas?', 1], ['¿Quién pide perdón menos?', 1], ['¿Quién tiene más cosas escondidas en el celular?', 1], ['¿Quién se demora más en contestar?', 1], ['¿Quién exagera cuando cuenta una historia?', 1], ['¿Quién es más tacaño?', 1], ['¿Quién se pica más cuando pierde?', 1], ['¿Quién se hace más la víctima?', 1], ['¿Quién saca más en cara cosas de hace un año?', 1], ['¿Quién sería más difícil de aguantar viviendo juntos?', 1], ['¿Quién cede más?', 1], ['¿Quién tiene los amigos más insoportables?', 1], ['¿Quién tiene la familia más complicada?', 1], ['¿Quién cambia de humor sin avisar?', 1], ['¿Quién se cree más chistoso de lo que es?', 1], ['¿Quién le contestaría primero a un ex?', 1], ['¿Quién miente peor?', 1], ['¿Quién gasta más en tonterías?', 1], ['¿Quién se queda dormido en plena conversación?', 1], ['¿Quién da más consejos y no sigue ninguno?', 1], ['¿Quién ganaría un juicio por esta relación?', 1], ['¿Quién se arregla más para salir con sus amigos que para salir contigo?', 1], ['¿Quién necesita tener siempre la última palabra?', 1],
];
const PQ = () => S.sala?.preg;
const enPreguntas = () => !!$('.pregunta');
const nuevaPreg = (n, antes) => { // cada tercera es para los dos
  const p = [S.yo.u, sala.otro.u].sort(), dos = n % 3 === 2; return { n, f: 0, de: dos ? '' : p[(n - Math.floor(n / 3)) % 2], p: dos ? azar(S.sala.cod + 'dos' + Math.floor(n / 3 / DE_A_DOS.length)).baraja(DE_A_DOS.map((_, i) => i))[Math.floor(n / 3) % DE_A_DOS.length] : '', r: '', j: '', v: {}, t: antes || {} };
};
const cuentaP = (E, u, k) => E.t[u]?.[k] || 0;
function sumaP(E, u, k) { const t = copiaDe(E.t); t[u] = { floro: 0, paso: 0, ...t[u] }; t[u][k]++; return t; }
function mandaPreg() { guarda(); sala.manda('preg', PQ()); pintaPreg(); }
function limpiaPreg(x, u) {
  const nos = [S.yo.u, u], txt = (t, l) => typeof t === 'string' ? t.slice(0, l) : ''; if (!x || !Number.isInteger(x.n) || x.n < 0 || x.n > 1e6 || ![0, 1, 2, 3].includes(x.f)) return null; const dos = x.n % 3 === 2;
  if (dos ? !DE_A_DOS[x.p] : !nos.includes(x.de)) return null; const quien1 = dos && DE_A_DOS[x.p][1], v = {}, t = {};
  nos.forEach(k => { const w = x.v?.[k]; if (dos && (quien1 ? nos.includes(w) : w === 0 || w === 1)) v[k] = w; const q = x.t?.[k]; if (q) t[k] = { floro: lim(Math.trunc(+q.floro) || 0, 0, 9999), paso: lim(Math.trunc(+q.paso) || 0, 0, 9999) }; });
  return { n: x.n, f: dos ? 0 : x.f, de: dos ? '' : x.de, p: dos ? x.p : txt(x.p, 160), r: txt(x.r, 160), j: ['creo', 'floro', 'paso'].includes(x.j) ? x.j : '', v, t };
}
// Llega el estado del otro: gana el que va más adelante; si van igual, se juntan los votos.
function recibePreg(s, x) {
  const E = limpiaPreg(x?.E || x, s.otro.u), mio = PQ(); if (!E) return; const callado = !!x.E;
  if (mio && (mio.n > E.n || mio.n === E.n && mio.f > E.f)) return; if (mio && mio.n === E.n) E.v = { ...E.v, ...mio.v };
  const igual = JSON.stringify(mio) === JSON.stringify(E); S.sala.preg = E; guarda(); if (enPreguntas()) { if (!igual) pintaPreg(); return; }
  if (callado || S.sala.P && !s.fin) return; if (vista && !s.dejoPreg) { vibra(80); pintaPreg(); } else pista(E.f === 1 && E.de !== S.yo.u ? `${s.otro.n} te hizo una pregunta` : `${s.otro.n} está en las preguntas`, 3000);
}
function preguntas() { if (!conectado()) return vistaSala(); sala.dejoPreg = false; if (!PQ()) S.sala.preg = nuevaPreg(0); mandaPreg(); pista(''); }
const OPINA = ['Sí', 'Ni hablar'];
function pintaPreg() {
  const s = sala, E = PQ(), yo = S.yo.u, o = s.otro, n = esc(o.n), dos = !E.de, mia = E.de === yo, cab = `<p class="cuando">Pregunta ${E.n + 1}</p>`, cita = t => `<blockquote>${esc(t)}</blockquote>`, cambia = (x) => { Object.assign(E, x); mandaPreg(); };
  const sigue = `<button class="grande" id="sig">Siguiente</button>`, burla = `<div id="blanco">${mascara(o.m, 'normal', 'grande-m')}</div>`;
  const tanteo = [[S.yo, 'Tú'], [o, n]].map(([p, x]) => `${x}: ${cuentaP(E, p.u, 'floro')} ${cuentaP(E, p.u, 'floro') === 1 ? 'floro' : 'floros'} y ${cuentaP(E, p.u, 'paso')} ${cuentaP(E, p.u, 'paso') === 1 ? 'paso' : 'pasos'}`).join(' · '); let h;
  if (dos) {
    const [t, persona] = DE_A_DOS[E.p], va = E.v[yo], vo = E.v[o.u], ops = persona ? [[yo, 'Yo'], [o.u, n]] : [[0, OPINA[0]], [1, OPINA[1]]], dice = (v, de) => persona ? v === yo ? de === yo ? 'Yo' : esc(S.yo.n) : de === yo ? n : 'Yo' : OPINA[v];
    h = va === undefined ? `<p class="cuando">Los dos a la vez</p>${cita(t)}<div class="dos">${ops.map(([k, x], i) => `<button class="grande ${i ? 'claro' : ''}" data-v="${k}">${x}</button>`).join('')}</div><p class="nota">${vo === undefined ? 'Ninguno ve lo del otro hasta que contesten los dos.' : `${n} ya contestó.`}</p>`
      : vo === undefined ? `<p class="cuando">Los dos a la vez</p>${cita(t)}<p class="espera">Falta que conteste ${n}</p>`
      : `<h1>${va === vo ? 'Están de acuerdo' : '¡A pelear!'}</h1>${cita(t)}<div class="esquinas"><div>${mascara(S.yo.m, va === vo ? 'gana' : 'golpe')}<span>Tú dices</span><b>${dice(va, yo)}</b></div><div id="blanco">${mascara(o.m, va === vo ? 'gana' : 'golpe')}<span>${n} dice</span><b>${dice(vo, o.u)}</b></div></div>${va === vo ? '' : `<p>Tienen un minuto cada uno para defenderse.</p>${tiros()}`}${sigue}`;
  } else if (E.f === 0) {
    if (mia) { const ya = S.sala.hechas || [], libres = PICANTES.map((_, i) => i).filter(i => !ya.includes(i)); if (s.opP?.n !== E.n) s.opP = { n: E.n, l: azar(nuevoId()).baraja(libres.length < 3 ? PICANTES.map((_, i) => i) : libres).slice(0, 3) }; }
    h = mia ? `<h1>Pregúntale a ${n}</h1><div class="castigos">${s.opP.l.map(i => `<button data-q="${i}">${PICANTES[i]}</button>`).join('')}</div><button class="enlace" id="otras">Dame otras</button><label for="prop">O hazle la tuya</label><input id="prop" maxlength="160" autocomplete="off"><button class="grande" id="ok" disabled>Preguntar</button>`
      : `${burla}<h1>Te toca contestar</h1><p class="espera">${n} está eligiendo con qué fregarte</p>`;
  } else if (E.f === 1) {
    h = mia ? `${burla}${cita(E.p)}<p class="espera">${n} está pensando cómo salvarse</p>` : `<p class="cuando">${n} pregunta</p>${cita(E.p)}<label for="res">Tu respuesta</label><input id="res" maxlength="160" autocomplete="off"><button class="grande" id="ok">Contestar</button><div class="juntos"><button class="enlace" id="voz">Se lo digo por llamada</button><button class="enlace" id="paso">Paso</button></div>`;
  } else if (E.f === 2) {
    const r = E.r ? cita(E.r) : `<p>${mia ? `${n} te lo dice por llamada.` : 'Díselo por llamada.'}</p>`; h = `<p class="cuando">${esc(E.p)}</p>${r}${mia ? `<h1>¿Le crees?</h1><div class="dos"><button class="grande" id="creo">Te creo</button><button class="grande claro" id="floro">Puro floro</button></div>` : `<p class="espera">${n} está viendo si te cree</p>`}`;
  } else h = `<h1>${E.j === 'paso' ? `${mia ? n : 'Tú'} ${mia ? 'pasó' : 'pasaste'}` : E.j === 'floro' ? '¡Puro floro!' : 'Te salvaste'}</h1><p class="cuando">${esc(E.p)}</p>${E.j !== 'paso' && E.r ? cita(E.r) : ''}${E.j === 'paso' ? '<p>Algo esconde.</p>'.replace('esconde', mia ? 'esconde' : 'escondes') : ''}${E.j !== 'creo' ? `${burla}${tiros()}` : ''}${sigue}`.replace('Te salvaste', mia ? 'Le creíste' : 'Te salvaste');
  const llave = `${E.n}-${E.f}-${Object.keys(E.v).length}`, nuevo = s.llaveP !== llave || !enPreguntas(); if (!nuevo) return; s.llaveP = llave;
  const escrito = $('#prop')?.value || '', m = ver(`<div class="reglas pregunta">${dos || E.f === 1 && !mia ? '' : cab}${h}<p class="nota">${tanteo}</p></div>`, { clase: 'pagina' }), pon = (i, f) => { if ($(i, m)) $(i, m).onclick = f; };
  $$('[data-v]', m).forEach((b, i) => b.onclick = () => { E.v[yo] = DE_A_DOS[E.p][1] ? b.dataset.v : i; mandaPreg(); });
  const pregunta = (t, i) => { if (i !== undefined) S.sala.hechas = [...(S.sala.hechas || []), i].slice(-(PICANTES.length - 6)); cambia({ f: 1, p: t }); };
  $$('[data-q]', m).forEach(b => b.onclick = () => pregunta(PICANTES[b.dataset.q], +b.dataset.q)); pon('#otras', () => { s.opP = null; s.llaveP = ''; pintaPreg(); });
  if ($('#prop', m)) { $('#prop', m).value = escrito; $('#prop', m).oninput = e => { $('#ok', m).disabled = !e.target.value.trim(); }; pon('#ok', () => pregunta($('#prop', m).value.trim())); }
  if ($('#res', m)) pon('#ok', () => { const t = $('#res', m).value.trim(); if (!t) return $('#res', m).focus(); cambia({ f: 2, r: t }); });
  pon('#voz', () => cambia({ f: 2, r: '' })); pon('#paso', () => cambia({ f: 3, j: 'paso', t: sumaP(E, yo, 'paso') }));
  pon('#creo', () => cambia({ f: 3, j: 'creo' })); pon('#floro', () => cambia({ f: 3, j: 'floro', t: sumaP(E, o.u, 'floro') }));
  pon('#sig', () => { S.sala.preg = nuevaPreg(E.n + 1, E.t); mandaPreg(); }); if ($('.tiros', m)) { armaTiros(s, 4); $('#quedan', m).textContent = 'Tírale algo, se lo merece.'; }
  const pelea = dos && Object.keys(E.v).length === 2 && E.v[yo] !== E.v[o.u]; if (pelea || E.f === 3 && E.j === 'floro') { golpe($('h1', m), pelea ? '¡PELEA!' : '¡FLORO!', { tam: 240 }); vibra([90, 40, 120]); } else if (E.f === 1 && !mia) vibra(80);
}
