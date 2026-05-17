const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'pms.db');

function defaultStateJson() {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  const fmt = (n) => {
    const x = new Date(t);
    x.setDate(x.getDate() + n);
    return x.toISOString().slice(0, 10);
  };
  const d = fmt;
  return {
    settings: { hotelName: 'Grand Palace Hotel', currency: 'RUB', checkInTime: '15:00', checkOutTime: '12:00' },
    rates: { 'Deluxe King': 18500, 'Deluxe Twin': 16500, 'Junior Suite': 28000, 'Club Room': 22000, 'Presidential Suite': 95000, Penthouse: 120000 },
    rooms: [
      { id: 101, name: '101', category: 'Deluxe King', floor: 1, beds: 2, rate: 18500, hkStatus: 'inspected', amenities: ['king', 'city view'] },
      { id: 102, name: '102', category: 'Deluxe King', floor: 1, beds: 2, rate: 18500, hkStatus: 'dirty', amenities: ['king'] },
      { id: 103, name: '103', category: 'Junior Suite', floor: 1, beds: 2, rate: 28000, hkStatus: 'clean', amenities: ['suite', 'bathtub'] },
      { id: 104, name: '104', category: 'Presidential Suite', floor: 1, beds: 2, rate: 95000, hkStatus: 'inspected', amenities: ['butler', 'terrace', 'piano'] },
      { id: 201, name: '201', category: 'Deluxe Twin', floor: 2, beds: 2, rate: 16500, hkStatus: 'clean', amenities: ['twin'] },
      { id: 202, name: '202', category: 'Club Room', floor: 2, beds: 2, rate: 22000, hkStatus: 'pickup', amenities: ['lounge', 'king'] },
      { id: 203, name: '203', category: 'Club Room', floor: 2, beds: 2, rate: 22000, hkStatus: 'dirty', amenities: ['lounge'] },
      { id: 301, name: '301', category: 'Penthouse', floor: 3, beds: 2, rate: 120000, hkStatus: 'inspected', amenities: ['panoramic', 'jacuzzi', 'butler'] },
    ],
    guests: [
      { id: 1, name: 'Иванов Иван Иванович', phone: '+79001112233', email: 'ivanov@mail.ru', nationality: 'RU', passport: '4510 123456', vipLevel: 'gold', allergies: '', preferences: 'Подушки memory foam', notes: 'Постоянный гость', loyaltyPoints: 12500 },
      { id: 2, name: 'Smith John', phone: '+442071234567', email: 'j.smith@corp.com', nationality: 'UK', passport: 'GB1234567', vipLevel: 'platinum', allergies: 'Арахис', preferences: 'The Times', notes: 'CEO TechCorp', loyaltyPoints: 45000 },
      { id: 3, name: 'Аль-Рашид Фатима', phone: '+971501234567', email: '', nationality: 'AE', passport: 'AE987654', vipLevel: 'ambassador', allergies: '', preferences: 'Халяль, Maybach', notes: 'VIP', loyaltyPoints: 120000 },
    ],
    bookings: [
      { id: 1, guestId: 1, roomId: 101, guest: 'Иванов Иван Иванович', phone: '+79001112233', email: 'ivanov@mail.ru', checkIn: d(0), checkOut: d(3), status: 'status-checkedin', price: 55500, vipLevel: 'gold', source: 'Direct', adults: 2, children: 0, mealPlan: 'BB', notes: '' },
      { id: 2, guestId: 2, roomId: 104, guest: 'Smith John', phone: '+442071234567', email: 'j.smith@corp.com', checkIn: d(1), checkOut: d(5), status: 'status-checkedin', price: 380000, vipLevel: 'platinum', source: 'Corporate', adults: 1, children: 0, mealPlan: 'HB', notes: 'Butler service' },
      { id: 3, guestId: null, roomId: 102, guest: 'Петров П.А.', phone: '+79002223344', email: '', checkIn: d(2), checkOut: d(4), status: 'status-confirmed', price: 33000, vipLevel: '', source: 'Booking.com', adults: 2, children: 1, mealPlan: 'RO', notes: '' },
      { id: 4, guestId: 3, roomId: 301, guest: 'Аль-Рашид Фатима', phone: '+971501234567', email: '', checkIn: d(0), checkOut: d(7), status: 'status-checkedin', price: 840000, vipLevel: 'ambassador', source: 'Direct', adults: 2, children: 0, mealPlan: 'AI', notes: 'VIP arrival' },
    ],
    folios: {
      1: { charges: [{ id: 1, type: 'room', desc: 'Проживание 3 ночи', amount: 55500, date: d(0) }], payments: [{ id: 1, amount: 30000, method: 'card', date: d(0) }] },
      2: { charges: [{ id: 2, type: 'room', desc: 'Presidential Suite', amount: 380000, date: d(1) }], payments: [{ id: 2, amount: 200000, method: 'cityledger', date: d(1) }] },
    },
    minibarItems: [
      { id: 1, name: 'Evian 0.5л', price: 650 },
      { id: 2, name: 'Dom Pérignon', price: 28000 },
      { id: 3, name: 'Johnnie Walker Blue', price: 18500 },
    ],
    hkStaff: [{ id: 1, name: 'Анна' }, { id: 2, name: 'Мария' }, { id: 3, name: 'Елена' }],
    tasks: [
      { id: 1, type: 'transfer', priority: 'high', desc: 'Аэропорт → отель, Maybach', roomId: 301, bookingId: 4, status: 'open', created: d(0) },
      { id: 2, type: 'restaurant', priority: 'normal', desc: 'Столик Le Jardin 20:00', roomId: 104, bookingId: 2, status: 'open', created: d(0) },
    ],
    maintenance: [],
  };
}

function getDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS pms_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      state_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_by INTEGER REFERENCES admins(id)
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER,
      action TEXT NOT NULL,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedAdmins(db) {
  const count = db.prepare('SELECT COUNT(*) AS c FROM admins').get().c;
  if (count > 0) return;

  const admins = [
    { username: 'admin', password: 'GrandPalace2025!', full_name: 'Главный администратор', role: 'superadmin' },
    { username: 'manager', password: 'Manager2025!', full_name: 'Менеджер смены', role: 'admin' },
    { username: 'frontdesk', password: 'FrontDesk2025!', full_name: 'Администратор стойки', role: 'frontdesk' },
  ];

  const insert = db.prepare(
    'INSERT INTO admins (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)'
  );
  for (const a of admins) {
    insert.run(a.username, bcrypt.hashSync(a.password, 10), a.full_name, a.role);
  }
}

function seedState(db) {
  const row = db.prepare('SELECT id FROM pms_state WHERE id = 1').get();
  if (row) return;
  db.prepare('INSERT INTO pms_state (id, state_json) VALUES (1, ?)').run(JSON.stringify(defaultStateJson()));
}

function initDatabase() {
  const db = getDb();
  initSchema(db);
  seedAdmins(db);
  seedState(db);
  db.close();
  return DB_PATH;
}

function openDatabase() {
  if (!fs.existsSync(DB_PATH)) initDatabase();
  const db = getDb();
  initSchema(db);
  return db;
}

function getState(db) {
  const row = db.prepare('SELECT state_json FROM pms_state WHERE id = 1').get();
  if (!row) {
    const state = defaultStateJson();
    db.prepare('INSERT INTO pms_state (id, state_json) VALUES (1, ?)').run(JSON.stringify(state));
    return state;
  }
  return JSON.parse(row.state_json);
}

function saveState(db, state, adminId) {
  const json = JSON.stringify(state);
  db.prepare(
    `INSERT INTO pms_state (id, state_json, updated_at, updated_by) VALUES (1, ?, datetime('now'), ?)
     ON CONFLICT(id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at, updated_by = excluded.updated_by`
  ).run(json, adminId || null);
}

function findAdminByUsername(db, username) {
  return db.prepare('SELECT * FROM admins WHERE username = ? AND active = 1').get(username);
}

function findAdminById(db, id) {
  return db.prepare('SELECT id, username, full_name, role, created_at, last_login_at FROM admins WHERE id = ? AND active = 1').get(id);
}

function updateLastLogin(db, id) {
  db.prepare("UPDATE admins SET last_login_at = datetime('now') WHERE id = ?").run(id);
}

function logAudit(db, adminId, action, details) {
  db.prepare('INSERT INTO audit_log (admin_id, action, details) VALUES (?, ?, ?)').run(
    adminId,
    action,
    details ? JSON.stringify(details) : null
  );
}

if (require.main === module) {
  const pathResult = initDatabase();
  console.log('Database initialized:', pathResult);
  console.log('Default admins: admin / GrandPalace2025!  |  manager / Manager2025!  |  frontdesk / FrontDesk2025!');
}

module.exports = {
  DB_PATH,
  openDatabase,
  initDatabase,
  getState,
  saveState,
  findAdminByUsername,
  findAdminById,
  updateLastLogin,
  logAudit,
  defaultStateJson,
};
