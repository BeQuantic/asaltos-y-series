// Muñeco articulado. Cada animación es una lista de poses [instante 0-1, puntos que cambian].
// Guardia de diestro: pierna y mano izquierdas delante. L = izquierda, R = derecha.
const Figure = (() => {
  const SIDE = { hip: [92, 116], neck: [99, 64], head: [106, 45], shL: [104, 69], shR: [94, 69], hL: [125, 58], hR: [113, 60], fL: [120, 184], fR: [66, 182] };
  const FRONT = { hip: [100, 114], neck: [100, 66], head: [100, 44], shL: [119, 71], shR: [81, 71], eL: [124, 95], hL: [112, 66], eR: [76, 95], hR: [88, 66], hpL: [108, 116], hpR: [92, 116], kL: [116, 150], kR: [84, 150], fL: [118, 184], fR: [80, 184] };
  const ANIMS = {
    jab: { view: 'side', ms: 1700, on: 'L', part: 'arm', hit: [173, 59], at: [.24, .4], keys: [[0, {}], [.12, { hip: [91, 117] }], [.26, { hip: [98, 116], neck: [106, 64], head: [112, 46], shL: [115, 67], shR: [97, 70], hL: [168, 60], hR: [116, 60], fL: [126, 184] }], [.36, { hip: [98, 116], neck: [106, 64], head: [112, 46], shL: [115, 67], shR: [97, 70], hL: [168, 60], hR: [116, 60], fL: [126, 184] }], [.58, {}], [1, {}]] },
    codo: { view: 'front', ms: 2100, on: 'R', part: 'arm', hit: [138, 58], at: [.4, .54], keys: [[0, {}], [.2, { eR: [54, 72], hR: [76, 68], shR: [79, 70], shL: [118, 72] }], [.31, { eR: [84, 58], hR: [88, 76], shR: [86, 69], hip: [101, 114] }], [.42, { eR: [130, 60], hR: [110, 74], shR: [100, 68], shL: [123, 75], neck: [103, 66], head: [102, 44], hip: [103, 114], kR: [92, 148], fR: [84, 182], eL: [134, 97], hL: [122, 70] }], [.52, { eR: [130, 60], hR: [110, 74], shR: [100, 68], shL: [123, 75], neck: [103, 66], head: [102, 44], hip: [103, 114], kR: [92, 148], fR: [84, 182], eL: [134, 97], hL: [122, 70] }], [.74, {}], [1, {}]] },
    rodilla: { view: 'side', ms: 2100, on: 'R', part: 'leg', hit: [147, 95], at: [.34, .5], keys: [[0, {}], [.12, { hip: [94, 117] }], [.36, { hip: [106, 110], neck: [95, 61], head: [98, 41], shL: [100, 66], shR: [91, 66], hL: [122, 58], hR: [109, 60], fR: [128, 136], fL: [118, 183] }], [.48, { hip: [106, 110], neck: [95, 61], head: [98, 41], shL: [100, 66], shR: [91, 66], hL: [122, 58], hR: [109, 60], fR: [128, 136], fL: [118, 183] }], [.78, {}], [1, {}]] },
    cabezaNo: { view: 'head', ms: 5200 }
  };
  const ease = t => t * t * (3 - 2 * t), mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const pose = (a, t) => {
    const base = a.view === 'side' ? SIDE : FRONT, i = Math.max(1, a.keys.findIndex(k => k[0] >= t)), [t0, p] = a.keys[i - 1], [t1, q] = a.keys[i], u = ease((t - t0) / (t1 - t0 || 1));
    return Object.fromEntries(Object.keys(base).map(k => [k, mid(p[k] || base[k], q[k] || base[k], u)]));
  };
  // Codo o rodilla a partir de los extremos, con huesos de longitud fija. axis: hacia dónde dobla (0 delante, 1 abajo).
  const joint = (a, b, l, axis) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), 2 * l - .1) || 1, h = Math.sqrt(l * l - d * d / 4), m = mid(a, b, .5), n = [-dy / d * h, dx / d * h], s = n[axis] >= 0 ? 1 : -1;
    return [m[0] + n[0] * s, m[1] + n[1] * s];
  };
  const line = ps => 'M' + ps.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
  const P = (cls, w) => `<path class="${cls}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const HIT = '<g class="hit" stroke-width="4" stroke-linecap="round"><path d="M0-9V-15M8-6L13-10M10 1H16M8 8L12 12M0 11V16"/></g>';
  const html = (key, label) => {
    const a = ANIMS[key]; if (!a) return '';
    const inner = a.view === 'head'
      ? '<path d="M28 192Q32 158 82 150L82 118H118L118 150Q168 158 172 192Z" fill="currentColor" opacity=".55"/><ellipse cx="100" cy="82" rx="39" ry="48" fill="currentColor"/><g class="ear" fill="currentColor"><ellipse class="e1" cy="84" rx="7" ry="12"/><ellipse class="e2" cy="84" rx="7" ry="12"/></g><g class="face"><ellipse class="o1" cy="76" ry="5"/><ellipse class="o2" cy="76" ry="5"/><path class="nose" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path class="mouth" fill="none" stroke-width="4" stroke-linecap="round"/></g><path class="dir" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
      : `<path d="M30 191H170" stroke="currentColor" stroke-width="2" opacity=".35"/>${P('legF', 12)}${P('armF', 10)}${P('body', 20)}<circle class="head" r="14" fill="currentColor"/>${P('legN', 12)}${P('armN', 10)}${HIT}`;
    return `<svg class="fig-move" data-anim="${key}" viewBox="${a.view === 'side' ? 24 : 14} 18 172 178" role="img" aria-label="${label}">${inner}</svg>`;
  };
  const draw = (svg, a, t) => {
    const $ = c => svg.querySelector('.' + c);
    if (a.view === 'head') {
      const s = Math.sin(t * 2 * Math.PI), x = s * 25, w = 1 - Math.abs(s) * .35, set = (c, o) => { for (const k in o) $(c).setAttribute(k, o[k]); };
      set('e1', { cx: 61 + Math.max(0, s) * 26, opacity: s > .75 ? 0 : 1 }); set('e2', { cx: 139 + Math.min(0, s) * 26, opacity: s < -.75 ? 0 : 1 });
      set('o1', { cx: 100 + x - 14 * w, rx: 4.5 * w }); set('o2', { cx: 100 + x + 14 * w, rx: 4.5 * w });
      set('nose', { d: `M${100 + x} 80L${100 + x + s * 9 + 2} 95L${100 + x - 2} 97` }); set('mouth', { d: `M${100 + x - 9 * w} 110H${100 + x + 9 * w}` });
      const c = Math.cos(t * 2 * Math.PI) >= 0; set('dir', { d: c ? 'M78 26Q100 20 124 26M116 19L125 26L116 33' : 'M122 26Q100 20 76 26M84 19L75 26L84 33' });
      return;
    }
    const p = pose(a, t), side = a.view === 'side', L = 27, G = 39;
    if (side) { // el hombro cercano se mantiene dentro del torso para que no asome por la espalda
      const c = [p.neck[0], p.neck[1] + 9], d = Math.hypot(p.shR[0] - c[0], p.shR[1] - c[1]), m = 4;
      if (d > m) p.shR = mid(c, p.shR, m / d);
    }
    const arm = k => [p['sh' + k], side ? joint(p['sh' + k], p['h' + k], L, 1) : p['e' + k], p['h' + k]];
    const leg = k => { const h = side ? p.hip : p['hp' + k], f = p['f' + k]; return [h, side ? joint(h, f, G, 0) : p['k' + k], f, side ? [f[0] + 9, f[1] + 3] : [f[0] + (k === 'L' ? 6 : -6), f[1] + 4]]; };
    // De lado y mirando a la derecha, el costado derecho es el que queda cerca. De frente, el brazo que golpea va encima.
    for (const [c, k, part, fn] of [['legF', 'L', 'leg', leg], ['legN', 'R', 'leg', leg], ['armF', 'L', 'arm', arm], ['armN', 'R', 'arm', arm]]) { const e = $(c); e.setAttribute('d', line(fn(k))); e.classList.toggle('act', a.part === part && a.on === k); e.setAttribute('opacity', side && k === 'L' && !(a.part === part && a.on === k) ? .6 : 1); }
    $('body').setAttribute('d', line([[p.neck[0], p.neck[1] + 9], p.hip])); if (!side) { $('body').setAttribute('stroke-width', 30); $('body').setAttribute('opacity', .6); }
    $('head').setAttribute('cx', p.head[0]); $('head').setAttribute('cy', p.head[1]);
    $('hit').setAttribute('transform', `translate(${a.hit})`); $('hit').style.opacity = t >= a.at[0] && t <= a.at[1] ? 1 : 0;
  };
  let id = 0;
  const run = () => { // un solo bucle para todas las figuras visibles
    cancelAnimationFrame(id); const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = now => {
      const all = document.querySelectorAll('.fig-move'); if (!all.length) return;
      for (const s of all) { const a = ANIMS[s.dataset.anim]; let t = now % a.ms / a.ms; if (still) t = a.view === 'head' ? (now % 6000 < 3000 ? .25 : .75) : now % 3000 < 1500 ? 0 : (a.at[0] + a.at[1]) / 2; draw(s, a, t); }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
  };
  return { html, run, has: k => k in ANIMS, draw: (svg, t) => draw(svg, ANIMS[svg.dataset.anim], t) };
})();
