// Cálculos puros: duración, calorías y reparto del trabajo.
const REST_MET = 1.5, SEC_PER_REP = 3, REST_IN_MET = 90;
const itemSecs = (it, ex) => {
  const work = ex.mode === 'series' ? it.sets * it.reps * SEC_PER_REP : it.sets * it.work;
  return { work, rest: Math.max(0, it.sets - 1) * it.rest };
};
// En las pesas el MET ya describe series con pausas cortas: cuentan hasta 90 s por pausa.
const kcalOf = (ex, level, bw, work, rest, pauses) => {
  const inMet = ex.mode === 'series' ? Math.min(rest, pauses * REST_IN_MET) : 0;
  return bw / 3600 * (ex.met * (LEVELS[level] || LEVELS.normal)[1] * (work + inMet) + REST_MET * (rest - inMet));
};
const share = lv => { const t = Object.values(lv || {}).reduce((a, b) => a + b, 0) || 1; return Object.fromEntries(Object.entries(lv || {}).map(([k, v]) => [k, v / t])); };
const tally = parts => { // parts: [{ex, kcal}]
  const m = {}, c = {}; let total = 0;
  for (const { ex, kcal } of parts) {
    total += kcal;
    for (const [k, v] of Object.entries(share(ex.muscles))) m[k] = (m[k] || 0) + v * kcal;
    for (const [k, v] of Object.entries(share(ex.caps))) c[k] = (c[k] || 0) + v * kcal;
  }
  const pct = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, total ? v / total * 100 : 0]));
  return { muscles: pct(m), caps: pct(c), total };
};
const planOf = (items, exOf, bw) => {
  let secs = 0, kcal = 0; const parts = [];
  for (const it of items) {
    if (it.t === 'rest') { secs += it.sec; kcal += bw / 3600 * REST_MET * it.sec; continue; }
    const ex = exOf(it.exId); if (!ex) continue;
    const s = itemSecs(it, ex), k = kcalOf(ex, it.level, bw, s.work, s.rest, it.sets - 1);
    secs += s.work + s.rest; kcal += k; parts.push({ ex, kcal: k });
  }
  return { secs, kcal, ...tally(parts) };
};
const stepsOf = (items, exOf, prep) => {
  const out = prep ? [{ k: 'prep', dur: prep }] : [];
  items.forEach((it, i) => {
    if (it.t === 'rest') { if (it.sec > 0) out.push({ k: 'rest', i, dur: it.sec, own: true }); return; }
    const ex = exOf(it.exId); if (!ex) return;
    for (let n = 1; n <= it.sets; n++) {
      out.push(ex.mode === 'series' ? { k: 'work', i, n, dur: null, reps: it.reps, kg: it.kg } : { k: 'work', i, n, dur: it.work });
      if (n < it.sets && it.rest > 0) out.push({ k: 'rest', i, n, dur: it.rest });
    }
  });
  return out;
};
// done: {índicePaso: {sec, reps?, kg?, skipped?}} -> sesión guardable
const sessionOf = ({ id, name, items, steps, done, exs, bw, start, end }) => {
  let secs = 0, kcal = 0; const by = {};
  steps.forEach((s, n) => {
    const d = done[n]; if (!d || s.k === 'prep') return;
    secs += d.sec;
    if (s.k === 'rest' && s.own) { kcal += bw / 3600 * REST_MET * d.sec; return; }
    const b = by[s.i] ||= { work: 0, rest: 0, pauses: 0, sets: [] };
    if (s.k === 'rest') { b.rest += d.sec; b.pauses++; }
    else { b.work += d.sec; if (!d.skipped) b.sets.push(s.dur == null ? { reps: d.reps, kg: d.kg } : { sec: Math.round(d.sec) }); }
  });
  const list = Object.entries(by).filter(([, b]) => b.work >= 1).map(([i, b]) => {
    const it = items[i], ex = exs[it.exId], k = kcalOf(ex, it.level, bw, b.work, b.rest, b.pauses);
    kcal += k;
    return { exId: ex.id, name: ex.name, type: ex.type, mode: ex.mode, level: it.level, muscles: ex.muscles, caps: ex.caps, work: Math.round(b.work), rest: Math.round(b.rest), sets: b.sets, kcal: Math.round(k * 10) / 10 };
  });
  return { id, kind: 'session', name, start, end, bw, secs: Math.round(secs), kcal: Math.round(kcal), items: list };
};
const volume = s => s.items.reduce((a, i) => a + i.sets.reduce((b, x) => b + (x.reps || 0) * (x.kg || 0), 0), 0);
if (typeof module !== 'undefined') module.exports = { planOf, stepsOf, sessionOf, kcalOf, tally, volume };
