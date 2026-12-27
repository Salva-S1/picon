// Utilidades: azar repetible, dibujo de máscaras y el «enlace» que lleva la partida dentro.
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const espera = ms => new Promise(r => setTimeout(r, ms));
const lim = (n, a, b) => Math.min(b, Math.max(a, n));

// Azar con semilla: la misma semilla da el mismo reto en los dos móviles.
function azar(texto) {
  let h = 2166136261;
  for (const c of String(texto)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const f = () => {
    h = (h + 0x6D2B79F5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.entre = (a, b) => a + Math.floor(f() * (b - a + 1));
  f.uno = l => l[Math.floor(f() * l.length)];
  f.baraja = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  return f;
}
const nuevoId = (n = 8) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

// --- Enlace -------------------------------------------------------------
// La partida viaja en la parte «#…» del enlace, que el navegador no manda a ningún servidor.
// Va revuelta para que no se lea de un vistazo; no es un cifrado: alguien con conocimientos podría abrirla.
const a64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const de64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const revuelve = (b, clave) => { const r = azar('pique' + clave); return b.map(x => x ^ Math.floor(r() * 256)); };
function empaqueta(P) {
  const { trazo = '', ...resto } = P;
  return `${P.id}.${a64(revuelve(new TextEncoder().encode(JSON.stringify({ ...resto, id: undefined })), P.id))}${trazo ? '.' + trazo : ''}`;
}
function desempaqueta(txt) {
  const [id, cuerpo, trazo = ''] = txt.split('.');
  if (!/^[a-z0-9]{8}$/.test(id) || !cuerpo || txt.length > 6000) throw Error('enlace');
  const P = JSON.parse(new TextDecoder().decode(revuelve(de64(cuerpo), id)));
  P.id = id;
  if (/^[\w~-]{2,1200}$/.test(trazo)) P.trazo = trazo;
  return P;
}

// --- Máscaras de lucha --------------------------------------------------
const MASCARAS = [
  { n: 'Rocoto', a: '#E5322D', b: '#FFF1CF', c: '#1A1210', f: 'rayo' },
  { n: 'Bonito', a: '#1557D0', b: '#8FE3F2', c: '#FFF1CF', f: 'olas' },
  { n: 'Chicha', a: '#2B2230', b: '#F2A7C3', c: '#FFF1CF', f: 'luna' },
  { n: 'Huacatay', a: '#1E8A4C', b: '#F4E04D', c: '#1A1210', f: 'rombo' },
  { n: 'Ají', a: '#F07A1A', b: '#7A1020', c: '#FFF1CF', f: 'llama' },
  { n: 'Choclo', a: '#F7EBD0', b: '#1A1210', c: '#E5322D', f: 'cruz' },
];
const FRENTE = {
  rayo: '<path d="M64 14 48 42h11l-6 20 21-29H62l9-19z"/>',
  olas: '<path d="M30 40q8-12 15 0t15 0 15 0 15 0v9q-7 10-15 0t-15 0-15 0-15 0z"/>',
  luna: '<path d="M66 16a19 19 0 1 0 12 32 15 15 0 0 1-12-32z"/>',
  rombo: '<path d="M60 14 74 36 60 58 46 36z"/>',
  llama: '<path d="M60 10c4 12 17 18 15 33-1 9-8 14-15 14s-14-5-15-14c-1-9 7-11 8-19 4 3 6 6 5 11 5-5 5-15 2-25z"/>',
  cruz: '<path d="M54 14h12v13h13v11H66v20H54V38H41V27h13z"/>',
};
function cara(i, gesto = 'normal') {
  const lado = { izq: -6, cen: 0, der: 6 }[gesto]; // hacia dónde mira, en Penales
  const m = MASCARAS[i] || MASCARAS[0], x = (cx, cy) => `<path d="M${cx - 7} ${cy - 7}l14 14m0-14-14 14" stroke="${m.b}" stroke-width="5" stroke-linecap="round"/>`;
  const ojos = gesto === 'pierde'
    ? x(39, 74) + x(81, 74)
    : `<ellipse cx="40" cy="74" rx="11" ry="8.5" fill="#fff"/><ellipse cx="80" cy="74" rx="11" ry="8.5" fill="#fff"/>
       <circle cx="${lado != null ? 40 + lado : gesto === 'gana' ? 40 : 43}" cy="75" r="5" fill="#1A1210"/><circle cx="${lado != null ? 80 + lado : gesto === 'gana' ? 80 : 77}" cy="75" r="5" fill="#1A1210"/>
       <path d="M27 ${gesto === 'gana' ? 64 : 62}l26 ${gesto === 'gana' ? 2 : 9}M93 ${gesto === 'gana' ? 64 : 62}l-26 ${gesto === 'gana' ? 2 : 9}" stroke="${m.a}" stroke-width="7"/>`;
  const boca = {
    normal: '<rect x="45" y="104" width="30" height="13" rx="6" fill="#1A1210"/><path d="M48 110.500h24" stroke="#fff" stroke-width="6"/><path d="M54 107v7m6-7v7m6-7v7" stroke="#1A1210" stroke-width="1.500"/>',
    gana: '<path d="M40 101h40q-3 22-20 22t-20-22z" fill="#1A1210"/><path d="M43 103h34l-2 6H45z" fill="#fff"/><path d="M50 118q10-8 20 0-10 7-20 0z" fill="#E5322D"/>',
    pierde: '<path d="M44 116q8-13 16-4t16-4" fill="none" stroke="#1A1210" stroke-width="6" stroke-linecap="round"/>',
  }[lado != null ? 'normal' : gesto];
  return `<path d="M60 4c33 0 48 24 48 58 0 42-21 74-48 74S12 104 12 62C12 28 27 4 60 4z" fill="${m.a}"/>
    <path d="M60 4c33 0 48 24 48 58 0 42-21 74-48 74 20-14 32-40 32-74C92 30 82 10 60 4z" fill="#000" opacity=".17"/>
    <g fill="${m.b}">${FRENTE[m.f]}<path d="M18 74q0-22 22-22 16 0 20 14 4-14 20-14 22 0 22 22 0 20-20 20-16 0-22-13-6 13-22 13-20 0-20-20z"/>
    <path d="M36 108q0-14 24-14t24 14-24 17-24-17z"/></g>
    <g fill="${m.c}"><path d="M24 74q0-16 16-16 17 0 17 16 0 14-17 14-16 0-16-14zM96 74q0-16-16-16-17 0-17 16 0 14 17 14 16 0 16-14z"/></g>
    <g class="ojos">${ojos}</g>${boca}`;
}
const mascara = (i, gesto, clase = '') => `<svg class="mascara ${clase}" viewBox="0 0 120 140" aria-hidden="true">${cara(i, gesto)}</svg>`;

// El cartel de portada: ring, focos y los dos luchadores.
function ring(m1, m2, g1 = 'normal', g2 = 'normal') {
  const cuerpo = (i, x, vuelta) => { const m = MASCARAS[i] || MASCARAS[0]; return `<path d="M${x - 92} 330q4-78 60-92l32 14 32-14q56 14 60 92z" fill="#C98455"/><path d="M${x + 26} 240q62 8 66 90h-46z" fill="#000" opacity=".16"/><path d="M${x - 40} 330l12-88 14 6 2 82zM${x + 40} 330l-12-88-14 6-2 82z" fill="${m.a}"/>`; };
  return `<svg class="ring" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Dos luchadores enmascarados cara a cara en un ring">
    <g fill="var(--foco)"><path class="foco" d="M60 0h70l90 300H-60z"/><path class="foco otro" d="M340 0h-70l-90 300h280z"/></g>
    <g class="publico" fill="var(--grada)">${Array.from({ length: 15 }, (_, k) => `<circle cx="${k * 29 - 4}" cy="${168 + (k * 37 % 13)}" r="17" style="--d:${(k * 7 % 5) * -.23}s"/>`).join('')}<path d="M0 178h400v60H0z"/></g>
    <g stroke-width="7" fill="none"><path d="M0 196q200 14 400 0" stroke="#E5322D"/><path d="M0 222q200 14 400 0" stroke="#FFF1CF"/><path d="M0 248q200 14 400 0" stroke="#1557D0"/></g>
    <path d="M0 268h400v32H0z" fill="var(--lona)"/>
    <g class="pelea">${cuerpo(m1, 104)}<g class="cara" data-m="${m1}" transform="translate(24 60) scale(1.340) rotate(4 60 70)">${cara(m1, g1)}</g></g>
    <g class="pelea otro">${cuerpo(m2, 296)}<g class="cara" data-m="${m2}" transform="translate(376 60) scale(-1.340 1.340) rotate(4 60 70)">${cara(m2, g2)}</g></g>
    <g class="versus-estrella"><path d="M200 116l12 21 24-7-7 24 21 12-21 12 7 24-24-7-12 21-12-21-24 7 7-24-21-12 21-12-7-24 24 7z" fill="#1A1210"/>
    <text x="200" y="178" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="33" fill="#FFC62B">VS</text></g></svg>`;
}
