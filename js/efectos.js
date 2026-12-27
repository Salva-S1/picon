// Efectos: golpes, confeti, cosas que se tiran y sacudidas. Van encima de todo y nunca tapan los toques.
// Si el celular tiene puesto «Reducir movimiento», se apagan.
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)');
const anima = (el, cuadros, op) => el && !QUIETO.matches ? el.animate(cuadros, { easing: 'ease-out', ...op }) : null;
const salta = el => anima(el, [{ scale: 1 }, { scale: 1.55, rotate: '-6deg' }, { scale: .88, rotate: '3deg' }, { scale: 1 }], { duration: 420 });
const sacude = (el, f = 9, ms = 380) => anima(el, [0, -1, 1, -.7, .6, -.3, 0].map((k, i) => ({ translate: `${k * f}px ${(i % 2 ? .4 : -.4) * k * f}px`, rotate: `${k * f / 7}deg` })), { duration: ms });
const vibra = ms => navigator.vibrate?.(ms);
const azarDe = l => l[Math.floor(Math.random() * l.length)];
const centro = el => { const c = el.getBoundingClientRect(); return [c.left + c.width / 2, c.top + c.height / 2]; };
function suelto(html, x, y, tam) { // algo que vive un ratito en la capa de efectos
  const d = document.createElement('div'); d.className = 'suelto'; d.innerHTML = html; d.style.cssText = `left:${x - tam / 2}px;top:${y - tam / 2}px;width:${tam}px;height:${tam}px`; $('#efectos').append(d); return d;
}
const acabaCon = (d, a) => { if (a) a.onfinish = () => d.remove(); else d.remove(); };

// Explosión de historieta con su palabra: ¡PUM!, ¡ZAS!…
const PUNTAS = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * Math.PI, r = i % 2 ? 33 : i % 4 ? 46 : 50; return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a) * .8).toFixed(1)}`; }).join('L');
function golpe(donde, texto, { color = '#FFC62B', tam = 150, ms = 850 } = {}) {
  if (QUIETO.matches || !donde) return; const [x, y] = Array.isArray(donde) ? donde : centro(donde), m = innerWidth;
  const d = suelto(`<svg viewBox="0 0 100 100"><path d="M${PUNTAS}z" fill="${color}" stroke="#1A1210" stroke-width="3" stroke-linejoin="round"/><text x="50" y="50" dy=".36em" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${Math.min(27, 118 / texto.length)}" fill="#1A1210">${esc(texto)}</text></svg>`, lim(x, tam * .42, m - tam * .42), y, tam), g = Math.random() * 24 - 12;
  acabaCon(d, anima(d, [{ scale: .1, rotate: `${g - 40}deg` }, { scale: 1.2, rotate: `${g}deg`, offset: .2 }, { scale: 1, rotate: `${g}deg`, offset: .32 }, { scale: 1.04, rotate: `${g}deg`, opacity: 1, offset: .78 }, { scale: 1.35, rotate: `${g}deg`, opacity: 0 }], { duration: ms }));
}

// Confeti en un solo lienzo.
let papelitos = [], cayendo = false;
function confeti(colores, cuantos = 110, desde = null) {
  if (QUIETO.matches) return; const z = $('#confeti'), W = innerWidth, H = innerHeight;
  for (let i = 0; i < cuantos; i++) {
    const lado = i % 2, a = desde ? Math.random() * 2 * Math.PI : (lado ? -1 : 1) * (.35 + Math.random() * .5) - Math.PI / 2, v = desde ? 2 + Math.random() * 7 : H * (.012 + Math.random() * .014);
    papelitos.push({ x: desde ? desde[0] : lado ? W + 8 : -8, y: desde ? desde[1] : H * .72, vx: Math.cos(a) * v * (desde ? 1 : .8), vy: Math.sin(a) * v, g: Math.random() * 6, vg: Math.random() * .4 - .2, t: 5 + Math.random() * 7, c: azarDe(colores), f: i % 3 });
  }
  if (cayendo) return; cayendo = true; const k = Math.min(2, devicePixelRatio), c = z.getContext('2d'); z.width = W * k; z.height = H * k; let antes = performance.now();
  const cuadro = ya => {
    const d = Math.min(3, (ya - antes) / 16.7); antes = ya; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
    papelitos = papelitos.filter(p => p.y < H + 20);
    for (const p of papelitos) {
      p.vy += .24 * d; p.vx *= .988 ** d; p.vy *= .985 ** d; p.x += p.vx * d; p.y += p.vy * d; p.g += p.vg * d;
      c.save(); c.translate(p.x, p.y); c.rotate(p.g); c.scale(1, Math.abs(Math.cos(p.g * 1.7)) + .15); c.fillStyle = p.c; if (p.f) c.fillRect(-p.t / 2, -p.t / 3, p.t, p.t * .66); else { c.beginPath(); c.arc(0, 0, p.t / 2.2, 0, 7); c.fill(); } c.restore();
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
  { n: 'un tomate', d: '<circle cx="50" cy="55" r="36" fill="#E5322D"/><path d="M24 48q4-14 16-17" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/><path d="M50 30l-20-8 14-4 2-12 10 9 14-6-4 13 12 7z" fill="#1E8A4C"/>', deja: () => mancha('#C9211C', 42) + mancha('#F2574A', 24) + '<path d="M38 44l4 3m14-8l3 4m-1 16l5-2m-24 6l4-3" stroke="#FFE08A" stroke-width="4" stroke-linecap="round"/>' + gotas('#C9211C') },
  { n: 'un huevo', d: '<path d="M50 12c18 0 30 27 30 46S67 90 50 90 20 77 20 58s12-46 30-46z" fill="#FFFDF6" stroke="#1A1210" stroke-width="3"/><path d="M34 44q3-14 11-18" stroke="#E7DCC4" stroke-width="6" stroke-linecap="round" fill="none"/>', deja: () => mancha('#FFFDF6', 44) + '<circle cx="51" cy="50" r="17" fill="#FFB31A"/><path d="M41 46q2-7 9-8" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>' + gotas('#FFFDF6') },
  { n: 'una sayonara', d: '<path d="M50 6c17 0 23 17 21 34-2 14-3 20-1 32 2 14-7 23-20 23s-22-9-20-23c2-12 1-18-1-32C27 23 33 6 50 6z" fill="#1557D0" stroke="#1A1210" stroke-width="3"/><path d="M50 24C38 32 32 42 31 56M50 24c12 8 18 18 19 32" stroke="#FFC62B" stroke-width="7" stroke-linecap="round" fill="none"/>', deja: () => '<g opacity=".85" fill="none" stroke="#1557D0" stroke-width="5"><path d="M50 6c17 0 23 17 21 34-2 14-3 20-1 32 2 14-7 23-20 23s-22-9-20-23c2-12 1-18-1-32C27 23 33 6 50 6z"/><path d="M36 26h28M33 38h34M34 50h32M33 62h34M33 74h34M38 85h24" stroke-width="4" stroke-dasharray="7 5"/></g>' },
  { n: 'una torta', d: '<path d="M10 58l42-32 38 22v32L10 86z" fill="#FFF1CF" stroke="#1A1210" stroke-width="3" stroke-linejoin="round"/><path d="M10 58l42-32 38 22-80 22z" fill="#F2A7C3" stroke="#1A1210" stroke-width="3" stroke-linejoin="round"/><path d="M11 74l79-14" stroke="#E5322D" stroke-width="5"/><circle cx="53" cy="27" r="9" fill="#E5322D" stroke="#1A1210" stroke-width="3"/>', deja: () => mancha('#F2A7C3', 44) + mancha('#FFF6E0', 30) + '<circle cx="54" cy="44" r="8" fill="#E5322D"/>' + gotas('#FFF6E0') },
];
const cosa = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${COSAS[k].d}</svg>`;
function ensucia(k, x, y, tam, ms) { const d = suelto(`<svg viewBox="0 0 100 100">${COSAS[k].deja()}</svg>`, x, y, tam); const a = d.animate([{ opacity: 1, scale: QUIETO.matches ? 1 : .5 }, { opacity: 1, scale: 1.08, offset: .07 }, { opacity: 1, scale: 1, offset: .6, translate: '0 5px' }, { opacity: 0, translate: '0 34px' }], { duration: ms }); acabaCon(d, a); }
function lanza(k, desde, hasta, tam = 62, ms = 430) {
  const b = centro(hasta), llega = () => { ensucia(k, b[0], b[1], tam * 1.7, 1200); sacude(hasta, 12); };
  if (QUIETO.matches) return llega(); const a = desde ? centro(desde) : [innerWidth / 2, innerHeight + 60], d = suelto(cosa(k), a[0], a[1], tam), dx = b[0] - a[0], dy = b[1] - a[1];
  d.animate([{ translate: '0 0', scale: 1 }, { translate: `${dx * .5}px ${dy * .5 - 70}px`, scale: 1.35, rotate: '260deg' }, { translate: `${dx}px ${dy}px`, scale: .8, rotate: '520deg' }], { duration: ms, easing: 'linear' }).onfinish = () => { d.remove(); llega(); };
}
function recibeTiro(k) { // me tiraron algo: se estrella en mi pantalla un ratito
  const x = innerWidth * (.24 + Math.random() * .52), y = innerHeight * (.24 + Math.random() * .44), tam = Math.min(innerWidth * .5, 230), pega = () => { ensucia(k, x, y, tam, 1500); sacude($('main'), 7); vibra(70); };
  if (QUIETO.matches) return pega(); const d = suelto(cosa(k), x, y, tam * .6);
  d.animate([{ scale: .1, translate: '0 -60vh', rotate: '-500deg' }, { scale: 1.5, translate: '0 0', rotate: '0deg' }], { duration: 330, easing: 'cubic-bezier(.4,0,1,.7)' }).onfinish = () => { d.remove(); pega(); };
}

// --- Final de la partida ----------------------------------------------------------
function mareado(el) { // estrellitas dando vueltas sobre el que perdió
  if (QUIETO.matches) return; const c = document.createElement('div'); c.className = 'mareo'; el.append(c);
  for (let i = 0; i < 4; i++) { const e = document.createElement('i'); c.append(e); e.animate(Array.from({ length: 17 }, (_, q) => { const a = (q / 16 + i / 4) * 2 * Math.PI; return { translate: `${Math.cos(a) * 44}px ${Math.sin(a) * 11}px`, scale: .75 + Math.sin(a) * .35, zIndex: Math.sin(a) > 0 ? 1 : 0 }; }), { duration: 1700, iterations: Infinity }); }
}
function cuentaHasta(b) { // el puntaje sube desde cero
  const t = b.textContent, x = t.match(/^(-?\d+(?:\.\d+)?)(.*)$/); if (!x || QUIETO.matches || +x[1] === 0) return; const fin = +x[1], dec = (x[1].split('.')[1] || '').length, t0 = performance.now();
  const f = ya => { if (!b.isConnected) return; const k = Math.min(1, (ya - t0) / 750); b.textContent = k < 1 ? (fin * (1 - (1 - k) ** 3)).toFixed(dec) + x[2] : t; if (k < 1) requestAnimationFrame(f); else salta(b); }; requestAnimationFrame(f);
}
function celebra(m, P, gana, rol) {
  const lados = $$('.esquinas>div', m); $$('.esquinas b', m).forEach(cuentaHasta);
  if (gana < 0) return setTimeout(() => m.isConnected && golpe($('.esquinas', m), '¡PIÑA!'), 350);
  const caido = lados[1 - gana]; mareado(caido);
  setTimeout(() => { if (!caido.isConnected) return; const cara = $('.mascara', caido); if (rol === 1 - gana) { [0, 260, 520].forEach((ms, i) => setTimeout(() => caido.isConnected && lanza(i === 1 ? 1 : 0, null, cara, 54), ms)); vibra([80, 180, 80]); } else { confeti(coloresDe(P.p[gana].m)); golpe(cara, azarDe(['¡PUM!', '¡ZAS!', '¡TOMA!'])); sacude(cara, 12); } }, 450);
}
// Portada: si les tocas la cara, les cae su golpe.
function peleaEnPortada(m) {
  const n = [0, 0]; $$('.pelea', m).forEach((g, i) => { g.onpointerdown = e => {
    golpe([e.clientX, e.clientY], azarDe(['¡PUM!', '¡ZAS!', '¡AUCH!', '¡ASU!', '¡OE!', '¡TOMA!']), { tam: 130, color: i ? '#8FE3F2' : '#FFC62B' }); sacude(g, 16); vibra(25);
    if (++n[i] % 6 === 0) { const c = $('.cara', g), m0 = +c.dataset.m; c.innerHTML = cara(m0, 'pierde'); golpe([e.clientX, e.clientY - 60], '¡K.O.!', { tam: 190, color: '#FF7A6E', ms: 1300 }); setTimeout(() => { if (c.isConnected) c.innerHTML = cara(m0); }, 1500); }
  }; });
}
