/* Moves the app's data between the page and the tables in schema.sql. */
window.appDb = {
  port: 3005,
  page: 'restaurant.js',
  tables: ['sale_items', 'sales', 'ticket_items', 'tickets', 'draft_items', 'dining_tables'],   // emptied in this order before each save
  load(all) {
    const dishes = (table, col, id) => Object.fromEntries(all(`SELECT dish, quantity FROM ${table} WHERE ${col} = ? ORDER BY rowid`, id).map(d => [d.dish, d.quantity]));
    return {
      tb: all('SELECT * FROM dining_tables ORDER BY id').map(t => ({
        id: t.id, seats: t.seats, new: dishes('draft_items', 'table_id', t.id),
        sent: all('SELECT * FROM tickets WHERE table_id = ? ORDER BY rowid', t.id).map(k => ({ id: k.id, at: k.time, ok: !!k.served, o: dishes('ticket_items', 'ticket_id', k.id) }))
      })),
      sales: all('SELECT * FROM sales ORDER BY id').map(x => ({ at: x.time, day: x.day, t: x.table_id, sum: x.total, how: x.paid_by, o: dishes('sale_items', 'sale_id', x.id) }))
    };
  },
  store(add, s) {
    const dishes = (table, key, o) => Object.entries(o).forEach(([dish, quantity]) => add(table, { ...key, dish, quantity }));
    s.tb.forEach(t => {
      add('dining_tables', { id: t.id, seats: t.seats });
      dishes('draft_items', { table_id: t.id }, t.new);
      t.sent.forEach(k => { add('tickets', { id: k.id, table_id: t.id, time: k.at, served: k.ok }); dishes('ticket_items', { ticket_id: k.id }, k.o); });
    });
    s.sales.forEach(x => { const sale_id = add('sales', { day: x.day, time: x.at, table_id: x.t, total: x.sum, paid_by: x.how }); dishes('sale_items', { sale_id }, x.o); });
  }
};

window.appDb.schema = `
-- Tables for Restaurant Management. 
CREATE TABLE IF NOT EXISTS dining_tables (
  id    INTEGER PRIMARY KEY,
  seats INTEGER NOT NULL CHECK (seats > 0)
);
-- dishes picked but not sent to the kitchen yet
CREATE TABLE IF NOT EXISTS draft_items (
  table_id INTEGER NOT NULL REFERENCES dining_tables(id) ON DELETE CASCADE,
  dish     TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (table_id, dish)
);
CREATE TABLE IF NOT EXISTS tickets (
  id       TEXT PRIMARY KEY,
  table_id INTEGER NOT NULL REFERENCES dining_tables(id) ON DELETE CASCADE,
  time     TEXT NOT NULL,
  served   INTEGER NOT NULL CHECK (served IN (0, 1))
);
CREATE TABLE IF NOT EXISTS ticket_items (
  ticket_id TEXT NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  dish      TEXT NOT NULL,
  quantity  INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (ticket_id, dish)
);
CREATE TABLE IF NOT EXISTS sales (
  id       INTEGER PRIMARY KEY,
  day      TEXT NOT NULL,
  time     TEXT NOT NULL,
  table_id INTEGER NOT NULL,
  total    REAL NOT NULL CHECK (total >= 0),
  paid_by  TEXT NOT NULL CHECK (paid_by IN ('Cash', 'Card', 'Mobile wallet'))
);
CREATE TABLE IF NOT EXISTS sale_items (
  sale_id  INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  dish     TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (sale_id, dish)
);
`;
