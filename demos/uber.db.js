/* Moves the app's data between the page and the tables in schema.sql. */
window.appDb = {
  port: 3001,
  page: 'uber.js',
  tables: ['trips', 'rider'],   // emptied in this order before each save
  load(all) {
    const [r] = all('SELECT * FROM rider');
    return {
      user: r.name, from: r.pickup, to: r.dropoff, kind: r.ride_type,
      trips: all('SELECT * FROM trips ORDER BY rowid').map(t => ({ id: t.id, from: t.pickup, to: t.dropoff, kind: t.ride_type, fare: t.fare, r: t.rating, date: t.day, state: t.status }))
    };
  },
  store(add, s) {
    add('rider', { id: 1, name: s.user, pickup: s.from, dropoff: s.to, ride_type: s.kind });
    s.trips.forEach(t => add('trips', { id: t.id, pickup: t.from, dropoff: t.to, ride_type: t.kind, fare: t.fare, rating: t.r, day: t.date, status: t.state }));
  }
};

window.appDb.schema = `
-- Tables for Uber Clone. 
CREATE TABLE IF NOT EXISTS rider (
  id        INTEGER PRIMARY KEY CHECK (id = 1),
  name      TEXT NOT NULL,              -- empty when signed out
  pickup    TEXT NOT NULL,
  dropoff   TEXT NOT NULL,
  ride_type TEXT NOT NULL CHECK (ride_type IN ('Bike', 'Car', 'XL')),
  CHECK (pickup <> dropoff)
);
CREATE TABLE IF NOT EXISTS trips (
  id        TEXT PRIMARY KEY,
  pickup    TEXT NOT NULL,
  dropoff   TEXT NOT NULL,
  ride_type TEXT NOT NULL CHECK (ride_type IN ('Bike', 'Car', 'XL')),
  fare      REAL NOT NULL CHECK (fare >= 0),
  rating    INTEGER CHECK (rating BETWEEN 1 AND 5),
  day       TEXT NOT NULL,
  status    TEXT NOT NULL CHECK (status IN ('Completed', 'Cancelled'))
);
`;
