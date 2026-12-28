// Efectos: golpes, confeti, cosas que se tiran y sacudidas. Van encima de todo y nunca tapan los toques.
// Si el celular tiene puesto «Reducir movimiento», se apagan.
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)');
const anima = (el, cuadros, op) => el && !QUIETO.matches ? el.animate(cuadros, { easing: 'ease-out', ...op }) : null;
// Achatado y estirado, como en los dibujos animados.
const salta = el => anima(el, [{ scale: '1 1' }, { scale: '2 .55', rotate: '-7deg', offset: .16 }, { scale: '.68 1.75', rotate: '6deg', offset: .4 }, { scale: '1.32 .8', rotate: '-3deg', offset: .64 }, { scale: '.93 1.1', offset: .84 }, { scale: '1 1' }], { duration: 440, easing: 'linear' });
// El primer jalón es el más fuerte y se queda clavado un instante.
const sacude = (el, f = 9, ms = 380) => anima(el, [[0, 0], [-1.7, .06], [-1.7, .18], [1.45, .3], [-1.15, .43], [.85, .56], [-.55, .7], [.28, .85], [0, 1]].map(([k, offset], i) => ({ offset, translate: `${k * f}px ${(i % 2 ? .5 : -.5) * k * f}px`, rotate: `${k * f / 5}deg` })), { duration: ms, easing: 'linear' });
const aplasta = (el, ms = 420) => anima(el, [{ scale: '1 1' }, { scale: '1.75 .28', translate: '0 30%', offset: .1 }, { scale: '1.75 .28', translate: '0 30%', offset: .34 }, { scale: '.62 1.55', translate: '0 -22%', offset: .56 }, { scale: '1.22 .84', translate: '0 4%', offset: .77 }, { scale: '1 1', translate: '0 0' }], { duration: ms, easing: 'linear' });
// Golpe a toda la pantalla: puñete de zoom, freno de un instante y remezón. Se mueve la página entera, así que nada se descuadra.
let remezon = null;
function impacto(f = 1, donde = null) {
  if (QUIETO.matches || f <= 0 || remezon?.a.playState === 'running' && remezon.f > f) return; remezon?.a.cancel();
  const [x, y] = donde || [innerWidth / 2, innerHeight / 2], d = Math.random() < .5 ? -1 : 1, q = (dx, dy, g, z, offset) => ({ translate: `${dx * f * d}px ${dy * f}px`, rotate: `${g * f * d}deg`, scale: 1 + z * f, transformOrigin: `${x}px ${y}px`, offset });
  remezon = { f, a: document.body.animate([q(0, 0, 0, 0, 0), q(-11, 9, -1.5, .1, .07), q(-11, 9, -1.5, .1, .24), q(17, -13, 1.5, .035, .36), q(-14, 9, -1.1, .02, .48), q(9, -7, .7, .01, .6), q(-6, 4, -.4, 0, .73), q(3, -2, .2, 0, .86), q(0, 0, 0, 0, 1)], { duration: 330 + 90 * f, easing: 'linear' }) };
}
// Un solo destello suave por golpe, nunca seguido de otro.
let ultimoDestello = 0;
function destello(color = '#FFF6E0', op = .4) { if (QUIETO.matches || Date.now() - ultimoDestello < 1200) return; ultimoDestello = Date.now(); const d = document.createElement('div'); d.className = 'suelto'; d.style.cssText = `inset:0;background:${color}`; $('#efectos').append(d); acabaCon(d, d.animate([{ opacity: op }, { opacity: 0 }], { duration: 240, easing: 'ease-out' })); }
// La cara del que recibe: pone gesto de golpe un ratito y vuelve a como estaba.
function dolor(el, m = el?.dataset?.m, ms = 460) {
  if (QUIETO.matches || !el || m == null || m === '') return; if (el.eraCara == null) el.eraCara = el.innerHTML; el.innerHTML = cara(+m, 'golpe'); clearTimeout(el.finDolor);
  el.finDolor = setTimeout(() => { el.innerHTML = el.eraCara; el.eraCara = null; }, ms);
}
const vibra = ms => navigator.vibrate?.(ms);
const azarDe = l => l[Math.floor(Math.random() * l.length)];
const centro = el => { const c = el.getBoundingClientRect(); return [c.left + c.width / 2, c.top + c.height / 2]; };
function suelto(html, x, y, tam) { // algo que vive un ratito en la capa de efectos
  const capa = $$('#efectos>.suelto'); if (capa.length > 30) capa[0].remove();
  const d = document.createElement('div'); d.className = 'suelto'; d.innerHTML = html; d.style.cssText = `left:${x - tam / 2}px;top:${y - tam / 2}px;width:${tam}px;height:${tam}px`; $('#efectos').append(d); return d;
}
const acabaCon = (d, a) => { if (a) a.onfinish = () => d.remove(); else d.remove(); };

// Explosión de historieta con su palabra: ¡PUM!, ¡ZAS!…
const PUNTAS = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * Math.PI, r = i % 2 ? 33 : i % 4 ? 46 : 50; return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a) * .8).toFixed(1)}`; }).join('L');
const RAYAS = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * Math.PI + (i % 3) * .07, r = i % 2 ? 30 : 36, R = i % 2 ? 46 : 50; return `M${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}L${(50 + R * Math.cos(a)).toFixed(1)} ${(50 + R * Math.sin(a)).toFixed(1)}`; }).join('');
function rayas(x, y, tam, color = 'currentColor', ms = 330) { if (QUIETO.matches) return; const d = suelto(`<svg viewBox="0 0 100 100"><path d="${RAYAS}" stroke="${color}" stroke-width="2.200" stroke-linecap="round"/></svg>`, x, y, tam); acabaCon(d, d.animate([{ scale: .35, opacity: 1 }, { scale: 1.25, opacity: 1, offset: .5 }, { scale: 1.7, opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.1,.8,.3,1)' })); }
// «fuerza» remece toda la pantalla. Si no se dice, solo la remecen los golpes grandes, que son los de fin de ronda.
function golpe(donde, texto, { color = '#FFC62B', tam = 150, ms = 850, fuerza = tam >= 200 ? tam / 230 : 0 } = {}) {
  if (QUIETO.matches || !donde) return; const [x, y] = Array.isArray(donde) ? donde : centro(donde), m = innerWidth, cx = lim(x, tam * .42, m - tam * .42), g = (Math.random() < .5 ? -1 : 1) * (7 + Math.random() * 11), cae = g < 0 ? -1 : 1;
  const d = suelto(`<svg viewBox="0 0 100 100"><path d="M${PUNTAS}z" fill="${color === '#FFC62B' ? '#E5322D' : '#FFC62B'}" stroke="#1A1210" stroke-width="3" stroke-linejoin="round"/><path d="M${PUNTAS}z" transform="translate(50 50) scale(.79) translate(-50 -50)" fill="${color}"/><text x="50" y="50" dy=".36em" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${Math.min(27, 108 / texto.length)}" fill="#1A1210">${esc(texto)}</text></svg>`, cx, y, tam), q = (scale, giro, offset, mas) => ({ scale, rotate: `${giro}deg`, offset, ...mas }), cl = Math.min(.12, 95 / ms), fr = Math.min(.26, 190 / ms);
  // Entra gigante, se estampa, se queda clavado un instante, tiembla y se cae.
  acabaCon(d, d.animate([q('3.6 3.6', g * 3, 0, { opacity: 0 }), q('1.32 .72', g, cl, { opacity: 1 }), q('1.32 .72', g, fr), q('.9 1.22', -g * .7, fr + .1), q('1.1 .94', g * .6, fr + .19), q('1 1', g * .3, fr + .28), q('1.03 1.03', g * .5, .8, { opacity: 1, translate: '0 0' }), q('.7 .7', g + cae * 75, 1, { opacity: 0, translate: `${cae * 40}px ${tam * .75}px` })], { duration: ms, easing: 'linear' }));
  if (tam >= 120) setTimeout(() => rayas(cx, y, tam * 1.5), 70); if (fuerza > 0) setTimeout(() => impacto(fuerza, [cx, y]), 60);
}

// Confeti en un solo lienzo.
let papelitos = [], cayendo = false;
const sitio = n => Math.max(0, Math.min(n, 280 - papelitos.length)); // tope, para que no se trabe en celulares lentos
function confeti(colores, cuantos = 110, desde = null) {
  if (QUIETO.matches) return; const W = innerWidth, H = innerHeight;
  for (let i = 0, n = sitio(Math.round(cuantos * 1.25)); i < n; i++) {
    const lado = i % 2, a = desde ? Math.random() * 2 * Math.PI : (lado ? -1 : 1) * (.25 + Math.random() * .62) - Math.PI / 2, v = desde ? 4 + Math.random() * 13 : H * (.017 + Math.random() * .021);
    papelitos.push({ x: desde ? desde[0] : lado ? W + 8 : -8, y: desde ? desde[1] : H * .78, vx: Math.cos(a) * v * (desde ? 1 : .85), vy: Math.sin(a) * v, g: Math.random() * 6, vg: Math.random() * .8 - .4, t: 6 + Math.random() * 9, c: azarDe(colores), f: i % 3 });
  }
  cae();
}
// Pedazos que saltan cuando algo se revienta.
function salpica(x, y, colores, cuantos = 16, f = 1) {
  if (QUIETO.matches) return; for (let i = 0, n = sitio(cuantos); i < n; i++) { const a = Math.random() * 2 * Math.PI, v = (5 + Math.random() * 13) * f; papelitos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4 * f, g: 0, vg: 0, t: (5 + Math.random() * 15) * Math.min(1.2, f), c: azarDe(colores), f: 0, gota: 1 }); } cae();
}
function cae() {
  const z = $('#confeti'), W = innerWidth, H = innerHeight;
  if (cayendo) return; cayendo = true; const k = Math.min(2, devicePixelRatio), c = z.getContext('2d'); z.width = W * k; z.height = H * k; let antes = performance.now();
  const cuadro = ya => {
    const d = Math.min(3, (ya - antes) / 16.7); antes = ya; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
    papelitos = papelitos.filter(p => p.y < H + 20);
    for (const p of papelitos) {
      p.vy += (p.gota ? .62 : .27) * d; p.vx *= .984 ** d; p.vy *= .984 ** d; p.x += p.vx * d; p.y += p.vy * d; p.g += p.vg * d;
      c.save(); c.translate(p.x, p.y); c.rotate(p.g); if (!p.gota) c.scale(1, Math.abs(Math.cos(p.g * 1.7)) + .15); c.fillStyle = p.c; if (p.f) c.fillRect(-p.t / 2, -p.t / 3, p.t, p.t * .66); else { c.beginPath(); c.arc(0, 0, p.t / 2.2, 0, 7); c.fill(); } c.restore();
    }
    if (papelitos.length) requestAnimationFrame(cuadro); else { cayendo = false; c.clearRect(0, 0, W, H); }
  };
  requestAnimationFrame(cuadro);
}
const coloresDe = m => [MASCARAS[m].a, MASCARAS[m].b, '#FFC62B', '#FFF6E0'];

// --- Cosas para tirarle al otro ---------------------------------------------------
const mancha = (color, r = 40) => { const n = 13, p = Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, q = r * (i % 2 ? .62 + Math.random() * .16 : .9 + Math.random() * .34); return [50 + q * Math.cos(a), 50 + q * Math.sin(a)]; }), m = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; return `<path d="M${m(p[n - 1], p[0])}${p.map((q, i) => `Q${q.map(v => v.toFixed(1)).join(' ')} ${m(q, p[(i + 1) % n])}`).join('')}z" fill="${color}"/>`; };
const gotas = color => Array.from({ length: 7 }, () => { const a = Math.random() * 7, q = 44 + Math.random() * 14; return `<circle cx="${50 + q * Math.cos(a)}" cy="${50 + q * Math.sin(a)}" r="${1.5 + Math.random() * 3}" fill="${color}"/>`; }).join('');
const COSAS = [
  { n: 'un tomate', c: ['#C9211C', '#E5322D', '#F2574A', '#FFE08A'], d: '<circle cx="50" cy="55" r="36" fill="#E5322D"/><path d="M24 48q4-14 16-17" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/><path d="M50 30l-20-8 14-4 2-12 10 9 14-6-4 13 12 7z" fill="#1E8A4C"/>', deja: () => mancha('#C9211C', 42) + mancha('#F2574A', 24) + '<path d="M38 44l4 3m14-8l3 4m-1 16l5-2m-24 6l4-3" stroke="#FFE08A" stroke-width="4" stroke-linecap="round"/>' + gotas('#C9211C') },
  { n: 'un huevo', c: ['#FFFDF6', '#FFB31A', '#FFFDF6', '#E7DCC4'], d: '<path d="M50 12c18 0 30 27 30 46S67 90 50 90 20 77 20 58s12-46 30-46z" fill="#FFFDF6" stroke="#1A1210" stroke-width="3"/><path d="M34 44q3-14 11-18" stroke="#E7DCC4" stroke-width="6" stroke-linecap="round" fill="none"/>', deja: () => mancha('#FFFDF6', 44) + '<circle cx="51" cy="50" r="17" fill="#FFB31A"/><path d="M41 46q2-7 9-8" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>' + gotas('#FFFDF6') },
  { n: 'una sayonara', c: ['#1557D0', '#FFC62B', '#FFF6E0'], d: '<path d="M50 6c17 0 23 17 21 34-2 14-3 20-1 32 2 14-7 23-20 23s-22-9-20-23c2-12 1-18-1-32C27 23 33 6 50 6z" fill="#1557D0" stroke="#1A1210" stroke-width="3"/><path d="M50 24C38 32 32 42 31 56M50 24c12 8 18 18 19 32" stroke="#FFC62B" stroke-width="7" stroke-linecap="round" fill="none"/>', deja: () => '<g opacity=".85" fill="none" stroke="#1557D0" stroke-width="5"><path d="M50 6c17 0 23 17 21 34-2 14-3 20-1 32 2 14-7 23-20 23s-22-9-20-23c2-12 1-18-1-32C27 23 33 6 50 6z"/><path d="M36 26h28M33 38h34M34 50h32M33 62h34M33 74h34M38 85h24" stroke-width="4" stroke-dasharray="7 5"/></g>' },
  { n: 'una torta', c: ['#F2A7C3', '#FFF6E0', '#FFF1CF', '#E5322D'], d: '<path d="M10 58l42-32 38 22v32L10 86z" fill="#FFF1CF" stroke="#1A1210" stroke-width="3" stroke-linejoin="round"/><path d="M10 58l42-32 38 22-80 22z" fill="#F2A7C3" stroke="#1A1210" stroke-width="3" stroke-linejoin="round"/><path d="M11 74l79-14" stroke="#E5322D" stroke-width="5"/><circle cx="53" cy="27" r="9" fill="#E5322D" stroke="#1A1210" stroke-width="3"/>', deja: () => mancha('#F2A7C3', 44) + mancha('#FFF6E0', 30) + '<circle cx="54" cy="44" r="8" fill="#E5322D"/>' + gotas('#FFF6E0') },
];
const cosa = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${COSAS[k].d}</svg>`;
function ensucia(k, x, y, tam, ms) { const d = suelto(`<svg viewBox="0 0 100 100">${COSAS[k].deja()}</svg>`, x, y, tam), g = Math.random() * 60 - 30, r = `${g}deg`, a = d.animate(QUIETO.matches ? [{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }] : [{ scale: '.3 .3', rotate: r }, { scale: '1.4 .95', rotate: r, offset: .05 }, { scale: '.92 1.12', rotate: r, offset: .11 }, { scale: '1 1', rotate: r, offset: .17 }, { opacity: 1, scale: '1 1.03', rotate: r, offset: .58, translate: '0 8px' }, { opacity: 0, scale: '.9 1.35', rotate: r, translate: '0 80px' }], { duration: ms }); acabaCon(d, a); }
// Tira algo de «desde» a «hasta»: toma vuelo, sale disparado, se achata contra la cara y salpica.
function lanza(k, desde, hasta, tam = 62, ms = 340, pega) { // pega: qué le pasa al que recibe, si no es lo de siempre
  const b = centro(hasta), llega = () => { ensucia(k, b[0], b[1], tam * 2.3, 1200); if (QUIETO.matches) return; salpica(b[0], b[1], COSAS[k].c, 14, .8); rayas(b[0], b[1], tam * 2.6); if (pega) return pega(b[0], b[1]); dolor(hasta); aplasta(hasta, 520); sacude(hasta.closest('.esquinas>div,#blanco,.blanco') || hasta, 15, 420); vibra([30, 20, 45]); };
  if (QUIETO.matches) return llega(); const a = desde ? centro(desde) : [innerWidth * (Math.random() < .5 ? -.15 : 1.15), innerHeight * .8], d = suelto(cosa(k), a[0], a[1], tam), dx = b[0] - a[0], dy = b[1] - a[1], t = desde ? .24 : 0;
  if (desde instanceof HTMLElement) anima(desde, [{ scale: '1 1' }, { scale: '1.2 .7', offset: .2 }, { scale: '.85 1.25', offset: .5 }, { scale: '1 1' }], { duration: 300 });
  d.animate([{ translate: '0 0', scale: '1 1', offset: 0 }, ...(desde ? [{ translate: `${-dx * .08}px 26px`, scale: '1.5 .75', rotate: '-50deg', offset: t }] : []), { translate: `${dx * .5}px ${dy * .5 - 46}px`, scale: '1.9 1.2', rotate: '420deg', offset: t + (1 - t) * .5 }, { translate: `${dx}px ${dy}px`, scale: '1.15 1.15', rotate: '900deg', offset: 1 }], { duration: ms, easing: 'linear' }).onfinish = () => {
    d.animate([{ translate: `${dx}px ${dy}px`, scale: '1.9 .45' }, { translate: `${dx}px ${dy}px`, scale: '2.1 .4' }], { duration: 60 }).onfinish = () => { d.remove(); llega(); }; };
}
// Juegos de puntería o de reflejos: ahí el tiro ensucia y asusta, pero la cancha no se mueve.
const FINOS = ['ya', 'tinta', 'cucas', 'tacho', 'combi', 'hilo', 'reloj', 'memo', 'copia', 'globo'];
function recibeTiro(k) { // me tiraron algo: se estrella en mi pantalla un ratito, o en mi personaje si estoy en la portada
  if ($('main.inicio .arsenal') && $('#hoja').hidden) return $('main').tira(0, k);
  const x = innerWidth * (.24 + Math.random() * .52), y = innerHeight * (.24 + Math.random() * .44), tam = Math.min(innerWidth * .66, 300), fino = $('.jugando') && FINOS.includes(sala?.P?.g || grupo?.corre && ultima(G().pq).g), pega = () => { ensucia(k, x, y, tam, 1450); if (QUIETO.matches) return; salpica(x, y, COSAS[k].c, 26, 1.25); rayas(x, y, tam * 1.5); vibra([110, 40, 70]); if (fino) { sacude($('header'), 9, 320); sacude($('#vs'), 9, 320); } else impacto(1.15, [x, y]); };
  if (QUIETO.matches) return pega(); const d = suelto(cosa(k), x, y, tam * .6), g = Math.random() < .5 ? -1 : 1;
  d.animate([{ scale: .05, translate: `${g * 45}vw -70vh`, rotate: `${g * -800}deg` }, { scale: 1.9, translate: '0 0', rotate: '0deg' }], { duration: 250, easing: 'cubic-bezier(.5,0,1,.6)' }).onfinish = () => { d.animate([{ scale: '2.5 1.5' }, { scale: '2.7 1.35' }], { duration: 70 }).onfinish = () => { d.remove(); pega(); }; };
}

// --- Final de la partida ----------------------------------------------------------
function mareado(el) { // estrellitas dando vueltas sobre el que perdió
  if (QUIETO.matches) return; const c = document.createElement('div'); c.className = 'mareo'; el.append(c);
  for (let i = 0; i < 4; i++) { const e = document.createElement('i'); c.append(e); e.animate(Array.from({ length: 17 }, (_, q) => { const a = (q / 16 + i / 4) * 2 * Math.PI; return { translate: `${Math.cos(a) * 44}px ${Math.sin(a) * 11}px`, scale: .75 + Math.sin(a) * .35, zIndex: Math.sin(a) > 0 ? 1 : 0 }; }), { duration: 1700, iterations: Infinity }); }
}
function cuentaHasta(b) { // el puntaje sube desde cero
  const t = b.textContent, x = t.match(/^(-?\d+(?:\.\d+)?)(.*)$/); if (!x || QUIETO.matches || +x[1] === 0) return; const fin = +x[1], dec = (x[1].split('.')[1] || '').length, t0 = performance.now();
  const f = ya => { if (!b.isConnected) return; const k = Math.min(1, (ya - t0) / 700); b.textContent = k < 1 ? (fin * (1 - (1 - k) ** 3)).toFixed(dec) + x[2] : t; if (k < 1) requestAnimationFrame(f); else { salta(b); const [x, y] = centro(b); rayas(x, y, 84, 'currentColor', 260); } }; requestAnimationFrame(f);
}
// Al que perdió le cae una sayonara gigante, sale volando y regresa mareado.
function revienta(lado, m, aterriza) {
  const c = $('.mascara', lado), [x, y] = centro(c), k = c.getBoundingClientRect(), tam = Math.max(190, k.height * 1.9), d = suelto(cosa(2), x, y - k.height * .1, tam), g = x < innerWidth / 2 ? -1 : 1;
  d.animate([{ translate: `${g * 60}px -${innerHeight * .7}px`, rotate: `${g * 95}deg`, scale: 1.5 }, { translate: '0 0', rotate: `${g * 8}deg`, scale: 1.05 }], { duration: 170, easing: 'cubic-bezier(.6,0,1,.7)' }).onfinish = () => {
    impacto(1.25, [x, y]); destello(); golpe([x, y - k.height * .25], azarDe(['¡PUM!', '¡ZAS!', '¡TOMA!', '¡PLAF!']), { tam: 200, fuerza: 0 }); salpica(x, y, ['#FFC62B', '#FFF6E0', MASCARAS[m]?.a || '#E5322D'], 22, 1.1); dolor(c, m, 720);
    acabaCon(d, d.animate([{ translate: '0 0', rotate: `${g * 8}deg`, scale: '1.2 .9' }, { translate: '0 0', rotate: `${g * 8}deg`, scale: '1.2 .9', offset: .45 }, { translate: `${g * -70}px 260px`, rotate: `${g * -140}deg`, scale: '.8 .8', opacity: 0 }], { duration: 420, easing: 'linear' }));
    const alto = Math.min(330, k.top + k.height + 40), q = (offset, translate, rotate, scale) => ({ offset, translate, rotate: `${rotate * g}deg`, scale });
    c.animate([q(0, '0 28%', 0, '1.8 .26'), q(.14, '0 28%', 0, '1.8 .26'), q(.36, `${g * 16}px -${alto}px`, 420, '.7 1.4'), q(.46, `${g * 16}px -${alto}px`, 560, '1 1'), q(.7, '0 0', 1080, '.75 1.45'), q(.76, '0 22%', 1080, '1.6 .4'), q(.86, '0 -16%', 1072, '.85 1.2'), q(.94, '0 4%', 1084, '1.12 .9'), q(1, '0 0', 1080, '1 1')], { duration: 1050, easing: 'linear' });
    setTimeout(() => { if (!c.isConnected) return; impacto(.75, centro(c)); vibra([90, 30, 50]); mareado(lado); aterriza?.(c); }, 740);
  };
}
function celebra(m, P, gana, rol) {
  const lados = $$('.esquinas>div', m); $$('.esquinas b', m).forEach(cuentaHasta); if (QUIETO.matches) return;
  if (gana < 0) return setTimeout(() => { if (!m.isConnected || !lados[0].isConnected) return; // empate: cabezazo
    lados.forEach((l, i) => anima($('.mascara', l), [{ translate: '0 0' }, { translate: `${i ? 26 : -26}px 0`, rotate: `${i ? 14 : -14}deg`, offset: .22 }, { translate: `${i ? -62 : 62}px 0`, rotate: `${i ? -16 : 16}deg`, scale: '.72 1.2', offset: .4 }, { translate: `${i ? -62 : 62}px 0`, rotate: `${i ? -16 : 16}deg`, scale: '.72 1.2', offset: .56 }, { translate: `${i ? 34 : -34}px 0`, rotate: `${i ? 20 : -20}deg`, offset: .75 }, { translate: '0 0' }], { duration: 620, easing: 'linear' }));
    setTimeout(() => { lados.forEach((l, i) => dolor($('.mascara', l), P.p[i].m)); const [x, y] = centro($('.esquinas', m)); golpe([x, y - 64], '¡PIÑA!', { tam: 200 }); vibra([90, 40, 90]); }, 230); }, 430);
  const caido = lados[1 - gana], gano = $('.mascara', lados[gana]);
  setTimeout(() => {
    if (!caido.isConnected) return; const yoPerdi = rol === 1 - gana;
    revienta(caido, P.p[1 - gana].m, c => { if (yoPerdi) [120, 380, 640].forEach((ms, i) => setTimeout(() => c.isConnected && lanza([0, 1, 3][i], null, c, 58), ms)); });
    if (yoPerdi) vibra([140, 60, 220]); else { vibra([60, 40, 60, 40, 140]); setTimeout(() => confeti(coloresDe(P.p[gana].m)), 180); }
    anima(gano, [{ translate: '0 0', scale: '1 1' }, { scale: '1.35 .62', translate: '0 14%', offset: .16 }, { scale: '.78 1.35', translate: '0 -62%', offset: .42 }, { scale: '1.28 .72', translate: '0 8%', offset: .64 }, { scale: '.9 1.15', translate: '0 -20%', offset: .82 }, { scale: '1 1', translate: '0 0' }], { duration: 620, delay: 190, easing: 'linear' });
  }, 520);
}
// Portada: si les tocas la cara, el otro se le viene encima y le mete su golpe.
function peleaEnPortada(m) {
  const n = [0, 0], gs = $$('.pelea', m);
  const recibe = (i, x, y) => {
    const g = gs[i], lado = i ? 1 : -1, c = $('.cara', g), ko = ++n[i] % 6 === 0;
    if (!ko) golpe([x, y], azarDe(['¡PUM!', '¡ZAS!', '¡AUCH!', '¡ASU!', '¡OE!', '¡TOMA!']), { tam: 185, color: i ? '#8FE3F2' : '#FFC62B', fuerza: .7 }); vibra(ko ? [120, 40, 200] : [40, 20, 60]); salpica(x, y, ['#FFF6E0', '#FFC62B', '#E5322D'], 9, .8); if (c) dolor(c, c.dataset.m, ko ? 1500 : 420);
    if (!ko) return anima(g, [{ translate: '0 0', scale: '1 1' }, { translate: `${lado * 34}px 6px`, rotate: `${lado * 17}deg`, scale: '.8 1.12', offset: .1 }, { translate: `${lado * 34}px 6px`, rotate: `${lado * 17}deg`, scale: '.8 1.12', offset: .34 }, { translate: `${lado * -18}px 0`, rotate: `${lado * -10}deg`, scale: '1.1 .92', offset: .56 }, { translate: `${lado * 9}px 0`, rotate: `${lado * 5}deg`, offset: .77 }, { translate: '0 0' }], { duration: 460, easing: 'linear' });
    // K.O.: se va al piso y vuelve a salir de un salto
    impacto(1.3, [x, y]); destello(); golpe([x, Math.max(120, y - 70)], '¡K.O.!', { tam: 250, color: '#FF7A6E', ms: 1300, fuerza: 0 });
    anima(g, [{ translate: '0 0' }, { translate: `${lado * 26}px -44px`, rotate: `${lado * 24}deg`, scale: '.8 1.25', offset: .08 }, { translate: `${lado * 26}px -44px`, rotate: `${lado * 24}deg`, scale: '.8 1.25', offset: .15 }, { translate: `${lado * 60}px 300px`, rotate: `${lado * 96}deg`, offset: .36 }, { translate: `0 300px`, rotate: '0deg', offset: .68 }, { translate: '0 -34px', scale: '.85 1.22', offset: .82 }, { translate: '0 10px', scale: '1.16 .82', offset: .91 }, { translate: '0 0', scale: '1 1' }], { duration: 1600, easing: 'linear' });
  };
  gs.forEach((g, i) => { g.onpointerdown = e => { const lado = i ? 1 : -1; anima(gs[1 - i], [{ translate: '0 0' }, { translate: `${lado * -22}px 0`, rotate: `${lado * -5}deg`, offset: .12 }, { translate: `${lado * 88}px -12px`, rotate: `${lado * 13}deg`, scale: '1.12 .94', offset: .32 }, { translate: `${lado * 88}px -12px`, rotate: `${lado * 13}deg`, scale: '1.12 .94', offset: .5 }, { translate: '0 0' }], { duration: 400, easing: 'linear' }); recibe(i, e.clientX, e.clientY); }; });
  // Lo que se tiran: 1 es el otro (le tiro yo) y 0 soy yo (me tiraron).
  m.tira = (i, k, desde) => { const l = i ? 1 : -1; anima(gs[1 - i], [{ translate: '0 0' }, { translate: `${l * -20}px 4px`, rotate: `${l * -12}deg`, offset: .3 }, { translate: `${l * 24}px -8px`, rotate: `${l * 14}deg`, offset: .55 }, { translate: '0 0' }], { duration: 420 }); lanza(k, desde || $('.cara', gs[1 - i]), $('.cara', gs[i]), 74, 360, (x, y) => recibe(i, x, y)); };
}
