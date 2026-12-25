// Catálogo inicial. Niveles 1-3: cuánto trabaja cada músculo o capacidad.
// MET orientativos, basados en los valores habituales del Compendium of Physical Activities.
const MUSCLES = {
  cuello: 'Cuello y trapecio', hombros: 'Hombros', pecho: 'Pecho', espalda: 'Espalda', biceps: 'Bíceps',
  triceps: 'Tríceps', antebrazo: 'Antebrazo y agarre', core: 'Abdomen', lumbar: 'Lumbar', gluteo: 'Glúteo',
  cuadriceps: 'Cuádriceps', isquios: 'Isquiotibiales', gemelos: 'Gemelos'
};
const CAPS = { cardio: 'Cardio', fuerza: 'Fuerza', potencia: 'Potencia', tecnica: 'Técnica', movilidad: 'Movilidad' };
const LEVELS = { suave: ['Suave', 0.8], normal: ['Normal', 1], intenso: ['Intenso', 1.2] };
const X = (id, name, type, mode, met, muscles, caps) => ({ id, name, type, mode, met, muscles, caps });
const TYPES = { calent: 'Calentamiento', mma: 'MMA', fuerza: 'Fuerza' };
const NECK = (id, name, met, caps) => X(id, name, 'calent', 'tiempo', met, { cuello: 3 }, caps);
const KNEE = (k, n) => X('trote-rod-' + k, 'Trote con rodilla ' + n, 'calent', 'tiempo', 7, { cuadriceps: 2, core: 3, gluteo: 2, gemelos: 2 }, { cardio: 3, tecnica: 3, potencia: 1 });
const ELBOW = (k, n) => X('trote-codo-' + k, 'Trote con ' + n, 'calent', 'tiempo', 7, { hombros: 3, core: 3, gemelos: 2, espalda: 1, cuadriceps: 1 }, { cardio: 3, tecnica: 3 });
const BUILTIN = [
  ELBOW('horizontal', 'codo horizontal'), ELBOW('ascendente', 'codo ascendente'), ELBOW('diagonal', 'codo diagonal'), ELBOW('descendente', 'codo descendente'), ELBOW('giratorio', 'codo giratorio'), ELBOW('frontal', 'codo frontal de ataque'), ELBOW('defensa', 'codo frontal de defensa'), ELBOW('bloqueo', 'bloqueo de codo'),
  KNEE('recta', 'recta'), KNEE('diagonal', 'diagonal'), KNEE('curva', 'curva'), KNEE('clinch', 'en clinch'), KNEE('salto', 'en salto'),
  NECK('cuello-si', 'Cuello: sí con la cabeza', 2.3, { movilidad: 3 }),
  NECK('cuello-no', 'Cuello: no con la cabeza', 2.3, { movilidad: 3 }),
  NECK('cuello-oreja', 'Cuello: oreja al hombro', 2.3, { movilidad: 3 }),
  NECK('cuello-medios', 'Cuello: medios círculos', 2.3, { movilidad: 3 }),
  NECK('cuello-circulos', 'Cuello: círculos completos', 2.3, { movilidad: 3 }),
  NECK('cuello-barbilla', 'Cuello: barbilla adelante y atrás', 2.3, { movilidad: 3 }),
  NECK('iso-giro-izq', 'Isométrico de cuello: giro a la izquierda', 2.8, { fuerza: 3 }),
  NECK('iso-giro-der', 'Isométrico de cuello: giro a la derecha', 2.8, { fuerza: 3 }),
  NECK('iso-frente', 'Isométrico de cuello: mano en la frente', 2.8, { fuerza: 3 }),
  NECK('iso-nuca', 'Isométrico de cuello: mano en la nuca', 2.8, { fuerza: 3 }),
  NECK('iso-lado-izq', 'Isométrico de cuello: lado izquierdo', 2.8, { fuerza: 3 }),
  NECK('iso-lado-der', 'Isométrico de cuello: lado derecho', 2.8, { fuerza: 3 }),
  X('molinos', 'Molinos de brazos', 'calent', 'tiempo', 2.8, { hombros: 3, espalda: 1, pecho: 1 }, { movilidad: 3 }),
  X('giros-tronco', 'Giros de cadera con brazos arriba', 'calent', 'tiempo', 2.8, { core: 3, lumbar: 1, gluteo: 1, hombros: 1 }, { movilidad: 3 }),
  X('codos-munecas', 'Codos y muñecas', 'calent', 'tiempo', 2.3, { antebrazo: 3, biceps: 1, triceps: 1 }, { movilidad: 3 }),
  X('cintura-cadera', 'Círculos de cintura y cadera', 'calent', 'tiempo', 2.8, { gluteo: 2, core: 2, lumbar: 2 }, { movilidad: 3 }),
  X('rodillas-circ', 'Círculos de rodillas', 'calent', 'tiempo', 2.3, { cuadriceps: 2, isquios: 1, gemelos: 1 }, { movilidad: 3 }),
  X('tobillos', 'Tobillos y pies', 'calent', 'tiempo', 2.3, { gemelos: 3 }, { movilidad: 3 }),
  X('trote', 'Trote ligero', 'calent', 'tiempo', 7, { gemelos: 3, cuadriceps: 2, isquios: 2, gluteo: 1 }, { cardio: 3 }),
  ...[['jab', 'jab'], ['cross', 'cross'], ['swing', 'swing'], ['gancho', 'gancho'], ['uppercut', 'uppercut'], ['reverso', 'reverso'], ['codos', 'codos variados']].map(([k, n]) =>
    X('trote-' + k, 'Trote con ' + n, 'calent', 'tiempo', 7, { hombros: 3, gemelos: 2, core: 2, cuadriceps: 1, triceps: 1 }, { cardio: 3, tecnica: 3 })),
  ...[['frontal', 'patada frontal'], ['lateral', 'patada lateral'], ['rodillas', 'rodillas variadas']].map(([k, n]) =>
    X('trote-' + k, 'Trote con ' + n, 'calent', 'tiempo', 7, { cuadriceps: 3, gluteo: 2, core: 2, gemelos: 2, isquios: 1 }, { cardio: 3, tecnica: 3, movilidad: 1 })),
  X('trote-cucharita', 'Trote con patada cucharita', 'calent', 'tiempo', 7, { cuadriceps: 2, gluteo: 2, core: 2, gemelos: 2 }, { cardio: 3, tecnica: 3 }), // patada baja a tobillo, tibia o rodilla con el canto interior del pie
  X('esquivas', 'Esquivas', 'mma', 'tiempo', 5.5, { core: 3, cuadriceps: 2, gemelos: 1, cuello: 1 }, { tecnica: 3, cardio: 2, movilidad: 1 }),
  X('u-cuerda', 'Movimientos en U con cuerda', 'mma', 'tiempo', 6, { cuadriceps: 3, gluteo: 2, core: 3 }, { tecnica: 3, cardio: 2 }),
  X('combinaciones', 'Combinaciones de puños, patadas y esquivas', 'mma', 'tiempo', 7, { hombros: 3, core: 3, gluteo: 2, cuadriceps: 2, gemelos: 1, triceps: 1 }, { tecnica: 3, cardio: 3, potencia: 1 }),
  X('paos', 'Patadas con compañero', 'mma', 'tiempo', 7.5, { gluteo: 3, cuadriceps: 2, isquios: 2, core: 3, gemelos: 2 }, { tecnica: 3, cardio: 3, potencia: 3 }),
  X('sparring-dirigido', 'Sparring dirigido', 'mma', 'tiempo', 7, { hombros: 2, core: 3, gemelos: 2, cuadriceps: 2, triceps: 1 }, { tecnica: 3, cardio: 3 }),
  X('saco', 'Saco', 'mma', 'tiempo', 5.5, { hombros: 3, core: 2, triceps: 2, espalda: 2, pecho: 1, gemelos: 1, gluteo: 1 }, { cardio: 3, potencia: 2, tecnica: 2 }),
  X('saco-patadas', 'Saco con patadas', 'mma', 'tiempo', 7, { gluteo: 3, cuadriceps: 2, isquios: 2, core: 3, gemelos: 2, hombros: 1 }, { cardio: 3, potencia: 3, tecnica: 2, movilidad: 1 }),
  X('sombra', 'Sombra', 'mma', 'tiempo', 5.5, { hombros: 3, core: 2, gemelos: 2, cuadriceps: 1, espalda: 1 }, { tecnica: 3, cardio: 2, movilidad: 1 }),
  X('manoplas', 'Manoplas', 'mma', 'tiempo', 7, { hombros: 3, core: 2, triceps: 2, espalda: 2, gemelos: 1 }, { tecnica: 3, cardio: 3, potencia: 2 }),
  X('sparring', 'Sparring de pie', 'mma', 'tiempo', 7.8, { hombros: 2, core: 3, gemelos: 2, cuadriceps: 2, triceps: 1, cuello: 1 }, { cardio: 3, tecnica: 3, potencia: 1 }),
  X('sparring-mma', 'Sparring de MMA', 'mma', 'tiempo', 10.3, { core: 3, hombros: 2, espalda: 2, cuadriceps: 2, gluteo: 2, antebrazo: 1, cuello: 1 }, { cardio: 3, tecnica: 3, fuerza: 1, potencia: 1 }),
  X('grappling', 'Grappling o rodar', 'mma', 'tiempo', 8, { espalda: 3, core: 3, antebrazo: 2, biceps: 2, gluteo: 2, cuello: 2 }, { cardio: 2, tecnica: 3, fuerza: 2, movilidad: 1 }),
  X('tecnica-suelo', 'Técnica de suelo', 'mma', 'tiempo', 5.3, { core: 3, espalda: 2, gluteo: 2, antebrazo: 2 }, { tecnica: 3, movilidad: 2 }),
  X('derribos', 'Derribos', 'mma', 'tiempo', 7, { cuadriceps: 3, gluteo: 3, espalda: 2, core: 2, lumbar: 1 }, { potencia: 3, tecnica: 3, cardio: 2 }),
  X('sprawls', 'Sprawls', 'mma', 'tiempo', 8, { cuadriceps: 2, core: 3, pecho: 2, hombros: 2, gluteo: 2 }, { cardio: 3, potencia: 2 }),
  X('clinch', 'Clinch', 'mma', 'tiempo', 7, { cuello: 3, espalda: 2, biceps: 2, hombros: 2, core: 2 }, { fuerza: 2, tecnica: 3, cardio: 2 }),
  X('ground-pound', 'Golpeo en el suelo', 'mma', 'tiempo', 7, { core: 3, hombros: 3, triceps: 2, pecho: 1, gluteo: 1 }, { potencia: 3, cardio: 2, tecnica: 1 }),
  X('comba', 'Comba', 'mma', 'tiempo', 11, { gemelos: 3, cuadriceps: 1, hombros: 1, antebrazo: 1, core: 1 }, { cardio: 3, tecnica: 1 }),
  X('carrera', 'Carrera continua', 'mma', 'tiempo', 9.8, { cuadriceps: 2, isquios: 2, gemelos: 3, gluteo: 2 }, { cardio: 3 }),
  X('movilidad', 'Movilidad y estiramientos', 'calent', 'tiempo', 2.3, { isquios: 2, gluteo: 2, espalda: 1, hombros: 1, lumbar: 1 }, { movilidad: 3 }),
  X('sentadilla', 'Sentadilla', 'fuerza', 'series', 5, { cuadriceps: 3, gluteo: 3, lumbar: 1, isquios: 1, core: 1 }, { fuerza: 3, potencia: 1 }),
  X('peso-muerto', 'Peso muerto', 'fuerza', 'series', 6, { gluteo: 3, isquios: 3, lumbar: 3, espalda: 2, antebrazo: 2, cuello: 1 }, { fuerza: 3, potencia: 1 }),
  X('press-banca', 'Press de banca', 'fuerza', 'series', 5, { pecho: 3, triceps: 2, hombros: 2 }, { fuerza: 3 }),
  X('press-militar', 'Press militar', 'fuerza', 'series', 5, { hombros: 3, triceps: 2, core: 1, cuello: 1 }, { fuerza: 3 }),
  X('dominadas', 'Dominadas', 'fuerza', 'series', 6, { espalda: 3, biceps: 2, antebrazo: 2, core: 1 }, { fuerza: 3 }),
  X('remo', 'Remo con barra', 'fuerza', 'series', 5, { espalda: 3, biceps: 2, lumbar: 1, antebrazo: 1 }, { fuerza: 3 }),
  X('hip-thrust', 'Hip thrust', 'fuerza', 'series', 4.5, { gluteo: 3, isquios: 2, cuadriceps: 1 }, { fuerza: 3, potencia: 1 }),
  X('zancadas', 'Zancadas', 'fuerza', 'series', 5, { cuadriceps: 3, gluteo: 3, isquios: 1, core: 1 }, { fuerza: 3 }),
  X('flexiones', 'Flexiones', 'fuerza', 'series', 5, { pecho: 3, triceps: 2, hombros: 1, core: 1 }, { fuerza: 3 }),
  X('remo-goma', 'Remo con goma', 'fuerza', 'series', 3.5, { espalda: 3, biceps: 2, antebrazo: 1 }, { fuerza: 3 }),
  X('press-goma', 'Press de pecho con goma', 'fuerza', 'series', 3.5, { pecho: 3, triceps: 2, hombros: 1 }, { fuerza: 3 }),
  X('face-pull-goma', 'Tirón a la cara con goma', 'fuerza', 'series', 3.5, { hombros: 2, espalda: 2, cuello: 1 }, { fuerza: 3 }),
  X('giro-goma', 'Giro de tronco con goma', 'fuerza', 'series', 3.5, { core: 3, hombros: 1, gluteo: 1 }, { fuerza: 2, potencia: 2 }),
  X('golpe-goma', 'Golpes rectos con goma', 'fuerza', 'series', 4, { hombros: 3, triceps: 2, pecho: 2, core: 2 }, { potencia: 3, fuerza: 1, tecnica: 1 }),
  X('sentadilla-goma', 'Sentadilla con goma', 'fuerza', 'series', 5, { cuadriceps: 3, gluteo: 3, core: 1 }, { fuerza: 3 }),
  X('sentadilla-salto', 'Sentadilla con salto', 'fuerza', 'series', 7, { cuadriceps: 3, gluteo: 3, gemelos: 2 }, { potencia: 3, cardio: 2, fuerza: 1 }),
  X('zancadas-manc', 'Zancadas con mancuernas', 'fuerza', 'series', 5, { cuadriceps: 3, gluteo: 3, isquios: 1, core: 1, antebrazo: 1 }, { fuerza: 3 }),
  X('press-manc', 'Press de hombro con mancuernas', 'fuerza', 'series', 3.5, { hombros: 3, triceps: 2, core: 1 }, { fuerza: 3 }),
  X('puente-gluteo', 'Puente de glúteo', 'fuerza', 'series', 3.5, { gluteo: 3, isquios: 2, lumbar: 1 }, { fuerza: 3 }),
  X('fondos', 'Fondos', 'fuerza', 'series', 5, { triceps: 3, pecho: 2, hombros: 1 }, { fuerza: 3 }),
  X('curl', 'Curl de bíceps', 'fuerza', 'series', 3.5, { biceps: 3, antebrazo: 1 }, { fuerza: 3 }),
  X('gemelo', 'Elevación de gemelos', 'fuerza', 'series', 3.5, { gemelos: 3 }, { fuerza: 3 }),
  X('cargada', 'Cargada de potencia', 'fuerza', 'series', 6, { gluteo: 3, cuadriceps: 2, isquios: 2, espalda: 2, cuello: 2, hombros: 1 }, { potencia: 3, fuerza: 2, tecnica: 1 }),
  X('kettlebell', 'Swing con kettlebell', 'fuerza', 'series', 8, { gluteo: 3, isquios: 3, lumbar: 2, core: 1, antebrazo: 1 }, { potencia: 3, cardio: 2, fuerza: 1 }),
  X('elev-piernas', 'Elevaciones de piernas', 'fuerza', 'series', 3.8, { core: 3, antebrazo: 1 }, { fuerza: 3 }),
  X('cuello-ej', 'Trabajo de cuello', 'fuerza', 'series', 3.5, { cuello: 3 }, { fuerza: 3 }),
  X('plancha', 'Plancha', 'fuerza', 'tiempo', 3.5, { core: 3, hombros: 1, lumbar: 1 }, { fuerza: 3 }),
  X('burpees', 'Burpees', 'fuerza', 'tiempo', 8, { cuadriceps: 2, pecho: 2, hombros: 2, core: 2, triceps: 1 }, { cardio: 3, potencia: 2, fuerza: 1 }),
  X('paseo-granjero', 'Paseo del granjero', 'fuerza', 'tiempo', 6, { antebrazo: 3, cuello: 2, core: 2, gluteo: 1 }, { fuerza: 3, cardio: 1 })
];
const T = (exId, sets, work, rest, level = 'normal') => ({ t: 'ex', exId, sets, work, rest, level, reps: 8, kg: 0 });
const S = (exId, sets, reps, rest, kg = 0, level = 'normal') => ({ t: 'ex', exId, sets, reps, rest, kg, level, work: 60 });
const R = (sec, name) => name ? { t: 'rest', sec, name } : { t: 'rest', sec };
const NECK_WARM = [...['si', 'no', 'oreja', 'medios', 'circulos', 'barbilla'].map(k => T('cuello-' + k, 1, 15, 0)), ...['giro-izq', 'giro-der', 'frente', 'nuca', 'lado-izq', 'lado-der'].flatMap(k => [R(5), T('iso-' + k, 1, 8, 0, 'suave')])];
const WARM = [...NECK_WARM, R(10), ...['molinos', 'giros-tronco', 'codos-munecas', 'cintura-cadera', 'rodillas-circ', 'tobillos'].map(k => T(k, 1, 35, 0)),
  R(15), T('trote', 1, 120, 0), ...['jab', 'cross', 'swing', 'gancho', 'uppercut', 'reverso', ...['horizontal', 'ascendente', 'diagonal', 'descendente', 'giratorio', 'frontal', 'defensa', 'bloqueo'].map(k => 'codo-' + k), 'frontal', 'lateral', 'cucharita', ...['recta', 'diagonal', 'curva', 'clinch', 'salto'].map(k => 'rod-' + k)].map(k => T('trote-' + k, 1, 40, 0))];
const PUSH = S('flexiones', 3, 15, 60);
const TEMPLATES = [
  { id: 'tpl-mma-solo', name: 'Día de MMA, solo', items: [...WARM, R(300, 'Ponerse las vendas'), T('sombra', 3, 180, 60), R(60), T('esquivas', 2, 120, 45), R(60), T('u-cuerda', 2, 120, 45), R(60), T('combinaciones', 3, 180, 60), R(60), T('saco', 4, 180, 60), R(120), PUSH] },
  { id: 'tpl-mma-pareja', name: 'Día de MMA, en pareja', items: [...WARM, R(300, 'Ponerse las vendas'), T('sombra', 2, 180, 60), R(60), T('esquivas', 2, 120, 45), R(60), T('manoplas', 3, 180, 60), R(60), T('paos', 3, 180, 60), R(90), T('sparring-dirigido', 3, 180, 60), R(120), PUSH] },
  { id: 'tpl-fuerza-casa', name: 'Día de fuerza en casa', items: [...WARM, R(120, 'Preparar el material'), S('sentadilla-goma', 3, 15, 60), R(60), S('remo-goma', 4, 15, 60), R(60), S('zancadas-manc', 3, 12, 60, 9), R(60), S('press-manc', 3, 12, 60, 9), R(60), S('giro-goma', 3, 12, 45), R(60), S('puente-gluteo', 3, 15, 45), R(90), PUSH, R(60), T('plancha', 3, 45, 45)] },
  { id: 'tpl-calentar', name: 'Calentamiento completo', items: WARM },
  { id: 'tpl-cuello', name: 'Calentamiento de cuello', items: NECK_WARM },
  { id: 'tpl-striking', name: 'Golpeo por asaltos', items: [T('comba', 2, 180, 60), R(60), T('sombra', 2, 180, 60), R(60), T('saco', 5, 300, 60), R(90), T('plancha', 3, 45, 30)] },
  { id: 'tpl-fuerza', name: 'Fuerza de cuerpo completo', items: [T('movilidad', 1, 300, 0), S('sentadilla', 4, 6, 120), R(120), S('press-banca', 4, 6, 120), R(120), S('dominadas', 4, 6, 120), R(90), S('elev-piernas', 3, 12, 60)] },
  { id: 'tpl-mixta', name: 'Lucha y potencia', items: [T('comba', 1, 300, 0), R(60), S('cargada', 4, 4, 120), R(120), T('derribos', 4, 180, 60), R(90), T('grappling', 3, 300, 60), R(60), S('cuello-ej', 3, 15, 45)] }
];
// Frase clave y animación (de anim.js) de cada movimiento.
const HOW = {
  'sentadilla-goma': ['Pisa la goma y sujétala a la altura de los hombros. Baja con la espalda recta y los talones en el suelo.', 'sentadilla'],
  'sentadilla-salto': ['Baja, salta y cae suave, doblando las rodillas.', 'sentSalto'],
  'zancadas-manc': ['Paso largo y baja recto, sin que la rodilla de atrás golpee el suelo. Alterna las piernas.', 'zancadaManc'],
  'zancadas': ['Paso largo y baja recto, sin que la rodilla de atrás golpee el suelo. Alterna las piernas.', 'zancada'],
  'remo-goma': ['Lleva los codos atrás, pegados al cuerpo, y junta los omóplatos.', 'remoGoma'],
  'press-goma': ['Goma sujeta por detrás. Empuja al frente y vuelve despacio.', 'pressGoma'],
  'face-pull-goma': ['Tira hacia la cara con los codos altos y vuelve despacio.', 'facePull'],
  'golpe-goma': ['Goma sujeta por detrás. Alterna golpes rectos sin perder la guardia.', 'golpeGoma'],
  'giro-goma': ['Brazos estirados y gira el tronco con control. A mitad, cambia de lado.', 'giroGoma'],
  'press-manc': ['Sube las mancuernas sin arquear la espalda y baja despacio.', 'pressManc'],
  'curl': ['Codos quietos junto al cuerpo. Sube y baja sin balancearte.', 'curl'],
  'gemelo': ['Sube a las puntas, aguanta un instante y baja despacio.', 'gemelo'],
  'puente-gluteo': ['Empuja con los talones, sube la cadera y aprieta el glúteo arriba.', 'puente'],
  'flexiones': ['Cuerpo recto de la cabeza a los pies. Baja con los codos hacia atrás.', 'flexion'],
  'plancha': ['Codos bajo los hombros, abdomen apretado y cadera alineada. Respira.', 'plancha'],
  'trote-cross': ['Estira el brazo de atrás girando la cadera y el pie de atrás. La otra mano, en la cara.', 'cross'],
  'trote-swing': ['Golpe amplio en arco, por fuera de la guardia del rival. Vuelve rápido a cubrirte.', 'swing'],
  'trote-gancho': ['Codo doblado a la altura del hombro. Gira cadera y pie de delante.', 'gancho'],
  'trote-uppercut': ['Flexiona un poco las piernas y sube el puño por el centro.', 'uppercut'],
  'trote-reverso': ['Mira por encima del hombro antes de girar y golpea con el dorso del puño.', 'reverso'],
  'trote-frontal': ['Sube la rodilla y empuja al frente con la planta del pie.', 'patFrontal'],
  'trote-lateral': ['Sube la rodilla, gira la cadera y empuja de lado con el talón.', 'patLateral'],
  'trote': ['Pasos cortos y suaves, con los hombros sueltos.', 'trote'],
  'molinos': ['Círculos grandes con los brazos estirados. A mitad, cambia de sentido.', 'molinos'],
  'giros-tronco': ['Lleva los brazos arriba, a un lado y al otro, acompañando con la cadera.', 'giros'],
  'codos-munecas': ['Codos quietos y antebrazos en círculo. Después, gira solo las muñecas.', 'codos'],
  'cintura-cadera': ['Manos en la cintura y círculos amplios. A mitad, cambia de sentido.', 'cadera'],
  'rodillas-circ': ['Pies juntos, manos en las rodillas y círculos pequeños.', 'rodillas'],
  'tobillos': ['Levanta un pie y gira el tobillo. A mitad, cambia de pie.', 'tobillos'],
  'cuello-si': ['Barbilla al pecho y luego mira arriba, despacio.', 'cabezaSi'],
  'cuello-oreja': ['Oreja hacia el hombro, sin subir el hombro.', 'oreja'],
  'cuello-medios': ['Barbilla de un hombro al otro, pasando por el pecho.', 'medios'],
  'cuello-circulos': ['Vuelta entera muy despacio. A mitad, cambia de sentido.', 'circulos'],
  'cuello-barbilla': ['Adelanta la barbilla y recógela, sin inclinar la cabeza.', 'barbilla'],
  'iso-giro-izq': ['Intenta girar a la izquierda contra la mano. La cabeza no se mueve.', 'isoGiroIzq'],
  'iso-giro-der': ['Intenta girar a la derecha contra la mano. La cabeza no se mueve.', 'isoGiroDer'],
  'iso-frente': ['Empuja la frente contra la mano. La cabeza no se mueve.', 'isoFrente'],
  'iso-nuca': ['Empuja la cabeza hacia atrás contra la mano, sin moverla.', 'isoNuca'],
  'iso-lado-izq': ['Empuja hacia el hombro izquierdo contra la mano, sin mover la cabeza.', 'isoLadoIzq'],
  'iso-lado-der': ['Empuja hacia el hombro derecho contra la mano, sin mover la cabeza.', 'isoLadoDer'],
  'trote-jab': ['Estira el brazo de delante y vuelve rápido a la guardia. La otra mano, pegada a la cara.', 'jab'],
  'cuello-no': ['Gira despacio de un hombro al otro, sin forzar.', 'cabezaNo'],
  'trote-codo-horizontal': ['Codo a la altura del hombro, paralelo al suelo. Gira la cadera y el pie de atrás.', 'codo'],
  'trote-codo-ascendente': ['Sube el codo por el centro hacia la barbilla, como un uppercut.', 'codoAsc'],
  'trote-codo-diagonal': ['Baja el codo cruzado, de fuera hacia dentro.', 'codoDiag'],
  'trote-codo-descendente': ['Levanta el codo y déjalo caer de arriba abajo.', 'codoDesc'],
  'trote-codo-giratorio': ['Mira por encima del hombro antes de girar y golpea con el codo de atrás.', 'codoGiro'],
  'trote-codo-frontal': ['Punta del codo al frente y avanza con un paso.', 'codoFrente'],
  'trote-codo-defensa': ['Punta del codo al frente, sin avanzar: el rival choca al entrar. La otra mano protege la cara.', 'codoDefensa'],
  'trote-codo-bloqueo': ['Baja el codo pegado al costado, sin bajar la mano de la cara.', 'codoBloqueo'],
  'trote-rod-recta': ['Empuja la cadera al frente y súbete a la punta del pie de apoyo.', 'rodilla'],
  'trote-rod-diagonal': ['Sube la rodilla en ángulo, hacia las costillas.', 'rodDiag'],
  'trote-rod-curva': ['Abre la cadera y entra por el lado, en arco.', 'rodCurva'],
  'trote-rod-clinch': ['Manos detrás de la cabeza del rival: tira hacia abajo mientras subes la rodilla.', 'rodClinch'],
  'trote-rod-salto': ['Impulsa con una pierna, sube la otra rodilla y cae en guardia.', 'rodSalto'],
  'trote-cucharita': ['Patada baja a tobillo, tibia o rodilla con el canto interior del pie.', 'cucharita']
};
// Mitad izquierda de cada figura; la otra mitad es su espejo.
const BODY_BASE = 'M100 46L90 48L89 62Q72 67 60 72Q44 80 41 104L36 142L24 192L18 214Q17 228 27 228Q33 222 35 210L49 166L58 126L64 150L64 184Q55 212 56 244L61 290L62 332L66 370L56 384Q56 390 66 390L80 388L82 342L87 292L97 222L100 214Z';
const ARM = 'M44 108Q54 106 59 98Q60 122 51 143L39 141Z', FORE = 'M38 146L50 148L42 180L32 202L26 196Z', DELT = 'M60 75Q46 81 44 104Q55 102 62 90Q66 80 73 72Z';
const BODY = [
  { cuello: 'M91 50L98.500 54L98.500 71L78 70Q90 65 91 50Z', hombros: DELT, pecho: 'M76 74Q67 86 64 99Q72 117 98.500 110L98.500 75Q87 71 76 74Z', biceps: ARM, antebrazo: FORE, core: 'M66 113Q80 121 98.500 115L98.500 205Q80 197 68 181Q67 150 66 113Z', cuadriceps: 'M67 190Q82 202 95 217L85 286Q74 293 64 285Q56 238 67 190Z', gemelos: 'M65 300Q74 305 84 298L79 350L75 368L69 366L66 340Z' },
  { cuello: 'M91 48L98.500 48L98.500 110Q92 88 76 71Q90 66 91 48Z', hombros: DELT, espalda: 'M75 76Q89 92 98.500 116L98.500 142L81 157Q67 140 64 100Z', triceps: ARM, antebrazo: FORE, lumbar: 'M98.500 146L82 160Q72 162 68 172L69 178L98.500 186Z', gluteo: 'M68 182Q84 186 98.500 190L98.500 222Q84 235 62 225Q59 204 68 182Z', isquios: 'M61 230Q80 240 95 227L86 286Q74 291 63 285Q57 256 61 230Z', gemelos: 'M64 296Q74 302 85 294Q87 318 79 344L77 368L69 368Q60 324 64 296Z' }
];
