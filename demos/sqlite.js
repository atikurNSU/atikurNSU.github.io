/* Runs the app's SQLite database inside the browser. The downloadable projects do this in server.js on Node; here the same
   tables (schema) and the same load/store code (<app>.db.js) run on SQLite compiled to WebAssembly.
   It answers the page's api/state requests, and keeps the database file in IndexedDB. */

(() => {
  const app = () => window.appDb, net = window.fetch.bind(window);
  const engine = initSqlJs({ locateFile: f => f });
  engine.catch(() => { });

  /* the database file */
  const files = new Promise((ok, no) => { const r = indexedDB.open('shafi-demo-databases', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  files.catch(() => { });
  const disk = async (mode, work) => { const t = (await files).transaction('files', mode), r = work(t.objectStore('files')); return new Promise((ok, no) => { t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
  const name = () => app().page + '.db';

  async function open() {
    const db = new (await engine).Database(await disk('readonly', s => s.get(name())) || null);
    db.run('PRAGMA foreign_keys = ON');
    db.run('CREATE TABLE IF NOT EXISTS meta (id INTEGER PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL, filled INTEGER NOT NULL); INSERT OR IGNORE INTO meta VALUES (1, 0, 0);');
    db.exec(app().schema);
    return db;
  }
  const all = db => (sql, ...v) => { const q = db.prepare(sql, v), rows = []; try { while (q.step()) rows.push(q.getAsObject()); } finally { q.free(); } return rows; };
  const value = v => v === undefined ? null : typeof v == 'boolean' ? +v : v;
  const fail = (status, message) => Object.assign(new Error(message), { status });

  async function change(version, filled, work) {
    const db = await open();
    try {
      const now = all(db)('SELECT version FROM meta')[0].version;
      if (version != null && version !== now) throw fail(409, 'Changed in another tab. The latest data is loaded.');
      db.run('BEGIN');
      try {
        for (const t of app().tables) db.run(`DELETE FROM ${t}`);
        work((table, row) => { const k = Object.keys(row); db.run(`INSERT INTO ${table} (${k.join(', ')}) VALUES (${k.map(() => '?').join(', ')})`, k.map(c => value(row[c]))); return all(db)('SELECT last_insert_rowid() AS id')[0].id; });
        db.run('UPDATE meta SET version = ?, filled = ?', [now + 1, filled]);
        db.run('COMMIT');
      } catch (e) {
        try { db.run('ROLLBACK'); } catch { }
        if (e instanceof TypeError) throw fail(400, 'The data has the wrong shape');
        throw fail(422, /constraint failed/i.test(e.message) ? 'The database refused that change' : e.message);
      }
      const bytes = db.export(); await disk('readwrite', s => s.put(bytes, name()));
      return now + 1;
    } finally { db.close(); }
  }
  async function read() {
    const db = await open();
    try { const m = all(db)('SELECT version, filled FROM meta')[0]; return { version: m.version, state: m.filled ? app().load(all(db)) : null }; } finally { db.close(); }
  }
  /* one request at a time, also across tabs */
  let last = Promise.resolve();
  const turn = work => navigator.locks ? navigator.locks.request(name(), work) : (last = last.then(work, work));

  window.fetch = async (url, o = {}) => {
    if (url !== 'api/state') return net(url, o);
    const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
    try { await engine; await files; } catch { return json(404, { error: 'SQLite cannot run in this browser' }); }   // the page then uses localStorage
    try {
      if (o.method == 'DELETE') return json(200, { version: await turn(() => change(null, 0, () => { })) });
      if (o.method == 'PUT') { const d = JSON.parse(o.body); return json(200, { version: await turn(() => change(d.version, 1, add => app().store(add, d.state))) }); }
      return json(200, await turn(read));
    } catch (e) { if (!e.status) console.error(e); return json(e.status || 500, { error: e.status ? e.message : 'The database could not be used' }); }
  };

  /* "Show database": the real tables, read from the file */
  addEventListener('DOMContentLoaded', () => {
    acts.tables = async () => {
      const db = await turn(open);
      try {
        const q = all(db), list = q("SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name <> 'meta' ORDER BY rowid");
        ask('Database', `<p class="dim">These are the tables behind this page, read with SQL from the SQLite file in your browser.</p>${list.map((t, i) => {
          const rows = q(`SELECT * FROM ${t.name} LIMIT 50`), n = q(`SELECT COUNT(*) AS n FROM ${t.name}`)[0].n, cols = q(`PRAGMA table_info(${t.name})`).map(c => c.name);
          return `<details${i ? '' : ' open'}><summary><b>${esc(t.name)}</b> ${n} ${n == 1 ? 'row' : 'rows'}</summary><div class="tw"><table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => { const v = String(r[c] ?? 'NULL'); return `<td>${esc(v.length > 60 ? v.slice(0, 60) + '…' : v)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div><pre>${esc(t.sql)}</pre></details>`;
        }).join('')}`, '', 'shut');
        document.querySelector('dialog').classList.add('dbv');
      } finally { db.close(); }
    };
  });
})();
