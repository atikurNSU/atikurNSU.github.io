/* Moves the app's data between the page and the tables in schema.sql. */
window.appDb = {
  port: 3007,
  page: 'air.js',
  tables: ['passengers', 'bookings', 'last_search'],   // emptied in this order before each save
  load(all) {
    const [q] = all('SELECT * FROM last_search');
    return {
      q: { from: q.from_city, to: q.to_city, date: q.day, n: q.passengers },
      bk: all('SELECT * FROM bookings ORDER BY rowid').map(b => {
        const p = all('SELECT name, seat FROM passengers WHERE booking_id = ? ORDER BY position', b.id);
        return { id: b.id, pnr: b.pnr, ok: !!b.active, from: b.from_city, to: b.to_city, date: b.day, no: b.flight_no, al: b.airline, dep: b.departs, arr: b.arrives, mins: b.minutes, price: b.fare, seats: p.map(x => x.seat), names: p.map(x => x.name) };
      })
    };
  },
  store(add, s) {
    add('last_search', { id: 1, from_city: s.q.from, to_city: s.q.to, day: s.q.date, passengers: s.q.n });
    s.bk.forEach(b => {
      add('bookings', { id: b.id, pnr: b.pnr, active: b.ok, flight_no: b.no, airline: b.al, from_city: b.from, to_city: b.to, day: b.date, departs: b.dep, arrives: b.arr, minutes: b.mins, fare: b.price });
      b.names.forEach((name, position) => add('passengers', { booking_id: b.id, position, name, seat: b.seats[position] }));
    });
  }
};

window.appDb.schema = `
-- Tables for Air Ticket Management. 
CREATE TABLE IF NOT EXISTS last_search (
  id         INTEGER PRIMARY KEY CHECK (id = 1),
  from_city  TEXT NOT NULL,
  to_city    TEXT NOT NULL,
  day        TEXT NOT NULL,
  passengers INTEGER NOT NULL CHECK (passengers BETWEEN 1 AND 4)
);
CREATE TABLE IF NOT EXISTS bookings (
  id        TEXT PRIMARY KEY,
  pnr       TEXT NOT NULL UNIQUE,
  active    INTEGER NOT NULL CHECK (active IN (0, 1)),   -- 0 after cancelling
  flight_no TEXT NOT NULL,
  airline   TEXT NOT NULL,
  from_city TEXT NOT NULL,
  to_city   TEXT NOT NULL,
  day       TEXT NOT NULL,
  departs   INTEGER NOT NULL,                            -- minutes after midnight
  arrives   INTEGER NOT NULL,
  minutes   INTEGER NOT NULL,
  fare      REAL NOT NULL CHECK (fare >= 0),
  CHECK (from_city <> to_city)
);
CREATE TABLE IF NOT EXISTS passengers (
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  position   INTEGER NOT NULL,
  name       TEXT NOT NULL CHECK (name <> ''),
  seat       TEXT NOT NULL,
  PRIMARY KEY (booking_id, position),
  UNIQUE (booking_id, seat)
);
CREATE TRIGGER IF NOT EXISTS no_seat_sold_twice BEFORE INSERT ON passengers
WHEN EXISTS (
  SELECT 1 FROM bookings mine JOIN bookings b ON b.flight_no = mine.flight_no AND b.day = mine.day AND b.active = 1 AND b.id <> mine.id
    JOIN passengers p ON p.booking_id = b.id
  WHERE mine.id = NEW.booking_id AND mine.active = 1 AND p.seat = NEW.seat)
BEGIN SELECT RAISE(ABORT, 'That seat is already taken'); END;
`;
