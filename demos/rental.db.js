/* Moves the app's data between the page and the tables in schema.sql. */
window.appDb = {
  port: 3002,
  page: 'rental.js',
  tables: ['bookings', 'items'],   // emptied in this order before each save
  load(all) {
    return {
      items: all('SELECT * FROM items ORDER BY rowid').map(i => ({ id: i.id, art: i.picture, name: i.name, cat: i.category, area: i.area, day: i.day_price, dep: i.deposit, rate: i.rating, owner: i.owner, text: i.description })),
      book: all('SELECT * FROM bookings ORDER BY rowid').map(b => ({ id: b.id, item: b.item_id, who: b.renter, from: b.from_day, to: b.to_day, cost: b.cost, state: b.status }))
    };
  },
  store(add, s) {
    s.items.forEach(i => add('items', { id: i.id, name: i.name, category: i.cat, area: i.area, day_price: i.day, deposit: i.dep, rating: i.rate, owner: i.owner, description: i.text, picture: i.art }));
    s.book.forEach(b => add('bookings', { id: b.id, item_id: b.item, renter: b.who, from_day: b.from, to_day: b.to, cost: b.cost, status: b.state }));
  }
};

window.appDb.schema = `
-- Tables for Rental Marketplace. 
CREATE TABLE IF NOT EXISTS items (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,
  area        TEXT NOT NULL,
  day_price   REAL NOT NULL CHECK (day_price > 0),
  deposit     REAL NOT NULL CHECK (deposit >= 0),
  rating      REAL NOT NULL DEFAULT 0,
  owner       TEXT NOT NULL,
  description TEXT NOT NULL,
  picture     TEXT NOT NULL
);
-- item_id is not a foreign key: a booking stays in the history after its listing is removed
CREATE TABLE IF NOT EXISTS bookings (
  id        TEXT PRIMARY KEY,
  item_id   TEXT NOT NULL,
  renter    TEXT NOT NULL,
  from_day  TEXT NOT NULL,
  to_day    TEXT NOT NULL,
  cost      REAL NOT NULL CHECK (cost >= 0),
  status    TEXT NOT NULL CHECK (status IN ('Requested', 'Confirmed', 'Returned', 'Cancelled', 'Declined')),
  CHECK (to_day >= from_day)
);
CREATE TRIGGER IF NOT EXISTS no_double_booking BEFORE INSERT ON bookings
WHEN NEW.status IN ('Requested', 'Confirmed') AND EXISTS (
  SELECT 1 FROM bookings WHERE item_id = NEW.item_id AND status IN ('Requested', 'Confirmed')
    AND from_day <= NEW.to_day AND to_day >= NEW.from_day)
BEGIN SELECT RAISE(ABORT, 'That item is already booked on those days'); END;
`;
