// Los fondos. Cada personaje viene de un mundo: la página toma los colores del tuyo y en la portada chocan los dos.
// Los colores de cada mundo (de día y de noche) están en mundos.css; acá se dibuja su escenario.
const MUNDOS = {
  puno: [0, 1, 14, 26], tele: [3, 4, 10, 11, 21, 22, 23, 28, 30], calle: [6, 13, 17], pataclaun: [12, 27], barrio: [24, 25, 29],
  cancha: [18], inca: [8, 15, 19], selva: [16], palacio: [2, 9, 31], feria: [5, 7, 20],
};
const mundoDe = m => Object.keys(MUNDOS).find(k => MUNDOS[k].includes(m)) || 'feria';
// Pinta la página (o solo un pedazo) con el mundo de ese personaje.
function ponMundo(m, donde = document.documentElement) {
  const w = mundoDe(m); if (donde.dataset.mundo === w) return; donde.dataset.mundo = w;
  if (donde === document.documentElement) { const c = getComputedStyle(document.body).backgroundColor; $$('meta[name=theme-color]').forEach(t => { t.content = c; }); }
}
const MUNDO = (() => {
  const B = 'stroke="#1A1210" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"', N = n => Array.from({ length: n }, (_, i) => i);
  const f = (d, dia, noche = dia, borde = true) => `<path d="${d}" style="fill:light-dark(${dia},${noche})" ${borde ? B : ''}/>`;
  const caja = (x, y, w, h, dia, noche = dia, borde = true, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" style="fill:light-dark(${dia},${noche})" ${borde ? B : ''}/>`;
  const linea = (d, g, color) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${g}" stroke-linecap="round"/>`;
  const estrellas = l => `<g class="estrellas">${l.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" style="--d:${-i * .7}s"/>`).join('')}</g>`;
  const banderines = (l, y = 128) => `<path d="M-10 ${y + 30}Q95 ${y + 39} 215 ${y - 2}" fill="none" ${B}/>` + N(9).map(k => { const t = (k + .5) / 9, x = -10 + 225 * t; return `<path class="banderin" style="--d:${(k % 4) * -.3}s;fill:${l[k % l.length]}" d="M${x - 10} ${y + 29 - 32 * t + 40 * t * (1 - t)}h20l-3 21-7-6-7 6z"/>`; }).join('');
  const parlante = (x, y) => `<g transform="translate(${x} ${y})"><rect width="66" height="76" rx="6" class="cajon"/><circle cx="33" cy="46" r="22" class="cono"/><circle cx="33" cy="46" r="13" class="cono medio"/><circle cx="33" cy="46" r="5" class="cono centro"/><circle cx="33" cy="13" r="7" class="cono chico"/></g>`;
  const cerro = (x, y, w, h, d, n) => f(`M${x - w} ${y + h}L${x - w * .3} ${y + h * .3} ${x} ${y} ${x + w * .36} ${y + h * .36} ${x + w} ${y + h}z`, d, n) + f(`M${x - w * .3} ${y + h * .3}L${x} ${y} ${x + w * .36} ${y + h * .36}l${-w * .16} ${h * .02}-${w * .12} ${h * .1}-${w * .12}-${h * .1}-${w * .1} ${h * .06}z`, '#FFFFFF', '#E8F1FF');
  const hoja = (x, y, g, e, dia, noche) => `<g class="hojon" style="--d:${-x * .01}s"><g transform="translate(${x} ${y}) rotate(${g}) scale(${e})">${f('M0 0C-34-30-36-86 0-130 36-86 34-30 0 0z', dia, noche)}${linea('M0-6V-112M0-34l-16-16M0-34l16-16M0-62l-17-16M0-62l17-16M0-88l-11-12M0-88l11-12', 3, '#1A1210')}</g></g>`;
  return {
    puno: () => estrellas([[24, 92, 2.4], [70, 78, 1.8], [118, 96, 2.6], [160, 74, 2], [188, 104, 1.8]]) + cerro(30, 128, 74, 150, '#6FA8E8', '#2F5FB5') + cerro(168, 116, 84, 160, '#5C97DC', '#264F9E') + cerro(98, 146, 70, 130, '#86BBF2', '#3D70C9')
      + caja(-12, 262, 230, 150, '#2F8FE0', '#0F4AA0') + `<g class="olas">${linea('M-8 282q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0', 4, '#9AD4FF')}${linea('M-20 304q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0', 4, '#6BB8F5')}</g>`,
    tele: () => caja(-12, 112, 240, 11, '#5A5F68', '#8E93A6') + linea('M-8 122l14-9 14 9 14-9 14 9 14-9 14 9 14-9 14 9 14-9 14 9 14-9 14 9 14-9 14 9 14-9 14 9', 2.5, '#1A1210')
      + [[16, 1], [74, 0], [132, 1], [190, 0]].map(([x, k], i) => `<g class="foco-tele" style="--d:${-i * .9}s"><path d="M${x - 9} 146L${x - 46} 340h92L${x + 9} 146z" fill="${k ? '#FFF3A0' : '#8FF5EA'}" opacity=".34"/><path d="M${x - 12} 124h24l5 24h-34z" fill="${k ? '#FF3FA4' : '#19C9B8'}" ${B}/></g>`).join('')
      + N(3).map(k => f(`M${-14 + k * 14} 122q9 90 0 290h15q7-150 0-290z`, k % 2 ? '#E5133A' : '#FF4F7B', k % 2 ? '#B3103A' : '#E0306A')).join(''),
    calle: () => [[-12, 168, 44], [36, 132, 44], [84, 182, 42], [130, 142, 42], [176, 170, 46]].map(([x, y, w], i) => caja(x, y, w, 260, ['#FF9A4D', '#58C7E8', '#FFE05A', '#F277A8', '#8EDB6A'][i], ['#4A5663', '#3B4550', '#55626F', '#424D59', '#4A5663'][i]) + N(8).map(k => caja(x + 7 + (k % 2) * (w - 24), y + 12 + (k >> 1) * 27, 11, 14, '#FFF6E0', (k * 3 + i) % 4 ? '#FFD84A' : '#20262C', true)).join('')).join('')
      + linea('M-10 104Q90 132 215 100M-10 116Q100 146 215 114', 3, '#1A1210') + `<g class="zapatillas">${linea('M96 122v12', 2.5, '#1A1210')}${f('M86 134h12l8 9v5H86z', '#E5133A')}${f('M98 139h12l8 9v5H98z', '#E5133A')}</g>`,
    pataclaun: () => caja(-12, 0, 240, 420, '#FFD84A', '#0E6A70', false) + N(6).map(k => caja(-10 + k * 40, 0, 20, 420, '#FF9E3D', '#0A5358', false)).join('')
      + `<g transform="translate(0 20) rotate(-9 34 140)">${caja(4, 96, 62, 74, '#7A3FF2', '#A56BFF')}${caja(13, 105, 44, 56, '#8FE3F2', '#0B2F55')}${linea('M35 105v56M13 133h44', 3.5, '#1A1210')}</g><g transform="translate(0 20) rotate(8 160 136)">${caja(130, 100, 58, 66, '#E5133A', '#FF4F6E')}${caja(139, 109, 40, 48, '#FFF6E0', '#FFE9B8')}${linea('M151 128v1M167 128v1M149 141q10 10 20 0', 4, '#1A1210')}<circle cx="159" cy="135" r="5" fill="#E5133A" ${B}/></g>`
      + caja(-12, 300, 240, 120, '#19B5A5', '#7A3FF2'),
    barrio: () => estrellas([[20, 86, 2], [64, 100, 2.4], [186, 92, 2.2]]) + f('M-12 420V214Q40 116 118 112q70 6 100 84v224z', '#D9A066', '#5B4A3A')
      + N(5).flatMap(r => N(6).map(c => [r, c])).map(([r, c]) => { const x = -10 + c * 38 + (r % 2) * 17, y = 142 + r * 31, i = (r * 5 + c * 3) % 6; if (r === 0 && (c < 2 || c > 4) || r === 1 && c < 1) return ''; return caja(x, y, 33, 29, ['#FF7A6E', '#58C7E8', '#FFE05A', '#8EDB6A', '#F277A8', '#FFF6E0'][i], ['#C9473F', '#2E86B5', '#C99A1E', '#4C9A3A', '#B8447A', '#B9A98C'][i]) + caja(x + 5, y + 8, 9, 9, '#FFF6E0', (r + c) % 3 ? '#FFE27A' : '#1B2A3A') + caja(x + 19, y + 11, 9, 18, '#7A3B17', '#3A2114'); }).join('')
      + linea('M112 112V84M104 90h16M106 98h12', 3, '#1A1210'),
    cancha: () => f('M-12 172L215 138V420H-12z', '#B9C4CF', '#33524A') + N(4).map(r => `<g class="hinchas" style="--d:${r * -.17}s">${N(11).map(k => `<circle cx="${-4 + k * 20 + (r % 2) * 9}" cy="${190 + r * 21 - k * 2.6}" r="8.500" fill="${(r * 11 + k) * 7 % 3 ? '#FFFDF6' : '#E5133A'}" ${B}/>`).join('')}</g>`).join('')
      + [26, 172].map(x => linea(`M${x} 200V112`, 7, '#1A1210') + caja(x - 24, 82, 48, 32, '#F4F4F0', '#DDE6EA', true, 4) + N(6).map(k => `<circle cx="${x - 14 + (k % 3) * 14}" cy="${91 + (k > 2) * 14}" r="5" fill="#FFF07A" stroke="#1A1210" stroke-width="2"/>`).join('')).join('') + caja(-12, 270, 240, 150, '#3FAE4F', '#1E8A3C') + N(3).map(k => caja(-12, 286 + k * 34, 240, 16, '#57C466', '#27A04A', false)).join(''),
    inca: () => `<g class="inti"><g transform="translate(-70 -6)">${N(12).map(k => `<path d="M94 108l12-24 12 24z" fill="${k % 2 ? '#FFC62B' : '#F28C1E'}" ${B} transform="rotate(${k * 30} 106 128)"/>`).join('')}<circle cx="106" cy="128" r="25" fill="#FFD84A" ${B}/>${linea('M97 124v2M115 124v2M97 136q9 7 18 0', 4, '#1A1210')}</g></g>`
      + N(6).flatMap(r => N(6).map(c => { const w = 34 + ((r * 3 + c * 5) % 3) * 8, x = -20 + c * 42 - (r % 2) * 18; return caja(x, 176 + r * 34, w + 8, 34, ['#D9BC8A', '#C9A873', '#E3CBA0'][(r + c * 2) % 3], ['#6E7358', '#5C614A', '#7D8266'][(r + c * 2) % 3], true, 7); })).join('')
      + f('M4 262l7-58h26l7 58z', '#5A3A22', '#1E2016') + f('M164 262l7-58h26l7 58z', '#5A3A22', '#1E2016'),
    selva: () => f('M-12 420V196q30-40 62-20 26-44 62-22 34-34 62-8 22-18 46 4v270z', '#4FB57A', '#0C6E52') + linea('M46-6q-14 60 4 104t-6 60M150-6q16 50 0 96t10 60', 6, '#1A1210') + linea('M46-6q-14 60 4 104t-6 60M150-6q16 50 0 96t10 60', 2.5, '#7BD12E')
      + hoja(6, 300, -8, 1.45, '#2F9E4F', '#17915A') + hoja(-4, 330, 24, 1.3, '#7BD12E', '#3DB85E') + hoja(198, 300, 6, 1.5, '#2F9E4F', '#17915A') + hoja(204, 336, -26, 1.3, '#7BD12E', '#3DB85E') + hoja(104, 230, 2, .95, '#58C46A', '#26A566') + hoja(66, 236, -26, .9, '#8FDB4A', '#4CC25E') + hoja(142, 236, 26, .9, '#8FDB4A', '#4CC25E'),
    palacio: () => f('M-12 146L104 84 215 146z', '#FFF3DC', '#AEB6D6') + `<circle cx="104" cy="122" r="12" fill="#FFC62B" ${B}/>` + caja(-14, 144, 240, 20, '#F3DDB5', '#8E97BF') + caja(-14, 164, 240, 260, '#E8C894', '#4C5789') + N(5).map(k => { const x = -6 + k * 46; return caja(x, 170, 22, 180, '#FFF6E0', '#C3CAE6') + caja(x - 4, 162, 30, 11, '#FFF6E0', '#C3CAE6') + linea(`M${x + 7} 180v160M${x + 15} 180v160`, 2, '#8E97BF'); }).join('') + banderines(['#E5133A', '#FFFDF6', '#E5133A'], 60),
    feria: () => banderines(['#E5133A', '#19C9B8', '#FFE83D', '#FF3FA4', '#7BD12E']) + parlante(-14, 214) + parlante(-14, 292),
  };
})();
// El fondo de la portada: a la izquierda el mundo de uno y a la derecha el del otro, partidos en diagonal.
function choqueDeMundos(m1, m2) {
  const rayos = Array.from({ length: 24 }, (_, k) => { const q = v => `${(Math.cos(v) * 520).toFixed(0)} ${(Math.sin(v) * 520).toFixed(0)}`, a = Math.PI / 12; return `<path class="ry${k % 3}" d="M0 0L${q(k * a)}L${q((k + 1) * a)}z"/>`; }).join('');
  const lado = m => { const w = mundoDe(m); return `<g data-mundo="${w}"><g transform="translate(200 290)"><g class="rayos">${rayos}</g></g>${MUNDO[w]()}<g class="publico" fill="var(--grada)">${Array.from({ length: 9 }, (_, k) => `<circle cx="${k * 29 - 4}" cy="${322 + (k * 37 % 13)}" r="17" style="--d:${(k * 7 % 5) * -.23}s"/>`).join('')}<path d="M-12 332h240v80H-12z"/></g></g>`; };
  return `<clipPath id="mitad"><path d="M-900-600H232L186 400V900H-900z"/></clipPath><g transform="translate(400 0) scale(-1 1)">${lado(m2)}</g><g clip-path="url(#mitad)">${lado(m1)}</g><path d="M232-600L186 400" stroke="#1A1210" stroke-width="7"/><path d="M232-600L186 400" stroke="#FFF6E0" stroke-width="2.500"/>`;
}
