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
    n: 'Ricardo Mendocita', a: '#8E97A6', b: '#E5322D', c: '#1A1210',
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
        + (grita ? parte('boca ' + (g === 'gana' ? 'rie' : 'grita'), `<path d="M38 99q22-8 44 0 6 ${g === 'gana' ? 27 : 22}-22 ${g === 'gana' ? 27 : 22}T38 99z" fill="#4A0E16" ${LINEA}/><path d="M43 99q17-5 34 0l-3 6q-14-4-28 0z" fill="#fff"/><path d="M47 ${g === 'gana' ? 121 : 117}q13-10 26 0-13 7-26 0z" fill="#F0564A" class="lengua"/>`) + raya('M50 95q10-5 20 0', 0, '#2B1A12') : boca(60, 104, 38, g))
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
  const rayos = Array.from({ length: 30 }, (_, k) => { const a = k * 12 * Math.PI / 180, b = (k + 1) * 12 * Math.PI / 180, q = v => `${(Math.cos(v) * 520).toFixed(0)} ${(Math.sin(v) * 520).toFixed(0)}`; return `<path class="ry${k % 5}" d="M0 0L${q(a)}L${q(b)}z"/>`; }).join('');
  const banderin = (x0, y0, x1, y1, cae, n) => { const en = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + cae * 4 * t * (1 - t)]; return `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + cae * 2} ${x1} ${y1}" fill="none" stroke="${TRAZO}" stroke-width="2.500"/>` + Array.from({ length: n }, (_, k) => { const [x, y] = en((k + .5) / n); return `<path class="banderin bn${k % 5}" style="--d:${(k % 4) * -.3}s" d="M${x - 10} ${y - 1}h20l-3 21-7-6-7 6z"/>`; }).join(''); };
  const parlante = (x, y) => `<g transform="translate(${x} ${y})"><rect width="66" height="76" rx="6" class="cajon"/><circle cx="33" cy="46" r="22" class="cono"/><circle cx="33" cy="46" r="13" class="cono medio"/><circle cx="33" cy="46" r="5" class="cono centro"/><circle cx="33" cy="13" r="7" class="cono chico"/></g>`;
  return `<svg class="ring" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${quien(m1).n} contra ${quien(m2).n}, cara a cara en un afiche chicha">
    <g transform="translate(200 290)"><g class="rayos">${rayos}</g></g>
    ${banderin(-10, 158, 200, 128, 12, 9)}${banderin(200, 128, 410, 158, 12, 9)}
    ${parlante(-14, 214)}${parlante(-14, 292)}${parlante(348, 214)}${parlante(348, 292)}
    <g class="publico" fill="var(--grada)">${Array.from({ length: 15 }, (_, k) => `<circle cx="${k * 29 - 4}" cy="${322 + (k * 37 % 13)}" r="17" style="--d:${(k * 7 % 5) * -.23}s"/>`).join('')}<path d="M0 332h400v70H0z"/></g>
    ${lado(m1, g1, 101, false)}${lado(m2, g2, 299, true)}
    <g transform="translate(54 126) scale(.73)"><g class="versus-estrella"><path d="M200 208l13 24 27-8-8 27 24 13-24 13 8 27-27-8-13 24-13-24-27 8 8-27-24-13 24-13-8-27 27 8z" fill="#FF3FA4" stroke="#FF3FA4" stroke-width="16" stroke-linejoin="round"/><path d="M200 208l13 24 27-8-8 27 24 13-24 13 8 27-27-8-13 24-13-24-27 8 8-27-24-13 24-13-8-27 27 8z" fill="#1A1210" stroke="#19E3C8" stroke-width="7" stroke-linejoin="round"/>
    <text x="200" y="277" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="35" fill="#FFE83D" stroke="#E5133A" stroke-width="5" paint-order="stroke">VS</text></g></g></svg>`;
}
