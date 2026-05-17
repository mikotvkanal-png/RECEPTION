require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');

const dbModule = require('./database');
const { signToken, authMiddleware, requireRole } = require('./auth');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, '..');

dbModule.initDatabase();
const db = dbModule.openDatabase();

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'Grand Palace PMS API' });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Укажите логин и пароль' });
  }

  const admin = dbModule.findAdminByUsername(db, String(username).trim().toLowerCase());
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Неверный логин или пароль' });
  }

  dbModule.updateLastLogin(db, admin.id);
  dbModule.logAudit(db, admin.id, 'login', { username: admin.username });

  const token = signToken(admin);
  res.json({
    token,
    user: {
      id: admin.id,
      username: admin.username,
      fullName: admin.full_name,
      role: admin.role,
    },
  });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const admin = dbModule.findAdminById(db, req.admin.sub);
  if (!admin) return res.status(401).json({ error: 'Пользователь не найден' });
  res.json({
    id: admin.id,
    username: admin.username,
    fullName: admin.full_name,
    role: admin.role,
    lastLoginAt: admin.last_login_at,
  });
});

app.post('/api/auth/logout', authMiddleware, (req, res) => {
  dbModule.logAudit(db, req.admin.sub, 'logout', {});
  res.json({ ok: true });
});

app.get('/api/state', authMiddleware, (req, res) => {
  try {
    const state = dbModule.getState(db);
    res.json(state);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Ошибка чтения данных' });
  }
});

app.put('/api/state', authMiddleware, requireRole('admin', 'superadmin', 'frontdesk', 'manager'), (req, res) => {
  try {
    const state = req.body;
    if (!state || !Array.isArray(state.rooms) || !Array.isArray(state.bookings)) {
      return res.status(400).json({ error: 'Некорректные данные PMS' });
    }
    dbModule.saveState(db, state, req.admin.sub);
    dbModule.logAudit(db, req.admin.sub, 'state_save', {
      bookings: state.bookings.length,
      guests: (state.guests || []).length,
    });
    res.json({ ok: true, updatedAt: new Date().toISOString() });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Ошибка сохранения' });
  }
});

app.get('/api/admins', authMiddleware, requireRole('superadmin'), (req, res) => {
  const rows = db
    .prepare('SELECT id, username, full_name, role, active, created_at, last_login_at FROM admins ORDER BY id')
    .all();
  res.json(rows);
});

const protectedHtml = [
  'index.html',
  'shahmatka.html',
  'reservations.html',
  'frontdesk.html',
  'housekeeping.html',
  'guests.html',
  'folio.html',
  'minibar.html',
  'concierge.html',
  'reports.html',
  'settings.html',
];

app.use(express.static(ROOT, { index: false }));

app.get('/', (req, res) => res.redirect('/login.html'));

protectedHtml.forEach((file) => {
  app.get('/' + file, (req, res) => {
    res.sendFile(path.join(ROOT, file));
  });
});

app.get('/login.html', (req, res) => {
  res.sendFile(path.join(ROOT, 'login.html'));
});

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.status(404).sendFile(path.join(ROOT, 'login.html'));
});

app.listen(PORT, () => {
  console.log('');
  console.log('  Grand Palace PMS');
  console.log('  http://localhost:' + PORT);
  console.log('');
  console.log('  Вход: admin / GrandPalace2025!');
  console.log('');
});
