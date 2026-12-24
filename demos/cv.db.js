/* Moves the app's data between the page and the tables in schema.sql. */
window.appDb = {
  port: 3010,
  page: 'cv.js',
  tables: ['versions', 'draft'],   // emptied in this order before each save
  load(all) {
    const [d] = all('SELECT * FROM draft');
    return { cv: d.cv, job: d.job_advert, old: all('SELECT * FROM versions ORDER BY rowid').map(v => ({ id: v.id, d: v.day, at: v.time, s: v.score, t: v.cv })) };
  },
  store(add, s) {
    add('draft', { id: 1, cv: s.cv, job_advert: s.job });
    s.old.forEach(v => add('versions', { id: v.id, day: v.d, time: v.at, score: v.s, cv: v.t }));
  }
};

window.appDb.schema = `
-- Tables for CV Review System. 
CREATE TABLE IF NOT EXISTS draft (
  id         INTEGER PRIMARY KEY CHECK (id = 1),
  cv         TEXT NOT NULL,
  job_advert TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS versions (
  id    TEXT PRIMARY KEY,
  day   TEXT NOT NULL,
  time  TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
  cv    TEXT NOT NULL
);
`;
