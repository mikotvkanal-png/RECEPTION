(function () {
  'use strict';

  const PMS = (window.PMS = window.PMS || {});

  PMS.STORAGE_KEY = 'grandPalacePms_v2';
  PMS.DAY_W = 50;
  PMS.ROW_H = 46;
  PMS.HDR_H = 42;
  PMS.CAT_H = 30;
  PMS.SOURCES = ['Direct', 'Booking.com', 'Expedia', 'Corporate', 'Travel Agent', 'Walk-in', 'Amadeus'];
  PMS.STATUS_LABELS = {
    'status-pending': 'Ожидание',
    'status-confirmed': 'Подтверждено',
    'status-checkedin': 'Заселён',
    'status-checkedout': 'Выселен',
    'status-cancelled': 'Отменено',
  };
  PMS.HK_LABELS = { dirty: 'Грязный', clean: 'Чистый', inspected: 'Проверен', pickup: 'Уборка', ooo: 'OOO', dnd: 'DND' };
  PMS.VIP_LABELS = { silver: 'Silver', gold: 'Gold', platinum: 'Platinum', ambassador: 'Ambassador' };

  PMS.totalDays = 14;
  PMS.filterStatus = '';
  PMS.searchQuery = '';
  PMS.nextIds = { booking: 1, guest: 1, task: 1, charge: 1 };

  PMS.fmt = function (d) {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  };

  PMS.parseDate = function (s) {
    const [y, m, d] = s.split('-').map(Number);
    const x = new Date(y, m - 1, d);
    x.setHours(0, 0, 0, 0);
    return x;
  };

  PMS.startOfDay = function (d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  };

  PMS.addDays = function (d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  };

  PMS.daysBetween = function (a, b) {
    return Math.round((PMS.startOfDay(b) - PMS.startOfDay(a)) / 86400000);
  };

  PMS.defaultState = function () {
    const t = PMS.startOfDay(new Date());
    const d = (n) => PMS.fmt(PMS.addDays(t, n));
    const rooms = [
      { id: 101, name: '101', category: 'Deluxe King', floor: 1, beds: 2, rate: 18500, hkStatus: 'inspected', amenities: ['king', 'city view'] },
      { id: 102, name: '102', category: 'Deluxe King', floor: 1, beds: 2, rate: 18500, hkStatus: 'dirty', amenities: ['king'] },
      { id: 103, name: '103', category: 'Junior Suite', floor: 1, beds: 2, rate: 28000, hkStatus: 'clean', amenities: ['suite', 'bathtub'] },
      { id: 104, name: '104', category: 'Presidential Suite', floor: 1, beds: 2, rate: 95000, hkStatus: 'inspected', amenities: ['butler', 'terrace', 'piano'] },
      { id: 201, name: '201', category: 'Deluxe Twin', floor: 2, beds: 2, rate: 16500, hkStatus: 'clean', amenities: ['twin'] },
      { id: 202, name: '202', category: 'Club Room', floor: 2, beds: 2, rate: 22000, hkStatus: 'pickup', amenities: ['lounge', 'king'] },
      { id: 203, name: '203', category: 'Club Room', floor: 2, beds: 2, rate: 22000, hkStatus: 'dirty', amenities: ['lounge'] },
      { id: 301, name: '301', category: 'Penthouse', floor: 3, beds: 2, rate: 120000, hkStatus: 'inspected', amenities: ['panoramic', 'jacuzzi', 'butler'] },
    ];
    const guests = [
      { id: 1, name: 'Иванов Иван Иванович', phone: '+79001112233', email: 'ivanov@mail.ru', nationality: 'RU', passport: '4510 123456', vipLevel: 'gold', allergies: '', preferences: 'Подушки memory foam, безалкогольный minibar', notes: 'Постоянный гость', loyaltyPoints: 12500 },
      { id: 2, name: 'Smith John', phone: '+442071234567', email: 'j.smith@corp.com', nationality: 'UK', passport: 'GB1234567', vipLevel: 'platinum', allergies: 'Арахис', preferences: 'The Times, поздний checkout', notes: 'CEO TechCorp', loyaltyPoints: 45000 },
      { id: 3, name: 'Аль-Рашид Фатима', phone: '+971501234567', email: '', nationality: 'AE', passport: 'AE987654', vipLevel: 'ambassador', allergies: '', preferences: 'Халяль, этаж высокий, трансфер Maybach', notes: 'VIP Ambassador', loyaltyPoints: 120000 },
    ];
    const bookings = [
      { id: 1, guestId: 1, roomId: 101, guest: 'Иванов Иван Иванович', phone: '+79001112233', email: 'ivanov@mail.ru', checkIn: d(0), checkOut: d(3), status: 'status-checkedin', price: 55500, vipLevel: 'gold', source: 'Direct', adults: 2, children: 0, mealPlan: 'BB', notes: '' },
      { id: 2, guestId: 2, roomId: 104, guest: 'Smith John', phone: '+442071234567', email: 'j.smith@corp.com', checkIn: d(1), checkOut: d(5), status: 'status-checkedin', price: 380000, vipLevel: 'platinum', source: 'Corporate', adults: 1, children: 0, mealPlan: 'HB', notes: 'Butler service' },
      { id: 3, guestId: null, roomId: 102, guest: 'Петров П.А.', phone: '+79002223344', email: '', checkIn: d(2), checkOut: d(4), status: 'status-confirmed', price: 33000, vipLevel: '', source: 'Booking.com', adults: 2, children: 1, mealPlan: 'RO', notes: '' },
      { id: 4, guestId: 3, roomId: 301, guest: 'Аль-Рашид Фатима', phone: '+971501234567', email: '', checkIn: d(0), checkOut: d(7), status: 'status-checkedin', price: 840000, vipLevel: 'ambassador', source: 'Direct', adults: 2, children: 0, mealPlan: 'AI', notes: 'VIP arrival' },
      { id: 5, guestId: null, roomId: 202, guest: 'Ким Сон Хи', phone: '', email: '', checkIn: d(5), checkOut: d(8), status: 'status-confirmed', price: 66000, vipLevel: 'silver', source: 'Expedia', adults: 2, children: 0, mealPlan: 'BB', notes: '' },
    ];
    return {
      settings: { hotelName: 'Grand Palace Hotel', currency: 'RUB', checkInTime: '15:00', checkOutTime: '12:00' },
      rates: { 'Deluxe King': 18500, 'Deluxe Twin': 16500, 'Junior Suite': 28000, 'Club Room': 22000, 'Presidential Suite': 95000, Penthouse: 120000 },
      rooms,
      guests,
      bookings,
      folios: {
        1: { charges: [{ id: 1, type: 'room', desc: 'Проживание 3 ночи', amount: 55500, date: d(0) }], payments: [{ id: 1, amount: 30000, method: 'card', date: d(0) }] },
        2: { charges: [{ id: 2, type: 'room', desc: 'Presidential Suite', amount: 380000, date: d(1) }, { id: 3, type: 'fb', desc: 'Champagne welcome', amount: 15000, date: d(1) }], payments: [{ id: 2, amount: 200000, method: 'cityledger', date: d(1) }] },
      },
      minibarItems: [
        { id: 1, name: 'Evian 0.5л', price: 650 },
        { id: 2, name: 'Dom Pérignon', price: 28000 },
        { id: 3, name: 'Johnnie Walker Blue', price: 18500 },
        { id: 4, name: 'Godiva Chocolates', price: 2200 },
        { id: 5, name: 'Macadamia nuts', price: 1800 },
      ],
      hkStaff: [{ id: 1, name: 'Анна' }, { id: 2, name: 'Мария' }, { id: 3, name: 'Елена' }],
      tasks: [
        { id: 1, type: 'transfer', priority: 'high', desc: 'Аэропорт → отель, Maybach', roomId: 301, bookingId: 4, status: 'open', created: d(0) },
        { id: 2, type: 'restaurant', priority: 'normal', desc: 'Столик Le Jardin 20:00, 2 перс.', roomId: 104, bookingId: 2, status: 'open', created: d(0) },
      ],
      maintenance: [],
    };
  };

  PMS.loadState = function () {
    try {
      const raw = localStorage.getItem(PMS.STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data.rooms && data.bookings) return PMS.migrate(data);
      }
      const v1 = localStorage.getItem('hotelPmsData_v1');
      if (v1) {
        const old = JSON.parse(v1);
        return PMS.migrateFromV1(old);
      }
    } catch (e) {}
    return PMS.defaultState();
  };

  PMS.migrateFromV1 = function (old) {
    const s = PMS.defaultState();
    s.rooms = (old.rooms || []).map((r) => ({ ...r, floor: r.floor || 1, rate: r.rate || 15000, hkStatus: r.hkStatus || 'clean', amenities: r.amenities || [] }));
    s.bookings = (old.bookings || []).map((b) => ({ ...b, guestId: null, email: '', vipLevel: '', source: 'Direct', adults: 2, children: 0, mealPlan: 'BB' }));
    return s;
  };

  PMS.migrate = function (d) {
    if (!d.settings) d.settings = PMS.defaultState().settings;
    if (!d.guests) d.guests = [];
    if (!d.folios) d.folios = {};
    if (!d.minibarItems) d.minibarItems = PMS.defaultState().minibarItems;
    if (!d.tasks) d.tasks = [];
    if (!d.rates) d.rates = PMS.defaultState().rates;
    d.rooms.forEach((r) => {
      if (!r.hkStatus) r.hkStatus = 'clean';
      if (!r.rate) r.rate = 15000;
    });
    return d;
  };

  PMS.saveState = function () {
    PMS.updateNextIds();
    if (PMS.useApi) {
      return PMS.saveStateToApi(PMS.state).catch(function (e) {
        console.error(e);
        PMS.showToast('Ошибка сохранения в БД');
      });
    }
    localStorage.setItem(PMS.STORAGE_KEY, JSON.stringify(PMS.state));
    return Promise.resolve();
  };

  PMS.updateNextIds = function () {
    PMS.nextIds.booking = Math.max(0, ...PMS.state.bookings.map((b) => b.id)) + 1;
    PMS.nextIds.guest = Math.max(0, ...PMS.state.guests.map((g) => g.id)) + 1;
    PMS.nextIds.task = Math.max(0, ...PMS.state.tasks.map((t) => t.id)) + 1;
  };

  PMS.initCore = async function () {
    if (PMS.useApi) {
      try {
        PMS.state = PMS.migrate(await PMS.loadStateFromApi());
      } catch (e) {
        console.error(e);
        PMS.showToast('Не удалось загрузить данные');
        PMS.state = PMS.defaultState();
      }
    } else {
      PMS.state = PMS.loadState();
    }
    PMS.updateNextIds();
    PMS.viewStart = PMS.addDays(PMS.startOfDay(new Date()), -1);
  };

  PMS.$ = function (id) {
    return document.getElementById(id);
  };

  PMS.esc = function (s) {
    const el = document.createElement('div');
    el.textContent = s;
    return el.innerHTML;
  };

  PMS.sym = function () {
    return { RUB: '₽', USD: '$', EUR: '€' }[PMS.state.settings.currency] || '₽';
  };

  PMS.showToast = function (msg) {
    const t = PMS.$('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2800);
  };

  PMS.openModal = function (id) {
    PMS.$(id).classList.add('open');
  };

  PMS.closeModals = function () {
    document.querySelectorAll('.modal-overlay').forEach((m) => m.classList.remove('open'));
  };

  PMS.getRoom = function (id) {
    return PMS.state.rooms.find((r) => r.id === id);
  };

  PMS.getBooking = function (id) {
    return PMS.state.bookings.find((b) => b.id === id);
  };

  PMS.getGuest = function (id) {
    return PMS.state.guests.find((g) => g.id === id);
  };

  PMS.ensureFolio = function (bid) {
    if (!PMS.state.folios[bid]) PMS.state.folios[bid] = { charges: [], payments: [] };
    return PMS.state.folios[bid];
  };

  PMS.folioBalance = function (bid) {
    const f = PMS.ensureFolio(bid);
    const ch = f.charges.reduce((s, c) => s + c.amount, 0);
    const pay = f.payments.reduce((s, p) => s + p.amount, 0);
    return ch - pay;
  };

  PMS.isInHouse = function (b) {
    const today = PMS.startOfDay(new Date());
    return b.status === 'status-checkedin' && PMS.parseDate(b.checkIn) <= today && PMS.parseDate(b.checkOut) > today;
  };

  PMS.bookingOverlaps = function (a, b) {
    if (a.id === b.id || a.roomId !== b.roomId) return false;
    if (a.status === 'status-cancelled' || b.status === 'status-cancelled') return false;
    return PMS.parseDate(a.checkIn) < PMS.parseDate(b.checkOut) && PMS.parseDate(b.checkIn) < PMS.parseDate(a.checkOut);
  };

  PMS.hasConflict = function (booking, exId) {
    return PMS.state.bookings.some((b) => b.id !== exId && PMS.bookingOverlaps(booking, b));
  };

  PMS.vipBadge = function (v) {
    if (!v) return '';
    return `<span class="badge badge-${v}">${PMS.VIP_LABELS[v] || v}</span>`;
  };

  PMS.statusBadge = function (s) {
    return `<span class="badge ${s}">${PMS.STATUS_LABELS[s] || s}</span>`;
  };

  PMS.flatRoomRows = function () {
    const groups = {};
    PMS.state.rooms.forEach((r) => {
      (groups[r.category] = groups[r.category] || []).push(r);
    });
    const rows = [];
    Object.keys(groups)
      .sort()
      .forEach((cat) => {
        rows.push({ type: 'category', label: cat });
        groups[cat].forEach((room) => rows.push({ type: 'room', room }));
      });
    return rows;
  };

  PMS.roomRowIndex = function (roomId) {
    let y = 0;
    for (const row of PMS.flatRoomRows()) {
      if (row.type === 'category') y += PMS.CAT_H;
      else if (row.room.id === roomId) return y;
      else y += PMS.ROW_H;
    }
    return -1;
  };

  PMS.renderDashboard = function () {
    const today = PMS.fmt(new Date());
    const total = PMS.state.rooms.length;
    let occ = 0;
    let dirty = 0;
    let ooo = 0;
    PMS.state.rooms.forEach((r) => {
      if (r.hkStatus === 'dirty') dirty++;
      if (r.hkStatus === 'ooo') ooo++;
      if (PMS.state.bookings.some((b) => PMS.isInHouse(b) && b.roomId === r.id)) occ++;
    });
    const occPct = total ? Math.round((occ / total) * 100) : 0;
    const arrivals = PMS.state.bookings.filter((b) => b.checkIn === today && b.status !== 'status-cancelled' && b.status !== 'status-checkedin');
    const departures = PMS.state.bookings.filter((b) => b.checkOut === today && b.status === 'status-checkedin');
    const inHouse = PMS.state.bookings.filter(PMS.isInHouse);
    const vipIn = inHouse.filter((b) => b.vipLevel);
    const adr = inHouse.length
      ? Math.round(
          inHouse.reduce((s, b) => s + (b.price || 0) / Math.max(1, PMS.daysBetween(PMS.parseDate(b.checkIn), PMS.parseDate(b.checkOut))), 0) / inHouse.length
        )
      : 0;
    const revpar = total ? Math.round((adr * occ) / total) : 0;

    PMS.$('dashStats').innerHTML = `
    <div class="stat-card"><div class="value">${occPct}%</div><div class="label">Загрузка</div></div>
    <div class="stat-card"><div class="value">${inHouse.length}</div><div class="label">In-House</div></div>
    <div class="stat-card"><div class="value">${arrivals.length}</div><div class="label">Заезды</div></div>
    <div class="stat-card"><div class="value">${departures.length}</div><div class="label">Выезды</div></div>
    <div class="stat-card"><div class="value">${adr.toLocaleString('ru-RU')} ${PMS.sym()}</div><div class="label">ADR</div></div>
    <div class="stat-card"><div class="value">${revpar.toLocaleString('ru-RU')} ${PMS.sym()}</div><div class="label">RevPAR</div></div>
    <div class="stat-card"><div class="value">${dirty}</div><div class="label">Грязных</div></div>
    <div class="stat-card"><div class="value">${ooo}</div><div class="label">OOO</div></div>
  `;

    PMS.$('dashArrivals').innerHTML = arrivals.length
      ? arrivals
          .map(
            (b) => `
    <div class="arrival-card"><span><strong>${PMS.esc(b.guest)}</strong> ${PMS.vipBadge(b.vipLevel)}<br><small>№${PMS.getRoom(b.roomId)?.name || b.roomId} · ${b.checkIn}</small></span>
    <button class="btn btn-gold btn-sm" onclick="PMS.App.checkIn(${b.id})">Check-in</button></div>`
          )
          .join('')
      : '<div class="empty-state">Нет заездов</div>';

    PMS.$('dashVip').innerHTML = vipIn.length
      ? vipIn
          .map(
            (b) => `
    <div class="arrival-card"><span>${PMS.vipBadge(b.vipLevel)} <strong>${PMS.esc(b.guest)}</strong><br><small>№${PMS.getRoom(b.roomId)?.name}</small></span></div>`
          )
          .join('')
      : '<div class="empty-state">Нет VIP</div>';

    PMS.$('dashRooms').innerHTML = `<div class="grid-3">${PMS.state.rooms
      .map((r) => {
        const hk = r.hkStatus || 'clean';
        const busy = PMS.state.bookings.some((b) => PMS.isInHouse(b) && b.roomId === r.id);
        return `<div class="hk-card"><span class="room-num">${r.name}</span> <span class="badge hk-${hk}">${PMS.HK_LABELS[hk]}</span><br><small>${r.category}</small>${busy ? '<br><span style="color:var(--gold)">● Занят</span>' : ''}</div>`;
      })
      .join('')}</div>`;
  };

  PMS.renderTape = function () {
    const dates = Array.from({ length: PMS.totalDays }, (_, i) => PMS.addDays(PMS.viewStart, i));
    const todayStr = PMS.fmt(new Date());
    const rows = PMS.flatRoomRows();

    let html = `<div class="grid-row header"><div class="cell room">Номер</div>`;
    dates.forEach((d) => {
      const ds = PMS.fmt(d);
      const dow = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'][d.getDay()];
      let cls = 'cell day' + ((d.getDay() === 0 || d.getDay() === 6) ? ' weekend' : '') + (ds === todayStr ? ' today' : '');
      html += `<div class="${cls}" data-date="${ds}">${d.getDate()}<br><small>${dow}</small></div>`;
    });
    html += '</div>';
    rows.forEach((row) => {
      if (row.type === 'category') {
        html += `<div class="grid-row category-row"><div class="cell room">${row.label}</div>`;
        dates.forEach(() => (html += '<div class="cell day"></div>'));
        html += '</div>';
      } else {
        const hk = row.room.hkStatus || 'clean';
        html += `<div class="grid-row"><div class="cell room">${row.room.name} <span class="badge hk-${hk}" style="font-size:9px">${PMS.HK_LABELS[hk][0]}</span></div>`;
        dates.forEach((d) => {
          const ds = PMS.fmt(d);
          html += `<div class="cell day" data-date="${ds}" data-room-id="${row.room.id}"></div>`;
        });
        html += '</div>';
      }
    });
    PMS.$('pmsGrid').innerHTML = html;
    PMS.$('legend').innerHTML = Object.entries(PMS.STATUS_LABELS)
      .map(([c, l]) => `<span><span class="legend-dot ${c}"></span>${l}</span>`)
      .join('');

    const layer = PMS.$('bookingsLayer');
    layer.innerHTML = '';
    const viewEnd = PMS.addDays(PMS.viewStart, PMS.totalDays);
    PMS.state.bookings
      .filter((b) => {
        if (PMS.filterStatus && b.status !== PMS.filterStatus) return false;
        if (PMS.searchQuery && !b.guest.toLowerCase().includes(PMS.searchQuery)) return false;
        if (b.status === 'status-cancelled') return false;
        return PMS.parseDate(b.checkOut) > PMS.viewStart && PMS.parseDate(b.checkIn) < viewEnd;
      })
      .forEach((b) => {
        const y = PMS.roomRowIndex(b.roomId);
        if (y < 0) return;
        const ci = PMS.parseDate(b.checkIn);
        const co = PMS.parseDate(b.checkOut);
        const vs = ci < PMS.viewStart ? PMS.viewStart : ci;
        const ve = co > viewEnd ? viewEnd : co;
        const si = PMS.daysBetween(PMS.viewStart, vs);
        const nights = PMS.daysBetween(vs, ve);
        if (nights <= 0) return;
        const card = document.createElement('div');
        card.className = `booking-card ${b.status}${b.vipLevel ? ' vip' : ''}`;
        card.style.cssText = `left:${si * PMS.DAY_W + 1}px;top:${y}px;width:${nights * PMS.DAY_W - 3}px`;
        card.innerHTML = `<span class="guest-name">${PMS.esc(b.guest)}</span>`;
        card.onclick = (e) => {
          e.stopPropagation();
          PMS.openBookingModal(b.id);
        };
        layer.appendChild(card);
      });

    let h = PMS.HDR_H;
    rows.forEach((r) => (h += r.type === 'category' ? PMS.CAT_H : PMS.ROW_H));
    layer.style.height = h - PMS.HDR_H + 'px';
    PMS.$('pmsContainer').style.minHeight = h + 'px';

    PMS.$('pmsGrid').querySelectorAll('.cell.day[data-room-id]').forEach((cell) => {
      cell.onclick = () =>
        PMS.openBookingModal(null, {
          roomId: +cell.dataset.roomId,
          checkIn: cell.dataset.date,
          checkOut: PMS.fmt(PMS.addDays(PMS.parseDate(cell.dataset.date), 1)),
        });
    });
  };

  PMS.renderReservations = function () {
    const q = (PMS.$('resSearch').value || '').toLowerCase();
    const st = PMS.$('resFilter').value;
    const src = PMS.$('resSource').value;
    const srcSel = PMS.$('resSource');
    if (!srcSel.dataset.init) {
      PMS.SOURCES.forEach((s) => {
        const o = document.createElement('option');
        o.value = s;
        o.textContent = s;
        srcSel.appendChild(o);
      });
      srcSel.dataset.init = 1;
    }

    const rows = PMS.state.bookings
      .filter((b) => {
        if (st && b.status !== st) return false;
        if (src && b.source !== src) return false;
        if (q && !b.guest.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.checkIn.localeCompare(a.checkIn));

    PMS.$('resTable').querySelector('tbody').innerHTML =
      rows
        .map((b) => {
          const nights = PMS.daysBetween(PMS.parseDate(b.checkIn), PMS.parseDate(b.checkOut));
          return `<tr><td>${b.id}</td><td>${PMS.esc(b.guest)}</td><td>${PMS.vipBadge(b.vipLevel)}</td><td>${PMS.getRoom(b.roomId)?.name || b.roomId}</td>
    <td>${b.checkIn}</td><td>${b.checkOut}</td><td>${nights}</td><td>${(b.price || 0).toLocaleString('ru-RU')} ${PMS.sym()}</td><td>${PMS.esc(b.source || '')}</td><td>${PMS.statusBadge(b.status)}</td>
    <td><button class="btn btn-secondary btn-sm" onclick="PMS.App.editBooking(${b.id})">✎</button></td></tr>`;
        })
        .join('') || '<tr><td colspan="11" class="empty-state">Нет бронирований</td></tr>';
  };

  PMS.renderFrontDesk = function () {
    const today = PMS.fmt(new Date());
    const arrivals = PMS.state.bookings.filter((b) => b.checkIn === today && ['status-confirmed', 'status-pending'].includes(b.status));
    const departures = PMS.state.bookings.filter((b) => b.checkOut === today && b.status === 'status-checkedin');
    const inHouse = PMS.state.bookings.filter(PMS.isInHouse);

    const card = (b, action, fn) =>
      `<div class="arrival-card"><span>${PMS.vipBadge(b.vipLevel)} <strong>${PMS.esc(b.guest)}</strong><br><small>№${PMS.getRoom(b.roomId)?.name} · ${b.checkIn}→${b.checkOut}</small></span>
    <button class="btn btn-gold btn-sm" onclick="PMS.App.${fn}(${b.id})">${action}</button></div>`;

    PMS.$('fdArrivals').innerHTML = arrivals.length ? arrivals.map((b) => card(b, 'Check-in', 'checkIn')).join('') : '<div class="empty-state">Нет</div>';
    PMS.$('fdDepartures').innerHTML = departures.length ? departures.map((b) => card(b, 'Check-out', 'checkOut')).join('') : '<div class="empty-state">Нет</div>';
    PMS.$('fdInHouse').innerHTML = inHouse.length
      ? `<table class="data"><thead><tr><th>Гость</th><th>Номер</th><th>Выезд</th><th>Баланс</th><th></th></tr></thead><tbody>
    ${inHouse
      .map(
        (b) => `<tr><td>${PMS.esc(b.guest)} ${PMS.vipBadge(b.vipLevel)}</td><td>${PMS.getRoom(b.roomId)?.name}</td><td>${b.checkOut}</td>
    <td>${PMS.folioBalance(b.id).toLocaleString('ru-RU')} ${PMS.sym()}</td><td><button class="btn btn-secondary btn-sm" onclick="PMS.App.editBooking(${b.id})">Folio</button></td></tr>`
      )
      .join('')}
  </tbody></table>`
      : '<div class="empty-state">Нет проживающих</div>';
  };

  PMS.renderHousekeeping = function () {
    const f = PMS.$('hkFilter').value;
    const rooms = PMS.state.rooms.filter((r) => !f || r.hkStatus === f);
    PMS.$('hkGrid').innerHTML = rooms
      .map((r) => {
        const busy = PMS.state.bookings.some((b) => PMS.isInHouse(b) && b.roomId === r.id);
        const guest = busy ? PMS.state.bookings.find((b) => PMS.isInHouse(b) && b.roomId === r.id) : null;
        return `<div class="hk-card">
      <div class="room-num">${r.name}</div><small>${r.category} · этаж ${r.floor || 1}</small>
      ${guest ? `<p style="font-size:11px;margin:8px 0">👤 ${PMS.esc(guest.guest)}</p>` : ''}
      <select onchange="PMS.App.setHkStatus(${r.id},this.value)" style="margin-top:8px">
        ${Object.entries(PMS.HK_LABELS)
          .map(([k, v]) => `<option value="${k}" ${r.hkStatus === k ? 'selected' : ''}>${v}</option>`)
          .join('')}
      </select>
      <select onchange="PMS.App.setHkAssign(${r.id},this.value)" style="margin-top:6px">
        <option value="">Горничная —</option>
        ${PMS.state.hkStaff.map((s) => `<option value="${s.id}" ${r.hkAssign == s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
      </select>
    </div>`;
      })
      .join('');
  };

  PMS.renderGuests = function () {
    const q = (PMS.$('guestSearch').value || '').toLowerCase();
    const guests = PMS.state.guests.filter((g) => !q || g.name.toLowerCase().includes(q) || (g.phone || '').includes(q));
    PMS.$('guestTable').querySelector('tbody').innerHTML =
      guests
        .map((g) => {
          const visits = PMS.state.bookings.filter((b) => b.guestId === g.id || b.guest === g.name).length;
          const spent = PMS.state.bookings.filter((b) => b.guestId === g.id).reduce((s, b) => s + (b.price || 0), 0);
          return `<tr><td><strong>${PMS.esc(g.name)}</strong></td><td>${PMS.vipBadge(g.vipLevel)}</td>
    <td>${PMS.esc(g.phone || '')}<br><small>${PMS.esc(g.email || '')}</small></td><td>${PMS.esc(g.passport || '—')}</td>
    <td>${visits}</td><td>${spent.toLocaleString('ru-RU')} ${PMS.sym()}</td>
    <td><small>${PMS.esc((g.preferences || '').slice(0, 50))}</small></td>
    <td><button class="btn btn-secondary btn-sm" onclick="PMS.App.editGuest(${g.id})">✎</button></td></tr>`;
        })
        .join('') || '<tr><td colspan="8" class="empty-state">Нет гостей</td></tr>';
  };

  PMS.renderFolio = function () {
    const sel = PMS.$('folioBooking');
    const active = PMS.state.bookings.filter((b) => b.status !== 'status-cancelled' && b.status !== 'status-checkedout');
    sel.innerHTML = active.map((b) => `<option value="${b.id}">#${b.id} ${PMS.esc(b.guest)} — №${PMS.getRoom(b.roomId)?.name}</option>`).join('');
    if (!sel.value && active[0]) sel.value = active[0].id;
    PMS.renderFolioDetail();
  };

  PMS.renderFolioDetail = function () {
    const bid = +PMS.$('folioBooking').value;
    if (!bid) {
      PMS.$('folioCharges').innerHTML = '';
      return;
    }
    const b = PMS.getBooking(bid);
    PMS.$('folioGuestInfo').innerHTML = `${PMS.esc(b.guest)} · ${b.checkIn} — ${b.checkOut} · ${PMS.vipBadge(b.vipLevel)}`;
    const f = PMS.ensureFolio(bid);
    let html = f.charges
      .map((c) => `<div class="folio-charge"><span>${PMS.esc(c.desc)} <small>(${c.type})</small></span><span>${c.amount.toLocaleString('ru-RU')} ${PMS.sym()}</span></div>`)
      .join('');
    html += f.payments
      .map(
        (p) =>
          `<div class="folio-charge" style="color:var(--success)"><span>Оплата (${p.method})</span><span>−${p.amount.toLocaleString('ru-RU')} ${PMS.sym()}</span></div>`
      )
      .join('');
    PMS.$('folioCharges').innerHTML = html || '<div class="empty-state">Нет операций</div>';
    const bal = PMS.folioBalance(bid);
    PMS.$('folioBalance').textContent = `Баланс: ${bal.toLocaleString('ru-RU')} ${PMS.sym()}`;
    PMS.$('folioBalance').style.color = bal > 0 ? 'var(--warning)' : 'var(--success)';
  };

  PMS.renderMinibar = function () {
    PMS.$('minibarCatalog').querySelector('tbody').innerHTML = PMS.state.minibarItems
      .map(
        (i) =>
          `<tr><td>${PMS.esc(i.name)}</td><td>${i.price.toLocaleString('ru-RU')} ${PMS.sym()}</td><td><button class="btn btn-danger btn-sm" onclick="PMS.App.delMbItem(${i.id})">×</button></td></tr>`
      )
      .join('');
    const active = PMS.state.bookings.filter(PMS.isInHouse);
    PMS.$('mbBooking').innerHTML = active.map((b) => `<option value="${b.id}">№${PMS.getRoom(b.roomId)?.name} — ${PMS.esc(b.guest)}</option>`).join('');
    PMS.$('mbItem').innerHTML = PMS.state.minibarItems.map((i) => `<option value="${i.id}">${i.name} — ${i.price} ${PMS.sym()}</option>`).join('');
  };

  PMS.renderConcierge = function () {
    const f = PMS.$('taskFilter').value;
    const tasks = PMS.state.tasks.filter((t) => {
      if (f === 'open') return t.status === 'open';
      if (f === 'done') return t.status === 'done';
      return true;
    });
    PMS.$('taskTable').querySelector('tbody').innerHTML =
      tasks
        .map((t) => {
          const b = t.bookingId ? PMS.getBooking(t.bookingId) : null;
          const pri = { urgent: '🔴', high: '🟠', normal: '⚪' }[t.priority] || '';
          return `<tr><td>${pri} ${t.priority}</td><td>${t.type}</td><td>${PMS.esc(t.desc)}</td><td>${t.roomId ? PMS.getRoom(t.roomId)?.name : '—'}</td>
    <td>${b ? PMS.esc(b.guest) : '—'}</td><td>${t.status === 'open' ? '<span class="badge status-pending">Открыта</span>' : '<span class="badge status-checkedout">Готово</span>'}</td>
    <td>${t.status === 'open' ? `<button class="btn btn-gold btn-sm" onclick="PMS.App.completeTask(${t.id})">✓</button> <button class="btn btn-secondary btn-sm" onclick="PMS.App.editTask(${t.id})">✎</button>` : ''}</td></tr>`;
        })
        .join('') || '<tr><td colspan="7" class="empty-state">Нет задач</td></tr>';
  };

  PMS.renderReports = function () {
    const total = PMS.state.rooms.length;
    const inHouse = PMS.state.bookings.filter(PMS.isInHouse);
    const occ = total ? Math.round((inHouse.length / total) * 100) : 0;
    const monthStart = PMS.fmt(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
    const monthBookings = PMS.state.bookings.filter((b) => b.checkIn >= monthStart && b.status !== 'status-cancelled');
    const revenue = monthBookings.reduce((s, b) => s + (b.price || 0), 0);
    const nights = monthBookings.reduce((s, b) => s + PMS.daysBetween(PMS.parseDate(b.checkIn), PMS.parseDate(b.checkOut)), 0);
    const adr = nights ? Math.round(revenue / nights) : 0;
    const revpar = total ? Math.round(revenue / (total * 30)) : 0;

    PMS.$('reportStats').innerHTML = `
    <div class="stat-card"><div class="value">${revenue.toLocaleString('ru-RU')} ${PMS.sym()}</div><div class="label">Выручка (мес.)</div></div>
    <div class="stat-card"><div class="value">${occ}%</div><div class="label">Occupancy</div></div>
    <div class="stat-card"><div class="value">${adr.toLocaleString('ru-RU')}</div><div class="label">ADR</div></div>
    <div class="stat-card"><div class="value">${revpar.toLocaleString('ru-RU')}</div><div class="label">RevPAR</div></div>
  `;

    const byCat = {};
    monthBookings.forEach((b) => {
      const c = PMS.getRoom(b.roomId)?.category || '?';
      byCat[c] = (byCat[c] || 0) + (b.price || 0);
    });
    PMS.$('reportByCategory').innerHTML =
      Object.entries(byCat)
        .map(([c, v]) => `<div class="folio-charge"><span>${c}</span><span>${v.toLocaleString('ru-RU')} ${PMS.sym()}</span></div>`)
        .join('') || '<div class="empty-state">—</div>';

    const bySrc = {};
    monthBookings.forEach((b) => {
      bySrc[b.source || '?'] = (bySrc[b.source || '?'] || 0) + 1;
    });
    PMS.$('reportBySource').innerHTML = Object.entries(bySrc)
      .map(([s, n]) => `<div class="folio-charge"><span>${s}</span><span>${n} брон.</span></div>`)
      .join('');

    PMS.$('reportKpi').querySelector('tbody').innerHTML = `
    <tr><td>Средний чек проживания</td><td>${adr.toLocaleString('ru-RU')} ${PMS.sym()}</td></tr>
    <tr><td>Бронирований за месяц</td><td>${monthBookings.length}</td></tr>
    <tr><td>VIP In-House</td><td>${inHouse.filter((b) => b.vipLevel).length}</td></tr>
    <tr><td>Гостей в CRM</td><td>${PMS.state.guests.length}</td></tr>
    <tr><td>Открытых задач Concierge</td><td>${PMS.state.tasks.filter((t) => t.status === 'open').length}</td></tr>
  `;
  };

  PMS.renderSettings = function () {
    PMS.$('setHotelName').value = PMS.state.settings.hotelName;
    PMS.$('setCurrency').value = PMS.state.settings.currency;
    PMS.$('setCheckIn').value = PMS.state.settings.checkInTime;
    PMS.$('setCheckOut').value = PMS.state.settings.checkOutTime;
    PMS.$('ratesEditor').innerHTML = Object.entries(PMS.state.rates)
      .map(
        ([cat, rate]) =>
          `<div class="form-row" style="margin-bottom:8px"><input value="${PMS.esc(cat)}" data-cat readonly style="flex:1"><input type="number" value="${rate}" data-rate-cat="${PMS.esc(cat)}" style="width:120px"> ${PMS.sym()}</div>`
      )
      .join('');
  };

  PMS.fillBookingForm = function () {
    PMS.$('roomSelect').innerHTML = PMS.state.rooms.map((r) => `<option value="${r.id}">${r.name} — ${r.category}</option>`).join('');
    PMS.$('bookingSource').innerHTML = PMS.SOURCES.map((s) => `<option value="${s}">${s}</option>`).join('');
    PMS.$('statusSelect').innerHTML = Object.entries(PMS.STATUS_LABELS)
      .map(([v, l]) => `<option value="${v}">${l}</option>`)
      .join('');
    PMS.$('guestSelect').innerHTML =
      '<option value="">— Новый —</option>' + PMS.state.guests.map((g) => `<option value="${g.id}">${PMS.esc(g.name)}</option>`).join('');
  };

  PMS.openBookingModal = function (id, preset) {
    PMS.fillBookingForm();
    PMS.$('formError').classList.remove('visible');
    if (id) {
      const b = PMS.getBooking(id);
      PMS.$('modalTitle').textContent = 'Бронь #' + b.id;
      PMS.$('bookingId').value = b.id;
      PMS.$('guestSelect').value = b.guestId || '';
      PMS.$('guestName').value = b.guest;
      PMS.$('guestPhone').value = b.phone || '';
      PMS.$('guestEmail').value = b.email || '';
      PMS.$('vipLevel').value = b.vipLevel || '';
      PMS.$('checkIn').value = b.checkIn;
      PMS.$('checkOut').value = b.checkOut;
      PMS.$('roomSelect').value = b.roomId;
      PMS.$('statusSelect').value = b.status;
      PMS.$('price').value = b.price || '';
      PMS.$('notes').value = b.notes || '';
      PMS.$('bookingSource').value = b.source || 'Direct';
      PMS.$('mealPlan').value = b.mealPlan || 'BB';
      PMS.$('adults').value = b.adults || 1;
      PMS.$('children').value = b.children || 0;
      PMS.$('btnDelete').style.display = 'block';
    } else {
      PMS.$('modalTitle').textContent = 'Новое бронирование';
      PMS.$('bookingId').value = '';
      ['guestName', 'guestPhone', 'guestEmail', 'notes', 'price'].forEach((i) => (PMS.$(i).value = ''));
      PMS.$('checkIn').value = preset?.checkIn || PMS.fmt(PMS.viewStart);
      PMS.$('checkOut').value = preset?.checkOut || PMS.fmt(PMS.addDays(PMS.viewStart, 1));
      PMS.$('statusSelect').value = 'status-pending';
      PMS.$('vipLevel').value = '';
      PMS.$('bookingSource').value = 'Direct';
      PMS.$('mealPlan').value = 'BB';
      PMS.$('adults').value = 1;
      PMS.$('children').value = 0;
      PMS.$('btnDelete').style.display = 'none';
      if (preset?.roomId) PMS.$('roomSelect').value = preset.roomId;
    }
    PMS.openModal('bookingModal');
  };

  PMS.saveBooking = function () {
    const guest = PMS.$('guestName').value.trim();
    const checkIn = PMS.$('checkIn').value;
    const checkOut = PMS.$('checkOut').value;
    if (!guest || !checkIn || !checkOut) {
      PMS.$('formError').textContent = 'Заполните обязательные поля';
      PMS.$('formError').classList.add('visible');
      return;
    }
    if (PMS.parseDate(checkOut) <= PMS.parseDate(checkIn)) {
      PMS.$('formError').textContent = 'Выезд позже заезда';
      PMS.$('formError').classList.add('visible');
      return;
    }
    const booking = {
      id: PMS.$('bookingId').value ? +PMS.$('bookingId').value : PMS.nextIds.booking++,
      guestId: +PMS.$('guestSelect').value || null,
      roomId: +PMS.$('roomSelect').value,
      guest,
      phone: PMS.$('guestPhone').value.trim(),
      email: PMS.$('guestEmail').value.trim(),
      checkIn,
      checkOut,
      status: PMS.$('statusSelect').value,
      price: +PMS.$('price').value || 0,
      vipLevel: PMS.$('vipLevel').value,
      source: PMS.$('bookingSource').value,
      mealPlan: PMS.$('mealPlan').value,
      adults: +PMS.$('adults').value || 1,
      children: +PMS.$('children').value || 0,
      notes: PMS.$('notes').value.trim(),
    };
    if (PMS.hasConflict(booking, booking.id)) {
      PMS.$('formError').textContent = 'Конфликт: номер занят';
      PMS.$('formError').classList.add('visible');
      return;
    }
    const idx = PMS.state.bookings.findIndex((b) => b.id === booking.id);
    if (idx >= 0) PMS.state.bookings[idx] = booking;
    else PMS.state.bookings.push(booking);
    if (booking.status === 'status-checkedin') {
      const r = PMS.getRoom(booking.roomId);
      if (r) r.hkStatus = 'dirty';
    }
    PMS.saveState();
    PMS.closeModals();
    if (PMS.onUpdate) PMS.onUpdate();
    PMS.showToast('Сохранено');
  };

  PMS.deleteBooking = function () {
    const id = +PMS.$('bookingId').value;
    if (!id || !confirm('Удалить?')) return;
    PMS.state.bookings = PMS.state.bookings.filter((b) => b.id !== id);
    delete PMS.state.folios[id];
    PMS.saveState();
    PMS.closeModals();
    if (PMS.onUpdate) PMS.onUpdate();
    PMS.showToast('Удалено');
  };

  PMS.checkIn = function (id) {
    const b = PMS.getBooking(id);
    if (!b) return;
    b.status = 'status-checkedin';
    const r = PMS.getRoom(b.roomId);
    if (r) r.hkStatus = 'dirty';
    PMS.saveState();
    if (PMS.onUpdate) PMS.onUpdate();
    PMS.showToast(`Check-in: ${b.guest}`);
  };

  PMS.checkOut = function (id) {
    const b = PMS.getBooking(id);
    if (!b) return;
    const bal = PMS.folioBalance(id);
    if (bal > 0 && !confirm(`Баланс ${bal} ${PMS.sym()}. Выселить?`)) return;
    b.status = 'status-checkedout';
    const r = PMS.getRoom(b.roomId);
    if (r) r.hkStatus = 'dirty';
    PMS.saveState();
    if (PMS.onUpdate) PMS.onUpdate();
    PMS.showToast(`Check-out: ${b.guest}`);
  };

  PMS.openGuestModal = function (id) {
    if (id) {
      const g = PMS.getGuest(id);
      PMS.$('guestModalTitle').textContent = g.name;
      PMS.$('guestId').value = g.id;
      ['gName', 'gPhone', 'gEmail', 'gNationality', 'gPassport', 'gAllergies', 'gPreferences', 'gNotes'].forEach((el, i) => {
        const keys = ['name', 'phone', 'email', 'nationality', 'passport', 'allergies', 'preferences', 'notes'];
        PMS.$(el).value = g[keys[i]] || '';
      });
      PMS.$('gVip').value = g.vipLevel || '';
      PMS.$('btnDeleteGuest').style.display = 'block';
    } else {
      PMS.$('guestModalTitle').textContent = 'Новый гость';
      PMS.$('guestId').value = '';
      ['gName', 'gPhone', 'gEmail', 'gNationality', 'gPassport', 'gAllergies', 'gPreferences', 'gNotes'].forEach((el) => (PMS.$(el).value = ''));
      PMS.$('gVip').value = '';
      PMS.$('btnDeleteGuest').style.display = 'none';
    }
    PMS.openModal('guestModal');
  };

  PMS.saveGuest = function () {
    const name = PMS.$('gName').value.trim();
    if (!name) return;
    const g = {
      id: PMS.$('guestId').value ? +PMS.$('guestId').value : PMS.nextIds.guest++,
      name,
      phone: PMS.$('gPhone').value.trim(),
      email: PMS.$('gEmail').value.trim(),
      nationality: PMS.$('gNationality').value.trim(),
      passport: PMS.$('gPassport').value.trim(),
      vipLevel: PMS.$('gVip').value,
      allergies: PMS.$('gAllergies').value.trim(),
      preferences: PMS.$('gPreferences').value.trim(),
      notes: PMS.$('gNotes').value.trim(),
      loyaltyPoints: 0,
    };
    const idx = PMS.state.guests.findIndex((x) => x.id === g.id);
    if (idx >= 0) {
      g.loyaltyPoints = PMS.state.guests[idx].loyaltyPoints;
      PMS.state.guests[idx] = g;
    } else PMS.state.guests.push(g);
    PMS.saveState();
    PMS.closeModals();
    if (PMS.onUpdate) PMS.onUpdate();
    PMS.showToast('Гость сохранён');
  };

  PMS.openTaskModal = function (id) {
    PMS.$('taskRoom').innerHTML = '<option value="">—</option>' + PMS.state.rooms.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
    PMS.$('taskBooking').innerHTML =
      '<option value="">—</option>' + PMS.state.bookings.filter(PMS.isInHouse).map((b) => `<option value="${b.id}">${PMS.esc(b.guest)}</option>`).join('');
    if (id) {
      const t = PMS.state.tasks.find((x) => x.id === id);
      PMS.$('taskId').value = t.id;
      PMS.$('taskType').value = t.type;
      PMS.$('taskPriority').value = t.priority;
      PMS.$('taskDesc').value = t.desc;
      PMS.$('taskRoom').value = t.roomId || '';
      PMS.$('taskBooking').value = t.bookingId || '';
    } else {
      PMS.$('taskId').value = '';
      PMS.$('taskDesc').value = '';
    }
    PMS.openModal('taskModal');
  };

  PMS.saveTask = function () {
    const t = {
      id: PMS.$('taskId').value ? +PMS.$('taskId').value : PMS.nextIds.task++,
      type: PMS.$('taskType').value,
      priority: PMS.$('taskPriority').value,
      desc: PMS.$('taskDesc').value.trim(),
      roomId: +PMS.$('taskRoom').value || null,
      bookingId: +PMS.$('taskBooking').value || null,
      status: 'open',
      created: PMS.fmt(new Date()),
    };
    const idx = PMS.state.tasks.findIndex((x) => x.id === t.id);
    if (idx >= 0) t.status = PMS.state.tasks[idx].status;
    if (idx >= 0) PMS.state.tasks[idx] = t;
    else PMS.state.tasks.push(t);
    PMS.saveState();
    PMS.closeModals();
    if (PMS.onUpdate) PMS.onUpdate();
    PMS.showToast('Задача сохранена');
  };

  PMS.setHkStatus = function (roomId, status) {
    const r = PMS.getRoom(roomId);
    if (r) {
      r.hkStatus = status;
      PMS.saveState();
      if (PMS.onUpdate) PMS.onUpdate();
    }
  };

  PMS.setHkAssign = function (roomId, staffId) {
    const r = PMS.getRoom(roomId);
    if (r) {
      r.hkAssign = staffId ? +staffId : null;
      PMS.saveState();
    }
  };

  PMS.App = {
    editBooking: PMS.openBookingModal,
    editGuest: PMS.openGuestModal,
    editTask: PMS.openTaskModal,
    checkIn: PMS.checkIn,
    checkOut: PMS.checkOut,
    setHkStatus: PMS.setHkStatus,
    setHkAssign: PMS.setHkAssign,
    completeTask: function (id) {
      const t = PMS.state.tasks.find((x) => x.id === id);
      if (t) {
        t.status = 'done';
        PMS.saveState();
        if (PMS.onUpdate) PMS.onUpdate();
      }
    },
    delMbItem: function (id) {
      PMS.state.minibarItems = PMS.state.minibarItems.filter((i) => i.id !== id);
      PMS.saveState();
      if (PMS.onUpdate) PMS.onUpdate();
    },
  };
})();
