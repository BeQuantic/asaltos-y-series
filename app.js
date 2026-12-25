{
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), dlg = $('#dlg');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const uid = p => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
const nf = (n, d = 0) => Number(n || 0).toLocaleString('es-ES', { maximumFractionDigits: d, useGrouping: 'always' });
const clock = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const dur = s => { const m = Math.round(s / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60 ? m % 60 + ' min' : ''); };
const parseTime = v => { const m = String(v).trim().match(/^(\d+)(?:[:.,'](\d{1,2}))?$/); return m ? (m[2] === undefined ? +m[1] * 60 : +m[1] * 60 + +m[2]) : null; };
const day = t => new Date(t).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const cap1 = s => s[0].toUpperCase() + s.slice(1);
const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

// ---------- Datos
const exercises = () => {
  const own = Store.all('exercise'), ids = new Set(own.map(e => e.id));
  return [...BUILTIN.filter(b => !ids.has(b.id)), ...own].sort((a, b) => a.name.localeCompare(b.name, 'es'));
};
const exOf = id => Store.get(id)?.kind === 'exercise' ? Store.get(id) : BUILTIN.find(b => b.id === id);
const weight = () => Store.cfg('weight', 75);
const routines = () => Store.all('routine').sort((a, b) => (b.used || b.at || 0) - (a.used || a.at || 0));
const sessions = () => Store.all('session').sort((a, b) => b.start - a.start);
const planR = r => planOf(r.items, exOf, weight());
const tallyS = ss => tally(ss.flatMap(s => s.items.map(i => ({ ex: i, kcal: i.kcal }))));

// ---------- Estado de interfaz (sobrevive a recargas)
let draft = ls.get('asaltos-draft'), exDraft = ls.get('asaltos-ex'), P = ls.get('asaltos-active'), last = null;
let range = 30, filter = { q: '', type: '' }, drawn = '';
if (P) { if (P.since) P.acc += Math.max(0, Math.min((P.seen || P.since) - P.since, 36e5)); P.since = null; }
const keepDraft = () => { ls.set('asaltos-draft', draft); ls.set('asaltos-ex', exDraft); };
window.claude?.hot?.snapshot?.(() => ({ draft, exDraft, P }));

// ---------- Piezas
const heat = p => p <= 0 ? .13 : Math.min(1, .3 + p / 20 * .7);
const bodySvg = (m, label) => `<svg class="body" viewBox="8 0 396 394" role="img" aria-label="${esc(label)}">${BODY.map((side, i) => `<g transform="translate(${i * 212} 0)">${['', 'translate(200 0) scale(-1 1)'].map(t => `<g transform="${t}"><path d="${BODY_BASE}" fill="#8b071d"/>${Object.entries(side).map(([k, d]) => `<path d="${d}" fill="#fff" fill-opacity="${heat(m[k] || 0).toFixed(2)}" data-act="muscle" data-k="${k}" data-p="${Math.round(m[k] || 0)}"><title>${MUSCLES[k]}: ${Math.round(m[k] || 0)} %</title></path>`).join('')}</g>`).join('')}<ellipse cx="100" cy="28" rx="17" ry="22" fill="#8b071d"/></g>`).join('')}</svg>`;
const bars = (o, names, n = 99) => { const e = Object.keys(names).map(k => [k, o[k] || 0]).sort((a, b) => b[1] - a[1]).slice(0, n), max = Math.max(...e.map(x => x[1]), 1); return e.map(([k, v]) => `<div class="bar"><span>${names[k]}</span><span><b style="width:${v / max * 100}%;${v ? '' : 'visibility:hidden'}"></b></span><span>${Math.round(v)} %</span></div>`).join(''); };
const mix = r => { // tramos seguidos del mismo tipo se dibujan juntos; las pausas cortas van con el tramo anterior
  const a = [];
  for (const it of r.items) {
    const ex = it.t === 'ex' && exOf(it.exId); if (it.t === 'ex' && !ex) continue;
    const s = ex && itemSecs(it, ex), sec = ex ? s.work + s.rest : it.sec, l = a.at(-1);
    if (l && (ex ? l[0] === ex.type : sec <= 15)) l[1] += sec; else a.push([ex ? ex.type : 'rest', sec]);
  }
  return `<div class="mix" aria-hidden="true">${a.map(([k, v]) => `<i class="${k}" style="flex:${v}"></i>`).join('')}</div>`;
};
const topM = m => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => MUSCLES[k].toLowerCase()).join(', ');
const describe = it => { const ex = exOf(it.exId); return ex.mode === 'series' ? `${it.sets} × ${it.reps}${it.kg ? ` con ${nf(it.kg, 1)} kg` : ''}` : `${it.sets} × ${clock(it.work)}`; };
const seg = (act, opts, val, extra = '') => `<div class="seg" role="group">${opts.map(([k, l]) => `<button data-act="${act}" data-v="${k}" ${extra} aria-pressed="${String(k) === String(val)}">${l}</button>`).join('')}</div>`;
const key = `<div class="key">${Object.entries(TYPES).map(([k, l]) => `<span><i class="tag ${k}"></i>${l}</span>`).join('')}</div>`;
const toast = (msg, label, fn) => { const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${label ? `<button id="undo">${label}</button>` : ''}`; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), label ? 7000 : 3200); if (label) $('#undo').onclick = () => { t.classList.remove('on'); fn(); }; };
const ask = (title, text, btns) => { dlg.innerHTML = `<h2>${esc(title)}</h2><p style="margin:10px 0 18px">${esc(text)}</p><div class="row wrap">${btns.map((b, i) => `<button class="${i ? '' : 'main'}" data-i="${i}">${b[0]}</button>`).join('')}</div>`; dlg.onclick = e => { const i = e.target.dataset?.i; if (i !== undefined) { dlg.close(); btns[i][1]?.(); } }; if (!dlg.open) dlg.showModal(); };

// ---------- Vistas
const activeBox = () => P ? `<div class="warn"><h3>Entreno a medias: ${esc(P.name)}</h3><div class="row wrap"><button class="main" data-act="resume">Continuar</button><button data-act="stop">Terminar</button></div></div>` : '';
const V = {
  entrenar() {
    const week = monday(Date.now()), ss = sessions().filter(s => s.start >= week), t = tallyS(ss), rs = routines();
    return `<header class="hero"><div class="in"><div class="txt"><h1>Esta semana</h1>${ss.length ? `<dl><div><dt>Entrenos</dt><dd>${ss.length}</dd></div><div><dt>Tiempo</dt><dd>${dur(ss.reduce((a, s) => a + s.secs, 0))}</dd></div><div><dt>Calorías aprox.</dt><dd>${nf(ss.reduce((a, s) => a + s.kcal, 0))}</dd></div></dl>` : '<p>Todavía sin entrenos. Cuando termines uno, aquí se iluminará lo que has trabajado.</p>'}</div><div class="fig">${bodySvg(t.muscles, 'Músculos trabajados esta semana')}</div></div></header>
    <div class="in"><section class="sec">${activeBox()}${draft ? `<div class="warn"><p><b>Tienes una rutina sin guardar:</b> ${esc(draft.name || 'Sin nombre')}</p><div class="row"><button class="main" data-act="go" data-v="editor">Seguir editando</button></div></div>` : ''}
    ${Store.get('cfg-weight') || Store.status.status === 'loading' ? '' : `<div class="warn"><label class="f">Tu peso en kg, para calcular las calorías<span class="row"><input id="w0" inputmode="decimal" placeholder="75"><button class="main" data-act="w0">Guardar</button></span></label></div>`}
    <div class="row wrap"><h2 class="grow">Mis rutinas</h2><button class="main" data-act="new">Nueva rutina</button></div>
    ${rs.length ? `<ul class="list">${rs.map(r => card(r)).join('')}</ul>` : '<p class="dim">Crea una desde cero o parte de una de estas plantillas.</p>'}</section>
    <section class="sec"><h2>Plantillas</h2><ul class="list">${TEMPLATES.map(r => card(r, true)).join('')}</ul></section></div>`;
  },
  ejercicios() {
    return `<div class="in top"><div class="row wrap"><h1 class="grow">Ejercicios</h1><button class="main" data-act="ex-new">Crear ejercicio</button></div>
    <div class="sec">${picker()}<div id="exlist">${exList('ex-edit')}</div></div></div>`;
  },
  progreso() {
    const all = sessions(), from = range ? startDay(Date.now() - (range - 1) * 864e5) : 0, ss = all.filter(s => s.start >= from), t = tallyS(ss);
    const cold = Object.keys(MUSCLES).filter(k => (t.muscles[k] || 0) < 3).map(k => MUSCLES[k].toLowerCase());
    const top = topM(t.muscles).split(', '), vol = ss.reduce((a, s) => a + volume(s), 0);
    return `<header class="hero"><div class="in"><div class="txt"><h1>${ss.length ? `Lo que más trabajas: ${esc(top.slice(0, 2).join(' y '))}` : 'Tu progreso'}</h1>${ss.length ? `<p>${cold.length ? 'Casi sin tocar: ' + esc(cold.slice(0, 4).join(', ')) + '.' : 'Todos los grupos musculares han recibido trabajo.'}</p>` : '<p>Aquí verás qué músculos y capacidades trabajas. Termina tu primer entreno para empezar.</p>'}</div><div class="fig">${bodySvg(t.muscles, 'Mapa de músculos trabajados')}</div></div></header>
    <div class="in"><section class="sec">${seg('range', [[7, '7 días'], [30, '30 días'], [90, '90 días'], [0, 'Todo']], range)}
    ${ss.length ? `<div class="fields">${[['Entrenos', ss.length], ['Tiempo', dur(ss.reduce((a, s) => a + s.secs, 0))], ['Calorías aprox.', nf(ss.reduce((a, s) => a + s.kcal, 0))], ['Kilos levantados', nf(vol)]].map(([a, b]) => `<div><div class="dim">${a}</div><div class="num" style="font-size:36px">${b}</div></div>`).join('')}</div>
    </section><section class="sec"><h2>Minutos por semana</h2>${key}${weekChart(all)}</section>
    <div class="two"><section class="sec"><h2>Por grupo muscular</h2><div>${bars(t.muscles, MUSCLES)}</div></section><section class="sec" style="align-content:start"><h2>Por capacidad</h2><div>${bars(t.caps, CAPS)}</div><p class="dim">Las calorías de cada ejercicio se reparten entre los músculos y capacidades que trabaja. Es orientativo: puedes cambiar el reparto en cada ejercicio.</p></section></div>`
    : `<p class="dim">${all.length ? 'No hay entrenos en este periodo.' : 'También puedes registrar una clase que ya hiciste desde el menú de cualquier rutina.'}</p></section>`}
    ${all.length ? `<section class="sec"><h2>Historial</h2><ul class="list">${ss.slice(0, 60).map(s => `<li><details><summary><span class="grow" style="flex:1"><b>${esc(s.name)}</b><br><span class="dim">${cap1(day(s.start))}</span></span><span style="text-align:right">${dur(s.secs)}<br><span class="dim">${nf(s.kcal)} kcal</span></span></summary>${sessItems(s)}<button data-act="del-s" data-id="${s.id}">Borrar entreno</button></details></li>`).join('')}</ul>${ss.length > 60 ? '<p class="dim">Se muestran los 60 más recientes.</p>' : ''}</section>` : ''}</div>`;
  },
  ajustes() {
    return `<div class="in top"><h1>Ajustes</h1><section class="sec"><label class="f">Tu peso (kg)<input id="weight" inputmode="decimal" value="${nf(weight(), 1)}"></label>
    <label class="f">Cuenta atrás antes de empezar<select id="prep">${[0, 5, 10, 20, 30].map(n => `<option value="${n}" ${Store.cfg('prep', 10) === n ? 'selected' : ''}>${n ? n + ' segundos' : 'Sin cuenta atrás'}</option>`).join('')}</select></label>
    <label class="sw">Sonido<input type="checkbox" id="sound" ${Store.cfg('sound', true) ? 'checked' : ''}></label><label class="sw">Voz que dice el ejercicio<input type="checkbox" id="voice" ${Store.cfg('voice', true) ? 'checked' : ''}></label><label class="sw">Vibración<input type="checkbox" id="vib" ${Store.cfg('vib', true) ? 'checked' : ''}></label>
    ${navigator.vibrate ? '' : '<p class="dim">Este dispositivo no permite que las páginas vibren.</p>'}<div><button data-act="test">Probar los avisos</button></div></section>
    <section class="sec"><h2>Tus datos</h2><p id="sync">${syncText()}</p><div class="row wrap"><button data-act="export">Guardar copia</button><button data-act="import">Recuperar copia</button><input type="file" id="file" accept=".json,application/json" hidden></div></section>
    <section class="sec"><h2>Cómo se calculan las calorías</h2><p>Intensidad del ejercicio (MET) × tu peso × horas. Suave resta un 20 % e intenso suma un 20 %. En descansos se usa 1,5 MET. En fuerza, cada repetición planificada cuenta 3 segundos, y las pausas entre series, hasta 90 segundos, van con la intensidad del ejercicio.</p><p class="dim">Es una estimación de gasto total, incluido lo que gastarías en reposo. Para mayor precisión hace falta un pulsómetro.</p></section>
    ${Store.inClaude ? '<section class="sec"><div class="row"><claude-share></claude-share><claude-comment></claude-comment></div></section>' : ''}</div>`;
  },
  editor() {
    if (!draft) { go('entrenar'); return ''; }
    return `<div class="in top"><div class="row"><h1 class="grow">${draft.id ? 'Editar rutina' : 'Nueva rutina'}</h1><button class="ghost" data-act="cancel">Cancelar</button></div>
    <div class="sec"><label class="f">Nombre<input id="rname" maxlength="60" value="${esc(draft.name)}" placeholder="Por ejemplo, Lunes de saco"></label>
    <div id="items" class="sec" style="padding:0">${draft.items.map(itemCard).join('') || '<p class="dim">Añade ejercicios de la lista e intercala los descansos.</p>'}</div>
    <div class="row wrap"><button class="main" data-act="add">Añadir ejercicio</button><button data-act="add-rest">Insertar descanso</button><button data-act="add-warm">Añadir calentamiento</button></div>
    <div id="infl">${influence()}</div></div>
    <div class="foot"><div class="row"><div class="grow num" id="tot">${totals()}</div><button data-act="save">Guardar</button><button class="main" data-act="save-go">Empezar</button></div></div></div>`;
  },
  ejercicio() {
    if (!exDraft) { go('ejercicios'); return ''; }
    const e = exDraft, lv = (o, k, l, g) => `<div class="lv"><span>${l}</span>${seg('lv', [[0, '0'], [1, '1'], [2, '2'], [3, '3']], o[k] || 0, `data-g="${g}" data-k="${k}"`)}</div>`;
    return `<div class="in top"><h1>${e.id ? 'Editar ejercicio' : 'Crear ejercicio'}</h1><div class="sec">${HOW[e.id] ? `<div class="demo">${Figure.html(HOW[e.id][1], esc(e.name))}<p>${HOW[e.id][0]}</p></div>` : ''}<label class="f">Nombre<input id="ename" maxlength="60" value="${esc(e.name)}"></label>
    ${seg('etype', Object.entries(TYPES), e.type)}${seg('emode', [['tiempo', 'Por tiempo'], ['series', 'Por repeticiones']], e.mode)}
    <label class="f"><span>Intensidad: <span id="metv">${metText(e.met)}</span></span><input type="range" id="emet" min="2" max="14" step="0.5" value="${e.met}"></label>
    <h2>Músculos</h2><p class="dim">0 nada, 1 algo, 2 bastante, 3 mucho.</p>${Object.entries(MUSCLES).map(([k, l]) => lv(e.muscles, k, l, 'muscles')).join('')}
    <h2>Capacidades</h2>${Object.entries(CAPS).map(([k, l]) => lv(e.caps, k, l, 'caps')).join('')}
    <div class="row wrap"><button class="main" data-act="ex-save">Guardar</button><button data-act="ex-cancel">Cancelar</button>${Store.get(e.id) ? `<button data-act="ex-del">${BUILTIN.some(b => b.id === e.id) ? 'Restaurar original' : 'Borrar'}</button>` : ''}</div></div></div>`;
  },
  resumen() {
    if (!last) { go('progreso'); return ''; }
    const t = tallyS([last]), v = volume(last);
    return `<header class="hero"><div class="in"><div class="txt"><h1>Entreno terminado</h1><p>${esc(last.name)}</p><dl><div><dt>Tiempo</dt><dd>${dur(last.secs)}</dd></div><div><dt>Calorías aprox.</dt><dd>${nf(last.kcal)}</dd></div>${v ? `<div><dt>Kilos levantados</dt><dd>${nf(v)}</dd></div>` : ''}</dl></div><div class="fig">${bodySvg(t.muscles, 'Músculos trabajados en este entreno')}</div></div></header>
    <div class="in"><div class="two"><section class="sec"><h2>Dónde ha influido</h2><div>${bars(t.muscles, MUSCLES, 6)}</div></section><section class="sec" style="align-content:start"><h2>Qué has hecho</h2>${sessItems(last)}</section></div><div class="sec"><div><button class="main" data-act="go" data-v="progreso">Ver mi progreso</button></div></div></div>`;
  },
  entreno() { if (!P) { go('entrenar'); return ''; } return '<div id="play"></div>'; }
};
const card = (r, tpl) => { const p = planR(r); return `<li><div class="row"><h3 class="grow">${esc(r.name)}</h3><span class="dim">${dur(p.secs)}, ${nf(p.kcal)} kcal</span></div>${mix(r)}<p class="dim">Sobre todo ${esc(topM(p.muscles)) || 'descanso'}</p><div class="row wrap"><button class="main" data-act="start" data-id="${r.id}">Empezar</button><button data-act="edit" data-id="${r.id}">${tpl ? 'Personalizar' : 'Editar'}</button><button data-act="more" data-id="${r.id}">Más</button></div></li>`; };
const sessItems = s => `<div style="padding-bottom:12px">${s.items.map(i => `<div class="row" style="padding:5px 0;align-items:baseline"><span class="tag ${i.type}"></span><span class="grow">${esc(i.name)}<br><span class="dim">${i.sets.length ? i.sets.map(x => x.reps != null ? `${nf(x.reps)}${x.kg ? ' × ' + nf(x.kg, 1) + ' kg' : ' rep.'}` : clock(x.sec)).join(', ') : 'Sin series completas'}</span></span><span>${nf(i.kcal)} kcal</span></div>`).join('')}</div>`;
const metText = m => `${nf(m, 1)} MET, ${m < 4 ? 'suave' : m < 6 ? 'moderada' : m < 9 ? 'alta' : 'muy alta'}`;
const syncText = () => { const s = Store.status; return ({ cloud: 'Guardados en tu espacio privado de Claude. Los verás en cualquier dispositivo con tu cuenta.', loading: 'Conectando con tu espacio de Claude…', local: s.localOk ? 'Guardados solo en este dispositivo. Haz una copia de vez en cuando.' : 'Este navegador no permite guardar datos: se perderán al cerrar.', error: 'No se puede conectar ahora con tu espacio de Claude. ' + (s.localOk ? 'Los cambios quedan en este dispositivo y se subirán después.' : 'No cierres la página o perderás los cambios.'), full: 'No queda espacio. Guarda una copia y borra entrenos antiguos.' })[s.status] + (s.waiting ? ` Cambios por subir: ${s.waiting}.` : ''); };
const startDay = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; };
const monday = t => { const d = new Date(startDay(t)); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return +d; };
function weekChart(all) {
  const ks = ['fuerza', 'mma', 'calent'], sum = w => ks.reduce((a, k) => a + w[k], 0), text = w => `Semana del ${lab(w.t)}: ${Object.entries(TYPES).map(([k, l]) => `${l} ${Math.round(w[k])} min`).join(', ')}`;
  const ws = []; let d = new Date(monday(Date.now()));
  for (let i = 0; i < 8; i++) { ws.unshift({ t: +d, calent: 0, mma: 0, fuerza: 0 }); d.setDate(d.getDate() - 7); }
  for (const s of all) { const w = ws.find(w => w.t === monday(s.start)); if (w) for (const i of s.items) w[i.type] += (i.work + i.rest) / 60; }
  const max = Math.max(...ws.map(sum), 1), lab = t => { const x = new Date(t); return x.getDate() + '/' + (x.getMonth() + 1); };
  return `<div><div class="cols">${ws.map(w => `<button data-act="week" data-t="${text(w)}" aria-label="${text(w)}">${sum(w) ? Math.round(sum(w)) : ''}${ks.filter(k => w[k]).map(k => `<i class="${k}" style="height:${w[k] / max * 80}%"></i>`).join('')}</button>`).join('')}</div><div class="xl">${ws.map(w => `<span>${lab(w.t)}</span>`).join('')}</div><p class="dim" style="margin-top:8px">Por ejercicio, con sus pausas. Toca una semana para ver el detalle.</p></div>`;
}
const picker = () => `<input id="q" type="search" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio" value="${esc(filter.q)}">${seg('ftype', [['', 'Todos'], ['calent', 'Calentar'], ['mma', 'MMA'], ['fuerza', 'Fuerza']], filter.type)}`;
const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const exList = act => { const l = exercises().filter(e => (!filter.type || e.type === filter.type) && plain(e.name).includes(plain(filter.q))); return l.map(e => `<button class="pick" data-act="${act}" data-id="${e.id}"><span class="tag ${e.type}"></span><span class="grow" style="flex:1">${esc(e.name)}<br><span class="dim" style="font-weight:400">${esc(topM(share(e.muscles)))}</span></span></button>`).join('') || '<p class="dim">No hay ejercicios con ese nombre.</p>'; };

// ---------- Editor
const FIELD = { sets: [1, 50, 1], reps: [1, 200, 1], kg: [0, 500, 2.5], work: [5, 7200, 15], rest: [0, 1800, 15], sec: [5, 3600, 15] };
const isTime = f => ['work', 'rest', 'sec'].includes(f);
const show = (f, v) => isTime(f) ? clock(v) : nf(v, 2).replace(/\./g, '');
const stepper = (id, f, label, v) => `<div class="step"><span>${label}</span><div><button data-act="st" data-id="${id}" data-f="${f}" data-d="-1" aria-label="Menos ${label.toLowerCase()}">−</button><input id="f-${id}-${f}" data-id="${id}" data-f="${f}" inputmode="${isTime(f) ? 'text' : 'decimal'}" aria-label="${label}" value="${show(f, v)}"><button data-act="st" data-id="${id}" data-f="${f}" data-d="1" aria-label="Más ${label.toLowerCase()}">+</button></div></div>`;
const opened = new WeakSet(); // los calentamientos se muestran plegados
document.addEventListener('toggle', e => { const it = e.target.matches?.('details.item') && draft?.items[e.target.dataset.i]; if (it) e.target.open ? opened.add(it) : opened.delete(it); }, true);
const itemCard = (it, i) => {
  const tools = `<div class="tools"><button data-act="up" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Subir">↑</button><button data-act="down" data-i="${i}" ${i < draft.items.length - 1 ? '' : 'disabled'} aria-label="Bajar">↓</button>${it.t === 'ex' ? `<button data-act="rest-after" data-i="${i}">Descanso después</button>` : ''}<button data-act="dup" data-i="${i}">Duplicar</button><button data-act="rm" data-i="${i}">Quitar</button></div>`;
  if (it.t === 'rest') return `<div class="item rest"><h3>${esc(it.name || 'Descanso')}</h3><div class="fields">${stepper(i, 'sec', 'Tiempo', it.sec)}</div>${tools}</div>`;
  const ex = exOf(it.exId); if (!ex) return `<div class="item"><p>Este ejercicio ya no existe.</p>${tools}</div>`;
  const s = ex.mode === 'series', t = itemSecs(it, ex), k = kcalOf(ex, it.level, weight(), t.work, t.rest, it.sets - 1);
  const body = `  <div class="fields">${stepper(i, 'sets', ex.type !== 'mma' ? 'Series' : 'Asaltos', it.sets)}${s ? stepper(i, 'reps', 'Repeticiones', it.reps) + stepper(i, 'kg', 'Peso (kg)', it.kg) : stepper(i, 'work', 'Tiempo', it.work)}${stepper(i, 'rest', 'Pausa entre ' + (ex.type !== 'mma' ? 'series' : 'asaltos'), it.rest)}</div>
  ${seg('level', Object.entries(LEVELS).map(([k, v]) => [k, v[0]]), it.level, `data-i="${i}"`)}${tools}`, name = `<h3 class="grow"><span class="tag ${ex.type}"></span>${esc(ex.name)}</h3>`, kc = `<span class="dim" id="k-${i}">${nf(k)} kcal</span>`;
  return ex.type === 'calent' ? `<details class="item" data-i="${i}" ${opened.has(it) ? 'open' : ''}><summary>${name}<span class="dim" id="d-${i}">${describe(it)}</span></summary><div class="sec" style="padding:0">${body}</div></details>` : `<div class="item"><div class="row">${name}${kc}</div>${body}</div>`;
};
const totals = () => { const p = planR(draft); return `${dur(p.secs)}<br>${nf(p.kcal)} kcal`; };
const influence = () => { if (!draft.items.some(i => i.t === 'ex' && exOf(i.exId))) return ''; return `<h2 style="margin:12px 0 8px">Dónde influirá</h2>${bars(planR(draft).muscles, MUSCLES, 6)}`; };
const refresh = () => { keepDraft(); $('#tot').innerHTML = totals(); $('#infl').innerHTML = influence(); draft.items.forEach((it, i) => { const d = $('#d-' + i); if (d) d.textContent = describe(it); const e = $('#k-' + i), ex = it.t === 'ex' && exOf(it.exId); if (e && ex) { const t = itemSecs(it, ex); e.textContent = nf(kcalOf(ex, it.level, weight(), t.work, t.rest, it.sets - 1)) + ' kcal'; } }); };
const reItems = () => { $('#items').innerHTML = draft.items.map(itemCard).join('') || '<p class="dim">Añade ejercicios de la lista e intercala los descansos.</p>'; refresh(); };
const defaults = ex => ex.mode === 'series' ? S(ex.id, 4, 8, 90) : ex.type === 'calent' ? T(ex.id, 1, 30, 0) : ex.type === 'mma' ? T(ex.id, 3, 300, 60) : T(ex.id, 3, 45, 30);
const setField = (o, f, v) => { const [a, b] = FIELD[f]; v = Math.min(b, Math.max(a, v)); o[f] = ['sets', 'reps'].includes(f) ? Math.round(v) : Math.round(v * 100) / 100; return o[f]; };
const readField = (f, v) => { const n = isTime(f) ? parseTime(v) : parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
const find = id => clone(Store.get(id) || TEMPLATES.find(t => t.id === id));
const saveDraft = () => {
  if (!draft.items.some(i => i.t === 'ex' && exOf(i.exId))) { toast('Añade al menos un ejercicio'); return null; }
  const r = { ...draft, id: draft.id || uid('r'), kind: 'routine', name: draft.name.trim() || 'Rutina sin nombre', at: Date.now() };
  delete r.dirty; r.items = r.items.filter(i => i.t === 'rest' || exOf(i.exId)); Store.put(r); draft = null; keepDraft(); return r;
};
const openDraft = d => { const f = () => { draft = d; keepDraft(); go('editor'); }; draft?.dirty ? ask('Tienes una rutina sin guardar', `Si sigues, perderás los cambios de «${draft.name || 'Sin nombre'}».`, [['Seguir con la que tenía', () => go('editor')], ['Descartarla', f]]) : f(); };

// ---------- Entreno
let ac = null, lock = null, lockFail = false, timer = null, beepAt = null;
const tone = (f, at, len, g = .5, type = 'square') => { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len); };
const bell = (n, at = 0) => { for (let i = 0; i < n; i++) { tone(830, at + i * .32, .9, .5, 'triangle'); tone(1245, at + i * .32, .6, .3, 'sine'); } };
const cue = k => {
  if (Store.cfg('sound', true)) ({ work: () => bell(1), rest: () => bell(2), end: () => bell(3), tick: () => tone(880, 0, .12, .25), ten: () => { tone(300, 0, .06); tone(300, .14, .06); } })[k]();
  if (Store.cfg('vib', true)) navigator.vibrate?.({ work: 400, rest: [200, 120, 200], end: [300, 150, 300, 150, 300], tick: 60, ten: [80, 80, 80] }[k]);
};
const say = () => { // voz del propio móvil: dice qué toca sin mirar la pantalla
  if (!P || !Store.cfg('voice', true) || !window.speechSynthesis) return;
  const s = P.steps[P.i], n = P.steps.slice(P.i + 1).find(x => x.k === 'work'), own = s.k === 'rest' && P.items[s.i].name, t = s.k === 'work' ? (s.n === 1 ? stepName(s) : '') : n && (n.n === 1 || s.k === 'prep') ? (s.k === 'prep' ? 'Prepárate. ' : (own ? own + '. ' : '') + 'Después: ') + stepName(n) : '';
  try { speechSynthesis.cancel(); if (t) { const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; speechSynthesis.speak(u); } } catch {}
};
const audio = () => { try { ac ||= new (window.AudioContext || webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch {} };
const awake = async () => { if (!P?.since || document.hidden || lock) return; try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => lock = null); lockFail = false; if (!P?.since) letSleep(); } catch { lockFail = true; } const n = $('#lock'); if (n) n.hidden = !lockFail; };
const letSleep = () => { lock?.release().catch(() => {}); lock = null; };
const keepP = () => { if (P) P.seen = Date.now(); ls.set('asaltos-active', P); };
const el = () => P.acc + (P.since ? Math.max(0, Date.now() - P.since) : 0);
const begin = r => {
  const f = () => {
    const items = r.items.filter(i => i.t === 'rest' || exOf(i.exId)), exs = {};
    for (const i of items) if (i.t === 'ex') exs[i.exId] = clone(exOf(i.exId));
    P = { name: r.name, rid: r.kind ? r.id : null, items: clone(items), exs, steps: stepsOf(items, exOf, Store.cfg('prep', 10)), i: 0, acc: 0, since: Date.now(), done: {}, bw: weight(), start: Date.now() };
    audio(); keepP(); go('entreno'); if (P.steps[0].k !== 'prep') cue('work'); say();
  };
  P ? ask('Ya tienes un entreno a medias', `«${P.name}» sigue abierto.`, [['Continuar ese', resume], ['Descartarlo y empezar', f]]) : f();
};
const resume = () => { audio(); P.since = Date.now(); keepP(); if (cur() === 'entreno') drawPlay(); else go('entreno'); };
const pause = () => { window.speechSynthesis?.cancel(); P.acc = el(); P.since = null; letSleep(); keepP(); };
const record = (extra = {}) => { const s = P.steps[P.i]; let sec = el() / 1000; if (s.dur != null) sec = Math.min(sec, s.dur); else sec = Math.min(sec, 600); P.done[P.i] = { sec, ...(s.dur == null ? { reps: s.reps, kg: s.kg } : {}), ...extra }; };
const next = (over = 0, quiet) => {
  const run = !!P.since; P.i++; P.acc = over; P.since = run ? Date.now() : null; beepAt = null;
  if (P.i >= P.steps.length) { finish(); return false; }
  if (!quiet) { cue(P.steps[P.i].k === 'rest' ? 'rest' : 'work'); say(); }
  keepP(); return true;
};
const finish = () => {
  const s = sessionOf({ id: uid('s'), name: P.name, items: P.items, steps: P.steps, done: P.done, exs: P.exs, bw: P.bw, start: P.start, end: Date.now() });
  const r = P.rid && Store.get(P.rid); P = null; letSleep(); ls.set('asaltos-active', null);
  if (!s.items.length) { toast('No se ha guardado: no llegaste a entrenar'); go('entrenar'); return; }
  if (r) Store.put({ ...r, used: Date.now() });
  Store.put(s); last = s; cue('end'); go('resumen');
};
const stop = () => {
  const was = !!P.since; pause(); if (cur() === 'entreno') drawPlay();
  ask('¿Terminar el entreno?', 'Puedes guardar lo que has hecho hasta ahora.', [['Guardar y terminar', () => { record({ skipped: P.steps[P.i].dur == null }); finish(); }], ['Seguir entrenando', () => was || cur() !== 'entreno' ? resume() : 0], ['Descartar', () => { P = null; ls.set('asaltos-active', null); go('entrenar'); render(); }]]);
};
const stepName = s => s.k === 'prep' ? 'Prepárate' : s.k === 'rest' ? P.items[s.i].name || 'Descanso' : P.exs[P.items[s.i].exId].name;
const nextWork = () => { const s = P.steps.slice(P.i + 1).find(x => x.k === 'work'); if (!s) return 'Es lo último'; const it = P.items[s.i]; if (P.steps[P.i].i === s.i && s.n > 1) return `Después: ${P.exs[it.exId].type === 'mma' ? 'asalto' : 'serie'} ${s.n} de ${it.sets}`; return `Después: ${stepName(s)}${it.sets > 1 ? `, ${s.n} de ${it.sets}` : ''}`; };
function drawPlay() {
  const box = $('#play'); if (!box || !P) return;
  const s = P.steps[P.i], it = P.items[s.i], ex = s.k === 'work' ? P.exs[it.exId] : null, reps = s.dur == null;
  box.className = (ex ? ex.type : 'rest') + (reps ? ' reps' : ''); const how = ex && HOW[ex.id];
  const lbl = ex && ex.type !== 'mma' ? 'Serie' : 'Asalto';
  box.innerHTML = `<div class="row"><button data-act="stop">Terminar</button><span class="grow">${esc(P.name)}</span><span id="kc" style="min-width:78px;text-align:right"></span></div><div class="prog"><i id="pr"></i></div>
  <div class="mid"><h1>${esc(stepName(s))}</h1><div class="big">${ex && it.sets > 1 ? `${lbl} ${s.n} de ${it.sets}` : ''}</div>${reps ? `<div class="fields">${stepper('p', 'reps', 'Repeticiones', s.reps)}${stepper('p', 'kg', 'Peso (kg)', s.kg)}</div>` : ''}
  ${how && Figure.has(how[1]) ? Figure.html(how[1], stepName(s)) : ''}<div class="clock num ${reps ? 's' : how && how[1] ? 'm' : ''}" id="ck" role="timer"></div>${s.k === 'rest' ? '<button data-act="plus">+15 segundos</button>' : ''}${how ? `<p class="how">${how[0]}</p>` : ''}<div class="big">${esc(nextWork())}</div>${ex ? '' : `<p id="lock" ${lockFail ? '' : 'hidden'}>No se puede mantener la pantalla encendida: alarga el bloqueo automático de tu móvil.</p>`}</div>
  <div class="ctl"><button data-act="prev" ${P.i ? '' : 'disabled'}>Anterior</button>${reps ? `<button class="main" data-act="set-done">Serie hecha</button>` : `<button class="main" data-act="pp">${P.since ? 'Pausa' : 'Seguir'}</button>`}<button data-act="skip">Saltar</button></div>${reps ? `<button data-act="pp" style="margin:10px auto 0">${P.since ? 'Pausa' : 'Seguir'}</button>` : ''}`;
  Figure.run(); tick();
}
function tick() {
  if (!P) return;
  const from = P.i;
  while (P?.since) { // con el móvil dormido pueden haber pasado varios tramos
    const s = P.steps[P.i], over = s.dur == null ? -1 : el() - s.dur * 1000;
    if (over < 0) break;
    P.done[P.i] = { sec: s.dur }; if (!next(over, over > 1500)) return;
  }
  if (P.i !== from) { drawPlay(); return; }
  const s = P.steps[P.i], e = el() / 1000, left = s.dur == null ? e : Math.ceil(s.dur - e), ck = $('#ck'); if (!ck) return;
  const tx = clock(s.dur == null ? Math.floor(e) : left); if (ck.textContent !== tx) ck.textContent = tx;
  if (P.since && s.dur != null && beepAt !== left) { beepAt = left; if (left <= 3 && left > 0) cue('tick'); else if (left === 10 && s.k === 'work' && s.dur >= 60) cue('ten'); if (left % 5 === 0) keepP(); }
  const w = x => x.dur ?? x.reps * SEC_PER_REP, tot = P.steps.reduce((a, x) => a + w(x), 0), did = P.steps.slice(0, P.i).reduce((a, x) => a + w(x), 0) + Math.min(e, w(s));
  $('#pr').style.width = did / tot * 100 + '%';
  const done = { ...P.done, [P.i]: { sec: s.dur == null ? Math.min(e, 600) : Math.min(e, s.dur) } };
  $('#kc').textContent = sessionOf({ items: P.items, steps: P.steps, done, exs: P.exs, bw: P.bw }).kcal + ' kcal';
}

// ---------- Acciones
const A = {
  go: d => go(d.v),
  muscle: d => toast(`${MUSCLES[d.k]}: ${d.p} % del trabajo`), week: d => toast(d.t),
  w0() { const n = readField('kg', $('#w0').value); if (!(n >= 30 && n <= 250)) return toast('Escribe un peso entre 30 y 250 kg'); Store.setCfg('weight', n); render(); },
  new: () => openDraft({ name: '', items: [], dirty: false }),
  edit(d) { const r = find(d.id); if (!r.kind) delete r.id; openDraft(r); },
  start(d) { begin(find(d.id)); },
  more(d) {
    const r = find(d.id), own = !!r.kind;
    dlg.innerHTML = `<h2>${esc(r.name)}</h2><div style="margin:10px 0 18px">${r.items.map(i => i.t === 'rest' ? `<div class="dim">${esc(i.name || 'Descanso')}, ${clock(i.sec)}</div>` : exOf(i.exId) ? `<div>${esc(exOf(i.exId).name)}, ${describe(i)}</div>` : '').join('')}</div>
    <label class="f">Registrar como ya hecha el<span class="row"><input type="date" id="ldate" value="${localDate(Date.now())}" max="${localDate(Date.now())}"><button class="main" id="lgo">Registrar</button></span></label><div class="row wrap" style="margin-top:18px">${own ? '<button id="ldup">Duplicar</button><button id="ldel">Borrar</button>' : ''}<button id="lx">Cerrar</button></div>`;
    dlg.onclick = null; dlg.showModal();
    $('#lx').onclick = () => dlg.close();
    $('#lgo').onclick = () => {
      const v = $('#ldate').value; if (!v) return; const today = v === localDate(Date.now()), t = today ? Date.now() : +new Date(v + 'T12:00'); if (t > Date.now() + 1000) return toast('Elige una fecha que ya haya pasado');
      const items = r.items.filter(i => i.t === 'rest' || exOf(i.exId)), steps = stepsOf(items, exOf, 0), done = {}, exs = {};
      steps.forEach((s, n) => done[n] = { sec: s.dur ?? s.reps * SEC_PER_REP, reps: s.reps, kg: s.kg }); items.forEach(i => { if (i.t === 'ex') exs[i.exId] = clone(exOf(i.exId)); });
      const s = sessionOf({ id: uid('s'), name: r.name, items, steps, done, exs, bw: weight(), start: t, end: t }); Store.put(s); dlg.close(); render(); toast('Entreno registrado', 'Deshacer', () => { Store.del(s.id); render(); });
    };
    if (own) { $('#ldup').onclick = () => { Store.put({ ...r, id: uid('r'), name: r.name + ' (copia)', at: Date.now(), used: 0 }); dlg.close(); render(); }; $('#ldel').onclick = () => { Store.del(r.id); dlg.close(); render(); toast('Rutina borrada', 'Deshacer', () => { Store.put(r); render(); }); }; }
  },
  'del-s'(d) { const s = clone(Store.get(d.id)); Store.del(d.id); render(); toast('Entreno borrado', 'Deshacer', () => { Store.put(s); render(); }); },
  range(d) { range = +d.v; render(); },
  // editor
  add() { dlg.innerHTML = `<div class="stick"><div class="row"><h2 class="grow">Añadir ejercicio</h2><button id="lx">Listo</button></div>${picker()}</div><div id="exlist">${exList('pick')}</div>`; dlg.onclick = null; dlg.showModal(); $('#lx').onclick = () => dlg.close(); },
  pick(d) { draft.items.push(defaults(exOf(d.id))); draft.dirty = true; reItems(); toast2(d); },
  'add-warm'() {
    const l = [...routines(), ...TEMPLATES].filter(r => r.id !== draft.id && r.items.some(i => i.t === 'ex') && r.items.every(i => i.t === 'rest' || exOf(i.exId)?.type === 'calent'));
    dlg.innerHTML = `<h2>Añadir calentamiento</h2><p class="dim" style="margin:8px 0 14px">Se pondrá al principio de la rutina. Aquí salen también las rutinas tuyas que solo tengan ejercicios de calentamiento.</p>${l.map(r => `<button class="pick" data-w="${r.id}"><span style="flex:1">${esc(r.name)}</span><span class="dim">${dur(planR(r).secs)}</span></button>`).join('')}<button id="lx" style="margin-top:14px">Cerrar</button>`;
    dlg.onclick = e => { const b = e.target.closest('[data-w]'); if (e.target.id === 'lx') dlg.close(); if (!b) return; draft.items.unshift(...find(b.dataset.w).items, ...(draft.items.length ? [R(60)] : [])); draft.dirty = true; dlg.close(); reItems(); toast('Calentamiento añadido al principio'); }; dlg.showModal();
  },
  'add-rest'() { draft.items.push(R(60)); draft.dirty = true; reItems(); },
  'rest-after'(d) { draft.items.splice(+d.i + 1, 0, R(60)); draft.dirty = true; reItems(); },
  dup(d) { draft.items.splice(+d.i + 1, 0, clone(draft.items[d.i])); draft.dirty = true; reItems(); },
  rm(d) { const i = +d.i, [x] = draft.items.splice(i, 1), dr = draft; draft.dirty = true; reItems(); toast('Quitado', 'Deshacer', () => { if (draft === dr) { draft.items.splice(i, 0, x); if (cur() === 'editor') reItems(); else keepDraft(); } }); },
  up(d) { move(+d.i, -1); }, down(d) { move(+d.i, 1); },
  level(d) { draft.items[d.i].level = d.v; draft.dirty = true; press(d); refresh(); },
  st(d) { const o = d.id === 'p' ? P.steps[P.i] : draft.items[d.id], [, , s] = FIELD[d.f]; const v = setField(o, d.f, o[d.f] + s * d.d); $(`#f-${d.id}-${d.f}`).value = show(d.f, v); d.id === 'p' ? spread(d.f) : (draft.dirty = true, refresh()); },
  save() { if (saveDraft()) { go('entrenar'); toast('Rutina guardada'); } },
  'save-go'() { audio(); const r = saveDraft(); if (r) { if (P) { go('entrenar'); } begin(r); } },
  cancel() { const f = () => { draft = null; keepDraft(); go('entrenar'); }; draft.dirty ? ask('¿Descartar los cambios?', 'La rutina quedará como estaba.', [['Seguir editando'], ['Descartar', f]]) : f(); },
  // ejercicios
  ftype(d) { filter.type = d.v; press(d); $('#exlist').innerHTML = exList(dlg.open ? 'pick' : 'ex-edit'); },
  'ex-new'() { exDraft = { name: '', type: 'mma', mode: 'tiempo', met: 6, muscles: {}, caps: {} }; keepDraft(); go('ejercicio'); },
  'ex-edit'(d) { exDraft = clone(exOf(d.id)); keepDraft(); go('ejercicio'); },
  etype(d) { exDraft.type = d.v; press(d); keepDraft(); }, emode(d) { exDraft.mode = d.v; press(d); keepDraft(); },
  lv(d) { const o = exDraft[d.g]; +d.v ? o[d.k] = +d.v : delete o[d.k]; press(d); keepDraft(); },
  'ex-save'() { if (!exDraft.name.trim()) { toast('Ponle un nombre'); $('#ename').focus(); return; } if (!Object.keys(exDraft.muscles).length) return toast('Marca al menos un músculo'); Store.put({ ...exDraft, id: exDraft.id || uid('e'), kind: 'exercise', name: exDraft.name.trim() }); exDraft = null; keepDraft(); go('ejercicios'); toast('Ejercicio guardado'); },
  'ex-cancel'() { exDraft = null; keepDraft(); go('ejercicios'); },
  'ex-del'() {
    const e = clone(Store.get(exDraft.id)), built = BUILTIN.some(b => b.id === e.id), n = Store.all('routine').filter(r => r.items.some(i => i.exId === e.id)).length;
    if (!built && n) return toast(`Está en ${n} ${n > 1 ? 'rutinas' : 'rutina'}. Quítalo de ahí antes de borrarlo`);
    Store.del(e.id); exDraft = null; keepDraft(); go('ejercicios'); toast(built ? 'Ejercicio restaurado' : 'Ejercicio borrado', 'Deshacer', () => { Store.put(e); render(); });
  },
  // entreno
  resume, stop, pp() { P.since ? (pause(), drawPlay()) : resume(); awake(); },
  skip() { const s = P.steps[P.i]; record({ skipped: true }); if (s.k === 'prep') delete P.done[P.i]; if (next()) drawPlay(); },
  prev() { delete P.done[P.i]; P.i--; delete P.done[P.i]; P.acc = 0; if (P.since) P.since = Date.now(); beepAt = null; keepP(); drawPlay(); },
  'set-done'() { record(); if (!P.since) P.since = Date.now(); if (next()) { awake(); drawPlay(); } },
  plus() { P.steps[P.i].dur += 15; beepAt = null; keepP(); tick(); },
  // ajustes
  test() { audio(); cue('rest'); },
  async export() {
    const name = `asaltos-y-series-${localDate(Date.now())}.json`, data = JSON.stringify({ app: 'asaltos-y-series', v: 1, docs: Store.dump() }, null, 1);
    if (!Store.inClaude) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); return; }
    const dl = await claude.use('downloads'); if (!dl) return toast('Aquí no se pueden guardar archivos');
    try { await dl.save({ filename: name, data }); } catch { toast('No se ha guardado la copia'); }
  },
  import: () => $('#file').click()
};
const toast2 = d => { const b = $(`#exlist [data-id="${CSS.escape(d.id)}"] .dim`); if (b) b.textContent = `Añadido (${draft.items.filter(i => i.exId === d.id).length} en la rutina)`; };
const spread = f => { const s = P.steps[P.i]; for (const x of P.steps.slice(P.i + 1)) if (x.k === 'work' && x.i === s.i) x[f] = s[f]; keepP(); }; // las series siguientes heredan el cambio
const move = (i, d) => { const a = draft.items; [a[i], a[i + d]] = [a[i + d], a[i]]; draft.dirty = true; reItems(); ($(`[data-act=${d < 0 ? 'up' : 'down'}][data-i="${i + d}"]:enabled`) || $(`[data-act=up][data-i="${i + d}"]`))?.focus(); };
let clicked = null; const press = () => { for (const b of clicked.parentNode.children) b.setAttribute('aria-pressed', b === clicked); };
const localDate = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; clicked = b; A[b.dataset.act](b.dataset); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { filter.q = t.value; $('#exlist').innerHTML = exList(dlg.open ? 'pick' : 'ex-edit'); }
  else if (t.id === 'rname') { draft.name = t.value; draft.dirty = true; keepDraft(); }
  else if (t.id === 'ename') { exDraft.name = t.value; keepDraft(); }
  else if (t.id === 'emet') { exDraft.met = +t.value; $('#metv').textContent = metText(exDraft.met); keepDraft(); }
  else if (t.dataset.f) { const n = readField(t.dataset.f, t.value); if (n == null) return; const p = t.dataset.id === 'p'; setField(p ? P.steps[P.i] : draft.items[t.dataset.id], t.dataset.f, n); p ? spread(t.dataset.f) : (draft.dirty = true, refresh()); }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.f) t.value = show(t.dataset.f, (t.dataset.id === 'p' ? P.steps[P.i] : draft.items[t.dataset.id])[t.dataset.f]);
  else if (t.id === 'weight') { const n = readField('kg', t.value); if (n >= 30 && n <= 250) { Store.setCfg('weight', n); toast('Peso guardado'); } else { toast('Escribe un peso entre 30 y 250 kg'); t.value = nf(weight(), 1); } }
  else if (t.id === 'prep') Store.setCfg('prep', +t.value);
  else if (['sound', 'voice', 'vib'].includes(t.id)) Store.setCfg(t.id, t.checked);
  else if (t.id === 'file' && t.files[0]) {
    try {
      const j = JSON.parse(await t.files[0].text()); if (j.app !== 'asaltos-y-series') throw 0;
      const good = j.docs.filter(validDoc); if (!good.length) throw 0;
      ask('¿Recuperar esta copia?', `Se añadirán ${good.length} elementos. Los que ya existan se sustituirán por los de la copia.`, [['Recuperar', () => { good.forEach(d => Store.put(d)); render(); toast('Copia recuperada'); }], ['Cancelar']]);
    } catch { toast('Este archivo no es una copia válida'); } t.value = '';
  }
});
const num = Number.isFinite, lvOk = (o, n) => o && typeof o === 'object' && Object.entries(o).every(([k, v]) => k in n && num(v)), exOk = e => typeof e.name === 'string' && e.type in TYPES && ['tiempo', 'series'].includes(e.mode) && lvOk(e.muscles, MUSCLES) && lvOk(e.caps, CAPS);
const validDoc = d => d && /^[\w-]{1,80}$/.test(d.id) && (
  d.kind === 'cfg' ? { 'cfg-weight': 'number', 'cfg-prep': 'number', 'cfg-sound': 'boolean', 'cfg-vib': 'boolean', 'cfg-voice': 'boolean' }[d.id] === typeof d.v :
  d.kind === 'exercise' ? exOk(d) && num(d.met) :
  d.kind === 'routine' ? typeof d.name === 'string' && Array.isArray(d.items) && d.items.every(i => i.t === 'rest' ? num(i.sec) && ['undefined', 'string'].includes(typeof i.name) : i.t === 'ex' && /^[\w-]+$/.test(i.exId) && ['sets', 'reps', 'work', 'rest', 'kg'].every(k => num(i[k]))) :
  d.kind === 'session' && typeof d.name === 'string' && num(d.start) && num(d.secs) && num(d.kcal) && Array.isArray(d.items) && d.items.every(i => exOk(i) && num(i.kcal) && num(i.work) && num(i.rest) && Array.isArray(i.sets) && i.sets.every(x => x && (num(x.sec) || num(x.reps)))));

// ---------- Navegación
const TABS = [['entrenar', 'Entrenar', 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12'], ['ejercicios', 'Ejercicios', 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01'], ['progreso', 'Progreso', 'M4 20V11M10 20V4M16 20v-7M21 20H3'], ['ajustes', 'Ajustes', 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4v6M8 14v6']];
const cur = () => { const h = location.hash.slice(1); return V[h] ? h : 'entrenar'; };
const go = v => { if (location.hash.slice(1) === v) render(); else location.hash = v; };
function render() {
  const v = cur(), y = v === drawn ? scrollY : 0;
  if (v !== 'entreno' && P?.since) pause();
  const h = V[v](); if (cur() !== v) return;
  app.innerHTML = h; drawn = v;
  const tab = { editor: 'entrenar', resumen: 'entrenar', ejercicio: 'ejercicios' }[v] || v;
  $('#tabs').hidden = v === 'entreno'; $('#tabs').style.display = v === 'entreno' ? 'none' : '';
  $('#tabs').innerHTML = TABS.map(([k, l, d]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${l}</a>`).join('');
  scrollTo(0, y); clearInterval(timer); Figure.run();
  if (v === 'entreno') { drawPlay(); timer = setInterval(tick, 200); awake(); }
}
addEventListener('hashchange', () => { if (dlg.open) dlg.close(); render(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) keepP(); else if (cur() === 'entreno') { ac?.resume?.().catch(() => {}); tick(); awake(); } });
Store.onChange = why => {
  const s = $('#sync'); if (s) s.textContent = syncText();
  const typing = app.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName);
  if (!dlg.open && !typing && ['entrenar', 'ejercicios', 'progreso', 'ajustes'].includes(cur()) && !$('details[open]')) render();
};
const boot = d => { if (d?.draft) draft = d.draft; if (d?.exDraft) exDraft = d.exDraft; if (d?.P && !P) P = { ...d.P, since: null }; render(); Store.connect(); };
const hot = window.claude?.hot; hot?.ready ? hot.ready(boot) : boot(hot?.data);
if ('serviceWorker' in navigator && !Store.inClaude && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
