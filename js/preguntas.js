// Preguntas para pelear: una sección aparte, no un juego. Sin turnos ni puntos: sale una pregunta, la conversan y pasan a otra.
// Si están los dos en la sala, ven la misma. También sirve sin sala, por ejemplo si están juntos o en una llamada.
// Las ideas salieron de debates de Corea, Japón, Brasil, Francia, Estados Unidos y de acá; el texto es nuestro.
// Cada tema: nombre, cómo va, cada cuántos días vuelve (0: sale una sola vez) y sus preguntas con un número propio, que no se cambia ni se reusa.
// Del 0 al 119 fueron las primeras; las hicieron todas y solo quedan las que vale la pena volver a contestar. Las que se agreguen llevan números nuevos.
const TEMAS_PREG = [
  ['Adivina', 'Uno pregunta y el otro adivina.', 0, [
    [200, '¿Qué pediría yo si hoy invitas tú?'],
    [201, '¿Qué es lo primero que miro en el celular cuando me despierto?'],
    [202, '¿Qué me molesta más: que llegues tarde o que no avises?'],
    [203, '¿Qué cosa tuya les cuento siempre a mis amigos?'],
    [204, '¿Cuál es mi excusa favorita para no salir?'],
    [205, '¿Con qué frase tuya me pico al toque?'],
    [206, '¿Qué compraría yo primero si me caen mil soles ahorita?'],
    [207, '¿Qué famoso me parece más guapo?'],
    [208, '¿De qué tema puedo hablar una hora sin que nadie me pregunte?'],
    [209, '¿Qué comida no probaría ni aunque me paguen?'],
    [210, '¿Cuánto me dura una cólera contigo? En horas.'],
    [211, '¿Qué hago cuando me dejas en visto?'],
    [212, '¿Qué película o serie he visto mil veces?'],
    [213, '¿Cuál de tus amigos me cae mejor?'],
    [214, '¿Qué mentira chiquita digo casi todos los días?'],
    [215, '¿Qué me da más miedo: una cucaracha voladora, un temblor o tu mamá?'],
    [216, '¿A quién llamaría primero si me meto en un problema?'],
    [217, '¿En qué trabajaría yo si la plata no importara?'],
    [218, '¿Qué pienso de tu última foto? La firme.'],
    [219, '¿A dónde te llevaría el primer día que nos veamos?'],
    [220, '¿Qué emoji uso más contigo?'],
    [221, '¿Qué me compré y ya me arrepentí?'],
    [222, '¿A qué planes digo que sí cuando por dentro no quiero ir?'],
    [223, '¿Qué nota del 1 al 20 me pongo yo como pareja?'],
  ]],
  ['Defiéndelo', 'Un minuto, aunque no te lo creas.', 0, [
    [300, 'Convénceme de que llegar una hora tarde es una muestra de cariño.'],
    [301, 'Convénceme de que dejar en visto es de buena educación.'],
    [302, 'Convénceme de que la Inca Kola es más rica caliente.'],
    [303, 'Convénceme de que el ceviche se come de noche.'],
    [304, 'Convénceme de que quedarse dormido en plena videollamada es romántico.'],
    [305, 'Convénceme de que revisarle el celular al otro es por su bien.'],
    [306, 'Convénceme de que nunca hay que pedir perdón primero.'],
    [307, 'Convénceme de que olvidarse del aniversario no es tan grave.'],
    [308, 'Convénceme de que un audio de cinco minutos es un regalo.'],
    [309, 'Convénceme de que comerse la última papa sin preguntar es lo correcto.'],
    [310, 'Convénceme de que ver el capítulo sin mí fue para cuidarme de los spoilers.'],
    [311, 'Convénceme de que «ya estoy en camino» también vale desde la ducha.'],
    [312, 'Convénceme de que el que pierde en Picón es el que mejor juega.'],
    [313, 'Convénceme de que ser pata de todos tus ex es de gente madura.'],
    [314, 'Convénceme de que gastarse media quincena en zapatillas es una inversión.'],
    [315, 'Convénceme de que un «ok» seco es una respuesta completa.'],
    [316, 'Convénceme de que tu amigo más insoportable es buena gente.'],
    [317, 'Convénceme de que las cucarachas merecen respeto.'],
    [318, 'Convénceme de que hacerse el dormido evita guerras.'],
    [319, 'Convénceme de que mi mamá siempre tiene la razón.'],
  ]],
  ['Esta semana', 'Vuelven cada semana.', 7, [
    [400, '¿Qué hice esta semana que te molestó y no me dijiste?'],
    [401, '¿Quién ganó más discusiones esta semana? Con pruebas.'],
    [402, '¿Cuál fue mi peor mensaje de la semana?'],
    [403, '¿Qué me ibas a contar esta semana y se te pasó?'],
    [404, '¿Quién te hizo renegar más esta semana?'],
    [405, '¿En qué gastaste plata esta semana que no hacía falta?'],
    [406, '¿Qué mentirita dijiste esta semana? A quien sea.'],
    [407, '¿A quién stalkeaste esta semana?'],
    [408, '¿Cuántas horas de celular llevas esta semana? Manda la captura.'],
    [409, '¿Qué hice bien esta semana? Una sola cosa, no exageres.'],
    [410, '¿Cuál fue tu peor roche de la semana?'],
    [411, '¿Qué prometiste esta semana y no cumpliste?'],
    [412, '¿Qué chisme de esta semana todavía no me cuentas?'],
    [413, '¿Quién de los dos estuvo más pesado esta semana?'],
    [414, '¿Qué me quedaste debiendo esta semana?'],
    [415, '¿Qué plan de la próxima semana te da flojera?'],
  ]],
  ['¿Sigues igual?', 'Ya la contestaron. ¿Cambió algo?', 30, [
    [10, '¿A quién tienes silenciado o archivado para que no salga en tu pantalla?'],
    [11, '¿Qué chat no te gustaría que lea ahorita?'],
    [15, '¿Cuántas veces has leído mi mensaje en la barra para no dejarme en visto?'],
    [20, '¿Cuál de mis amigos te cae pésimo? Di el nombre.'],
    [36, '¿Qué gasto mío te parece plata botada?'],
    [38, '¿Quién crees que pone más en esta relación? Con números.'],
    [42, '¿Qué me sigues sacando en cara por dentro?'],
    [45, '¿Qué hago que te molesta y te haces el loco para no pelear?'],
    [52, 'Si viviéramos juntos, ¿qué cosa mía no aguantarías ni una semana?'],
    [58, 'Ponme nota del 1 al 20 como pareja. Y sustenta.'],
    [61, '¿Qué tema evitas conmigo porque ya sabes cómo termina?'],
    [62, 'Si te ofrecen el trabajo de tu vida en otro país y yo no puedo ir, ¿te vas?'],
    [66, 'Si pudieras cambiar una sola cosa de mí, ¿cuál sería?'],
    [97, '¿Quién empieza las peleas?'],
    [98, '¿Quién pide perdón menos?'],
  ]],
];
const PICANTES = Object.fromEntries(TEMAS_PREG.flatMap(([, , cada, l], t) => l.map(([i, p]) => [i, { p, t, cada }])));
// La sección solo aparece en los celulares que abrieron una vez el link privado. Acá está solo su huella, no el link.
const HUELLA_PREG = '37277d7dd2dbde7067c52552e8736e890de8550d1cdb473b12717bc70e570411';
async function llavePregVale(llave) { const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(llave)))].map(b => b.toString(16).padStart(2, '0')).join(''); return h === HUELLA_PREG; }
async function daPreg(llave) { if (!await llavePregVale(llave)) return false; S.conPreg = llave; guarda(); if (sala?.listo) sala.manda('conpreg', 1); return true; }
async function abrePreg(llave) { if (!await daPreg(llave)) return vistaSala(); S.yo ? preguntas() : conPerfil(preguntas); pista('Ya tienes las preguntas', 2600); }
const juntosPreg = () => conectado() && !!sala.otroPreg; // el otro también las tiene
let temaPreg = -1; // -1: de todo un poco
const pregVale = x => Number.isInteger(x?.i) ? !!PICANTES[x.i] : typeof x?.p === 'string' && !!x.p.trim();
const textoPreg = x => Number.isInteger(x.i) ? PICANTES[x.i].p : x.p.slice(0, 160);
// Las de una sola vez se anotan en S.pvistas y no vuelven. Las que vuelven guardan en S.pcuando el último día que salieron.
const PRIMERAS_PREG = new Date(2026, 11, 29).getTime(); // las primeras se terminaron ese día: desde ahí se cuenta el mes
const diaDe = ts => { const d = new Date(ts); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const tocaPreg = i => { const ts = S.pcuando?.[i] || (i < 120 ? PRIMERAS_PREG : 0); return ts ? diaDe(ts) + PICANTES[i].cada : 0; }; // el día en que vuelve
const librePreg = i => PICANTES[i].cada ? tocaPreg(i) <= diaDe(Date.now()) : !(S.pvistas || []).includes(i);
const delTema = () => Object.keys(PICANTES).map(Number).filter(i => temaPreg < 0 || PICANTES[i].t === temaPreg);
function yaSalio(i) { if (PICANTES[i].cada) (S.pcuando ??= {})[i] = Date.now(); else if (!(S.pvistas ??= []).includes(i)) S.pvistas.push(i); }
function otraPreg() { const libres = delTema().filter(i => librePreg(i) && i !== S.preg?.i); libres.length ? ponPreg({ i: azarDe(libres) }) : preguntas(true, true); }
function ponPreg(x) { S.preg = x; if (Number.isInteger(x.i)) yaSalio(x.i); guarda(); if (juntosPreg()) sala.manda('preg', x); preguntas(true); }
function cuandoVuelven() { // la fecha de la primera que vuelve
  const l = delTema().filter(i => PICANTES[i].cada).map(tocaPreg); if (!l.length) return ''; const d = Math.max(Math.min(...l), diaDe(Date.now()) + 1);
  return new Date(d * 864e5).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', timeZone: 'UTC' });
}
function recibePreg(s, x) { // el otro pasó de pregunta
  if (!S.conPreg || !pregVale(x)) return; S.preg = Number.isInteger(x.i) ? { i: x.i } : { p: x.p.slice(0, 160), de: s.otro.n }; if (Number.isInteger(x.i)) yaSalio(x.i); guarda();
  if (vista === 'preguntas') { preguntas(true); vibra(30); } else if (vista && Date.now() - (s.avisoP || 0) > 60000) { s.avisoP = Date.now(); pista(`${s.otro.n} está en Preguntas`, 3000); }
}
function preguntas(cambio, fin) { // fin: ya no quedan en este tema
  if (!S.conPreg) return vistaSala();
  if (!fin && !pregVale(S.preg)) return otraPreg(); const x = S.preg, T = !fin && Number.isInteger(x.i) && TEMAS_PREG[PICANTES[x.i].t], t = fin ? '' : T ? T[0] : x.de ? `Te pregunta ${esc(x.de)}` : 'Tu pregunta', f = fin && cuandoVuelven();
  const dentro = fin ? `<blockquote>${temaPreg < 0 ? 'Ya las hicieron todas' : f ? 'Por ahora no quedan' : 'De estas ya no quedan'}</blockquote>${f ? `<small>${temaPreg < 0 ? 'Algunas vuelven' : 'Vuelven'} el ${f}.</small>` : ''}` : `<p>${t}</p><blockquote>${esc(textoPreg(x))}</blockquote>${T ? `<small>${T[1]}</small>` : ''}`;
  const m = ver(`<h1 class="titulo">Preguntas para pelear</h1><div class="temas" role="group" aria-label="Temas">${[['De todo'], ...TEMAS_PREG].map(([n], i) => `<button data-t="${i - 1}" aria-pressed="${i - 1 === temaPreg}">${n}</button>`).join('')}</div><div class="tarjeta">${dentro}</div><button class="grande" id="otra"${fin ? ' hidden' : ''}>Otra pregunta</button><div class="juntos"><span class="nota">${!fin && juntosPreg() ? `${esc(sala.otro.n)} ve la misma.` : ''}</span><button class="enlace" id="mia">Escribir la mía</button></div>`, { nav: 'preguntas', clase: 'pagina' + (cambio === true ? ' quieta' : '') });
  const fila = $('.temas', m), act = $('.temas [aria-pressed=true]', m); fila.scrollLeft = act.offsetLeft - (fila.clientWidth - act.offsetWidth) / 2;
  if (cambio === true) anima($('.tarjeta', m), [{ translate: '40px 0', rotate: '3deg', opacity: 0 }, { translate: '0 0', rotate: '0deg', opacity: 1 }], { duration: 220 });
  $$('.temas button', m).forEach(b => b.onclick = () => { temaPreg = +b.dataset.t; otraPreg(); }); $('#otra', m).onclick = otraPreg;
  $('#mia', m).onclick = () => { $('.tarjeta', m).innerHTML = '<label for="prop">Tu pregunta</label><input id="prop" maxlength="160" autocomplete="off">'; $('#otra', m).hidden = false; $('#otra', m).textContent = 'Preguntar'; $('#mia', m).textContent = 'Cancelar'; $('#mia', m).onclick = () => preguntas(true, fin); $('#prop', m).focus(); $('#otra', m).onclick = () => { const p = $('#prop', m).value.trim(); p ? ponPreg({ p }) : $('#prop', m).focus(); }; };
}
