// Los personajes: cada jugador escoge uno. cara(i, gesto) dibuja la cabeza (120 × 140, con cuernos y plumas que se salen un poco);
// ring(a, b) es la portada, un afiche chicha con los dos frente a frente. Lo que se mueve está en personajes.css.
// Son parodias de tipos que todos conocen: ninguno es una persona de verdad ni un personaje registrado.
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
  { // Con la maleta lista: siempre a punto de que lo vaquen. El peluquín tiene vida propia
    n: 'Presi Vacado', a: '#D91023', b: '#FFFDF6', c: '#23304D',
    dibuja(g) {
      const pelo = pieza('M20 52Q8 22 34 12q14-12 38-8 30 2 31 30 1 10-4 18-3-14-12-20-24 12-52 4-12 4-15 16z', '#2B2730') + raya('M38 16q12 12 48 4M30 26q6 8 14 8', 3, '#6E6878');
      return pieza('M2 146q4-22 34-28l24 10 24-10q30 6 34 28z', '#23304D') + pieza('M38 116l22 16 22-16-4 30H42z', '#FFFDF6') + parte('corbata', pieza('M60 126l7 6-3 14h-8l-3-14z', '#1557D0'))
        + parte('banda', `<path d="M10 124l24-6 40 28H42z" fill="#D91023" ${LINEA}/><path d="M18 122l8-2 38 26H53z" fill="#fff"/>`)
        + espejo(parte('oreja', pieza('M20 66q-14-6-13 9t15 14z', SOMBRA)))
        + pieza('M60 18c29 0 41 18 41 44 0 34-15 62-41 62S19 96 19 62c0-26 12-44 41-44z', PIEL)
        + espejo(raya('M29 82q9 6 18 1', 3, '#B5703C')) + raya('M41 26q19-5 38 0M44 35q16-4 32 0', 2.5, '#B5703C')
        + `<g class="ojos">${par(41, 79, 67, g, { r: 11, p: 4.6 })}</g>` + cejas(50, g, '#2B2730', 40, 12, 7)
        + pieza('M60 68q-10 17-7 20t14 0q4-3-7-20z', SOMBRA)
        + (g === 'normal' || g === 'izq' || g === 'cen' || g === 'der' ? parte('boca sonrisa', pieza('M36 97q24 9 48 0 0 18-24 18T36 97z', '#fff') + raya('M38 105q22 7 44 0M48 101v12M60 102v13M72 101v12', 2.2)) : boca(60, 100, 44, g))
        + parte('peluquin' + (g === 'pierde' ? ' chueco' : g === 'golpe' ? ' volando' : ''), pelo)
        + (g === 'gana' ? '' : ['M16 40q-8 11 0 15 8-4 0-15z', 'M104 36q-8 11 0 15 8-4 0-15z', 'M108 60q-7 10 0 13 7-3 0-13z'].map((d, i) => parte('sudor', `<path d="${d}" fill="#6FD0F5" stroke="${TRAZO}" stroke-width="2.500"/>`, -i * .55)).join(''));
    },
    cuerpo: (x, p) => p('M-104 160q2-92 60-104l24-8h40l24 8q58 12 60 104z', '#23304D') + p('M-24 48L0 74l24-26 6 112h-60z', '#FFFDF6') + p('M0 72l11 10-5 60-6 10-6-10-5-60z', '#1557D0') + p('M-84 74l40-20 116 106H16z', '#D91023') + '<path d="M-70 67l14-7 110 100H34z" fill="#fff"/>',
    // la caja de la mudanza
    delante: (x, p) => `<g class="caja" transform="translate(-6 -22) scale(.9)">${p('M-34 116l10-44q12 12 10 44zM-14 116q-4-34 14-46 4 24-2 46z', '#2BB24C')}${p('M6 82h34v34H6z', '#FFC62B')}${p('M12 88h22v20H12z', '#CFE8FF')}${p('M-52 110H56l-8 54H-44z', '#C08A4E')}${p('M-52 110l-12 14 36-2 8-12zM56 110l12 14-36-2-8-12z', '#D9A867')}</g>`,
  },
  { // Plumas, pestañas y una carcajada que se escucha hasta el Callao
    n: 'La Vedette', a: '#FF3FA4', b: '#19C9B8', c: '#FFD84D', tam: .93,
    dibuja(g) {
      const plumas = [-78, -52, -26, 26, 52, 78, 0].map((a, i) => parte('pluma', `<g transform="rotate(${a} 60 58)">${pieza('M60 40Q38 14 52-14q6-10 16 0Q82 14 60 40z', i % 2 ? '#19C9B8' : '#FF3FA4')}${raya('M60 34Q56 8 60-8M59 14l-8-7M60 14l8-7', 2.5, i % 2 ? '#0D8A7E' : '#B81C70')}</g>`, -i * .21)).join('');
      const O = lado => ({ r: 11.5, p: 5, iris: '#1E9A55', antes: `<path d="M${60 + lado * 6} 62q${lado * 14}-22 ${lado * 32}-2l${-lado * 4} 8z" fill="#19A9E9"/>`, despues: raya(`M${60 + lado * 9} 61q${lado * 11}-13 ${lado * 25}-1m${-lado * 11}-7l${lado * 3}-9m${lado * 4} 12l${lado * 9}-7m${-lado * 5} 11l${lado * 11}-1`, 4.2) });
      return plumas + parte('melena', espejo(pieza('M60 20Q16 14 12 58q2 14-5 24t3 22q-2 14 12 20 14 4 18-10z', '#FFD84D') + raya('M20 60q4 16-3 26t5 22M29 52q2 10-1 20', 3, '#D99A1E')))
        + pieza('M60 30c25 0 37 15 37 37 0 31-14 58-37 58S23 98 23 67c0-22 12-37 37-37z', '#F3BE92')
        + pieza('M22 64Q22 26 60 26t38 38q-8-22-28-26-6 8-20 8-18 2-28 18z', '#FFD84D')
        + pieza('M28 34q32-16 64 0l-4 11q-28-12-56 0z', '#FFC62B') + [36, 48, 60, 72, 84].map((x, i) => `<circle class="brillo" style="--d:${-i * .2}s" cx="${x}" cy="${i === 2 ? 32 : i % 4 ? 34 : 37}" r="${i === 2 ? 5 : 3}" fill="${i % 2 ? '#fff' : '#E5133A'}"/>`).join('')
        + espejo('<circle cx="35" cy="88" r="8" fill="#FF6F7D" opacity=".6"/>')
        + `<g class="ojos">${par(42, 78, 67, g, O)}</g>` + cejas(50, g, '#8A5A1E', 41, 11, 4)
        + raya('M57 82q3 4 7 0', 4, '#C97C4E') + punto(40, 96, 2.6, TRAZO, false)
        + (g === 'normal' || g === 'izq' || g === 'cen' || g === 'der' ? boca(60, 97, 34, g, { labio: '#E5133A' }) : boca(60, 97, g === 'gana' ? 44 : 34, g, { labio: '#E5133A' }))
        + parte('boa', [10, 27, 44, 61, 78, 95, 110].map((x, i) => punto(x, 134 + (i % 2) * 5, 11, i % 2 ? '#FF79C1' : '#FF3FA4')).join(''));
    },
    cuerpo: (x, p) => p('M-86 160q4-88 48-100l18-8h40l18 8q44 12 48 100z', '#19C9B8') + `<g fill="#fff"><circle cx="-50" cy="120" r="4"/><circle cx="-24" cy="132" r="4"/><circle cx="4" cy="118" r="4"/><circle cx="30" cy="134" r="4"/><circle cx="56" cy="120" r="4"/></g><g class="boa">${[-92, -70, -46, -22, 2, 26, 50, 74, 94].map((k, i) => `<circle cx="${k}" cy="${70 + Math.abs(k) * .18 + (i % 2) * 9}" r="19" fill="${i % 2 ? '#FF79C1' : '#FF3FA4'}" ${LINEA}/>`).join('')}</g>`,
  },
  { // Gorra para atrás, barba y micro: se ríe de su propio chiste
    n: 'Standapero', a: '#1E8A4C', b: '#F4E04D', c: '#1A1210',
    dibuja(g) {
      return espejo(parte('oreja', pieza('M20 64q-15-7-14 9t16 14z', SOMBRA)))
        + pieza('M60 20c30 0 42 18 42 44 0 38-16 66-42 66S18 102 18 64c0-26 12-44 42-44z', PIEL)
        + pieza('M18 74q8 8 10 16 10-8 32-8t32 8q2-8 10-16 2 26-8 42-12 18-34 18t-34-18Q16 100 18 74z', '#33241C') + raya('M30 112l4 8M44 122l2 8M60 125v9M76 122l-2 8M90 112l-4 8', 2.6, '#6B4C38')
        + pieza('M14 54Q10 6 60 6t46 48q-20-10-46-10T14 54z', '#1E8A4C') + pieza('M38 46q2-20 22-20t22 20q-22-5-44 0z', PIEL) + pieza('M44 45q0-13 10-15-2 7 4 9 0-7 8-9 0 6 6 7 4 3 4 8-16-3-32 0z', '#33241C') + pieza('M14 54q20-12 46-12t46 12l-2 9q-20-11-44-11T16 63z', '#F4E04D') + punto(60, 7, 4, '#F4E04D')
        + `<g class="ojos">${par(41, 79, 70, g, { r: 11, p: 5.2 })}</g>`
        + parte('ceja burla', raya(g === 'pierde' ? 'M28 60q8-4 24-8' : g === 'gana' ? 'M28 55q12-10 25-2' : 'M27 55q12-6 26 3', 8, '#33241C')) + parte('ceja burla otra', raya(g === 'pierde' ? 'M92 60q-8-4-24-8' : 'M93 51q-12-9-26 0', 8, '#33241C'))
        + pieza('M60 72q-11 14-7 19t14 0q4-5-7-19z', SOMBRA)
        + boca(60, 102, g === 'gana' ? 50 : 44, g, { labio: '#D98A72' })
        + parte('micro' + (g === 'pierde' || g === 'golpe' ? ' suelto' : ''), pieza('M96 150l-6-26 12-4 12 26z', '#3A3A46') + punto(93, 116, 12, '#B9C0CC') + raya('M85 112l14-4M86 120l15-5M90 107l5 18M98 106l3 17', 1.8, '#6E7685') + pieza('M94 134q14-8 22 0t4 18H98z', PIEL) + raya('M98 140l16-4M99 147l17-3', 2.5));
    },
    cuerpo: (x, p) => p('M-98 160q2-90 56-102l22-8h40l22 8q54 12 56 102z', '#1E8A4C') + p('M-24 50q24 26 48 0l10 110h-68z', '#fff') + p('M-46 58l24-8 4 110h-46zM46 58l-24-8-4 110h46z', '#F4E04D') + `<path d="M-60 84l-10 60M60 84l10 60" stroke="${TRAZO}" stroke-width="4" stroke-linecap="round"/>`,
  },
  { // El tío del programa de las mañanas. Lleva treinta años diciendo «¡chicooos!»
    n: 'Tío Dino', a: '#FF7A1A', b: '#19B5D9', c: '#FFE0A3',
    dibuja(g) {
      const puas = [[60, -6, 0], [38, 0, -20], [82, 0, 20]].map(([x, y, a], i) => parte('pua', `<g transform="rotate(${a} ${x} 30)">${pieza(`M${x - 13} ${y + 34}Q${x - 6} ${y + 6} ${x} ${y}q6 6 13 34z`, '#19B5D9')}</g>`, -i * .2)).join('');
      const abre = g === 'gana' ? 15 : g === 'golpe' ? 12 : 4;
      return puas + parte('corbatin', pieza('M60 134l-26-12v24zM60 134l26-12v24z', '#E5133A') + punto(60, 134, 6, '#FFC62B'))
        + pieza('M60 22c30 0 44 16 44 40 0 10-3 16-3 24H19c0-8-3-14-3-24 0-24 14-40 44-40z', '#FF7A1A') + espejo(punto(38, 46, 22, '#FF7A1A') + `<circle cx="38" cy="47" r="20" fill="#FF7A1A"/>`) + punto(60, 40, 5, '#19B5D9', false) + punto(49, 32, 3, '#19B5D9', false) + punto(72, 31, 3.5, '#19B5D9', false)
        + parte('mandibula', `<path d="M14 90q46 18 92 0 2 ${26 + abre}-46 ${26 + abre}T14 90z" fill="#E8621A" ${LINEA}/><path d="M22 95q38 14 76 0 0 ${15 + abre}-38 ${15 + abre}T22 95z" fill="#4A0E16"/><path d="M40 ${106 + abre}q20-${8 + abre * .6} 40 0-20 10-40 0z" fill="#F0564A" class="lengua"/>`)
        + pieza('M60 62c32 0 50 12 50 26 0 14-22 20-50 20S10 102 10 88c0-14 18-26 50-26z', '#FF9A45') + '<path d="M60 66c26 0 42 8 43 16-16-7-70-7-86 0 1-8 17-16 43-16z" fill="#FFC489"/>'
        + `<path d="M24 102l4 9 7-6 5 9 7-7 6 9 7-8 7 8 6-9 7 7 5-9 7 6 4-9q-36 9-72 0z" fill="#fff" stroke="${TRAZO}" stroke-width="2.200" stroke-linejoin="round"/>`
        + espejo(pieza('M44 74q-6-1-6 4t7 4 6-7z', '#C94E0E') + punto(20, 84, 3.4, '#19B5D9', false) + punto(28, 93, 2.6, '#19B5D9', false))
        + `<g class="ojos">${par(38, 82, 46, g, { r: 15, p: 7, iris: '#7A3FF2' })}</g>` + espejo(parte('ceja', raya(g === 'pierde' ? 'M24 32q8-10 24-10' : g === 'normal' ? 'M24 24q12-9 26-1' : 'M24 20q12-10 26-2', 5, '#19B5D9')))
        + (g === 'golpe' ? parte('diente', '<path d="M104 108l9-4 3 9-5-1-4 4z" fill="#fff" stroke="#1A1210" stroke-width="2.500"/>') : '');
    },
    cuerpo: (x, p) => p('M-100 160q0-88 58-102l22-6h40l22 6q58 14 58 102z', '#FF7A1A') + p('M-36 92q36-22 72 0l14 68h-100z', '#FFE0A3') + p('M-70 62l22-8 14 60h68l14-60 22 8-10 98H-60z', '#7A3FF2') + `<g fill="#FFC62B" stroke="${TRAZO}" stroke-width="3"><circle cx="-34" cy="112" r="8"/><circle cx="34" cy="112" r="8"/></g>`,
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
