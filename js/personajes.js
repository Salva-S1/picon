// Los personajes: cada jugador escoge uno. cara(i, gesto) dibuja la cabeza (120 × 140, con cuernos y plumas que se salen un poco);
// ring(a, b) es la portada, un afiche chicha con los dos frente a frente. Lo que se mueve está en personajes.css.
// Los famosos son caricaturas hechas a mano, con cariño y con el nombre cambiado. Es un juego de casa: no se vende.
// Gestos: normal, gana, pierde, golpe (le acaban de dar) y izq, cen, der (para dónde mira, en Penales).
const TRAZO = '#1A1210', LINEA = `stroke="${TRAZO}" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"`;
const pieza = (d, color, mas = '') => `<path d="${d}" fill="${color}" ${LINEA} ${mas}/>`;
const raya = (d, grosor = 4, color = TRAZO) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`;
const punto = (x, y, r, color, borde = true) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${borde ? LINEA : ''}/>`;
const espejo = s => `${s}<g transform="translate(120 0) scale(-1 1)">${s}</g>`;
const parte = (clase, s, d) => `<g class="${clase}"${d === undefined ? '' : ` style="--d:${d}s"`}>${s}</g>`;

// Un ojo según el gesto. o: tamaño, color del iris y cosas propias del personaje (pestañas, párpado…).
function ojo(x, y, g, { r = 12, p = 5.5, blanco = '#fff', iris = '', antes = '', despues = '' } = {}) {
  if (g === 'pierde') return `${antes}${raya(`M${x - r * .62} ${y - r * .62}l${r * 1.24} ${r * 1.24}m0-${r * 1.24}l-${r * 1.24} ${r * 1.24}`, 6.5)}`;
  if (g === 'gana') return `${antes}${raya(`M${x - r} ${y + 5}Q${x} ${y - r * 1.45} ${x + r} ${y + 5}`, 6)}${despues}`;
  const lado = { izq: -1, der: 1 }[g] || 0, R = g === 'golpe' ? r * 1.32 : r, P = g === 'golpe' ? 2.8 : p, dx = lado * (R - P - 1.5), centro = x < 60 ? 1.8 : -1.8;
  return `${antes}<circle cx="${x}" cy="${y}" r="${R}" fill="${blanco}" ${LINEA}/><g class="${lado || g === 'cen' || g === 'golpe' ? '' : 'pup'}">${iris ? `<circle cx="${x + dx * .8 + (lado || g === 'cen' ? 0 : centro)}" cy="${y + 1}" r="${P + 3}" fill="${iris}"/>` : ''}<circle cx="${x + dx + (lado || g === 'cen' ? 0 : centro)}" cy="${y + 1}" r="${P}" fill="${TRAZO}"/>${g === 'golpe' ? '' : `<circle cx="${x + dx + (lado || g === 'cen' ? 0 : centro) + P * .35}" cy="${y - P * .3}" r="${P * .34}" fill="#fff"/>`}</g>${g === 'golpe' ? '' : despues}`;
}
const par = (x1, x2, y, g, o = {}) => ojo(x1, y, g, typeof o === 'function' ? o(-1) : o) + ojo(x2, y, g, typeof o === 'function' ? o(1) : o);

// La boca: habla, se mata de risa, tiembla o se queda en «O» con un diente volando.
function boca(x, y, w, g, { dientes = 1, labio = '', lengua = '#F0564A', dentro = '#4A0E16' } = {}) {
  const h = w / 2, borde = labio ? `stroke="${labio}" stroke-width="6" stroke-linejoin="round"` : LINEA;
  if (g === 'gana') return parte('boca rie', `<path d="M${x - h} ${y - 5}Q${x} ${y + 1} ${x + h} ${y - 5}Q${x + h * .86} ${y + w * .56} ${x} ${y + w * .56}T${x - h} ${y - 5}z" fill="${dentro}" ${borde}/><path d="M${x - h * .5} ${y + w * .43}q${h * .5} -${w * .24} ${h} 0-${h * .5} ${w * .16}-${h} 0z" fill="${lengua}" class="lengua"/>${dientes ? `<path d="M${x - h * .82} ${y - 2}Q${x} ${y + 3} ${x + h * .82} ${y - 2}l-${h * .1} ${w * .13}Q${x} ${y + w * .17} ${x - h * .72} ${y - 2 + w * .13}z" fill="#fff"/>` : ''}`);
  if (g === 'pierde') return parte('boca llora', `<path d="M${x - h * .8} ${y + 9}q${h * .4} -13 ${h * .8} -3t${h * .8} -3" fill="none" stroke="${labio || TRAZO}" stroke-width="6" stroke-linecap="round"/>`);
  if (g === 'golpe') return `<ellipse cx="${x + 3}" cy="${y + 6}" rx="${w * .24}" ry="${w * .3}" fill="${dentro}" ${borde}/><g class="diente"><path d="M${x + h * .9} ${y - 2}l9-3 2 9-4-2-5 4z" fill="#fff" stroke="${TRAZO}" stroke-width="2.500"/></g>`;
  return parte('boca habla', `<path d="M${x - h} ${y - 3}Q${x} ${y + 3} ${x + h} ${y - 3}Q${x + h * .7} ${y + w * .34} ${x} ${y + w * .34}T${x - h} ${y - 3}z" fill="${dentro}" ${borde}/>${dientes ? `<path d="M${x - h * .78} ${y}Q${x} ${y + 4} ${x + h * .78} ${y}l-${h * .12} ${w * .11}Q${x} ${y + w * .17} ${x - h * .66} ${y + w * .11}z" fill="#fff"/>` : ''}`);
}
const cejas = (y, g, color = TRAZO, x = 38, w = 13, grosor = 7) => { const q = g === 'pierde' ? 7 : g === 'gana' || g === 'golpe' ? -9 : -4, b = g === 'pierde' ? -4 : g === 'gana' || g === 'golpe' ? -4 : 5; return parte('ceja', raya(`M${x - w} ${y + (g === 'pierde' ? 4 : 0)}Q${x} ${y + q} ${x + w} ${y + b}`, grosor, color)) + parte('ceja otra', raya(`M${120 - x + w} ${y + (g === 'pierde' ? 4 : 0)}Q${120 - x} ${y + q} ${120 - x - w} ${y + b}`, grosor, color)); };

const PIEL = '#E0A26B', SOMBRA = '#C98455';
// Piezas que comparten varios: orejas, narices, rubor, ojos maquillados y hombros (los de la cabeza y los de la portada).
const orejas = c => espejo(parte('oreja', pieza('M20 64q-15-7-14 9t16 14z', c)));
const nariz = (y, c) => pieza(`M60 ${y}q-11 14-7 19t14 0q4-5-7-19z`, c);
const naricita = (y, c) => raya(`M54 ${y}q6 5 12 0`, 3.5, c);
const rubor = c => espejo(`<circle cx="33" cy="91" r="8" fill="${c}" opacity=".55"/>`);
const maquilla = (y, sombra, iris, r = 11.5) => lado => ({ r, p: 5, iris, antes: `<path d="M${60 + lado * 6} ${y - 4}q${lado * 14}-22 ${lado * 33}-3l${-lado * 5} 9z" fill="${sombra}"/>`, despues: raya(`M${60 + lado * 8} ${y - 5}q${lado * 12}-14 ${lado * 26}-1m${-lado * 11}-7l${lado * 3}-7m${lado * 4} 10l${lado * 8}-6m${-lado * 4} 9l${lado * 9}-1`, 4) });
const hombros = (c, mas = '') => parte('hombros', pieza('M2 148q4-22 34-28l24 8 24-8q30 6 34 28z', c) + mas); // en la portada no salen: ahí está el cuerpo entero
const cuello = c => parte('hombros', pieza('M44 112h32l4 34H40z', c));
// Un puño que agarra algo, trenzas con su lazo, una flor de cinco pétalos y la nariz de clown con su hilo.
const puno = (piel, manga) => pieza('M83 152l4-17h26l4 17z', manga) + pieza('M85 139q-5-18 4-21 5-3 9 1 5-4 9 0 8-1 8 7 1 8-3 13-13 4-27 0z', piel) + raya('M97 119v7M107 119v7', 2.5);
const trenzones = (pelo, lazo) => espejo(parte('trenzon', [80, 95, 110].map(y => pieza(`M1 ${y}q10-11 20 0 1 12-10 16-11-4-10-16z`, pelo)).join('') + pieza('M11 128l-12-6v14zM11 128l12-6v14z', lazo) + punto(11, 129, 4, lazo)));
const flor = (x, y, c, r = 6) => `<g fill="none" stroke-linecap="round" stroke-dasharray="0 ${(r * 1.2566).toFixed(2)}"><circle cx="${x}" cy="${y}" r="${r}" stroke="${TRAZO}" stroke-width="${r * 1.3 + 5}"/><circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${r * 1.3}"/></g>` + punto(x, y, (r * .6).toFixed(1), '#FFE83D', false);
const plumon = (x, y, c, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})">${pieza('M-13 0l5-6-2-7 8 1 4-7 5 7 7-1-2 7 5 6-6 4 1 7-8-2-5 6-4-6-8 1 2-7z', c)}</g>`;
const payaso = y => espejo(raya(`M20 ${y - 11}q14 4 28 10`, 1.8, '#6A6270')) + parte('narizota', punto(60, y, 14, '#E5322D') + `<circle cx="55" cy="${y - 5}" r="4" fill="#FF9A8E"/>`);
const HOMBROS = 'M-98 160q2-90 56-102l22-8h40l22 8q54 12 56 102z', espejoC = s => `${s}<g transform="scale(-1 1)">${s}</g>`;
const MASCARAS = [
  { // Diablada puneña: cachos de colores, ojazos y víboras en la frente
    n: 'Diablo', a: '#E5322D', b: '#FFC62B', c: '#2BB24C', tam: .88,
    dibuja(g) {
      const vibora = (x, t, d) => parte('vibora', `<g transform="translate(${x} 26) ${t}"><path d="M0 4q-11-9 0-19t1-15" fill="none" stroke="${TRAZO}" stroke-width="12" stroke-linecap="round"/><path d="M0 4q-11-9 0-19t1-15" fill="none" stroke="#2BB24C" stroke-width="6.500" stroke-linecap="round"/>${pieza('M-8-32q0-10 9-10t9 10-9 9-9-9z', '#2BB24C')}<circle cx="-2" cy="-34" r="2" fill="${TRAZO}"/><circle cx="5" cy="-34" r="2" fill="${TRAZO}"/><path d="M1-42v-6m0 0-3-4m3 4 3-4" class="bifida" stroke="#E5322D" stroke-width="2.500" stroke-linecap="round" fill="none"/></g>`, d);
      return espejo(parte('cacho', pieza('M28 40Q-8 32-12-10-3 6 20 8 40 10 48 26z', '#FFC62B') + `<path d="M-6 8l11-4M4 22l11-13M16 33l10-22" stroke="#1557D0" stroke-width="5" stroke-linecap="round"/>`) + parte('oreja', pieza('M20 62Q2 54-7 42-9 78 18 88z', '#C9211C')))
        + vibora(43, 'rotate(-24) scale(.72)', -.4) + vibora(77, 'rotate(24) scale(-.72 .72)', -.8)
        + pieza('M60 18C92 18 107 38 105 64c-1 18-6 27-9 40-5 19-19 30-36 30s-31-11-36-30c-3-13-8-22-9-40C13 38 28 18 60 18z', '#E5322D') + vibora(60, '', 0)
        + parte('barba', pieza('M36 122q6 8 5 15l8-5 3 11 8-7 8 7 3-11 8 5q-1-7 5-15z', '#FFC62B'))
        + `<g class="ojos">${espejo(`<circle cx="37" cy="64" r="20" fill="#FFC62B" ${LINEA}/>`)}${par(37, 83, 64, g, { r: 15.5, p: 6, iris: '#2BB24C' })}</g>`
        + espejo(parte('ceja', pieza(g === 'pierde' ? 'M12 58q8-22 40-22-10 5-12 11-14-1-28 11z' : 'M8 38q26-12 50 16-13-7-21-5-12-10-29-11z', '#2BB24C')))
        + pieza('M60 62q-5 12-15 21-6 9 5 10l10 6 10-6q11-1 5-10-10-9-15-21z', '#B81C18') + espejo(raya('M22 96q-6-9 3-11t6 7-6 3', 3.5, '#FFC62B'))
        + (g === 'golpe' ? boca(60, 106, 42, g) : g === 'pierde' ? boca(60, 106, 50, g) + pieza('M36 108l4 11 5-12z', '#fff') : parte(g === 'gana' ? 'boca rie' : 'boca habla', `<path d="M28 100q32 10 64 0-3 ${g === 'gana' ? 31 : 22}-32 ${g === 'gana' ? 31 : 22}T28 100z" fill="#4A0E16" ${LINEA}/>${g === 'gana' ? '<path d="M44 124q16-14 32 0-16 10-32 0z" fill="#FFC62B" class="lengua"/>' : ''}<path d="M31 102l6 14 6-12 6 7 6-6 5 6 5-6 6 6 6-7 6 12 6-14q-29 8-58 0z" fill="#fff" stroke="${TRAZO}" stroke-width="2" stroke-linejoin="round"/>`));
    },
    cuerpo: (x, p) => p('M-104 160q2-96 58-106L-20 46h40l26 8q56 10 58 106z', '#C9211C') + p('M-62 54q62 40 124 0l14 30q-76 48-152 0z', '#FFC62B') + `<g stroke="#1557D0" stroke-width="6" stroke-linecap="round"><path d="M-52 74v12M-28 84v12M0 88v12M28 84v12M52 74v12"/></g>` + p('M-46 100h92l8 60H-54z', '#1557D0') + `<g fill="#F4F0E6"><circle cx="0" cy="122" r="9"/><circle cx="-26" cy="118" r="6"/><circle cx="26" cy="118" r="6"/></g>`,
  },
  { // La compañera del diablo: rulos, corona y un ojo que guiña
    n: 'China Diabla', a: '#2F5BE0', b: '#FF9DBB', c: '#FFC62B',
    dibuja(g) {
      const rulos = [[12, 50, 15], [4, 74, 15], [10, 98, 15], [22, 118, 14], [24, 30, 14]], O = lado => ({ r: 12.5, p: 5.5, iris: '#19A9C9', antes: '', despues: raya(`M${60 + lado * 12} 60q${lado * 10}-13 ${lado * 24}-2m${-lado * 7}-6l${lado * 6}-8m${-lado * 1} 12l${lado * 11}-3`, 4.5) });
      return espejo(rulos.map(([x, y, r], i) => parte('rulo', punto(x, y, r, '#2F5BE0') + raya(`M${x - 5} ${y + 3}a6 6 0 1 1 7 4`, 3, '#8FB0FF'), -i * .16)).join('')) + pieza('M24 40Q30 14 60 14t36 26z', '#2F5BE0')
        + espejo(parte('cacho', pieza('M36 22Q18 14 20-8 30 6 48 10z', '#E5322D')))
        + pieza('M60 26c28 0 42 18 41 42-1 30-18 62-41 62S20 98 19 68c-1-24 13-42 41-42z', '#FFB9CC')
        + espejo(parte('arete', `<path d="M20 92v8" stroke="${TRAZO}" stroke-width="3"/>` + pieza('M20 98l9 12-9 14-9-14z', '#FFC62B')))
        + pieza('M28 34l-6-26 19 13L60 0l19 21L98 8l-6 26q-32-10-64 0z', '#FFC62B') + punto(60, 18, 5, '#E5322D') + punto(38, 25, 3, '#1E9A55', false) + punto(82, 25, 3, '#1E9A55', false)
        + espejo('<circle cx="33" cy="90" r="9" fill="#FF6F9A" opacity=".75"/>')
        + `<g class="ojos"><g>${ojo(40, 68, g, O(-1))}</g><g class="guino">${ojo(80, 68, g, O(1))}</g></g>` + cejas(49, g, '#1A2A78', 39, 11, 5)
        + raya('M57 84q3 4 7 0', 4, '#D9577E') + (g === 'gana' ? boca(60, 98, 42, g, { labio: '#D9102F' }) : g === 'pierde' || g === 'golpe' ? boca(60, 100, 34, g, { labio: '#D9102F' }) : parte('boca besa', pieza('M43 101q9-10 17-3 8-7 17 3-8 14-17 14t-17-14z', '#E5133A') + raya('M47 102q13 5 26 0', 3))) + punto(82, 100, 2.6, TRAZO, false);
    },
    cuerpo: (x, p) => p('M-92 160q6-94 50-104l22-8h40l22 8q44 10 50 104z', '#2F5BE0') + p('M-50 54q50 34 100 0l22 26q-72 56-144 0z', '#FF9DBB') + p('M-40 104h80l10 56H-50z', '#E5322D') + `<g fill="#FFC62B" stroke="${TRAZO}" stroke-width="3"><path d="M0 74l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z"/></g><path d="M-60 78q60 40 120 0" stroke="#fff" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round" fill="none"/>`,
  },
  { // El sombrero chotano manda: con el golpe sale volando
    n: 'Pedro Castigo', a: '#F2D27A', b: '#23304D', c: '#C8102E', tam: .86,
    dibuja(g) {
      const vuela = g === 'pierde' || g === 'golpe';
      return hombros('#23304D', pieza('M42 124l18 12 18-12-4 24H46z', '#F7EBCB')) + orejas('#B87747')
        + pieza('M60 28c30 0 43 14 43 38 0 16-2 32-8 44-7 13-19 20-35 20s-28-7-35-20c-6-12-8-28-8-44 0-24 13-38 43-38z', '#D0905C')
        + pieza('M17 74Q8 26 60 24t43 50q-6-3-7-25-6-8-15-8-21 4-42 0-8 0-15 8-1 22-7 25z', '#1E1A1C')
        + (vuela ? pieza('M50 27q-4-12 4-16 0 6 5 8 2-7 9-8-3 8 2 16z', '#1E1A1C') : '')
        + `<g class="ojos">${par(39, 81, 79, g, { r: 10, p: 5 })}</g>` + cejas(64, g, '#1E1A1C', 38, 14, 9)
        + espejo(raya('M31 89q8 5 16 1', 2.5, '#A96C3E') + raya('M39 98q-6 6-4 14', 2.5, '#A96C3E')) + nariz(78, '#B87747')
        + boca(60, 108, g === 'gana' ? 42 : 34, g, { labio: '#A8553F' })
        + parte('sombrero' + (vuela ? ' vuela' : ''), '<g transform="translate(0 -9)">' + pieza('M-24 40Q-12 28 16 36q44-10 88 0 28-8 40 4-20 20-84 19T-24 40z', '#E3CB92') + pieza('M-24 40Q-10 26 18 33q42-8 84 0 28-7 42 7-30 11-84 11T-24 40z', '#FFF2CF')
          + pieza('M23 41Q18 8 32-9q14-13 28-3 14-10 28 3 14 17 9 50-37 8-74 0z', '#FFF2CF') + pieza('M23 41q-1-7-1-13 38 8 76 0 0 6-1 13-37 8-74 0z', '#C99A55') + raya('M60-11q-3 12 0 22M37 0q4 6 3 14M83 0q-4 6-3 14', 3, '#D9BE84') + '</g>');
    },
    cuerpo: (x, p) => p(HOMBROS, '#23304D') + p('M-24 50q24 18 48 0l-10 110h-28z', '#F7EBCB') + espejoC(p('M-24 50l-16 8 14 102h16z', '#C8102E') + '<path d="M-28 70l8 8-6 10 8 8-5 10 8 8" fill="none" stroke="#FFD84D" stroke-width="4.500" stroke-linejoin="round"/>'),
  },
  { // Plumas, cerquillo platinado y un beso para todo el Perú
    n: 'Susy Días', a: '#FF3FA4', b: '#19C9B8', c: '#FFE46B', tam: .93,
    dibuja(g) {
      const quieta = ['normal', 'izq', 'cen', 'der'].includes(g);
      return [-66, -36, 36, 66, 0].map((a, i) => parte('pluma', `<g transform="rotate(${a} 60 58)">${pieza('M60 40Q38 14 52-14q6-10 16 0Q82 14 60 40z', i % 2 ? '#19C9B8' : '#FF3FA4')}${raya('M60 20V-8M59 10l-8-7M60 10l8-7', 2.5, i % 2 ? '#0D8A7E' : '#B81C70')}</g>`, -i * .21)).join('')
        + parte('melena', espejo(pieza('M60 14Q12 10 9 58q0 20-7 38t2 42q16 12 34 2l6-80z', '#FFE46B') + raya('M18 62q4 24-4 46t2 26M28 66q3 22-1 62', 3, '#D9A52A')))
        + pieza('M60 26c26 0 39 16 39 40 0 32-16 60-39 60S21 98 21 66c0-24 13-40 39-40z', '#F6C39B')
        + rubor('#FF6F7D') + `<g class="ojos">${par(41, 79, 73, g, maquilla(73, '#4FB4F2', '#1E9A55'))}</g>`
        + pieza('M18 68Q10 16 60 16t42 52q-4-6-8-9-34-8-68 0-4 3-8 9z', '#FFE46B') + raya('M34 28q-6 14-6 27M47 22q-5 14-5 32M60 20v33M73 22q5 14 5 32M86 28q6 14 6 27', 3, '#D9A52A')
        + (g === 'pierde' ? cejas(62, g, '#A8742A', 41, 9, 4) : '') + naricita(87, '#D08A60')
        + (quieta ? parte('boca besa', pieza('M37 103q12-15 23-4 11-11 23 4-9 20-23 20t-23-20z', '#E5133A') + raya('M42 104q18 7 36 0', 3) + raya('M49 114q6 4 12 3', 3, '#FF8FA0')) : boca(60, 103, g === 'gana' ? 46 : 38, g, { labio: '#E5133A' }))
        + espejo(parte('arete', `<circle cx="17" cy="108" r="9" fill="none" stroke="${TRAZO}" stroke-width="7.500"/><circle cx="17" cy="108" r="9" fill="none" stroke="#FFC62B" stroke-width="3.500"/>`))
        + parte('boa', [10, 27, 44, 61, 78, 95, 110].map((x, i) => punto(x, 137 + (i % 2) * 4, 10, i % 2 ? '#FF79C1' : '#FF3FA4')).join(''));
    },
    cuerpo: (x, p) => p('M-86 160q4-88 48-100l18-8h40l18 8q44 12 48 100z', '#19C9B8') + `<g fill="#fff"><circle cx="-50" cy="120" r="4"/><circle cx="-24" cy="132" r="4"/><circle cx="4" cy="118" r="4"/><circle cx="30" cy="134" r="4"/><circle cx="56" cy="120" r="4"/></g><g class="boa">${[-92, -70, -46, -22, 2, 26, 50, 74, 94].map((k, i) => `<circle cx="${k}" cy="${70 + Math.abs(k) * .18 + (i % 2) * 9}" r="19" fill="${i % 2 ? '#FF79C1' : '#FF3FA4'}" ${LINEA}/>`).join('')}</g>`,
  },
  { // Canoso, cejón y con chiva: levanta una ceja antes del remate
    n: 'Ricardinho', a: '#8E97A6', b: '#E5322D', c: '#1A1210',
    dibuja(g) {
      return hombros('#F4F4F0', raya('M22 132l-3 14M34 128l-2 18M86 128l2 18M98 132l3 14', 2.5, '#5A5F68')) + orejas('#D99A6C')
        + pieza('M60 20c31 0 44 18 44 45 0 38-17 65-44 65S16 103 16 65c0-27 13-45 44-45z', '#EFB88C')
        + '<path d="M18 78q8 12 14 14 28-10 56 0 6-2 14-14-2 50-42 51-40-1-42-51z" fill="#8A6A58" opacity=".6"/>'
        + pieza('M36 100q4-12 24-12t24 12q0 24-10 28-14 5-28 0-10-4-10-28z', '#2E2523')
        + pieza('M14 66Q8 38 18 26q2-14 18-14 4-10 18-6 10-8 20 0 14-4 18 8 14 2 13 16 6 14 1 36-5-4-7-18-2-9-9-11l-7 4-6-7-8 6-7-7-7 7-8-6-6 7-7-4q-7 2-9 11-2 14-7 18z', '#A7AEB9') + raya('M28 32q0-9 8-12M44 28q0-10 8-14M62 27q2-10 9-13M80 30q2-8 9-10', 4, '#DDE2E8') + espejo(raya('M17 56q-1-10 2-18', 4.5, '#5F6570'))
        + `<g class="ojos">${par(40, 80, 71, g, { r: 11, p: 5.4 })}</g>`
        + parte('ceja burla', raya(g === 'pierde' ? 'M27 61q9-4 25-8' : 'M26 56q12-9 27 2', 9, '#2E2523')) + parte('ceja burla otra', raya(g === 'pierde' ? 'M93 61q-9-4-25-8' : 'M94 53q-12-9-27 1', 9, '#2E2523'))
        + nariz(71, '#D99A6C') + boca(60, 102, g === 'gana' ? 46 : 38, g, { labio: '#D98A72' })
        + parte('micro' + (g === 'pierde' || g === 'golpe' ? ' suelto' : ''), pieza('M96 150l-6-26 12-4 12 26z', '#3A3A46') + punto(93, 116, 12, '#B9C0CC') + raya('M85 112l14-4M86 120l15-5M90 107l5 18M98 106l3 17', 1.8, '#6E7685') + pieza('M94 134q14-8 22 0t4 18H98z', '#EFB88C') + raya('M98 140l16-4M99 147l17-3', 2.5));
    },
    cuerpo: (x, p) => p(HOMBROS, '#F4F4F0') + '<path d="M-76 80l-8 70M-58 66l-6 84M-38 62l-4 90M76 80l8 70M58 66l6 84M38 62l4 90" stroke="#5A5F68" stroke-width="3" stroke-linecap="round"/>' + p('M-24 49q24 30 48 0l8 111h-64z', '#1A1210') + raya('M-24 50l-8 110M24 50l8 110', 5, '#E5322D'),
  },
  { // Homenaje al dinosaurio de las mañanas: hocicón, cejas de peluche y un solo diente
    n: 'Timofeo', a: '#6FD3D0', b: '#F0189A', c: '#FFDB1F', tam: .9,
    dibuja(g) {
      const abre = g === 'gana' ? 12 : g === 'golpe' ? 10 : 3, triste = g === 'pierde';
      return [[60, -26, 0], [38, -6, -26], [82, -6, 26]].map(([x, y, a], i) => parte('pua', `<g transform="rotate(${a} ${x} 30)">${pieza(`M${x - 11} ${y + 36}Q${x - 6} ${y + 8} ${x} ${y}q6 8 11 36z`, '#2BB24C')}</g>`, -i * .2)).join('')
        + espejo(parte('oreja', pieza('M22 50Q4 32-9 40q-6 20 30 26z', '#C9B8AC') + '<path d="M18 52Q4 42-3 44q0 10 20 14z" fill="#F2A08C"/>'))
        + pieza('M60 18c28 0 42 14 43 38l2 30H15l2-30c1-24 15-38 43-38z', '#7FDAD6')
        + parte('pua', pieza('M45 22l-9-9 12 1-2-13 10 7 5-13 6 13 9-7-2 13 11-1-8 10q-16 6-32-1z', '#F0189A'), 0)
        + espejo(punto(19, 94, 17, '#F2C60F'))
        + parte('mandibula', `<path d="M20 98q40 14 80 0 4 ${32 + abre}-40 ${32 + abre}T20 98z" fill="#F2C60F" ${LINEA}/><path d="M30 101q30 10 60 0 0 ${16 + abre}-30 ${16 + abre}T30 101z" fill="#4A0E16"/><path d="M44 ${114 + abre}q16-${8 + abre * .5} 32 0-16 8-32 0z" fill="#F0564A" class="lengua"/>`)
        + pieza(g === 'golpe' ? 'M96 112l10-3 2 12-9 1z' : 'M65 104h14v11q-7 5-14 0z', '#fff')
        + pieza('M60 68c30 0 48 10 48 23 0 14-20 18-48 18S12 105 12 91c0-13 18-23 48-23z', '#FFDB1F') + '<path d="M60 72c22 0 36 5 40 13-14-6-66-6-80 0 4-8 18-13 40-13z" fill="#FFF07A"/>'
        + espejo(pieza('M37 82q-3-16 8-17t11 15q-8 7-19 2z', '#C9B8AC') + `<ellipse cx="47" cy="75" rx="3" ry="4" fill="${TRAZO}"/>`)
        + `<g class="ojos">${par(41, 79, 55, g, { r: 13.5, p: 7.5 })}</g>`
        + espejo(parte('ceja', `<g transform="${triste ? 'rotate(-22 40 40)' : g === 'normal' ? '' : 'translate(0 -4)'}">${pieza('M20 47Q20 31 38 31q14 0 18 11l-7 0 0 6-8-4-3 6-5-5-5 6-3-5z', '#F0189A')}</g>`))
        + pieza('M8 148l3-18 10 7 5-10 9 9 7-9 9 9 9-9 9 9 9-9 7 9 9-9 5 10 10-7 3 18z', '#F0189A');
    },
    cuerpo: (x, p) => p('M-100 160q0-88 58-102l22-6h40l22 6q58 14 58 102z', '#7FDAD6') + p('M-44 160q-4-84 44-86 48 2 44 86z', '#FFDB1F') + p('M-76 74l10-14 6 8 10-18 10 14 12-16 12 16 16-16 16 16 12-16 12 16 10-14 10 18 6-8 10 14-14 8-2 12-14-6-8 12-12-10-10 12-16-10-16 10-10-12-12 10-8-12-14 6-2-12z', '#F0189A'),
  },
  { // ¡Sube, sube, sube! Con el sencillo en la mano
    n: 'Cobrador', a: '#7A3FF2', b: '#C6F23D', c: '#FFC62B',
    dibuja(g) {
      const grita = g !== 'pierde' && g !== 'golpe', moneda = (x, y, d) => parte('moneda', punto(x, y, 9.5, '#FFC62B') + `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#B47A00" stroke-width="2.200"/>`, d);
      return pieza('M10 146q6-22 34-24h32q28 2 34 24z', '#C6F23D') + raya('M30 130l-4 12M48 128l-1 16M72 128l1 16', 3, '#7FA014')
        + espejo(parte('oreja', pieza('M20 68q-15-7-14 9t16 14z', SOMBRA)))
        + pieza('M60 24c29 0 42 16 42 42 0 36-16 64-42 64S18 102 18 66c0-26 13-42 42-42z', PIEL) + '<path d="M26 98q8 28 34 28t34-28q2 28-34 31-36-3-34-31z" fill="#B5703C" opacity=".55"/>'
        + parte('gorra', pieza('M15 52Q12 4 62 6q46 2 43 48-20-8-45-8T15 52z', '#7A3FF2') + pieza('M10 58Q6 44 26 40q34-8 58 0 6 10 0 14-30-8-52 0-12 5-22 4z', '#5A24C8') + pieza('M52 26l10-12 10 12-4 8H56z', '#C6F23D') + punto(62, 6, 4, '#C6F23D'))
        + `<g class="ojos">${par(42, 80, 71, g, { r: 11, p: 5 })}</g>` + cejas(61, g, '#2B1A12', 42, 10, 6)
        + pieza('M61 74q-11 14-7 18t14 0q4-4-7-18z', SOMBRA)
        + (grita ? parte('boca ' + (g === 'gana' ? 'rie' : 'grita'), `<path d="M38 99q22-8 44 0 6 ${g === 'gana' ? 27 : 22}-22 ${g === 'gana' ? 27 : 22}T38 99z" fill="#4A0E16" ${LINEA}/><path d="M43 99q17-5 34 0l-3 6q-14-4-28 0z" fill="#fff"/><path d="M47 ${g === 'gana' ? 121 : 117}q13-10 26 0-13 7-26 0z" fill="#F0564A" class="lengua"/>`) : boca(60, 104, 38, g))
        + parte('mano', moneda(88, 104, 0) + moneda(103, 92, -.28) + moneda(116, 104, -.56) + pieza('M82 146q-6-24 4-30 6-2 7 6 1-12 8-12t7 11q2-8 8-6t4 14q0 10-6 17z', PIEL) + raya('M93 124v8M108 121l-1 9', 2.5));
    },
    cuerpo: (x, p) => p('M-98 160q2-90 56-102l22-8h40l22 8q54 12 56 102z', '#7A3FF2') + p('M-22 50q22 24 44 0l-6 30q-16 10-32 0z', '#C6F23D') + p('M-74 66q18-14 34-10l10 104h-40z', '#C6F23D') + `<path d="M-66 96l34-4M-64 116l36-4M-62 136l38-4" stroke="#7FA014" stroke-width="5"/>` + p('M8 116h62l-4 44H12z', '#5A24C8') + p('M20 104h34l4 14H18z', '#9BE3A1'),
  },
  { // Ya viene con su lechuga y todo
    n: 'Chactado', a: '#9A5424', b: '#7BC943', c: '#FFF1CF',
    dibuja(g) {
      return espejo(parte('orejota', pieza('M26 40Q2 22-6 40q-6 20 10 30 12 4 22-8z', '#7A3B17') + '<path d="M18 44Q4 36 2 46q-2 10 8 14 6 0 12-8z" fill="#F2A08C"/>'))
        + pieza('M60 24c34 0 50 24 50 54 0 34-20 54-50 54S10 112 10 78c0-30 16-54 50-54z', '#9A5424') + '<path d="M60 26c10 18 8 28 16 40 16 6 26 24 22 44-10 14-22 20-38 20s-28-6-38-20c-4-20 6-38 22-44 8-12 6-22 16-40z" fill="#FFF1CF"/><path d="M85 34c14 8 22 24 23 42-4 6-16 4-22-6-8-12-10-28-1-36z" fill="#D98A3D"/>'
        + parte('lechuga', pieza('M20 40q-12-8-2-18-4-14 12-14 4-14 18-8 10-14 22-2 14-6 18 8 16 0 12 14 10 10-2 20-12-8-20 0-9-9-19-1-10-8-19 1-9-8-20 0z', '#7BC943') + raya('M34 34q-2-12 6-18M58 36q-3-16 4-26M82 34q4-10-2-18', 3, '#3F8A1E')) + parte('tomate', punto(84, 20, 11, '#E5322D') + punto(84, 20, 6.5, '#FF8A7A', false) + raya('M84 14v12M78 20h12', 2.2, '#E5322D'))
        + `<g class="ojos">${par(37, 83, 72, g, { r: 12.5, p: 7.5 })}</g>` + (g === 'pierde' ? cejas(56, g, '#4A2310', 37, 9, 5) : '')
        + parte('trompa', pieza('M36 94q0-16 24-16t24 16-24 16-24-16z', '#FFF9EA') + pieza('M51 84q9-8 18 0-2 10-9 10t-9-10z', '#F2708C') + raya('M60 94v6', 3)
          + espejo(parte('bigotes', raya('M34 92L8 86M34 98L6 101M36 104L12 115', 2.6))))
        + (g === 'pierde' ? raya('M48 112q6-9 12-2t12-2', 5) : parte(g === 'gana' ? 'boca rie' : g === 'golpe' ? '' : 'boca roe', `<path d="M${g === 'gana' ? '40 102q20 8 40 0-2 24-20 24t-20-24' : '46 103q14 5 28 0-2 14-14 14t-14-14'}z" fill="#4A0E16" ${LINEA}/><path d="M50 104h9.500v${g === 'golpe' ? 5 : 13}h-6q-3.500 0-3.500-4zM60.500 104H70v9q0 4-3.500 4h-6z" fill="#fff" stroke="${TRAZO}" stroke-width="2.500" stroke-linejoin="round"/>`))
        + (g === 'golpe' ? parte('diente', '<path d="M92 108h9v11h-9z" fill="#fff" stroke="#1A1210" stroke-width="2.500"/>') : '');
    },
    cuerpo: (x, p) => p('M-104 160q-4-84 62-100h84q66 16 62 100z', '#9A5424') + p('M-48 160q-2-70 48-78 50 8 48 78z', '#FFF1CF'),
    // servido en su plato, con papas
    delante: (x, p) => `<g class="plato">${p('M-78 100q-8-20 12-22 6-14 22-4 16-2 14 26z', '#7BC943')}<g ${LINEA}><circle cx="44" cy="94" r="15" fill="#FFC062"/><circle cx="68" cy="97" r="13" fill="#FFC062"/></g>${p('M-100 100q100-14 200 0-10 26-46 30H-54q-36-4-46-30z', '#FFFDF6')}<path d="M-84 108q84 12 168 0" fill="none" stroke="#1557D0" stroke-width="5"/></g>`,
  },
  { // Mil quinientos años sin reírse… casi
    n: 'Huaco Serio', a: '#B5532A', b: '#F3DDB5', c: '#1557D0', tam: .84,
    dibuja(g) {
      const roto = g === 'pierde' || g === 'golpe', parpado = x => `<path d="M${x - 14} 64q14-14 28 0l-1 4q-13-7-26 0z" fill="#8E3D1C" ${LINEA}/>`;
      return parte('asa', `<path d="M34 28Q34-14 60-14T86 28" fill="none" stroke="${TRAZO}" stroke-width="17"/><path d="M34 30Q34-14 60-14T86 30" fill="none" stroke="#B5532A" stroke-width="10"/>` + pieza('M52-36h16l-2 22h-12z', '#B5532A') + '<path d="M53-29h14" stroke="#F3DDB5" stroke-width="4"/>')
        + espejo(parte('orejera', punto(12, 82, 14, '#F3DDB5') + punto(12, 82, 7, '#1E9A8A')))
        + pieza('M60 18c32 0 44 16 44 42 0 12-4 20-5 32-2 26-16 40-39 40s-37-14-39-40c-1-12-5-20-5-32 0-26 12-42 44-42z', '#C4622F') + '<path d="M88 24c11 8 15 20 15 36 0 12-4 20-5 32-2 26-15 38-35 39 18-10 26-24 26-48 0-24 4-40-1-59z" fill="#7A2F12" opacity=".35"/>'
        + pieza('M17 50q-1-34 43-34t43 34q-20-8-43-8t-43 8z', '#F3DDB5') + '<path d="M26 42v-9h7v-7h7v12M46 36v-9h7v-7h7v14M67 34V20h7v7h7v10M87 38V27h7v14" fill="none" stroke="#B5532A" stroke-width="4"/>'
        + espejo('<path d="M27 88q4 22 14 34l8 5q-8-20-9-42z" fill="#F3DDB5"/><path d="M33 90q3 18 9 28" stroke="#8E3D1C" stroke-width="2.500" fill="none"/>')
        + `<g class="ojos">${par(40, 80, 70, g, { r: 11.5, p: 5.5, blanco: '#FFF6E0' })}${g === 'normal' ? parpado(40) + parpado(80) : ''}</g>` + cejas(56, g, '#5E260F', 40, 13, 5)
        + pieza('M60 66q-4 18-10 24-2 8 10 8t10-8q-6-6-10-24z', '#D9753A')
        + (g === 'gana' ? parte('boca rie', '<path d="M40 104q20 6 40-3 0 24-20 24t-20-21z" fill="#4A0E16" stroke="#1A1210" stroke-width="3.500" stroke-linejoin="round"/><path d="M44 106q16 4 32-1l-2 7q-14 4-28 1z" fill="#F3DDB5"/><path d="M62 107l7-1v7l-7 1z" fill="#FFC62B"/>') : g === 'pierde' ? boca(60, 106, 40, g) : g === 'golpe' ? boca(60, 106, 34, g, { dientes: 0 }) : parte('boca seria', pieza('M42 108q9-6 18-3 9-3 18 3-8 9-18 9t-18-9z', '#8E3D1C') + raya('M44 109h32', 3)))
        + (roto ? raya('M84 18l-8 14 10 8-9 13M22 96l10 4-3 10 9 5', 3.5) : '')
        + (g === 'pierde' ? `<g transform="rotate(-32 90 44)">${pieza('M74 38h32v12H74z', '#F6E7C8')}<path d="M85 38v12M95 38v12" stroke="#C9B48A" stroke-width="2"/></g>` : '')
        + (g === 'golpe' ? parte('trozo', pieza('M96 14l14-6 4 14-10 4z', '#C4622F')) + parte('trozo otro', pieza('M112 40l10 2-3 11-9-3z', '#F3DDB5')) : '');
    },
    cuerpo: (x, p) => p('M-84 160q-14-60 30-96l34-14h40l34 14q44 36 30 96z', '#C4622F') + p('M-78 92q78 30 156 0l8 30q-86 34-172 0z', '#F3DDB5') + `<path d="M-66 112v-9h10v9h10v9M-32 122v-11h10v9h10v6M4 126v-9h10v-7h10v10M40 120v-9h10v-9h10v8" fill="none" stroke="#8E3D1C" stroke-width="5"/>`,
  },
  { // Cerquillo de lado, aretes de perla y a cada rato enseña la hora
    n: 'Dina Relojarte', a: '#F0568A', b: '#FFC62B', c: '#5A3022',
    dibuja(g) {
      const roto = g === 'pierde' || g === 'golpe';
      return hombros('#F0568A') + pieza('M60 8C16 4 7 36 9 66c1 22-3 36-8 48 12 12 30 12 40 2h38c10 10 28 10 40-2-5-12-9-26-8-48C113 36 104 4 60 8z', '#5A3022') + espejo(raya('M14 70q2 22-4 40M23 78q1 18-2 34', 3, '#94593C'))
        + cuello('#DE9F74') + pieza('M60 24c26 0 39 18 39 42 0 34-16 60-39 60S21 100 21 66c0-24 13-42 39-42z', '#F0BC92')
        + pieza('M45 16C24 20 16 44 18 78 24 58 38 46 51 25z', '#5A3022') + pieza('M42 17C64 0 108 14 102 78 98 56 88 46 72 40 57 36 47 28 42 17z', '#5A3022') + raya('M52 17q34 0 44 34M54 22q22 2 34 20', 3, '#94593C')
        + rubor('#F28A7E') + espejo(raya('M40 98q-5 5-4 11', 2.2, '#C98A62'))
        + `<g class="ojos">${par(41, 79, 73, g, maquilla(73, '#C98A8E', '#6B3F22', 10.5))}</g>` + (g === 'pierde' ? cejas(56, g, '#5A3022', 41, 12, 4.5) : espejo(parte('ceja', raya('M28 57q10-13 25-4', 4.5, '#5A3022')))) + naricita(88, '#C98A62') + raya('M56 76q-3 6-3 11', 2.5, '#D99C70')
        + boca(60, 102, g === 'gana' ? 42 : 34, g, { labio: '#D13F67' }) + espejo(parte('arete', punto(18, 98, 6, '#FFFDF6')))
        + parte('muneca', pieza('M82 152l5-24h30l5 24z', '#F0568A') + pieza('M90 132v-28h24v28z', '#F0BC92') + pieza('M87 107q-6-20 5-25 5-5 10-1 5-4 10 1 9 1 8 13l-4 12z', '#F0BC92') + raya('M98 84v9M107 84v9', 2.5) + raya('M89 119h26', 12) + raya('M90 119h24', 6, '#FFC62B')
          + punto(102, 119, 17, '#FFC62B') + `<circle cx="102" cy="119" r="11" fill="#fff" stroke="${TRAZO}" stroke-width="2"/>` + (roto ? raya('M96 113l5 5-3 4 7 4M108 110l8-6-3 9 10-3-6 9 9 1', 2.6) : `<g class="aguja">${raya('M102 119v-8', 2.8)}</g><g class="aguja lenta">${raya('M102 119h5', 2.8)}</g>` + [[121, 101, 0], [83, 134, -.5]].map(([x, y, d]) => `<path class="brillo" style="--d:${d}s" d="M${x} ${y - 8}l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff" stroke="${TRAZO}" stroke-width="1.800"/>`).join('')));
    },
    cuerpo: (x, p) => p(HOMBROS, '#F0568A') + p('M-26 48L0 96l26-48z', '#F0BC92') + espejoC(p('M-26 48l-18 9 6 34 34 34z', '#F78BB0')) + `<path d="M-20 56q20 34 40 0" fill="none" stroke="#FFFDF6" stroke-width="5" stroke-dasharray="1 7" stroke-linecap="round"/><circle cx="0" cy="136" r="6" fill="#FFC62B" ${LINEA}/>`,
  },
  { // Melena corta, dedo en alto y un grito que se oye en todo el set
    n: 'Laura Gozzo', a: '#D91E36', b: '#F6D67E', c: '#1A1210',
    dibuja(g) {
      const grita = g !== 'pierde' && g !== 'golpe', a = g === 'gana' ? 34 : 29;
      return hombros('#D91E36') + cuello('#DDA077') + pieza('M60 8C20 5 9 32 12 62c1 18-4 32-12 42 10 9 26 8 36-3h48c10 11 26 12 36 3-8-10-13-24-12-42C111 32 100 5 60 8z', '#F6D67E') + espejo(raya('M17 70q1 18-6 30M26 76q1 16-4 26', 3, '#C4933A'))
        + pieza('M60 22c25 0 37 18 37 42 0 36-15 66-37 66S23 100 23 64c0-24 12-42 37-42z', '#F1BB92')
        + pieza('M78 12C46 4 12 24 15 78 24 62 36 58 48 50 64 42 76 32 78 12z', '#F6D67E') + pieza('M74 13C96 12 108 36 104 78 98 58 82 44 74 13z', '#F6D67E') + raya('M70 17q-6 22-34 36M58 17q-20 10-30 34', 3, '#C4933A') + raya('M73 12l4 14', 5, '#8E6326')
        + espejo('<path d="M27 88q8 2 12 12-8-1-12-12z" fill="#D98C68"/>')
        + `<g class="ojos">${par(42, 79, 68, g, maquilla(68, '#B98A5C', '#5C7A3A', 10.5))}</g>`
        + (g === 'pierde' ? cejas(54, g, '#9A6A2E', 42, 11, 4.5) : parte('ceja', raya('M29 50q12-4 22 7', 5, '#9A6A2E')) + parte('ceja otra', raya('M92 50q-12-4-22 7', 5, '#9A6A2E'))) + naricita(82, '#CB8A62')
        + (grita ? parte('boca ' + (g === 'gana' ? 'rie' : 'grita'), `<path d="M41 97q19-13 38 0 4 ${a}-19 ${a}T41 97z" fill="#4A0E16" stroke="${TRAZO}" stroke-width="10"/><path d="M41 97q19-13 38 0 4 ${a}-19 ${a}T41 97z" fill="#4A0E16" stroke="#E2543F" stroke-width="5"/><path d="M45 97q15-8 30 0l-3 6q-12-5-24 0z" fill="#fff"/><path d="M50 ${89 + a}q10-9 20 0-10 6-20 0z" fill="#F0564A" class="lengua"/>`) : boca(60, 102, 36, g, { labio: '#E2543F' }))
        + parte('dedo', pieza('M84 152l2-18h28l4 18z', '#D91E36') + pieza('M91 120V90q0-8 6.500-8t6.500 8v28z', '#F1BB92') + pieza('M93 92q0-10 4.500-10t4.500 10q-4 3-9 0z', '#E5133A') + pieza('M84 134q-5-18 4-22 8-2 9 4 9-5 15 0 9 4 4 20-16 6-32-2z', '#F1BB92') + raya('M88 124q10-7 16 2M107 117v9', 2.6));
    },
    cuerpo: (x, p) => p(HOMBROS, '#D91E36') + p('M-24 48L0 112l24-64z', '#F1BB92') + p('M-14 78L0 112l14-34z', '#1A1210') + espejoC(p('M-24 48l-20 9 4 40 34 40z', '#A8122A')) + `<path d="M-18 54q18 40 36 0" fill="none" stroke="#FFC62B" stroke-width="3.500"/><circle cx="0" cy="78" r="8" fill="#FFC62B" ${LINEA}/>`,
  },
  { // Pelirroja de cerquillo, sonrisa de primicia y la cámara lista
    n: 'Magaly Mediana', a: '#D8481E', b: '#12A07C', c: '#FFFDF6',
    dibuja(g) {
      const seria = g === 'pierde' || g === 'golpe';
      return parte('melena', pieza('M60 5C14 2 6 36 7 66c1 28-7 46-6 64 8 16 34 16 42 4h34c8 12 34 12 42-4 1-18-7-36-6-64 1-30-7-64-53-61z', '#D8481E') + espejo(raya('M13 70q2 34-5 60M22 78q3 30-2 56', 3.5, '#FF9A52')))
        + cuello('#D79468') + pieza('M60 22c27 0 41 16 41 41 0 18-6 32-16 44-8 11-16 19-25 19s-17-8-25-19C25 95 19 81 19 63c0-25 14-41 41-41z', '#EDB083')
        + rubor('#EE7A63') + `<g class="ojos">${par(41, 79, 71, g, maquilla(71, '#8A4A34', '#6B3F22', 11))}</g>`
        + pieza('M15 76C8 26 32 14 60 14s52 12 45 62q-5-9-12-17-3 5-8 2-5-6-10-6-4 5-8 1-7-5-14 0-4 4-8-1-5 0-10 6-5 3-8-2-7 8-12 17z', '#D8481E') + raya('M31 32q-7 10-6 24M46 24q-6 14-3 28M64 22q0 16 2 30M80 26q6 12 2 26M92 36q5 8 3 20', 3.5, '#FF9A52')
        + (g === 'pierde' ? cejas(60, g, '#7A2A12', 41, 9, 4) : '') + naricita(86, '#C07A50')
        + (seria ? boca(60, 101, 40, g, { labio: '#C41E3A' }) : parte(g === 'gana' ? 'boca rie' : 'boca sonrisa', `<path d="M33 94q27 9 54 0 0 ${g === 'gana' ? 31 : 23}-27 ${g === 'gana' ? 31 : 23}T33 94z" fill="${g === 'gana' ? '#4A0E16' : '#fff'}" stroke="${TRAZO}" stroke-width="9"/><path d="M33 94q27 9 54 0 0 ${g === 'gana' ? 31 : 23}-27 ${g === 'gana' ? 31 : 23}T33 94z" fill="${g === 'gana' ? '#4A0E16' : '#fff'}" stroke="#C41E3A" stroke-width="4.500"/>` + (g === 'gana' ? '<path d="M37 97q23 7 46 0l-3 10q-20 5-40 0z" fill="#fff"/><path d="M48 119q12-8 24 0-12 6-24 0z" fill="#F0564A" class="lengua"/>' : raya('M48 99v11M60 100v14M72 99v11', 1.8, '#C9B8C0'))))
        + parte('camara', pieza('M74 118h9l5-9h17l5 9h12v29H74z', '#34343F') + punto(98, 132, 12, '#EDEFF4') + punto(98, 132, 7, '#4FB4F2') + '<circle cx="95" cy="129" r="2.500" fill="#fff"/>' + pieza('M112 150q-2-14 4-18 8-2 9 5t-3 14z', '#EDB083') + punto(80, 124, 3, '#E5322D', false)
          + (seria ? '' : `<path class="flash" d="M106 84l4 12 11-6-5 12 12 4-12 4 5 12-11-6-4 12-4-12-11 6 5-12-12-4 12-4-5-12 11 6z" fill="#FFF6A8" stroke="${TRAZO}" stroke-width="2.500" stroke-linejoin="round"/>`));
    },
    cuerpo: (x, p) => p(HOMBROS, '#12A07C') + p('M-28 48q28 34 56 0l6 4q-34 48-68 0z', '#0B6E55') + '<g fill="#7FF0D0"><circle cx="-52" cy="96" r="3.500"/><circle cx="-26" cy="112" r="3.500"/><circle cx="6" cy="104" r="3.500"/><circle cx="34" cy="116" r="3.500"/><circle cx="58" cy="98" r="3.500"/></g>',
  },
  { // El más vivo de la casa de los clowns: entradas, rulos a los lados y nariz roja que suena
    n: 'Machinzote', a: '#FFC62B', b: '#1D4FC4', c: '#E5322D',
    dibuja(g) {
      const rulos = [[20, 34, 12], [9, 48, 13], [5, 66, 13], [6, 84, 13], [12, 101, 12], [22, 112, 9]];
      return hombros('#FFC62B', pieza('M20 148l6-22 14-5 2 27zM100 148l-6-22-14-5-2 27z', '#1D4FC4')) + espejo(rulos.map(([x, y, r], i) => parte('rulo', punto(x, y, r, '#403844') + raya(`M${x - 5} ${y + 2}a5 5 0 1 1 6 4`, 2.6, '#9A90A2'), -i * .13)).join(''))
        + pieza('M60 12c29 0 41 20 41 48 0 38-16 68-41 68S19 98 19 60c0-28 12-48 41-48z', '#EDB48A') + espejo(pieza('M45 14Q24 16 18 60q8-10 8-24 6-14 19-22z', '#1E1A1C')) + parte('rulo', raya('M52 16q-6-10 4-12 8 0 5 8m0-1q2-10 9-6 5 5-3 11', 4.5), 0)
        + espejo(raya('M44 32q8-4 16-2', 2.5, '#C98A60'))
        + pieza('M34 104q4-14 26-14t26 14q-6 0-10-3-4 6-4 14 0 12-12 14-12-2-12-14 0-8-4-14-4 3-10 3z', '#1E1A1C')
        + `<g class="ojos">${par(41, 79, 68, g, { r: 11, p: 5.2 })}</g>` + (g === 'normal' ? espejo(parte('ceja', raya('M25 48q14-2 27 9', 9, '#1E1A1C'))) : cejas(52, g, '#1E1A1C', 39, 13, 9))
        + boca(60, 104, g === 'gana' ? 40 : 30, g, { labio: '#C9705A' }) + payaso(85);
    },
    cuerpo: (x, p) => p(HOMBROS, '#FFC62B') + p('M-22 50q22 18 44 0l-4 12q-18 14-36 0z', '#E5322D') + espejoC(p('M-62 60l20-6 12 48h-26z', '#1D4FC4')) + p('M-56 98h112l6 62H-62z', '#1D4FC4') + espejoC(`<circle cx="40" cy="108" r="7" fill="#FFF6E0" ${LINEA}/>`),
  },
  { // Pelo neón que le tapa un ojo y su colador de la suerte colgado al cuello
    n: 'Faraón Lomo Shady', a: '#FF7A1A', b: '#E4F23A', c: '#FF3F8E', tam: .95,
    dibuja(g) {
      return hombros('#6A35D9') + parte('melena', pieza('M60 6C22 4 10 28 11 58c0 22-4 38-9 56l12-4 2 14 12-8 6 10 8-14h36l8 14 6-10 12 8 2-14 12 4c-5-18-9-34-9-56C109 28 98 4 60 6z', '#FF3F8E') + espejo(raya('M17 66q1 22-6 38M26 74q1 18-3 36', 3.5, '#FF9ACB')))
        + pieza('M60 24c26 0 39 16 39 40 0 34-16 62-39 62S21 98 21 64c0-24 13-40 39-40z', '#D9975F')
        + `<g class="ojos">${par(41, 79, 70, g, { r: 10.5, p: 5 })}</g>` + cejas(55, g, '#2B1A12', 41, 11, 6) + nariz(72, '#BF7D48')
        + (g === 'normal' ? parte('boca pico', pieza('M46 104q7-7 14-2 7-5 14 2-6 9-14 9t-14-9z', '#C4675A') + raya('M48 104q12 3 24-1', 2.6)) : boca(60, 103, g === 'gana' ? 40 : 32, g, { labio: '#C4675A' }))
        + parte('mechon', pieza('M44 12l-6-14 11 7 5-14 7 13 10-10 0 13 13-4-6 11C100 18 106 40 101 60q-2 22-13 42 0-12-4-18-4 12-13 20 1-14-3-26-6 10-14 14 6-18 3-34-8-8-20-10-14 6-16 24Q14 22 44 12z', '#FF8A1F') + raya('M58 14q30 8 28 58M50 18q24 10 24 46M70 14q28 12 25 50', 4.5, '#E4F23A') + raya('M38 28q-10 6-13 18', 4, '#E4F23A'))
        + parte('colador', raya('M31 118q29 24 58 0', 6.5) + raya('M31 118q29 24 58 0', 3, '#DDE2E8') + punto(60, 141, 14, '#E4F23A') + raya('M50 137h20M49 143h22M52 149h16M54 131v20M60 129v24M66 131v20', 1.6, '#8A9410'));
    },
    cuerpo: (x, p) => p(HOMBROS, '#6A35D9') + `<g fill="none" stroke-width="9" stroke-linecap="round"><path d="M-78 96q18-22 30 0t26 6" stroke="#19E3C8"/><path d="M78 92q-18-20-30 4t-24 8" stroke="#FF3F8E"/><path d="M-70 128q20-14 32 2M70 126q-20-14-32 4" stroke="#FFC62B"/></g>` + p('M-20 50q20 20 40 0l-6 24h-28z', '#1A1210') + `<path d="M-28 54Q0 130 28 54" fill="none" stroke="#DDE2E8" stroke-width="5" stroke-dasharray="7 3"/><circle cx="0" cy="106" r="17" fill="#E4F23A" ${LINEA}/><path d="M-10 100h20M-12 106h24M-10 112h20M-6 92v28M0 90v32M6 92v28" stroke="#8A9410" stroke-width="2"/>`,
  },
  { // Tiene tres llamadas perdidas y no piensa contestar. Si le pegas, escupe
    n: 'Llama Perdida', a: '#F0288C', b: '#19C9B8', c: '#FFF3DC', tam: .9,
    dibuja(g) {
      const baja = g === 'pierde', roja = '#E5133A';
      const pompon = (x, y, c, d) => parte('pompon', punto(x, y, 7.5, c), d);
      return pieza('M30 148q4-26 2-44h56q-2 18 2 44z', '#FFF3DC') + pieza('M29 130q31 12 62 0l2 13q-33 12-66 0z', '#F0288C') + raya('M36 140l6-5 6 6 6-6 6 6 6-6 6 6 6-6 6 5', 2.6, '#FFE83D')
        + espejo(parte('orejota', `<g transform="${baja ? 'rotate(-52 34 34)' : ''}">${pieza('M38 38Q16 24 22-6 24-18 32-12 48 4 50 32z', '#FFF3DC')}<path d="M37 30Q25 18 28-3q12 10 14 32z" fill="#F2A08C"/>${pompon(23, 10, '#19C9B8', 0)}${pompon(21, 24, '#FFC62B', -.2)}${pompon(26, 37, '#F0288C', -.4)}</g>`))
        + pieza('M60 24c24 0 36 14 36 36 0 10-2 18-4 26-3 22-14 36-32 36S31 108 28 86c-2-8-4-16-4-26 0-22 12-36 36-36z', '#FFF3DC')
        + pieza('M34 42q-8-4-4-12 0-10 10-9 4-10 13-5 7-8 14 0 9-5 13 5 10-1 10 9 4 8-4 12-6 8-12 2-6 8-14 2-8 6-14-2-6 6-12-2z', '#FFFDF6')
        + `<g class="ojos">${par(39, 81, 63, g, { r: 11.5, p: 6.5, iris: '#6B3F22' })}${g === 'normal' ? espejo(pieza('M26 62q13-16 26 0-13-6-26 0z', '#E5D3B0') + raya('M27 62l-7-4M30 57l-6-6', 3.5)) : ''}</g>`
        + `<path d="M29 88Q60 72 91 88" fill="none" stroke="${TRAZO}" stroke-width="11"/><path d="M29 88Q60 72 91 88" fill="none" stroke="${roja}" stroke-width="5"/>`
        + parte('trompa', pieza('M60 82c17 0 25 8 25 20 0 14-10 22-25 22s-25-8-25-22c0-12 8-20 25-20z', '#F4DDB5') + espejo(raya('M50 94q-4-4-5 2', 4)) + raya('M60 98v6', 3))
        + (g === 'golpe' ? parte('boca', '<ellipse cx="60" cy="112" rx="8" ry="7" fill="#4A0E16"/>') + parte('escupe', pieza('M68 108q20-16 44-8-10 3-9 9 13-2 18 7-15 0-22 7-20 3-31-15z', '#9BE86A') + punto(124, 98, 6.5, '#9BE86A') + punto(131, 115, 4.5, '#9BE86A') + punto(116, 131, 4.5, '#9BE86A'))
          : g === 'gana' ? boca(60, 108, 30, g) : baja ? raya('M50 112q5-7 10-1t10-1', 4) + parte('lengua', pieza('M62 112h9q3 16-4 16t-5-16z', '#F0564A')) : parte('boca mastica', raya('M48 106q6 6 12 0 6 6 12 0', 4) + raya('M54 116q6 3 12 0', 3)))
        + espejo(pompon(27, 91, '#FFC62B', 0) + pompon(29, 104, '#19C9B8', -.3));
    },
    cuerpo: (x, p) => p('M-96 160q-6-66 40-86 16-8 18-30h76q2 22 18 30 46 20 40 86z', '#FFF3DC') + p('M-50 66Q0 92 50 66l16 40Q0 138-66 106z', '#F0288C') + `<path d="M-52 88l12 10 12-6 12 12 16-8 16 8 12-12 12 6 12-10" fill="none" stroke="#FFE83D" stroke-width="5" stroke-linejoin="round"/>` + ['#19C9B8', '#FFC62B', '#19C9B8', '#FFC62B', '#19C9B8'].map((c, i) => `<circle class="moneda" style="--d:${-i * .15}s" cx="${-48 + i * 24}" cy="${116 + (2 - Math.abs(i - 2)) * 5}" r="8" fill="${c}" ${LINEA}/>`).join(''),
  },
  { // El inca que deja en visto: mascapaicha, orejeras de oro y el celular sonando
    n: 'Atahuasap', a: '#25C26A', b: '#E5133A', c: '#FFC62B', tam: .9,
    dibuja(g) {
      const cae = g === 'pierde' || g === 'golpe';
      return hombros('#E5133A', raya('M14 138h92', 6, '#FFC62B')) + pieza('M60 18C22 16 12 40 13 66l-3 62q14 8 28 2h44q14 6 28-2l-3-62C108 40 98 16 60 18z', '#1E1A1C')
        + [[52, -13, '#fff', 0], [68, 13, '#1E1A1C', -.4]].map(([x, a, c, d]) => parte('pluma', `<g transform="rotate(${a} ${x} 30)">${pieza(`M${x - 5} 32Q${x - 12} 4 ${x}-16 ${x + 12} 4 ${x + 5} 32z`, c)}${raya(`M${x} 26V-4`, 2.2, c === '#fff' ? '#B9AFA6' : '#6A6270')}</g>`, d)).join('')
        + pieza('M60 28c26 0 38 14 38 38 0 14-4 28-10 40-7 13-16 22-28 22s-21-9-28-22c-6-12-10-26-10-40 0-24 12-38 38-38z', '#C98A58')
        + espejo(parte('arete', punto(13, 90, 14, '#FFC62B') + `<circle cx="13" cy="90" r="8" fill="none" stroke="#B47A00" stroke-width="3"/>` + punto(13, 90, 3, '#E5133A', false)))
        + `<g class="ojos">${par(41, 79, 77, g, { r: 10, p: 5.2 })}</g>` + cejas(64, g, '#1E1A1C', 41, 12, 6) + pieza('M60 74q-8 10-9 18 0 5 9 5t9-5q-1-8-9-18z', '#AE7142')
        + boca(60, 108, g === 'gana' ? 40 : 30, g, { labio: '#9C5A40' })
        + pieza('M17 54Q16 36 24 28q36-14 72 0 8 8 7 26-43-14-86 0z', '#E5133A') + raya('M20 47q40-13 80 0', 5, '#FFC62B') + raya('M23 36q37-13 74 0', 5, '#19C9B8') + raya('M20 47q40-13 80 0', 5.5, '#1A1210" stroke-dasharray="1 9')
        + parte('fleco', pieza('M42 44h36l3 17-4-2-3 5-4-4-4 5-4-4-4 4-4-5-4 4-3-5-4 2z', '#E5133A') + raya('M48 48v10M54 48v11M60 48v11M66 48v11M72 48v10', 2, '#8E0A20') + pieza('M41 39h38v8H41z', '#FFC62B')) + punto(60, 28, 7, '#FFC62B')
        + parte('celu' + (cae ? ' cae' : ''), pieza('M84 150q-4-20 4-28h24q10 8 6 28z', '#C98A58') + pieza('M84 92q0-5 5-5h22q5 0 5 5v40q0 5-5 5H89q-5 0-5-5z', '#23232B') + '<path d="M88 93h24v36H88z" fill="#DFF7E6"/><path d="M91 98h14v7H91zM96 109h13v7H96z" fill="#25C26A"/><path d="M91 120h11v6H91z" fill="#B7C4BC"/>' + raya('M99 112l2 2 4-4', 1.8, '#fff') + pieza('M79 118q6-3 10 0v6q-6 2-10 0zM79 128q6-3 10 0v6q-6 2-10 0z', '#C98A58') + (cae ? raya('M92 94l8 12-5 6 9 14', 2.2) : parte('globito', punto(116, 88, 8, '#E5133A') + raya('M116 84v5M116 92v.1', 3, '#fff'))));
    },
    cuerpo: (x, p) => p(HOMBROS, '#E5133A') + p('M-46 54Q0 104 46 54l10 16Q0 128-56 70z', '#FFC62B') + `<path d="M-46 66Q0 114 46 66" fill="none" stroke="#B47A00" stroke-width="4" stroke-dasharray="3 7"/>` + [-54, -30, -6, 18, 42].map((k, i) => `<path d="M${k - 6} 116h24v24h-24z" fill="${i % 2 ? '#1A1210' : '#FFF3DC'}" ${LINEA}/><path d="M${k} 122h12v12h-12z" fill="${['#E5133A', '#FFC62B', '#19C9B8'][i % 3]}"/>`).join(''),
  },
  { // Reina de la selva y de internet: rulos cobrizos, mirada felina y garra lista
    n: 'Tigrilla Oriental', a: '#F08A24', b: '#1A1210', c: '#FFD98A', tam: .92,
    dibuja(g) {
      const rulos = [[33, 24, 15], [17, 38, 15], [8, 56, 15], [5, 76, 15], [6, 96, 15], [14, 114, 14], [27, 124, 10]], seria = g === 'pierde' || g === 'golpe';
      return espejo(rulos.map(([x, y, r], i) => parte('rulo', punto(x, y, r, '#E07A22') + raya(`M${x - 6} ${y + 3}a7 7 0 1 1 8 5`, 3.2, '#FFC04D'), -i * .14)).join('')) + pieza('M26 40Q30 10 60 10t34 30z', '#E07A22')
        + pieza('M60 28c25 0 38 16 38 38 0 33-15 60-38 60S22 99 22 66c0-22 13-38 38-38z', '#F3BE94') + rubor('#F28A7E')
        + `<g class="ojos">${par(41, 79, 74, g, maquilla(74, '#1E9A6A', '#C78A12', 10.5))}</g>` + (seria ? '' : espejo(raya('M51 78q-8 9-20 2-6-4-12-11', 4)))
        + (g === 'pierde' ? cejas(61, g, '#7A3A12', 41, 10, 4) : '') + naricita(89, '#CC8A60')
        + espejo([[31, 48, 9], [44, 45, 9], [55, 47, 7]].map(([x, y, r], i) => parte('rulo', punto(x, y, r, '#E07A22') + raya(`M${x - 3} ${y + 2}a4 4 0 1 1 5 3`, 2.6, '#FFC04D'), -i * .2)).join(''))
        + espejo(parte('orejota', pieza('M18 26Q14 2 24-4q14 4 22 18z', '#F6B546') + '<path d="M23 19Q21 6 26 3q7 3 12 10z" fill="#F2A08C"/>')) + pieza('M16 42Q18 14 60 12t44 30q-10-10-44-10T16 42z', '#F6B546') + `<g fill="#4A2310">${[[28, 26], [42, 19], [56, 24], [70, 17], [83, 23], [94, 30]].map(([x, y]) => `<path d="M${x - 5} ${y}q5-8 10 0-1 6-4 5 0-5-3-4-3 3-3-1z"/>`).join('')}</g>`
        + (seria ? boca(60, 104, 34, g, { labio: '#D9102F' }) : boca(60, 101, g === 'gana' ? 42 : 34, g, { labio: '#D9102F' }))
        + parte('zarpa', pieza('M80 152q-4-20 2-30h32q8 10 4 30z', '#F6B546') + '<path d="M88 138q5-7 9 0-1 5-4 4M104 143q5-7 9 0-1 5-4 4" fill="none" stroke="#4A2310" stroke-width="3.500" stroke-linecap="round"/>' + [[84, 116, -14], [95, 110, -4], [106, 110, 6], [117, 117, 18]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${pieza(`M${x - 4} ${y - 5}l4-13 4 13z`, '#E5133A')}${punto(x, y, 7, '#F6B546')}</g>`).join('') + `<path d="M84 119h32v8H84z" fill="#F6B546"/>`);
    },
    cuerpo: (x, p) => p(HOMBROS, '#F6B546') + p('M-24 46h48l4 16q-28 10-56 0z', '#1A1210') + `<path d="M-20 54h40" stroke="#FFC62B" stroke-width="5" stroke-dasharray="1 8" stroke-linecap="round"/><g fill="none" stroke="#4A2310" stroke-width="6" stroke-linecap="round">${[[-70, 92], [-46, 78], [-40, 108], [-14, 86], [-12, 118], [16, 100], [40, 80], [44, 116], [68, 96], [-66, 120], [70, 124]].map(([x, y]) => `<path d="M${x - 6} ${y}q6-10 12 0M${x + 4} ${y + 7}q-5 4-9 0"/>`).join('')}</g>`,
  },
  { // Sonero y chistoso: sombrero de medio lado, maracas y la risa más grande del Perú
    n: 'Melcochón', a: '#19B5A5', b: '#FFC62B', c: '#2A2630', tam: .94,
    dibuja(g) {
      const maraca = (g2, d) => parte('maraca', pieza('M7 122l8 0 4 28H6z', '#8A5A2E') + punto(11, 110, 13, '#E5322D') + raya('M1 107q10 5 20 0M3 115q8 4 16 0', 3, '#FFE83D'), d), sonrie = g !== 'pierde' && g !== 'golpe';
      return hombros('#FFF6E0', pieza('M46 126l14 10 14-10-4 22H50z', '#19B5A5')) + orejas('#A9744C')
        + pieza('M60 26c29 0 42 16 42 40 0 36-16 64-42 64S18 102 18 66c0-24 13-40 42-40z', '#C68F63') + espejo(pieza('M19 52q-3 14 0 26l6-3q1-12 4-23z', '#8C8790'))
        + espejo(raya('M29 84q8 4 15 0', 2.5, '#9A6540') + raya('M34 94q-7 6-5 16', 2.8, '#9A6540')) + `<g class="ojos">${par(41, 79, 72, g, { r: 10, p: 5 })}</g>` + cejas(59, g, '#3A3238', 40, 13, 7) + nariz(73, '#A9744C')
        + (sonrie ? parte('boca ' + (g === 'gana' ? 'rie' : 'sonrisa'), pieza(`M34 96q26 9 52 0-1 ${g === 'gana' ? 30 : 23}-26 ${g === 'gana' ? 30 : 23}T34 96z`, '#4A0E16') + '<path d="M38 98q22 7 44 0l-3 9q-19 6-38 0z" fill="#fff"/>' + raya('M49 101v8M60 102v9M71 101v8', 1.6, '#C9C0C4') + `<path d="M46 ${g === 'gana' ? 121 : 116}q14-7 28 0-14 5-28 0z" fill="#F0564A" class="lengua"/>`) : boca(60, 104, 42, g))
        + parte('sombrerito', `<g transform="rotate(-7 60 40)">${pieza('M6 50Q4 40 22 40h76q18 0 16 10-24 8-54 8T6 50z', '#2A2630')}${pieza('M25 44Q22 12 36 6q12-6 24 2 12-8 24-2 14 6 11 38-35 8-70 0z', '#2A2630')}${pieza('M25 44q-1-6 0-12 35 8 70 0 1 6 0 12-35 8-70 0z', '#FFC62B')}${raya('M60 10v10M40 12q-3 6-3 12', 2.6, '#6A6270')}</g>`)
        + maraca(0, 0) + `<g transform="translate(120 0) scale(-1 1)">${maraca(1, -.12)}</g>`;
    },
    cuerpo: (x, p) => p(HOMBROS, '#FFF6E0') + p('M-22 49q22 26 44 0l4 111h-52z', '#19B5A5') + espejoC(p('M-22 49l-24 8-10 103h34z', '#B8793A') + `<circle cx="28" cy="100" r="4" fill="#FFC62B"/><circle cx="29" cy="124" r="4" fill="#FFC62B"/>`),
  },
  { // Trenzas con puntas claras, chivita y el grito de gol en la garganta
    n: 'Paolo Guerritas', a: '#E5133A', b: '#FFFDF6', c: '#2A1B14',
    dibuja(g) {
      const trenza = (x, y, a, l, d) => parte('trenza', `<g transform="rotate(${a} ${x} ${y})">${pieza(`M${x - 5.5} ${y}h11l-1 ${l}q-4.500 5-9 0z`, '#4F3526')}${pieza(`M${x - 5} ${y + l - 9}h10l-.5 9q-4.500 5-9 0z`, '#E2AE55')}</g>`, d);
      const canta = g !== 'pierde' && g !== 'golpe';
      return hombros('#FFFDF6', '<path d="M22 124l14-5 62 29H72z" fill="#E5133A"/>' + raya('M37 119l23 11 23-11', 6, '#E5133A')) + espejo(trenza(18, 26, 16, 34, -.1) + trenza(12, 40, 12, 30, -.4)) + orejas('#A56E44')
        + pieza('M60 20c28 0 41 18 41 44 0 14-4 30-11 42-7 13-17 22-30 22s-23-9-30-22c-7-12-11-28-11-42 0-26 13-44 41-44z', '#C28A5C')
        + '<path d="M22 84q8 18 16 24 4-14 22-14t22 14q8-6 16-24-4 44-38 44T22 84z" fill="#7A4A30" opacity=".7"/>' + pieza('M50 118q10-5 20 0-1 13-10 13t-10-13z', '#33231B') + raya('M44 96q16-9 32 0', 4.5, '#33231B')
        + `<g class="ojos">${par(41, 79, 71, g, { r: 10.5, p: 5 })}</g>` + (g === 'pierde' ? cejas(58, g, '#2A1B14', 41, 12, 7) : espejo(parte('ceja', raya('M27 57q4-7 25 1', 7, '#2A1B14')))) + nariz(72, '#A56E44')
        + (canta ? parte('boca ' + (g === 'gana' ? 'rie' : 'grita'), `<path d="M44 101q16-6 32 0 3 ${g === 'gana' ? 22 : 18}-16 ${g === 'gana' ? 22 : 18}T44 101z" fill="#4A0E16" stroke="${TRAZO}" stroke-width="3.500"/><path d="M48 101q12-4 24 0l-2 6q-10-3-20 0z" fill="#fff"/>`) : boca(60, 104, 34, g))
        + pieza('M20 54Q14 14 60 12t40 42q-8-14-16-18-24-6-48 0-8 4-16 18z', '#4F3526') + [[30, 14, 30, 34, 0], [90, 14, -30, 34, -.5], [42, 10, 14, 34, -.2], [78, 10, -14, 34, -.7], [54, 6, 5, 32, -.35], [66, 6, -4, 38, -.55]].map(t => trenza(...t)).join('')
        + (canta ? parte('dedo', pieza('M92 152l2-22h20l2 22z', '#C28A5C') + pieza('M97 122V96q0-7 6-7t6 7v28z', '#C28A5C') + pieza('M90 136q-4-16 4-19 7-1 8 4 8-4 13 0 6 4 3 17-14 5-28-2z', '#C28A5C') + raya('M93 127q9-6 14 2', 2.6)) : '');
    },
    cuerpo: (x, p) => p(HOMBROS, '#FFFDF6') + '<path d="M-71 73L-43 59 68 160H14z" fill="#E5133A"/>' + `<path d="M-98 160q2-90 56-102l22-8h40l22 8q54 12 56 102" fill="none" ${LINEA}/>` + raya('M-26 50L0 72l26-22', 9) + raya('M-26 50L0 72l26-22', 4.5, '#E5133A'),
  },
  { // Calato pero con estilo: cresta, cadena y lentes de estrella
    n: 'Viringo Star', retirado: true, a: '#7A6B8C', b: '#FFE83D', c: '#1A1210', tam: .88,
    dibuja(g) {
      const mira = ['izq', 'cen', 'der'].includes(g), roto = g === 'pierde';
      const lentes = espejo(pieza('M20 56q18-6 37 0 2 24-16 26-19 2-21-26z', '#1A1210') + '<path d="M27 60h10l-7 14q-4-5-3-14z" fill="#8FE8FF" opacity=".8"/>') + raya('M56 59h8', 5) + (roto ? raya('M70 56l8 10-6 5 9 11', 2.6, '#fff') : '');
      return hombros('#1A1210', raya('M20 132l6 6M94 138l6-6', 4, '#DDE2E8')) + espejo(parte('orejota', pieza('M34 48Q4 26 8-12q26 8 44 42z', '#6A5B70') + '<path d="M32 38Q14 20 15-1q14 10 26 28z" fill="#D98C98"/>'))
        + pieza('M60 24c26 0 38 14 38 34 0 14-6 22-9 32-4 22-14 38-29 38S35 112 31 90c-3-10-9-18-9-32 0-20 12-34 38-34z', '#6A5B70') + espejo(raya('M44 46q8-5 14-1', 2.8, '#4A3D50')) + raya('M54 38q6-3 12 0', 2.8, '#4A3D50')
        + parte('cresta', pieza('M44 34l-10-16 12 2-6-20 13 10 3-22 9 18 9-16-1 18 13-7-7 17 10 0-10 16q-18 8-35 0z', '#FFE9A8') + raya('M54 24l-3-12M61 24l1-20M70 25l5-11', 3, '#D9A93C'))
        + `<g class="ojos">${mira || g === 'golpe' || roto ? par(41, 79, 65, g, { r: 11.5, p: 6, iris: '#C78A12' }) : ''}</g>`
        + parte('lentes' + (mira ? ' arriba' : g === 'golpe' ? ' vuela' : roto ? ' caidos' : ''), lentes)
        + parte('trompa', pieza('M60 78c16 0 24 8 25 18 1 12-10 18-25 18s-26-6-25-18c1-10 9-18 25-18z', '#8E7D94') + pieza('M48 84q12-8 24 0-2 11-12 12-10-1-12-12z', '#1A1210') + '<path d="M53 85q5-3 9-1" stroke="#fff" stroke-width="2.500" stroke-linecap="round" fill="none"/>')
        + (g === 'golpe' || roto ? boca(60, 108, 30, g, { dientes: 0 }) : parte('boca ' + (g === 'gana' ? 'rie' : 'habla'), pieza(`M40 104q10 6 20-1 10 7 20 1-2 ${g === 'gana' ? 22 : 15}-20 ${g === 'gana' ? 22 : 15}T40 104z`, '#4A0E16') + '<path d="M44 107l3 6 4-5zM76 107l-3 6-4-5z" fill="#fff"/>') + parte('jadea', pieza('M54 113h13q3 19-6 19t-7-19z', '#F0687A') + raya('M61 116v8', 2, '#B8384C')))
        + raya('M32 122q28 24 56 0', 9) + raya('M32 122q28 24 56 0', 4.5, '#FFC62B" stroke-dasharray="6 3') + pieza('M60 130l4 7 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z', '#FFC62B');
    },
    cuerpo: (x, p) => p(HOMBROS, '#1A1210') + p('M-24 50L0 120l24-70z', '#E5133A') + espejoC(p('M-24 50l-30 6 8 34 16 0 30 70V120z', '#3A3040')) + `<g fill="#DDE2E8" stroke="${TRAZO}" stroke-width="2">${[[-76, 84], [-66, 74], [-80, 98], [76, 84], [66, 74], [80, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g><path d="M50 104l4 8 9 1-6 7 1 9-8-4-8 4 1-9-6-7 9-1z" fill="#FFE83D" ${LINEA}/>`,
  },
  { // La reina de la fiesta: cerquillo, trenzas, bombín con flores y un pañuelo que no para
    n: 'Chola Charanga', a: '#E0218A', b: '#19C9B8', c: '#FFC62B', tam: .9,
    dibuja(g) {
      return parte('hombros', pieza('M0 148Q-6 116 10 102q14 14 30 16h40q16-2 30-16 16 14 10 46z', '#19C9B8') + flor(12, 126, '#FF3FA4') + flor(108, 126, '#FF3FA4')) + pieza('M60 20C20 18 10 46 13 82l14 14h66l14-14C110 46 100 18 60 20z', '#7E3420') + trenzones('#7E3420', '#FFC62B')
        + pieza('M60 30c26 0 39 15 39 38 0 32-16 60-39 60S21 100 21 68c0-23 13-38 39-38z', '#EDB68E') + rubor('#F0568A') + `<g class="ojos">${par(41, 79, 76, g, maquilla(76, '#F27AC0', '#6B3F22', 11))}</g>`
        + pieza('M18 72Q12 30 60 30t42 42q-4-3-8-12-3 7-8 8-2-7-6-11-4 8-9 9-3-6-6-10-5 8-10 9-4-6-7-9-4 8-9 9-3-5-6-9-4 10-15 14z', '#7E3420') + raya('M34 44l-4 14M48 40l-1 16M62 40l2 15M78 41l3 14M90 46l4 12', 2.6, '#C2653A')
        + (g === 'pierde' ? cejas(62, g, '#5A2414', 41, 9, 4) : '') + naricita(90, '#C98760') + boca(60, 103, g === 'gana' ? 44 : 38, g, { labio: '#D3126E' })
        + parte('bombin', `<g transform="rotate(-7 60 30)">${pieza('M32 36Q28 0 60-2t28 38q-28 8-56 0z', '#E0218A')}${pieza('M10 38Q18 26 32 32q28 9 56 0 14-6 22 6-8 13-50 13T10 38z', '#E0218A')}${pieza('M32 34q-1-6 0-10 28 7 56 0 1 5 0 10-28 8-56 0z', '#FFC62B')}${[38, 49, 60, 71, 82].map((x, i) => `<circle class="brillo" style="--d:${-i * .2}s" cx="${x}" cy="${i === 0 || i === 4 ? 31 : 33}" r="2.500" fill="${i % 2 ? '#19C9B8' : '#fff'}"/>`).join('')}</g>`) + flor(28, 20, '#19C9B8', 7) + flor(38, 7, '#FFF6E0', 5)
        + parte('panuelo', pieza('M99 122q-18-18-12-38 6-2 9 4 8-8 13-2 8-4 13 3 2 14-6 22-9 0-11 11z', '#FFFDF6') + raya('M99 116q-8-10-7-20M102 114q2-10 8-15', 2.4, '#C9B8C0') + puno('#EDB68E', '#19C9B8'));
    },
    cuerpo: (x, p) => p('M-104 160q0-84 44-104 18-6 24-22 36 26 72 0 6 16 24 22 44 20 44 104z', '#19C9B8') + p('M-42 58Q0 96 42 58l14 12Q0 124-56 70z', '#FFC62B') + p('M-60 160q10-46 60-48 50 2 60 48z', '#E0218A') + flor(-68, 92, '#FF3FA4', 9) + flor(68, 92, '#FF3FA4', 9) + flor(-42, 118, '#FFF6E0', 7) + flor(42, 118, '#FFF6E0', 7) + `<path d="M-46 66Q0 108 46 66" fill="none" stroke="#E0218A" stroke-width="6" stroke-dasharray="0 11" stroke-linecap="round"/>`,
  },
  { // Mil caras y todas se le parecen: se tapa con la careta y vuelve
    n: 'Carlos Albahaca', retirado: true, a: '#4FA62B', b: '#1F2F5C', c: '#CFE8FF',
    dibuja(g) {
      const cae = g === 'pierde' || g === 'golpe';
      return hombros('#1F2F5C', pieza('M40 122l20 22 20-22-2 26H42z', '#CFE8FF')) + orejas('#C48A5C')
        + pieza('M60 20c28 0 40 16 40 43 0 18-3 32-9 45-7 15-17 23-31 23s-24-8-31-23c-6-13-9-27-9-45 0-27 12-43 40-43z', '#DFA679')
        + pieza('M19 70Q4 34 26 18 40 0 72 5q36 2 33 38 0 14-4 27-4-3-4-15-3-14-13-19-12-2-24 1-16-4-26 6-8 6-10 14 0 10-5 13z', '#1E1A1C') + raya('M30 26q14-14 40-11M34 32q18-10 38-6M92 26q6 6 6 16', 3, '#6E6A78')
        + espejo(raya('M34 96q-6 8-3 18', 3, '#B4794C') + raya('M30 85q8 5 17 0', 2.5, '#B4794C')) + raya('M46 46q14-4 28 0', 2.5, '#B4794C')
        + `<g class="ojos">${par(41, 79, 73, g, { r: 10.5, p: 5.2 })}</g>` + cejas(57, g, '#1E1A1C', 40, 13, 8.5) + nariz(74, '#C48A5C') + boca(60, 106, g === 'gana' ? 46 : 40, g, { labio: '#B8604A' })
        + parte('careta' + (cae ? ' suelto' : ''), raya('M100 130V104', 7.5) + raya('M100 130V104', 3.5, '#C99A55') + '<g transform="translate(21 25) scale(.86)">' + pieza('M93 64q-12-10-8-20 14 2 15 16 1-16 14-18 5 10-8 22z', '#3F8A1E') + pieza('M80 66q20-9 40 0 3 28-20 40-23-12-20-40z', '#7BD13A') + raya('M86 78q4-6 9 0M105 78q4-6 9 0', 3.6) + pieza('M87 86q13 5 26 0-2 13-13 13t-13-13z', '#FFFDF6') + '</g>' + puno('#DFA679', '#1F2F5C'));
    },
    cuerpo: (x, p) => p(HOMBROS, '#1F2F5C') + p('M-24 49L0 78l24-29 6 111h-60z', '#CFE8FF') + espejoC(p('M-24 49l-20 8 2 34 14 4-6 8 26 57H0L-22 90z', '#2E4486')) + `<circle cx="0" cy="100" r="3" fill="#7FA6CC"/><circle cx="0" cy="124" r="3" fill="#7FA6CC"/>`,
  },
  { // Gorra con luna, cachetes y trompita: el otro micrófono del programa
    n: 'Jorginho', a: '#19A99B', b: '#FFE36B', c: '#1A1210', tam: .97,
    dibuja(g) {
      const quieto = ['normal', 'izq', 'cen', 'der'].includes(g), parpado = x => pieza(`M${x - 13} 77q13-16 26 0-13-5-26 0z`, '#C98B5C');
      return hombros('#FFFDF6', raya('M44 124q16 12 32 0', 3, '#C9C0C4')) + orejas('#C2824F')
        + pieza('M60 28c33 0 46 18 46 45 0 20-5 34-13 44-8 9-19 13-33 13s-25-4-33-13c-8-10-13-24-13-44 0-27 13-45 46-45z', '#DBA071') + raya('M44 121q16 7 32 0', 2.6, '#B4794C') + espejo('<circle cx="29" cy="97" r="8" fill="#E8785A" opacity=".4"/>')
        + `<g class="ojos">${par(41, 79, 78, g, { r: 10.5, p: 5.2 })}${g === 'normal' ? parpado(41) + parpado(79) : ''}</g>` + nariz(79, '#C2824F') + raya('M43 101q6-4 11-3M77 101q-6-4-11-3', 2.4, '#5A3A28')
        + (quieto ? parte('boca pico', pieza('M45 109q8-8 16-3 8-6 15 1-5 12-15 12t-16-10z', '#C46E5A') + raya('M47 109q14 4 27-2', 2.8)) : boca(60, 106, g === 'gana' ? 42 : 34, g, { labio: '#B8604A' }))
        + parte('cadena', raya('M30 122q30 32 60 0', 7) + raya('M30 122q30 32 60 0', 3.4, '#DDE2E8" stroke-dasharray="5 3'))
        + parte('gorrita', pieza('M14 58Q6 8 60 6t46 52q-22-8-46-8t-46 8z', '#2A2630') + raya('M36 12q-9 14-10 38M84 12q9 14 10 38', 2.4, '#5A5464') + pieza('M4 63Q16 46 60 46t56 17q2 9-8 9-20-9-48-9t-48 9q-10 0-8-9z', '#19A99B') + pieza('M66 14a14 14 0 1 0 8 21 12 12 0 0 1-8-21z', '#FFE36B') + punto(60, 6, 4, '#19A99B'));
    },
    cuerpo: (x, p) => p(HOMBROS, '#FFFDF6') + p('M-26 48q26 24 52 0l8 5q-34 34-68 0z', '#E4DDD2') + `<path d="M-30 54Q0 126 30 54" fill="none" stroke="${TRAZO}" stroke-width="8.500"/><path d="M-30 54Q0 126 30 54" fill="none" stroke="#DDE2E8" stroke-width="4.500" stroke-dasharray="7 3"/>` + p('M4 88a13 13 0 1 0 8 19 11 11 0 0 1-8-19z', '#FFE36B') + raya('M-70 104q-6 24-6 56M70 104q6 24 6 56', 3, '#C9C0C4'),
  },
  { // Rulos de galán y la canchita saltando: función continuada
    n: 'Bruno Piñasco', a: '#E5322D', b: '#FFF3C4', c: '#2B2F55',
    dibuja(g) {
      const pop = (x, y, r = 7) => pieza(`M${x - r} ${y}q-3-8 5-8 3-6 8-1 7-1 5 6 4 6-3 8-4 5-8 1-7 1-7-6z`, '#FFF3C4'), vuela = g === 'golpe';
      return hombros('#2B2F55', pieza('M38 120l22 14 22-14-6 28H44z', '#3C4274')) + orejas('#E2AC84')
        + pieza('M60 20c28 0 41 17 41 43 0 36-17 66-41 66S19 99 19 63c0-26 13-43 41-43z', '#F6CBA6') + '<path d="M22 84q8 16 18 18 20-8 40 0 10-2 18-18-6 45-38 45T22 84z" fill="#8A6A58" opacity=".28"/>'
        + `<g class="ojos">${par(41, 79, 73, g, { r: 11, p: 5.4, iris: '#7A5230' })}</g>` + cejas(58, g, '#33211A', 40, 12, 7.5) + pieza('M60 73q-8 14-5 18t11 0q3-4-6-18z', '#E2AC84') + espejo(raya('M31 99q-4 5-1 11', 2.6, '#CB9168'))
        + boca(60, 102, g === 'gana' ? 46 : 40, g, { labio: '#D07A68' })
        + parte('mata', pieza('M17 76Q0 58 11 42 2 22 24 18 30-2 52 6 68-8 84 6q22-2 22 18 14 14 3 30 2 14-7 22Q97 70 98 60 95 53 90 50 91 59 83 62 78 56 78 48 73 58 60 61 60 54 62 47 54 58 40 60 43 53 42 47 34 56 26 58 22 65 21 74z', '#33211A') + raya('M22 40q-4-14 10-14 10 2 6 11M46 20q12-10 18 2 0 10-9 9M78 18q14-2 14 12-3 8-11 4M40 44q2-10 12-8M96 46q6-6 2-13', 3.4, '#8A5C3E'))
        + parte('cancha2', pieza('M78 116h40l-6 36H84z', '#FFFDF6') + pieza('M86 116h8l1 36h-6zM102 116h8l-3 36h-6z', '#E5322D') + pop(83, 113) + pop(96, 109, 8) + pop(109, 113) + pieza('M110 148q-4-14 3-18 8-2 9 6t-3 13z', '#F6CBA6'))
        + [[94, 101, 0], [119, 101, -.45], [107, 97, -.9]].map(([x, y, d], i) => parte('salta' + (vuela ? ' lejos l' + i : ''), pop(x, y, 6), d)).join('');
    },
    cuerpo: (x, p) => p(HOMBROS, '#2B2F55') + p('M-22 49L0 74l22-25 4 111h-52z', '#3C4274') + espejoC(p('M-22 49l-16 7 10 30L0 74z', '#2B2F55')) + '<circle cx="0" cy="92" r="3.500" fill="#DDE2E8"/><circle cx="0" cy="116" r="3.500" fill="#DDE2E8"/>' + p('M-76 104l44-10 3 11-44 10z', '#1A1210') + p('M-72 114h46v30h-46z', '#1A1210') + '<path d="M-68 106l8 6M-54 103l8 6M-40 100l8 6" stroke="#fff" stroke-width="5"/>',
  },
  { // La suegra del barrio: peinado de peluquería, chalina y la cuchara de palo lista
    n: 'Doña Nely Camote', a: '#C2263C', b: '#A6CC6A', c: '#A9532C',
    dibuja(g) {
      const flojo = g === 'pierde' || g === 'golpe', par2 = espejo(parte('arete', punto(17, 100, 6, '#FFC62B') + punto(17, 100, 2.4, '#FFFDF6', false)));
      return hombros('#C2263C') + pieza('M36 118q24 16 48 0l6 16q-14 10-22 8l4 14H50l2-14q-10 0-22-8z', '#A6CC6A') + raya('M40 126q20 13 40 0M54 142l-1 6M64 142l1 6', 2.6, '#6E9438')
        + pieza('M60 24c27 0 39 16 39 40 0 34-15 62-39 62S21 98 21 64c0-24 12-40 39-40z', '#EFC09A')
        + `<g class="ojos">${par(41, 79, 74, g, maquilla(74, '#C48F9A', '#6B3F22', 10))}${g === 'normal' ? espejo(pieza('M29 73q12-14 24 0-12-5-24 0z', '#DFA9A0')) : ''}</g>` + (g === 'pierde' ? cejas(59, g, '#4A2A1E', 41, 11, 4) : espejo(parte('ceja', raya('M28 59q8-15 24-7', 4, '#4A2A1E'))))
        + naricita(89, '#CB9168') + espejo(raya('M42 94q-7 7-5 16', 2.6, '#CB9168') + raya('M26 82l-4 4M28 86l-4 5', 2, '#CB9168')) + boca(60, 104, g === 'gana' ? 38 : 28, g, { labio: '#C2263C' })
        + parte('copete', pieza('M18 80Q2 74 6 58-6 42 8 30 6 10 26 10 36-6 54 0 72-8 86 6q22 0 22 20 16 12 6 30 4 16-10 24-1-18-8-28-8-2-14-10-14 6-24 0-12 6-22 0-8 8-10 18-6 8-8 20z', '#A9532C') + raya('M20 50q-6-14 8-18 10 0 8 10M42 24q4-14 18-10 8 6 1 13M76 16q14 0 14 12-3 8-11 5M96 40q8 4 6 14M14 68q0-8 4-12M40 40q8-8 16-2', 3.4, '#E08E52')) + par2
        + parte('cuchara' + (flojo ? ' suelto' : ''), raya('M100 132L104 88', 10) + raya('M100 132L104 88', 5, '#D9A867') + pieza('M96 86q-6-24 10-26 15 4 7 27-8 5-17-1z', '#D9A867') + raya('M101 80q-2-12 5-14', 2.6, '#A87838') + puno('#EFC09A', '#C2263C'));
    },
    cuerpo: (x, p) => p(HOMBROS, '#C2263C') + p('M-18 50h36l10 110h-56z', '#FFF6E0') + espejoC(p('M-36 52l18-5 4 113h-20z', '#A01A30') + '<circle cx="24" cy="112" r="4.500" fill="#FFC62B"/>') + p('M-38 48Q0 78 38 48l8 16Q22 84 8 82l10 44H-6l-4-44Q-30 82-46 64z', '#A6CC6A') + raya('M-34 60Q0 88 34 60M0 90l4 30', 3, '#6E9438'),
  },
  { // Rulos arriba, flor roja y aretazos. Se queda dormida a media conversa
    n: 'Teresiesta', a: '#8A3FC9', b: '#FFD23D', c: '#E5133A', tam: .93,
    dibuja(g) {
      const rulo = ([x, y, r], i) => parte('rulo', punto(x, y, r, '#2B1F24') + raya(`M${x - r * .4} ${y + 2}a${(r * .42).toFixed(1)} ${(r * .42).toFixed(1)} 0 1 1 ${(r * .5).toFixed(1)} ${(r * .3).toFixed(1)}`, 2.8, '#8A6E7A'), -i * .12);
      return hombros('#8A3FC9', pieza('M22 126q8-10 14 0 8-10 12 0 8 8 12 6 4 2 12-6 4-10 12 0 6-10 14 0l-6 12q-32 16-64 0z', '#FFD23D')) + espejo([[13, 62, 9], [9, 77, 8.5], [13, 91, 7.5]].map(rulo).join('')) + '<path d="M22 40Q22-4 60-6t38 46z" fill="#2B1F24"/>' + [[24, 30, 13], [96, 30, 13], [34, 12, 14], [86, 12, 14], [49, -3, 14], [71, -3, 14], [60, 12, 15]].map(rulo).join('')
        + pieza('M60 24c27 0 40 16 40 40 0 34-16 62-40 62S20 98 20 64c0-24 13-40 40-40z', '#DDA272') + pieza('M19 68Q12 26 60 22t41 46q-6-20-19-27-10 2-22-6-14 8-24 6-12 8-17 27z', '#2B1F24') + raya('M44 32q-12 4-18 16M76 32q12 4 18 16', 2.8, '#8A6E7A')
        + rubor('#EE6A5A') + `<g class="ojos">${par(41, 79, 73, g, maquilla(73, '#B07AE8', '#5A3420', 11))}</g>` + cejas(56, g, '#2B1F24', 41, 11, 5) + naricita(88, '#B87E50') + boca(60, 102, g === 'gana' ? 46 : 40, g, { labio: '#D3126E' })
        + (g === 'normal' ? parte('dormida', espejo(pieza('M27 73q0-14 14-14t14 14q-1 10-14 10T27 73z', '#DDA272') + raya('M27 75q14 9 28 0M31 80l-4 5M41 82v6M51 80l3 5', 4)) + `<circle class="globo" cx="80" cy="92" r="11" fill="#BFE9FF" fill-opacity=".85" stroke="${TRAZO}" stroke-width="2.500"/>`) : '')
        + espejo(parte('arete', punto(17, 102, 5, '#FFC62B') + pieza('M11 108h12l3 18-6-3-3 5-3-5-6 3z', '#19C9B8'))) + parte('rulo', flor(91, 26, '#E5133A', 9), 0);
    },
    cuerpo: (x, p) => p(HOMBROS, '#8A3FC9') + p('M-46 56q8-12 16-2 6-12 14-2 8 8 16 2 8 6 16-2 8-10 14 2 8-10 16 2l8 14q-10 12-18 4-8 12-18 4-10 10-18 2-8 8-18-2-10 8-18-4-8 8-18-4z', '#FFD23D') + [[-62, 104, '#E5133A'], [-26, 122, '#19C9B8'], [14, 108, '#E5133A'], [52, 122, '#19C9B8'], [76, 96, '#FFD23D']].map(([x, y, c]) => flor(x, y, c, 8)).join(''),
  },
  { // Pelo lacio con raya al medio, mechones sueltos, trenzas delgadas, chompa turquesa y la manta amarrada al cuello
    n: 'Paisana Jacaranda', a: '#19AFC4', b: '#FF2E93', c: '#FFC62B', tam: .95,
    dibuja(g) {
      const quieta = ['normal', 'izq', 'cen', 'der'].includes(g), P = '#17110F', CARA = '#C5845A';
      const trenza = parte('trenzon', pieza('M15 84q9-5 15 1l-3 13H17z', P) + [98, 108, 118, 128].map(y => pieza(`M16 ${y}q6-7 12 0 0 8-6 11-6-3-6-11z`, P)).join('') + pieza('M18 139h8l3 10H15z', P) + raya('M18 139h8', 4, '#FF2E93'));
      const franjas = raya('M34 125l20 15', 3.4, '#FFD23D') + raya('M30 130l18 14', 3.4, '#1E8A4C') + raya('M41 122l16 12', 2.6, '#FFF6E0');
      return parte('hombros', pieza('M-2 148q4-26 38-31l24 6 24-6q34 5 38 31z', '#19AFC4') + pieza('M40 114h40l-6 14H46z', '#FF2E93'))
        + pieza('M60 4C24 4 10 34 13 70l5 24h84l5-24C110 34 96 4 60 4z', P)
        + pieza('M60 16c27 0 39 20 39 48 0 14-2 28-7 38-7 15-19 23-32 23s-25-8-32-23c-5-10-7-24-7-38 0-28 12-48 39-48z', CARA)
        + pieza('M60 10C52 34 34 44 22 78 10 62 12 4 60 4s50 58 38 74C86 44 68 34 60 10z', P) + raya('M60 5v14', 2.6, CARA) + espejo(raya('M50 10Q26 20 20 48M42 28Q30 38 25 54', 2, '#55443C'))
        + raya('M38 38q-9 20-5 44M43 32q-4 12-4 24', 2.6, P) + raya('M83 40q7 18 3 40', 2.6, P)
        + espejo('<circle cx="33" cy="88" r="9" fill="#D9483B" opacity=".5"/>' + raya('M44 88q-6 5-7 12', 2.4, '#935433'))
        + `<g class="ojos"><g>${ojo(43, 66, g, { r: 10.5, p: 5 })}</g><g class="guino">${ojo(77, 66, g, { r: 10.5, p: 5 })}</g></g>`
        + (g === 'pierde' ? cejas(51, g, P, 42, 11, 5.5) : parte('ceja burla', raya('M31 51q11-9 22-1', 5, P)) + parte('ceja burla otra', raya('M89 49q-11-9-22 1', 5, P)))
        + pieza('M54 66q0 10-7 15-3 8 6 8 7 4 14 0 9 0 6-8-7-5-7-15', '#B8744B') + raya('M53 86h1M66 86h1', 3)
        + (quieta ? parte('boca sonrisa', '<path d="M37 96q23-7 46 0 1 26-23 26T37 96z" fill="#5A0F18" stroke="#A8483C" stroke-width="4.500" stroke-linejoin="round"/><path d="M41 98q19-5 38 0l-2 8q-17-4-34 0z" fill="#FFF8E8"/><path d="M46 116q14-9 28 0-14 9-28 0z" fill="#F0687A"/>') : boca(60, 100, g === 'gana' ? 48 : 40, g, { labio: '#A8483C' }))
        + parte('hombros', espejo(pieza('M20 122q12-6 34 9l2 12q-22-1-36-10z', '#D92B6A') + franjas) + pieza('M50 131q10-6 20 0 4 9-2 14H52q-6-5-2-14z', '#D92B6A') + raya('M53 135l14 7M58 131l12 7', 3, '#FFD23D')) + espejo(trenza);
    },
    cuerpo: (x, p) => p(HOMBROS, '#19AFC4') + raya('M0 100v60', 4) + punto(9, 122, 4, '#FFF6E0') + punto(9, 146, 4, '#FFF6E0') + p('M-34 50h68L0 92z', '#FF2E93')
      + espejoC(p('M-66 56q22-14 40-2l28 42-10 14q-40-14-58-54z', '#D92B6A') + raya('M-52 58q14 30 44 42', 6, '#FFD23D') + raya('M-40 54q12 24 36 38', 5, '#1E8A4C') + raya('M-60 62q14 32 48 46', 4, '#19C9B8')) + p('M-14 88q14-8 28 0 5 13-3 20h-22q-8-7-3-20z', '#D92B6A') + p('M-12 106l-24 36 22 6 14-36zM12 106l24 36-22 6L0 112z', '#D92B6A') + raya('M-14 112l-14 28M14 112l14 28', 5, '#FFD23D') + raya('M-10 95l20 8', 4, '#1557D0'),
  },
  { // La pareja perfecta de Machinzote: moño con forma de queque, boa fucsia y cara de «¿y a mí qué?»
    n: 'Equeca', a: '#B6E32E', b: '#FF2E93', c: '#E5322D', tam: .86,
    dibuja(g) {
      const quieta = ['normal', 'izq', 'cen', 'der'].includes(g);
      return hombros('#B6E32E') + parte('queque', pieza('M42 24L36-4h48l-6 28q-18 7-36 0z', '#FFE83D') + '<path d="M46 25L42-3h7l2 29zM57 27L56-3h8l-1 30zM69 26l2-29h7l-4 28z" fill="#E5133A"/>' + raya('M42 24L36-4h48l-6 28q-18 7-36 0z', 3.5) + pieza('M32-2q-10-10 2-17-2-14 13-13 5-11 15-7 13-4 15 8 14 0 11 13 11 8 0 16-28 7-56 0z', '#4A2A26') + raya('M44-14q0-10 9-10M62-20q8-6 13 1M74-10q5-4 8 0', 3, '#9A6A58') + punto(62, -38, 7, '#E5133A') + raya('M62-44q2-7 8-8', 3, '#2F8A2A'))
        + pieza('M60 20c27 0 41 16 41 42 0 35-17 64-41 64S19 97 19 62c0-26 14-42 41-42z', '#F6CDB0') + pieza('M18 68Q10 18 60 17t42 51q-5-19-18-25-24-9-48 0-13 6-18 25z', '#4A2A26') + raya('M36 38q8-12 18-17M84 38q-8-12-18-17M60 34V20', 2.8, '#9A6A58')
        + rubor('#FF7FA8') + `<g class="ojos">${par(41, 79, 70, g, maquilla(70, '#7FD0F0', '#3F8A3A', 11))}${g === 'normal' ? espejo(pieza('M28 69q13-16 26 0-13-6-26 0z', '#7FD0F0')) : ''}</g>` + (g === 'pierde' ? cejas(55, g, '#4A2A26', 41, 11, 5) : parte('ceja burla', raya('M27 52q10-13 26-4', 5, '#4A2A26')) + parte('ceja burla otra', raya('M93 55q-10-10-26-4', 5, '#4A2A26')))
        + (quieta ? parte('boca pico', pieza('M48 106q7-8 14-3 8-6 14 1-4 12-14 12t-14-10z', '#E5133A') + raya('M50 106q12 4 24-2', 2.8)) : boca(60, 105, g === 'gana' ? 42 : 34, g, { labio: '#E5133A' })) + payaso(87)
        + espejo(parte('arete', punto(18, 92, 6, '#FFE83D'))) + parte('hombros', [6, 24, 42, 60, 78, 96, 114].map((x, i) => parte('rulo', plumon(x, 137 + (i % 2) * 3, i % 2 ? '#FF6FB5' : '#FF2E93'), -i * .13)).join(''));
    },
    cuerpo: (x, p) => p(HOMBROS, '#B6E32E') + raya('M0 100v60', 4) + [[-34, 118], [34, 118]].map(([x, y]) => punto(x, y, 9, '#E5322D')).join('') + [-90, -66, -42, -18, 6, 30, 54, 78, 98].map((k, i) => parte('rulo', plumon(k, 70 + Math.abs(k) * .2 + (i % 2) * 8, i % 2 ? '#FF6FB5' : '#FF2E93', 1.7), -i * .13)).join(''),
  },
  { // Grandazo, con pecas y chupetín. Hace pataleta hasta cuando gana
    n: 'Harturito', a: '#F2571E', b: '#C6F23D', c: '#FF5FA2', tam: .95,
    dibuja(g) {
      const llora = g === 'pierde';
      return hombros('#C6F23D', pieza('M22 148l5-23 14-4 1 27zM98 148l-5-23-14-4-1 27z', '#F2571E')) + orejas('#D99A6C')
        + pieza('M60 28c34 0 48 18 48 45 0 20-5 34-13 44-8 9-20 13-35 13s-27-4-35-13c-8-10-13-24-13-44 0-27 14-45 48-45z', '#EFB68E') + '<path d="M17 88q10 16 24 18 19-8 38 0 14-2 24-18-6 42-43 42T17 88z" fill="#5A6A78" opacity=".32"/>' + raya('M44 122q16 7 32 0', 2.6, '#C08458')
        + espejo('<circle cx="29" cy="93" r="10" fill="#F0433A" opacity=".5"/><g fill="#9A5228"><circle cx="24" cy="90" r="2"/><circle cx="32" cy="88" r="2"/><circle cx="29" cy="96" r="2"/></g>') + pieza('M22 60q-4 8-2 14l7-3q0-6 3-12zM98 60q4 8 2 14l-7-3q0-6-3-12z', '#2B1F1A')
        + `<g class="ojos">${par(42, 78, 76, g, { r: 12.5, p: 5 })}</g>` + (llora ? cejas(60, g, '#2B1F1A', 41, 10, 5.5) : espejo(parte('ceja', raya('M31 59q9-8 20-4', 5.5, '#2B1F1A')))) + pieza('M60 81q-10 8-7 13t14 0q4-6-7-13z', '#D99A6C')
        + (llora ? boca(60, 104, 40, g) : g === 'golpe' ? boca(60, 106, 36, g) : parte('boca ' + (g === 'gana' ? 'rie' : 'grita'), pieza(`M42 103q18 5 36 0 1 ${g === 'gana' ? 24 : 18}-18 ${g === 'gana' ? 24 : 18}T42 103z`, '#4A0E16') + '<path d="M47 105h10v7h-10zM63 105h10v7H63z" fill="#fff"/>'))
        + parte('gorra', `<g transform="rotate(-9 60 40)">${pieza('M16 54Q10 8 60 8t46 44q-20-7-45-7T16 54z', '#F2571E')}${raya('M38 13q-8 14-9 34M82 13q8 14 9 32', 2.4, '#A8340C')}${pieza('M52 46Q92 34 126 40q10 5 2 11-24 1-34 9-20-8-42-6z', '#C6F23D')}${punto(60, 27, 11, '#FFFDF6')}${raya('M56 21v12M64 21v12M56 27h8', 3.4, '#F2571E')}${punto(60, 8, 4, '#C6F23D')}</g>`)
        + (llora ? espejo(parte('llanto', pieza('M34 84q-8 0-9 12l-2 26q8 5 14 0l1-26z', '#8FDCFF'))) : '')
        + parte('chupetin' + (llora || g === 'golpe' ? ' suelto' : ''), raya('M100 134V104', 7) + raya('M100 134V104', 3, '#FFFDF6') + parte('espiral', punto(100, 92, 18, '#FF5FA2') + raya('M100 92q4-5 7 1t-7 8-13-7 9-14 18 7-10 18', 4.5, '#FFF3A0')) + puno('#EFB68E', '#C6F23D'));
    },
    cuerpo: (x, p) => p(HOMBROS, '#C6F23D') + p('M-22 49q22 22 44 0l-2 14q-20 16-40 0z', '#FFFDF6') + espejoC(p('M-60 60l22-6 8 54h-28z', '#F2571E')) + p('M-60 104H60l6 56H-66z', '#F2571E') + espejoC(punto(43, 112, 8, '#FFE83D')) + p('M-20 116h40v24q-20 10-40 0z', '#C6F23D'),
  },
  { // El más chico de la cuadra: corte hongo, uniforme y la honda escondida
    n: 'Jaimeme', a: '#3E5FA8', b: '#FFE83D', c: '#FFFDF6', tam: .92,
    dibuja(g) {
      const cae = g === 'pierde' || g === 'golpe', quieto = !cae && g !== 'gana';
      return hombros('#4A5268', pieza('M36 120l24 14 24-14 4 12-28 14-28-14z', '#FFFDF6')) + orejas('#DDA078')
        + pieza('M60 32c31 0 45 16 45 43 0 34-21 55-45 55S15 109 15 75c0-27 14-43 45-43z', '#F3C29A') + espejo('<circle cx="29" cy="101" r="8" fill="#F28A7E" opacity=".6"/>')
        + `<g class="ojos">${par(41, 79, 80, g, { r: 13, p: 7, iris: '#5A3420' })}</g>` + naricita(96, '#CB8E64')
        + pieza('M9 82Q-4 12 60 10t51 72q-8 6-14-1-1-12-4-18-33-9-66 0-3 6-4 18-6 7-14 1z', '#1E1A1C') + raya('M24 38q10-14 26-16M20 50q2-5 4-7', 4.5, '#7A7488') + raya('M44 60l2-8M60 58v-8M76 60l-2-8', 2.6, '#5A5464')
        + (quieto ? parte('boca sonrisa', pieza('M38 105q24 8 46-6 0 22-22 22-20 0-24-16z', '#4A0E16') + '<path d="M43 108q18 5 36-3l-2 7q-16 5-32 2z" fill="#fff"/>' + pieza('M62 113q8-5 14-2 2 14-6 15-9-1-8-13z', '#F0687A')) : boca(60, 107, g === 'gana' ? 44 : 34, g))
        + `<g transform="rotate(-24 92 100)">${pieza('M83 96h18v8H83z', '#F2D2A0')}<path d="M90 98h.1M94 98h.1M90 102h.1M94 102h.1" stroke="#B4794C" stroke-width="2" stroke-linecap="round"/></g>`
        + parte('honda' + (cae ? ' suelto' : ''), raya('M90 86q14 26 29 2', 4, '#E5322D') + raya('M103 132v-20q-12-2-13-24M103 112q14-2 16-24', 11) + raya('M103 132v-20q-12-2-13-24M103 112q14-2 16-24', 5.5, '#B87838') + puno('#F3C29A', '#4A5268')) + parte('bolita' + (cae ? ' lejos' : ''), punto(105, 98, 6, '#FFE83D'));
    },
    cuerpo: (x, p) => p(HOMBROS, '#4A5268') + p('M-26 48L0 100l26-52z', '#FFFDF6') + espejoC(p('M-26 48l-14 7 16 30L0 74z', '#FFFDF6')) + p('M-7 76h14l5 38-12 12-12-12z', '#3E5FA8') + p('M34 96h26v24q-13 10-26 0z', '#FFE83D') + raya('M-98 146h60M98 146H38', 5, '#FFFDF6'),
  },
  { // Rulos negros por todos lados, camisa de lentejuelas y el micrófono que no suelta
    n: 'La Carlotaza', a: '#F2B418', b: '#FF2E93', c: '#7A3FF2', tam: .93,
    dibuja(g) {
      const flojo = g === 'pierde' || g === 'golpe', P = '#1D1719', CARA = '#D9A070';
      const rulo = ([x, y, r], i) => parte('rulo', punto(x, y, r, P) + raya(`M${x - r * .45} ${y + 2}a${(r * .45).toFixed(1)} ${(r * .45).toFixed(1)} 0 1 1 ${(r * .55).toFixed(1)} ${(r * .3).toFixed(1)}`, 2.4, '#75646C'), -i * .1);
      return espejo([[12, 116, 10], [24, 122, 9], [7, 101, 11], [6, 84, 11], [8, 66, 11], [13, 49, 11], [21, 33, 11]].map(rulo).join('')) + '<path d="M16 100Q8 8 60 6t44 94z" fill="' + P + '"/>'
        + hombros('#F2B418', espejo(pieza('M60 142l-24-24-9 6 13 23z', '#FFD75A')) + '<g fill="#FFF3B8"><circle cx="16" cy="138" r="2.500"/><circle cx="27" cy="143" r="2.500"/><circle cx="104" cy="138" r="2.500"/><circle cx="93" cy="143" r="2.500"/></g>') + pieza('M46 114h28l-14 26z', CARA)
        + pieza('M60 26c28 0 40 17 40 42 0 14-3 27-10 37-7 11-18 18-30 18s-23-7-30-18c-7-10-10-23-10-37 0-25 12-42 40-42z', CARA) + rubor('#E8705A')
        + espejo([[34, 18, 11], [24, 48, 9]].map(rulo).join('')) + [[49, 12, 11], [71, 12, 11], [60, 22, 10], [42, 29, 9], [78, 29, 9]].map(rulo).join('')
        + `<g class="ojos">${par(42, 78, 70, g, { r: 11.5, p: 5.5, iris: '#4A2A1A' })}</g>` + (g === 'pierde' ? cejas(52, g, P, 41, 12, 7) : espejo(parte('ceja', raya('M29 53q11-10 24-3', 6.5, P)))) + pieza('M60 74q-5 10-12 13-2 7 6 7 6 4 12 0 8 0 6-7-7-3-12-13z', '#C98A58')
        + espejo(raya('M40 92q-7 6-6 13', 2.4, '#B57A4C')) + boca(60, 102, g === 'gana' ? 48 : 44, g, { labio: '#C2415A' })
        + parte('cuchara' + (flojo ? ' suelto' : ''), pieza('M95 104h12l-3 34h-6z', '#2C2A36') + punto(101, 96, 11, '#B9BECB') + raya('M93 92h16M92 98h18M98 86v20M105 86v20', 1.6, '#6B7080') + pieza('M92 104h18v5H92z', '#FF2E93') + puno(CARA, '#F2B418'));
    },
    cuerpo: (x, p) => p(HOMBROS, '#F2B418') + p('M-22 48h44L0 92z', '#D9A070') + espejoC(p('M-22 46l-22 8 20 36L0 92z', '#FFD75A')) + raya('M0 92v68', 4) + punto(8, 116, 4, '#FF2E93') + punto(8, 142, 4, '#FF2E93') + '<g fill="#FFF3B8">' + [[-76, 96], [-58, 78], [-52, 112], [-34, 126], [-70, 134], [-22, 146], [38, 104], [56, 82], [60, 122], [30, 140], [78, 100], [80, 138]].map(([a, b]) => `<path d="M${a} ${b - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>`).join('') + '</g>',
  },
  { // El que vivió en Chiclayo: solideo, canas cortitas, sotana blanca y cruz dorada
    n: 'Papa Huancaíno', a: '#F6F0E2', b: '#FFC62B', c: '#C8102E', tam: .95,
    dibuja(g) {
      const quieta = ['normal', 'izq', 'cen', 'der'].includes(g), CARA = '#F0BD9B', CANA = '#D5D3D0';
      return hombros('#FFFDF6', pieza('M26 124q34 26 68 0l8 14q-42 26-84 0z', '#F3ECDD') + pieza('M42 114h36l-3 14H45z', '#FFFFFF') + raya('M34 126q8 16 26 18 18-2 26-18', 3.4, '#E0A91C') + pieza('M57 136h6v5h5v5h-5v6h-6v-6h-5v-5h5z', '#FFC62B')) + orejas(CARA)
        + pieza('M60 15c30 0 41 20 41 46 0 16-3 32-10 43-7 10-18 17-31 17s-24-7-31-17c-7-11-10-27-10-43 0-26 11-46 41-46z', CARA)
        + espejo(pieza('M19 68q-7-30 14-45l12-6q-5 9-14 16-5 14-5 25l-3 12z', CANA) + raya('M23 58q0-16 9-26M29 50q1-10 7-17', 2, '#A5A3A2'))
        + parte('gorrito', pieza('M27 24Q34-3 60-4t33 28q-33-12-66 0z', '#FFFFFF') + raya('M60-3v20M60-3Q46 4 42 19M60-3q14 7 18 22', 1.8, '#C9C2B4') + raya('M57-6q3-3 6 0', 4))
        + raya('M44 36q16-5 32 0M48 44q12-3 24 0', 2, '#D59B78') + rubor('#EE8A78')
        + `<g class="ojos">${par(42, 78, 69, g, { r: 10, p: 4.8, iris: '#6E7F8C' })}</g>` + espejo(raya('M27 62l-5-3M26 69h-5M32 82q9 5 17 0', 2, '#D59B78')) + (g === 'pierde' ? cejas(54, g, '#A8A19B', 42, 11, 5.5) : espejo(parte('ceja', raya('M30 55q11-8 23-2', 5, '#A8A19B'))))
        + pieza('M60 70q-5 13-9 17-2 7 5 6 4 3 8 0 7 1 5-6-4-4-9-17z', '#E2A581') + espejo(raya('M42 90q-8 6-7 15', 2.6, '#D08F6C'))
        + (quieta ? parte('boca sonrisa', '<path d="M41 101q19 6 38 0-3 14-19 14t-19-14z" fill="#fff" stroke="#B8584C" stroke-width="4" stroke-linejoin="round"/>') : boca(60, 102, g === 'gana' ? 40 : 32, g, { labio: '#B8584C' }));
    },
    cuerpo: (x, p) => p(HOMBROS, '#FFFDF6') + p('M-20 44h40l4 16h-48z', '#FFFFFF') + p('M-26 58Q-70 66-84 104q36 26 84 26t84-26Q70 66 26 58 0 74-26 58z', '#F3ECDD') + raya('M0 72v88', 3, '#C9C2B4') + raya('M-30 60Q-20 78 0 82 20 78 30 60', 5, '#E0A91C') + p('M-5 78H5v9h10v10H5v18H-5V97h-10V87h10z', '#FFC62B'),
  },
];
const GESTOS = ['normal', 'gana', 'pierde', 'izq', 'cen', 'der', 'golpe'];
function cara(i, gesto = 'normal') {
  const k = MASCARAS[i] ? i : 0, g = GESTOS.includes(gesto) ? gesto : 'normal';
  const e = MASCARAS[k].tam || 1; // los que llevan mucho encima van un poco más chicos, para que entren en el marcador de arriba
  return `<g class="per per${k} g-${g}"><g transform="translate(${(60 - 60 * e).toFixed(1)} ${(138 - 138 * e).toFixed(1)}) scale(${e})">${MASCARAS[k].dibuja(g)}</g></g>`;
}
const mascara = (i, gesto, clase = '') => `<svg class="mascara ${clase}" data-m="${i}" viewBox="0 0 120 140" aria-hidden="true">${cara(i, gesto)}</svg>`;

// La portada: afiche chicha con rayos de colores, banderines, parlantes, público y los dos personajes.
function ring(m1, m2, g1 = 'normal', g2 = 'normal') {
  const p = (d, color) => `<path d="${d}" fill="${color}" ${LINEA}/>`, quien = i => MASCARAS[i] || MASCARAS[0];
  const lado = (i, g, x, otro) => { const m = quien(i); return `<g class="pelea${otro ? ' otro' : ''}"><g transform="translate(${x} 276)${otro ? ' scale(-1 1)' : ''}"><g class="cuerpo">${m.cuerpo(0, p)}</g><g class="cara" data-m="${i}" transform="translate(-78 -118) scale(1.300)">${cara(i, g)}</g>${m.delante ? m.delante(0, p) : ''}</g></g>`; };
  return `<svg class="ring" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${quien(m1).n} contra ${quien(m2).n}, cara a cara en un afiche chicha">
    ${choqueDeMundos(m1, m2)}
    ${lado(m1, g1, 101, false)}${lado(m2, g2, 299, true)}
    <g transform="translate(54 126) scale(.73)"><g class="versus-estrella"><path d="M200 208l13 24 27-8-8 27 24 13-24 13 8 27-27-8-13 24-13-24-27 8 8-27-24-13 24-13-8-27 27 8z" fill="#FF3FA4" stroke="#FF3FA4" stroke-width="16" stroke-linejoin="round"/><path d="M200 208l13 24 27-8-8 27 24 13-24 13 8 27-27-8-13 24-13-24-27 8 8-27-24-13 24-13-8-27 27 8z" fill="#1A1210" stroke="#19E3C8" stroke-width="7" stroke-linejoin="round"/>
    <text x="200" y="277" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="35" fill="#FFE83D" stroke="#E5133A" stroke-width="5" paint-order="stroke">VS</text></g></g></svg>`;
}
// Los retirados no se pueden elegir, pero siguen acá porque el número de cada uno está guardado en los celulares.
const libreDesde = (m, usadas = []) => { for (let k = 0; k < MASCARAS.length; k++) { const i = (m + k) % MASCARAS.length; if (!MASCARAS[i].retirado && !usadas.includes(i)) return i; } return 0; };
