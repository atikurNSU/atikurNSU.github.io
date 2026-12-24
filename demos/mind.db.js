/* Moves the app's data between the page and the tables in schema.sql. */
window.appDb = {
  port: 3009,
  page: 'mind.js',
  tables: ['mood_tags', 'moods', 'journal'],   // emptied in this order before each save
  load(all) {
    return {
      log: all('SELECT * FROM moods ORDER BY day').map(m => ({ d: m.day, m: m.mood, t: all('SELECT tag FROM mood_tags WHERE day = ? ORDER BY rowid', m.day).map(t => t.tag) })),
      note: all('SELECT * FROM journal ORDER BY rowid').map(n => ({ id: n.id, d: n.day, at: n.time, t: n.text }))
    };
  },
  store(add, s) {
    s.log.forEach(l => { add('moods', { day: l.d, mood: l.m }); l.t.forEach(tag => add('mood_tags', { day: l.d, tag })); });
    s.note.forEach(n => add('journal', { id: n.id, day: n.d, time: n.at, text: n.t }));
  }
};

window.appDb.schema = `
-- Tables for Mental Health App. 
CREATE TABLE IF NOT EXISTS moods (
  day  TEXT PRIMARY KEY,                  -- one mood a day
  mood INTEGER NOT NULL CHECK (mood BETWEEN 0 AND 4)   -- 0 low, 4 great
);
CREATE TABLE IF NOT EXISTS mood_tags (
  day TEXT NOT NULL REFERENCES moods(day) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  PRIMARY KEY (day, tag)
);
CREATE TABLE IF NOT EXISTS journal (
  id   TEXT PRIMARY KEY,
  day  TEXT NOT NULL,
  time TEXT NOT NULL,
  text TEXT NOT NULL CHECK (text <> '')
);
`;
