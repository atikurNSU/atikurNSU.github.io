/* Moves the app's data between the page and the tables in schema.sql. */
window.appDb = {
  port: 3004,
  page: 'students.js',
  tables: ['marks', 'attendance', 'students'],   // emptied in this order before each save
  load(all) {
    const st = all('SELECT * FROM students ORDER BY rowid').map(s => ({ id: s.id, name: s.name, dept: s.department, m: {}, att: [] })), by = Object.fromEntries(st.map(s => [s.id, s]));
    all('SELECT * FROM marks').forEach(m => by[m.student_id].m[m.course] = m.mark);
    all('SELECT * FROM attendance ORDER BY week').forEach(a => by[a.student_id].att.push(a.present));
    return { st };
  },
  store(add, s) {
    s.st.forEach(x => {
      add('students', { id: x.id, name: x.name, department: x.dept });
      Object.entries(x.m).forEach(([course, mark]) => add('marks', { student_id: x.id, course, mark }));
      x.att.forEach((present, i) => add('attendance', { student_id: x.id, week: i + 1, present }));
    });
  }
};

window.appDb.schema = `
-- Tables for Student Management. 
CREATE TABLE IF NOT EXISTS students (
  id         TEXT PRIMARY KEY CHECK (length(id) BETWEEN 6 AND 12 AND id NOT GLOB '*[^0-9]*'),
  name       TEXT NOT NULL CHECK (name <> ''),
  department TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS marks (
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course     TEXT NOT NULL,
  mark       REAL NOT NULL CHECK (mark BETWEEN 0 AND 100),
  PRIMARY KEY (student_id, course)
);
CREATE TABLE IF NOT EXISTS attendance (
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  week       INTEGER NOT NULL,
  present    INTEGER NOT NULL CHECK (present IN (0, 1)),
  PRIMARY KEY (student_id, week)
);
`;
