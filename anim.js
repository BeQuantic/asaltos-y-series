// Muñeco articulado. Guardia de diestro: pierna y mano izquierdas delante. L = izquierda, R = derecha.
// Cada animación es una lista de poses (keys: [instante 0-1, puntos que cambian]) o una función del tiempo (fn).
// Vistas: side (de perfil), front (de frente) y head (cabeza).
const Figure = (() => {
  const SIDE = { hip: [92, 116], neck: [99, 64], head: [106, 45], shL: [104, 69], shR: [94, 69], hL: [125, 58], hR: [113, 60], fL: [120, 184], fR: [66, 182], tL: [9, 3], tR: [9, 3], turn: [1, 0] };
  const FRONT = { hip: [100, 114], neck: [100, 66], head: [100, 44], shL: [119, 71], shR: [81, 71], eL: [124, 95], hL: [112, 66], eR: [76, 95], hR: [88, 66], hpL: [108, 116], hpR: [92, 116], kL: [116, 150], kR: [84, 150], fL: [118, 184], fR: [80, 184], tL: [6, 4], tR: [-6, 4] };
  const go = (ms, act, hit, at, keys, more) => ({ view: 'side', ms, act: [act], hit, at, keys, ...more }), F = { view: 'front' };
  const hold = (a, b, p) => [[a, p], [b, p]], back = t => [[t, {}], [1, {}]];
  const T = 2 * Math.PI, sin = t => Math.sin(t * T), cos = t => Math.cos(t * T);
  const TURNED = { hip: [100, 116], neck: [101, 64], head: [103, 45], shR: [97, 72], fL: [122, 184], fR: [74, 184], turn: [-1, 0] };
  const KNEE = { hip: [106, 110], neck: [95, 61], head: [98, 41], shL: [100, 66], hL: [122, 58], hR: [109, 60], fR: [128, 136], fL: [118, 183] };
  const FWD = { hip: [100, 116], neck: [109, 65], head: [115, 47], shL: [112, 70], hL: [128, 60], fR: [70, 180] };
  const run = (t, k) => { const c = cos(t), s = sin(t); return { ['f' + k]: [96 + 30 * c, 178 - Math.max(0, -s) * 34], ['h' + k]: [112 - 20 * c, 88 - 8 * c] }; };
  // Fuerza. up() va de 0 a 1 y vuelve; mix() mezcla dos posturas; body() coloca torso y cabeza a partir de cadera y hombros.
  const up = t => (1 - cos(t)) / 2, mix = (a, b, u) => { const o = {}; for (const k in a) o[k] = mid(a[k], b[k] || a[k], u); return o; };
  const body = (hip, S, head, more) => ({ hip, neck: [S[0], S[1] - 9], head, shL: [S[0] + 2, S[1]], shR: S, ...more });
  const rep = (ms, act, a, b, more) => ({ view: 'side', ms, act, fn: t => mix(a, b, up(t)), ...more });
  const STAND = (more, dy = 0) => body([96, 108 + dy], [97, 64 + dy], [101, 36 + dy], { fL: [104, 184], fR: [94, 184], ...more });
  const STEP = more => body([94, 110], [98, 66], [103, 38], { fL: [116, 184], fR: [74, 184], ...more });
  const LOW = [10, 98, 190, 100], PLANK = { fL: [33, 181], fR: [32, 181], tL: [3, 6], tR: [3, 6] };
  const lunge = more => rep(2800, ['legR'], STAND({ hL: [116, 110], hR: [114, 112] }), body([96, 138], [98, 94], [102, 66], { fL: [54, 180], tL: [5, 7], fR: [128, 184], hL: [106, 144], hR: [104, 146] }), more);
  const ANIMS = {
    sentadilla: rep(2800, ['legL', 'legR'], STAND({ hL: [116, 66], hR: [112, 66] }), body([74, 146], [97, 107], [110, 82], { fL: [104, 184], fR: [94, 184], hL: [117, 106], hR: [112, 107] }), { band: p => [[p.fR, p.hR]] }),
    sentSalto: { box: [22, -6, 184, 202], view: 'side', ms: 1900, act: ['legL', 'legR'], keys: [[0, STAND({ hL: [116, 90], hR: [112, 92] })], [.34, body([76, 142], [98, 102], [110, 77], { fL: [104, 184], fR: [94, 184], hL: [124, 96], hR: [118, 98] })], [.54, STAND({ fL: [102, 158], fR: [94, 158], tL: [6, 9], tR: [6, 9], hL: [92, 88], hR: [86, 88] }, -22)], [.74, body([84, 130], [98, 88], [107, 61], { fL: [104, 184], fR: [94, 184], hL: [120, 92], hR: [116, 94] })], [1, STAND({ hL: [116, 90], hR: [112, 92] })]] },
    zancada: lunge(), zancadaManc: lunge({ db: 1 }),
    remoGoma: rep(2400, ['armR'], STEP({ hL: [148, 84], hR: [150, 86] }), STEP({ hL: [110, 88], hR: [104, 90] }), { anchor: [190, 90], band: (p, a) => [[a, p.hL], [a, p.hR]] }),
    pressGoma: rep(2400, ['armR'], STEP({ hL: [118, 80], hR: [114, 82] }), STEP({ hL: [152, 72], hR: [150, 74] }), { anchor: [38, 82], band: (p, a) => [[a, p.hR]] }),
    facePull: rep(2600, ['armR'], STEP({ hL: [148, 54], hR: [150, 56], eR: [125, 62], eL: [124, 60] }), STEP({ hL: [114, 42], hR: [110, 44], eR: [84, 50], eL: [92, 50] }), { anchor: [190, 50], band: (p, a) => [[a, p.hL], [a, p.hR]] }),
    golpeGoma: { view: 'side', ms: 1700, act: ['armR', 'armL'], anchor: [38, 76], band: (p, a) => [[a, p.hR], [a, p.hL]], fn: t => { const s = sin(t), a = Math.max(0, s) ** .7, b = Math.max(0, -s) ** .7; return { neck: [99 + 6 * a + 2 * b, 64], head: [106 + 6 * a + 2 * b, 45], hip: [92 + 4 * a, 116], shL: [104 + 4 * b, 71], hR: [113 + 44 * a, 60 + 6 * a], hL: [122 + 38 * b, 60 + 4 * b] }; } },
    giroGoma: { view: 'front', ms: 3000, act: ['armL', 'armR'], anchor: [18, 88], band: (p, a) => [[a, p.hR]], fn: t => { const s = -cos(t), x = 100 + 40 * s; return { shL: [116 - 3 * Math.abs(s) + 3 * s, 72], shR: [84 + 3 * Math.abs(s) + 3 * s, 72], neck: [100 + 2 * s, 66], head: [100 + 3 * s, 44], hL: [x + 2, 88], hR: [x - 2, 88], eL: [(118 + x) / 2 + 3, 84], eR: [(82 + x) / 2 - 3, 84], fL: [124, 184], fR: [76, 184], kL: [118, 150], kR: [82, 150] }; } },
    pressManc: { view: 'front', ms: 2600, act: ['armL', 'armR'], db: 1, fn: t => mix({ hL: [132, 60], hR: [68, 60], eL: [137, 86], eR: [63, 86] }, { hL: [118, 22], hR: [82, 22], eL: [128, 47], eR: [72, 47] }, up(t)) },
    curl: { view: 'side', ms: 2400, act: ['armR'], db: 1, fn: t => { const g = Math.PI / 2 - up(t) * 2.3, h = [98 + 27 * Math.cos(g), 90 + 26 * Math.sin(g)]; return STAND({ eR: [98, 90], eL: [103, 90], hR: h, hL: [h[0] + 5, h[1]] }); } },
    gemelo: rep(2000, ['legR', 'legL'], STAND({ hL: [104, 114], hR: [98, 116] }), STAND({ hL: [104, 104], hR: [98, 106], fL: [104, 174], fR: [94, 174], tL: [9, 11], tR: [9, 11] }, -10), { box: [22, 6, 180, 190] }),
    puente: rep(2800, ['legR', 'body'], body([98, 180], [54, 180], [30, 178], { fL: [138, 184], fR: [134, 184], hL: [102, 186], hR: [98, 187], eL: [79, 185], eR: [76, 186] }), body([93, 155], [54, 180], [30, 178], { fL: [138, 184], fR: [134, 184], hL: [102, 186], hR: [98, 187], eL: [79, 185], eR: [76, 186] }), { knee: 'up', box: LOW }),
    flexion: rep(2400, ['armR'], body([105, 153], [148, 136], [168, 121], { ...PLANK, hL: [155, 185], hR: [151, 186] }), body([109, 171], [155, 165], [177, 153], { ...PLANK, hL: [155, 185], hR: [151, 186] }), { elbow: 'back', box: LOW }),
    plancha: rep(3600, ['body'], body([103, 168], [148, 158], [170, 146], { ...PLANK, fL: [27, 181], fR: [26, 181], eL: [152, 184], eR: [148, 184], hL: [176, 185], hR: [172, 186] }), body([103, 165], [148, 157], [170, 145], { ...PLANK, fL: [27, 181], fR: [26, 181], eL: [152, 184], eR: [148, 184], hL: [176, 185], hR: [172, 186] }), { box: LOW }),
    // Puños
    jab: go(1700, 'armL', [173, 59], [.24, .4], [[0, {}], [.12, { hip: [91, 117] }], ...hold(.26, .36, { hip: [98, 116], neck: [106, 64], head: [112, 46], shL: [115, 67], hL: [168, 60], hR: [116, 60], fL: [126, 184] }), ...back(.58)]),
    cross: go(1800, 'armR', [176, 60], [.28, .42], [[0, {}], [.14, { hip: [90, 117], neck: [96, 64], head: [103, 45] }], ...hold(.3, .4, { ...FWD, neck: [113, 66], head: [118, 48], shR: [117, 74], hR: [170, 61] }), ...back(.64)]),
    swing: go(2100, 'armR', [140, 50], [.42, .54], [[0, {}], [.18, { eR: [56, 82], hR: [38, 66], neck: [98, 66], head: [97, 44] }], [.3, { eR: [60, 52], hR: [64, 26] }], ...hold(.43, .52, { shR: [96, 67], eR: [118, 50], hR: [134, 58], neck: [106, 68], head: [100, 47], shL: [123, 77], eL: [134, 98], hL: [120, 74], kR: [92, 148], fR: [84, 182] }), ...back(.76)], F),
    gancho: go(1900, 'armL', [70, 58], [.34, .46], [[0, {}], [.18, { eL: [146, 80], hL: [146, 58], shL: [121, 72], hip: [102, 114] }], ...hold(.35, .44, { shL: [106, 69], eL: [118, 60], hL: [84, 60], shR: [79, 75], eR: [68, 98], hR: [76, 72], hip: [98, 114], kL: [108, 148], fL: [114, 182] }), ...back(.68)], F),
    uppercut: go(1900, 'armR', [136, 32], [.36, .48], [[0, {}], [.2, { hip: [92, 121], neck: [97, 70], head: [105, 52], hR: [110, 101] }], ...hold(.37, .46, { ...FWD, neck: [107, 62], head: [108, 43], shR: [110, 70], hR: [135, 44] }), ...back(.7)]),
    reverso: go(2800, 'armR', [168, 68], [.46, .54], [[0, {}], [.16, { fL: [112, 184], turn: [.5, 0] }], [.34, { ...TURNED, hR: [112, 76], hL: [118, 66] }], ...hold(.46, .53, { ...TURNED, hR: [44, 68], hL: [118, 66] }), [.72, { turn: [.4, 0] }], ...back(.84)]),
    // Codos
    codo: go(2100, 'armR', [138, 58], [.4, .54], [[0, {}], [.2, { eR: [54, 72], hR: [76, 68], shR: [79, 70], shL: [118, 72] }], [.31, { eR: [84, 58], hR: [88, 76], shR: [86, 69], hip: [101, 114] }], ...hold(.42, .52, { eR: [130, 60], hR: [110, 74], shR: [100, 68], shL: [123, 75], neck: [103, 66], head: [102, 44], hip: [103, 114], kR: [92, 148], fR: [84, 182], eL: [134, 97], hL: [122, 70] }), ...back(.74)], F),
    codoAsc: go(1900, 'armR', [136, 40], [.36, .5], [[0, {}], [.16, { hip: [92, 119], neck: [98, 68], head: [105, 49], eR: [104, 98], hR: [112, 74] }], ...hold(.36, .48, { ...FWD, neck: [106, 63], head: [106, 44], shR: [109, 70], eR: [127, 49], hR: [104, 38] }), ...back(.72)]),
    codoDiag: go(2100, 'armR', [132, 94], [.42, .56], [[0, {}], [.22, { eR: [58, 50], hR: [76, 36] }], ...hold(.43, .54, { shR: [98, 69], eR: [124, 86], hR: [112, 62], neck: [104, 67], head: [101, 46], shL: [123, 77], eL: [136, 98], hL: [126, 72], kR: [92, 148], fR: [84, 182] }), ...back(.76)], F),
    codoDesc: go(2000, 'armR', [138, 100], [.42, .56], [[0, {}], [.24, { hip: [95, 113], neck: [101, 61], head: [104, 42], eR: [118, 45], hR: [128, 20] }], ...hold(.43, .54, { ...FWD, hip: [98, 120], neck: [110, 71], head: [118, 54], eR: [132, 89], hR: [138, 63] }), ...back(.76)]),
    codoGiro: go(2800, 'armR', [138, 64], [.46, .55], [[0, {}], [.16, { fL: [112, 184], turn: [.5, 0] }], [.34, { ...TURNED, eR: [116, 92], hR: [118, 72], hL: [118, 62] }], ...hold(.46, .54, { ...TURNED, eR: [71, 67], hR: [97, 74], hL: [118, 62] }), [.72, { turn: [.4, 0] }], ...back(.84)]),
    codoFrente: go(2000, 'armR', [150, 62], [.36, .5], [[0, {}], [.16, { eR: [120, 80], hR: [106, 58] }], ...hold(.37, .48, { hip: [104, 116], neck: [114, 65], head: [116, 46], shR: [118, 72], eR: [142, 64], hR: [118, 53], shL: [116, 70], hL: [132, 58], fL: [136, 184], fR: [74, 181] }), ...back(.74)]),
    codoDefensa: go(2200, 'armL', [140, 62], [.4, .56], [[0, { foe: [196, 60] }], [.18, { foe: [190, 60], eL: [122, 80], hL: [112, 56] }], ...hold(.4, .54, { foe: [146, 61], hip: [90, 117], shL: [106, 70], eL: [132, 63], hL: [110, 49], hR: [115, 57] }), [.76, { foe: [192, 60] }], [1, { foe: [196, 60] }]]),
    codoBloqueo: go(2100, 'armR', [60, 104], [.38, .54], [[0, { foe: [10, 104] }], [.2, { foe: [14, 104] }], ...hold(.38, .52, { foe: [56, 104], neck: [95, 70], head: [94, 49], shR: [77, 78], eR: [73, 106], hR: [84, 80], shL: [115, 72] }), [.74, { foe: [16, 104] }], [1, { foe: [10, 104] }]], F),
    // Rodillas
    rodilla: go(2100, 'legR', [147, 95], [.34, .5], [[0, {}], [.12, { hip: [94, 117] }], ...hold(.36, .48, KNEE), ...back(.78)]),
    rodDiag: go(2100, 'legR', [130, 84], [.36, .5], [[0, {}], [.14, { kR: [74, 146], fR: [66, 178] }], ...hold(.37, .48, { kR: [120, 94], fR: [92, 128], hpR: [96, 114], neck: [92, 66], head: [91, 44], shL: [112, 71], shR: [73, 72], eL: [120, 94], hL: [106, 66], eR: [66, 95], hR: [80, 66] }), ...back(.78)], F),
    rodCurva: go(2200, 'legR', [122, 102], [.44, .57], [[0, {}], [.24, { kR: [54, 114], fR: [44, 146], hpR: [90, 115], neck: [105, 66], head: [106, 44] }], ...hold(.45, .55, { kR: [110, 104], fR: [78, 122], hpR: [94, 114], neck: [98, 66], head: [98, 44] }), ...back(.8)], F),
    rodClinch: go(2200, 'legR', [150, 94], [.38, .52], [[0, { foe: [146, 50], hL: [144, 44], hR: [142, 50] }], [.12, { foe: [146, 50], hL: [144, 44], hR: [142, 50] }], ...hold(.38, .5, { ...KNEE, foe: [142, 78], hL: [140, 70], hR: [136, 78] }), [.8, { foe: [146, 50], hL: [144, 44], hR: [142, 50] }], [1, { foe: [146, 50], hL: [144, 44], hR: [142, 50] }]], { big: 1 }),
    rodSalto: go(2300, 'legR', [158, 78], [.4, .54], [[0, {}], [.18, { hip: [94, 128], neck: [103, 78], head: [111, 60], shL: [107, 82], hL: [122, 78], hR: [110, 82] }], ...hold(.42, .5, { hip: [116, 90], neck: [109, 40], head: [113, 32], shL: [114, 46], hL: [136, 44], hR: [124, 46], fR: [138, 117], fL: [98, 160], tL: [6, 8] }), [.68, { hip: [96, 122], neck: [103, 70], head: [110, 52], shL: [108, 75], hL: [128, 66], hR: [116, 68] }], ...back(.86)]),
    // Patadas
    patFrontal: go(2200, 'legR', [181, 88], [.4, .52], [[0, {}], [.22, { ...KNEE, hip: [102, 111], fR: [116, 134] }], ...hold(.4, .5, { hip: [100, 110], neck: [84, 63], head: [83, 43], shL: [89, 68], hL: [112, 62], hR: [98, 66], fR: [175, 90], tR: [2, -10], fL: [112, 184] }), [.62, { ...KNEE, fR: [118, 136] }], ...back(.84)]),
    patLateral: go(2300, 'legR', [183, 96], [.42, .54], [[0, {}], [.24, { hip: [104, 111], neck: [92, 64], head: [90, 45], shL: [96, 69], hL: [114, 62], hR: [102, 66], fR: [120, 118], fL: [112, 184] }], ...hold(.42, .52, { hip: [99, 112], neck: [68, 71], head: [54, 56], shL: [72, 76], hL: [84, 56], hR: [90, 78], fR: [175, 97], tR: [0, -9], fL: [108, 184], tL: [-9, 3] }), [.64, { hip: [104, 111], neck: [90, 65], head: [88, 46], shL: [94, 70], hL: [114, 62], hR: [100, 66], fR: [122, 124] }], ...back(.86)]),
    cucharita: go(1900, 'legR', [160, 160], [.34, .48], [[0, {}], [.16, { hip: [95, 116], fR: [96, 158] }], ...hold(.35, .46, { hip: [98, 117], neck: [90, 67], head: [92, 47], shL: [95, 72], hL: [116, 60], hR: [104, 63], fR: [150, 168], tR: [3, -11], fL: [106, 184] }), ...back(.72)]),
    // Calentamiento de pie
    trote: { view: 'side', ms: 800, act: ['legL', 'legR'], fn: t => { const b = Math.abs(sin(t)) * 5; return { hip: [97, 115 - b], neck: [103, 63 - b], head: [109, 44 - b], shL: [106, 71 - b], shR: [103, 71 - b], ...run(t, 'R'), ...run(t + .5, 'L') }; } },
    molinos: { view: 'side', ms: 1700, act: ['armR', 'armL'], fn: t => { const p = { hip: [98, 116], neck: [98, 64], head: [101, 44], shL: [99, 73], shR: [98, 73], fL: [104, 188], fR: [92, 188] }; p.hR = [98 + 54 * sin(t), 73 - 54 * cos(t)]; p.hL = [98 + 54 * sin(t + .5), 73 - 54 * cos(t + .5)]; return p; } },
    giros: { view: 'front', ms: 3400, act: ['armL', 'armR'], fn: t => { const s = sin(t), a = Math.abs(s), n = 100 + 14 * s; return { hip: [100 - 9 * s, 114], hpL: [108 - 9 * s, 116], hpR: [92 - 9 * s, 116], kL: [118 - 4 * s, 150], kR: [82 - 4 * s, 150], fL: [124, 184], fR: [76, 184], neck: [n, 66 + 3 * a], head: [n + 8 * s, 44 + 4 * a], shL: [n + 18, 71 + 9 * s], shR: [n - 18, 71 - 9 * s], eL: [n + 24 + 16 * s, 46 + 12 * s], eR: [n - 24 + 16 * s, 46 - 12 * s], hL: [n + 14 + 34 * s, 24 + 10 * a], hR: [n - 14 + 34 * s, 24 + 10 * a] }; } },
    codos: { view: 'front', ms: 1500, act: ['armL', 'armR'], fn: t => { const x = 24 * sin(t), y = 24 * cos(t); return { eL: [140, 86], eR: [60, 86], hL: [140 + x, 86 - y], hR: [60 - x, 86 - y] }; } },
    cadera: { view: 'front', ms: 2600, act: ['body'], fn: t => { const x = 14 * sin(t), y = 5 * cos(t), h = 100 + x; return { hip: [h, 114 + y], hpL: [h + 8, 116 + y], hpR: [h - 8, 116 + y], neck: [100 - x * .25, 66], head: [100 - x * .25, 44], kL: [117 + x * .4, 150], kR: [83 + x * .4, 150], fL: [122, 184], fR: [78, 184], eL: [143 + x * .4, 92], eR: [57 + x * .4, 92], hL: [h + 18, 109 + y], hR: [h - 18, 109 + y] }; } },
    rodillas: { view: 'front', ms: 2200, act: ['legL', 'legR'], fn: t => { const x = 12 * sin(t), y = 5 * cos(t), k = 149 + y; return { hip: [100 + x * .3, 122], hpL: [107 + x * .3, 124], hpR: [93 + x * .3, 124], neck: [100, 88], head: [100, 66], shL: [118, 95], shR: [82, 95], kL: [109 + x, k], kR: [91 + x, k], fL: [108, 184], fR: [92, 184], eL: [128 + x * .4, 118], eR: [72 + x * .4, 118], hL: [110 + x, k - 4], hR: [90 + x, k - 4] }; } },
    tobillos: { view: 'side', ms: 1500, act: ['legR'], fn: t => ({ hip: [94, 112], neck: [94, 60], head: [97, 40], shL: [96, 69], shR: [93, 69], hL: [116, 98], hR: [98, 106], fL: [94, 187], fR: [126, 146], tR: [6 + 7 * cos(t), 5 + 9 * sin(t)] }) },
    // Cuello. yaw: girar, pitch: bajar (+) o subir (-), roll: inclinar. Mirando al frente, su izquierda queda a la derecha de la pantalla.
    cabezaNo: { view: 'head', ms: 5200, dir: 1, fn: t => ({ yaw: sin(t) }) },
    cabezaSi: { view: 'head', ms: 4800, fn: t => ({ pitch: sin(t) }) },
    oreja: { view: 'head', ms: 5200, fn: t => ({ roll: 30 * sin(t) }) },
    medios: { view: 'head', ms: 5600, fn: t => ({ roll: 28 * sin(t), pitch: .35 + .65 * Math.abs(cos(t)), yaw: .3 * sin(t) }) },
    circulos: { view: 'head', ms: 6000, fn: t => ({ roll: 26 * sin(t), pitch: cos(t) }) },
    barbilla: { view: 'head', side: 1, ms: 3600, fn: t => ({ x: 15 * sin(t) }) },
    isoGiroIzq: { view: 'head', ms: 1800, fn: () => ({ yaw: .7 }), hand: [138, 104, 176, 170], push: [1, 0] },
    isoGiroDer: { view: 'head', ms: 1800, fn: () => ({ yaw: -.7 }), hand: [62, 104, 24, 170], push: [-1, 0] },
    isoFrente: { view: 'head', side: 1, ms: 1800, fn: () => ({}), hand: [142, 56, 172, 128], push: [1, 0] },
    isoNuca: { view: 'head', side: 1, ms: 1800, fn: () => ({}), hand: [58, 72, 30, 138], push: [-1, 0] },
    isoLadoIzq: { view: 'head', ms: 1800, fn: () => ({}), hand: [142, 60, 178, 128], push: [1, 0] },
    isoLadoDer: { view: 'head', ms: 1800, fn: () => ({}), hand: [58, 60, 22, 128], push: [-1, 0] }
  };
  const ease = t => t * t * (3 - 2 * t), mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const L = 27, G = 39;
  // Codo o rodilla a partir de los extremos, con huesos de longitud fija. axis: hacia dónde dobla (0 delante, 1 abajo).
  const joint = (a, b, l, axis, dir = 1) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), 2 * l - .1) || 1, h = Math.sqrt(l * l - d * d / 4), m = mid(a, b, .5), n = [-dy / d * h, dx / d * h], s = n[axis] * dir >= 0 ? 1 : -1;
    return [m[0] + n[0] * s, m[1] + n[1] * s];
  };
  const pose = (a, t) => {
    const base = a.view === 'side' ? SIDE : FRONT; let p, q, u = 0;
    if (a.fn) p = q = a.fn(t); else { const i = Math.max(1, a.keys.findIndex(k => k[0] >= t)), A = a.keys[i - 1], B = a.keys[i]; p = A[1]; q = B[1]; u = ease((t - A[0]) / (B[0] - A[0] || 1)); }
    const out = {}; for (const k in base) out[k] = mid(p[k] || base[k], q[k] || base[k], u);
    if (p.foe || q.foe) out.foe = mid(p.foe || q.foe, q.foe || p.foe, u);
    if (a.view === 'side') {
      if (!a.fn || a.act[0] !== 'armR') { // el hombro cercano se mantiene dentro del torso para que no asome por la espalda
        const c = [out.neck[0], out.neck[1] + 9], d = Math.hypot(out.shR[0] - c[0], out.shR[1] - c[1]); if (d > 4) out.shR = mid(c, out.shR, 4 / d);
      }
      for (const k of ['L', 'R']) {
        const ik = a.elbow ? joint(out['sh' + k], out['h' + k], L, 0, -1) : joint(out['sh' + k], out['h' + k], L, 1), e = 'e' + k; out[e] = p[e] || q[e] ? mid(p[e] || ik, q[e] || ik, u) : ik;
        out['hp' + k] = out.hip; out['k' + k] = a.knee ? joint(out.hip, out['f' + k], G, 1, -1) : joint(out.hip, out['f' + k], G, 0);
      }
      const w = out.turn[0]; if (w !== 1) { const c = out.hip[0]; for (const k in out) if (k === 'tL' || k === 'tR') out[k] = [out[k][0] * w, out[k][1]]; else if (k !== 'turn' && k !== 'foe') out[k] = [c + (out[k][0] - c) * w, out[k][1]]; }
    }
    return out;
  };
  const line = ps => 'M' + ps.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
  const P = (cls, w) => `<path class="${cls}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const HIT = '<g class="hit" stroke-width="4" stroke-linecap="round"><path d="M0-9V-15M8-6L13-10M10 1H16M8 8L12 12M0 11V16"/></g>';
  const HEAD = a => `<g opacity=".55"><path d="M28 192Q32 158 84 150H116Q168 158 172 192Z" fill="currentColor"/><path class="neck" stroke="currentColor" stroke-width="34"/></g><g class="skull"><ellipse cx="100" cy="82" rx="39" ry="48" fill="currentColor"/>${a.side
    ? '<path d="M135 66L151 91Q150 96 136 97L139 118Q138 131 122 130L96 126Z" fill="currentColor"/><g class="face"><ellipse cx="124" cy="74" rx="4" ry="5"/><path d="M125 109H136" fill="none" stroke-width="4" stroke-linecap="round"/><path d="M92 76Q82 76 84 88Q86 98 94 96" fill="none" stroke-width="4" stroke-linecap="round"/></g>'
    : '<g fill="currentColor"><ellipse class="e1" cy="84" rx="7" ry="12"/><ellipse class="e2" cy="84" rx="7" ry="12"/></g><g class="face"><ellipse class="o1" ry="5"/><ellipse class="o2" ry="5"/><path class="nose" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path class="mouth" fill="none" stroke-width="4" stroke-linecap="round"/></g>'}</g>${a.dir ? '<path class="dir" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' : ''}${a.hand ? `<g class="hand"><path class="act" d="M${a.hand[2]} ${a.hand[3]}L${a.hand[0]} ${a.hand[1]}" stroke-width="13" stroke-linecap="round"/><circle class="palm" cx="${a.hand[0]}" cy="${a.hand[1]}" r="12"/></g><path class="push" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`;
  const html = (key, label) => {
    const a = ANIMS[key]; if (!a) return '';
    const glove = a.keys?.some(k => k[1].foe) ? `<circle class="foe" r="${a.big ? 13 : 9}" fill="none" stroke="currentColor" stroke-width="4"/>` : '';
    const b = a.box || [a.view === 'side' ? 28 : 14, 14, 172, 182];
    return `<svg class="fig-move${b[2] > b[3] * 1.5 ? ' low' : ''}" style="aspect-ratio:${b[2]}/${b[3]}" data-anim="${key}" viewBox="${b.join(' ')}" role="img" aria-label="${label}">${a.view === 'head' ? HEAD(a) : `<path d="M30 191H170" stroke="currentColor" stroke-width="2" opacity=".35"/>${a.view === 'front' ? P('body', 30) : ''}${P('legL', 12)}${P('armL', 10)}${a.view === 'side' ? P('body', 20) : ''}<circle class="head" r="14" fill="currentColor"/>${P('legR', 12)}${P(a.view === 'front' ? 'armL2' : 'armR', 10)}${a.view === 'front' ? P('armR', 10) : ''}${a.db ? '<path class="db" fill="none" stroke="currentColor" stroke-width="4"/><path class="db2" fill="none" stroke="currentColor" stroke-width="13"/>' : ''}${a.band ? `<path class="band" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 3"/>${a.anchor ? `<circle cx="${a.anchor[0]}" cy="${a.anchor[1]}" r="5" fill="currentColor"/>` : ''}` : ''}${glove}${a.hit ? HIT : ''}`}</svg>`;
  };
  const drawHead = (svg, a, t) => {
    const $ = c => svg.querySelector('.' + c), set = (c, o) => { for (const k in o) $(c).setAttribute(k, o[k]); };
    const { yaw: s = 0, pitch = 0, roll = 0, x: dx = 0 } = a.fn(t), x = s * 25, w = 1 - Math.abs(s) * .35, y = pitch * 17;
    const push = a.push ? .5 - .5 * cos(t) : 0, tilt = roll + (a.push && !s && !a.side ? a.push[0] * 2 * push : 0);
    set('skull', { transform: `rotate(${tilt} 100 138) translate(${dx + (a.push ? a.push[0] * 2 * push : 0)} ${pitch * 6})` });
    set('neck', { d: `M100 156V148L${100 + dx * .8 + roll * .5} ${122 + pitch * 4}` });
    if (!a.side) {
      set('e1', { cx: 61 + Math.max(0, s) * 26, opacity: s > .75 ? 0 : 1 }); set('e2', { cx: 139 + Math.min(0, s) * 26, opacity: s < -.75 ? 0 : 1 });
      const h = 1 - Math.abs(pitch) * .25;
      set('o1', { cx: 100 + x - 14 * w, cy: 76 + y, rx: 4.5 * w }); set('o2', { cx: 100 + x + 14 * w, cy: 76 + y, rx: 4.5 * w });
      set('nose', { d: `M${100 + x} ${80 + y}L${100 + x + s * 9 + 2} ${80 + y * 1.25 + 15 * h}L${100 + x - 2} ${80 + y * 1.25 + 17 * h}` }); set('mouth', { d: `M${100 + x - 9 * w} ${110 + y * .9}H${100 + x + 9 * w}` });
    }
    if (a.dir) set('dir', { d: cos(t) >= 0 ? 'M78 26Q100 20 124 26M116 19L125 26L116 33' : 'M122 26Q100 20 76 26M84 19L75 26L84 33' });
    if (a.push) { const d = a.push[0], X = 100 - d * 8, e = X + d * (12 + 8 * push), Y = 30 - 6; set('push', { d: `M${X} ${Y}H${e + d * 12}M${e + d * 3} ${Y - 8}L${e + d * 12} ${Y}L${e + d * 3} ${Y + 8}`, opacity: .35 + .65 * push }); }
  };
  const draw = (svg, a, t) => {
    if (a.view === 'head') return drawHead(svg, a, t);
    const $ = c => svg.querySelector('.' + c), p = pose(a, t), side = a.view === 'side';
    for (const k of ['L', 'R']) for (const [n, ps] of [['leg' + k, [p['hp' + k], p['k' + k], p['f' + k], [p['f' + k][0] + p['t' + k][0], p['f' + k][1] + p['t' + k][1]]]], ['arm' + k, [p['sh' + k], p['e' + k], p['h' + k]]]]) {
      const e = $(n + '2') || $(n), on = a.act.includes(n); e.setAttribute('d', line(ps)); e.classList.toggle('act', on);
      e.setAttribute('opacity', side && k === 'L' && (!on || a.act.length > 1) ? .6 : 1);
    }
    const b = $('body'); b.setAttribute('d', line([[p.neck[0], p.neck[1] + 9], p.hip])); b.setAttribute('opacity', side || a.act.includes('body') ? 1 : .6); b.classList.toggle('act', a.act.includes('body'));
    $('head').setAttribute('cx', p.head[0]); $('head').setAttribute('cy', p.head[1]);
    if (p.foe) { $('foe').setAttribute('cx', p.foe[0]); $('foe').setAttribute('cy', p.foe[1]); }
    if (a.band) $('band').setAttribute('d', a.band(p, a.anchor).map(line).join(''));
    if (a.db) { const hs = side ? [p.hR] : [p.hL, p.hR]; $('db').setAttribute('d', hs.map(h => line([[h[0] - 9, h[1]], [h[0] + 9, h[1]]])).join('')); $('db2').setAttribute('d', hs.map(h => line([[h[0] - 13, h[1]], [h[0] - 7, h[1]]]) + line([[h[0] + 7, h[1]], [h[0] + 13, h[1]]])).join('')); }
    if (a.hit) { $('hit').setAttribute('transform', `translate(${a.hit})${a.hit[0] < 75 ? ' scale(-1 1)' : ''}`); $('hit').style.opacity = t >= a.at[0] && t <= a.at[1] ? 1 : 0; }
  };
  let id = 0;
  const start = () => { // un solo bucle para todas las figuras visibles
    cancelAnimationFrame(id); const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = now => {
      const all = document.querySelectorAll('.fig-move'); if (!all.length) return;
      for (const s of all) { const a = ANIMS[s.dataset.anim]; let t = now % a.ms / a.ms; if (still) t = a.at ? (now % 3000 < 1500 ? 0 : (a.at[0] + a.at[1]) / 2) : now % 6000 < 3000 ? .25 : .75; draw(s, a, t); }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
  };
  return { html, run: start, keys: Object.keys(ANIMS), has: k => k in ANIMS, draw: (svg, t) => draw(svg, ANIMS[svg.dataset.anim], t), peak: k => ANIMS[k].at ? (ANIMS[k].at[0] + ANIMS[k].at[1]) / 2 : null };
})();
