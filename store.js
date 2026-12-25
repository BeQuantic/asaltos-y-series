// Guarda cada cosa como un documento {id, kind, ...}. En el móvil: localStorage.
// Si la página se abre en Claude, además se sincroniza con el espacio privado de quien la usa.
const Store = (() => {
  const KEY = 'asaltos-v1';
  let docs = new Map(), pending = {}, uid = null, col = null, synced = false, busy = false, status = window.claude?.use ? 'loading' : 'local', onChange = () => {};
  const inClaude = !!window.claude?.use;
  let localOk = true;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    docs = new Map(Object.entries(s.docs || {})); pending = s.pending || {}; uid = s.uid || null;
  } catch { localOk = false; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ docs: Object.fromEntries(docs), pending, uid })); localOk = true; } catch { localOk = false; } };
  const mark = (id, op) => { if (inClaude) pending[id] = op; keep(); flush(); };
  async function flush() {
    if (!col || !synced || busy) return;
    busy = true;
    for (const id of Object.keys(pending)) {
      const op = pending[id], d = docs.get(id);
      try {
        if (op === 'del') await col.doc(id).delete(); else if (d) await col.doc(id).set(d);
        if (pending[id] === op && docs.get(id) === d) delete pending[id];
        status = 'cloud';
      } catch (e) {
        status = e?.code === 'quota_exceeded' ? 'full' : 'error';
        if (!['quota_exceeded', 'invalid_argument', 'revoked'].includes(e?.code)) setTimeout(flush, 20000);
        busy = false; keep(); onChange('status'); return;
      }
    }
    busy = false; keep(); onChange('status');
    if (Object.keys(pending).length) flush();
  }
  async function connect() {
    if (!inClaude) { navigator.storage?.persist?.().catch(() => {}); return; }
    status = 'loading';
    const slow = setTimeout(() => { if (!synced) { status = 'error'; onChange('status'); } }, 10000);
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      const id = db && user ? await user.id() : null;
      if (!id) { clearTimeout(slow); status = 'local'; onChange('status'); return; }
      if (uid && uid !== id) { docs = new Map(); pending = {}; }
      uid = id; col = db.collection('data/users/' + id);
      col.onSnapshot(snap => {
        if (snap.metadata.fromCache) return;
        clearTimeout(slow);
        const next = new Map(snap.docs.map(d => [d.id, { ...d.data(), id: d.id }]));
        for (const [k, op] of Object.entries(pending)) op === 'del' ? next.delete(k) : docs.has(k) && next.set(k, docs.get(k));
        docs = next; synced = true; if (status !== 'full') status = 'cloud';
        keep(); onChange('data'); flush();
      }, () => { clearTimeout(slow); col = null; status = 'error'; onChange('status'); });
    } catch { clearTimeout(slow); status = 'error'; onChange('status'); }
  }
  addEventListener('online', () => flush());
  return {
    connect, inClaude,
    set onChange(f) { onChange = f; },
    get status() { return { status, waiting: Object.keys(pending).length, localOk }; },
    all: kind => [...docs.values()].filter(d => d.kind === kind),
    get: id => docs.get(id),
    put(d) { docs.set(d.id, d); mark(d.id, 'set'); return d; },
    del(id) { docs.delete(id); mark(id, 'del'); },
    cfg: (k, def) => docs.get('cfg-' + k)?.v ?? def,
    setCfg(k, v) { this.put({ id: 'cfg-' + k, kind: 'cfg', v }); },
    dump: () => [...docs.values()]
  };
})();
