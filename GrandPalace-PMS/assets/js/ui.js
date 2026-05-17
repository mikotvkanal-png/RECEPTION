(function () {
  'use strict';

  const PMS = window.PMS;

  PMS.PAGES = [
    { file: 'index.html', id: 'dashboard', title: 'Панель' },
    { file: 'shahmatka.html', id: 'tape', title: 'Шахматка' },
    { file: 'reservations.html', id: 'reservations', title: 'Резервации' },
    { file: 'frontdesk.html', id: 'frontdesk', title: 'Front Desk' },
    { file: 'housekeeping.html', id: 'housekeeping', title: 'Housekeeping' },
    { file: 'guests.html', id: 'guests', title: 'Гости CRM' },
    { file: 'folio.html', id: 'folio', title: 'Счета Folio' },
    { file: 'minibar.html', id: 'minibar', title: 'Минибар' },
    { file: 'concierge.html', id: 'concierge', title: 'Concierge' },
    { file: 'reports.html', id: 'reports', title: 'Отчёты' },
    { file: 'settings.html', id: 'settings', title: 'Настройки' },
  ];

  PMS.initLayout = function (activeId) {
    const hotelName = PMS.state.settings.hotelName;
    const page = PMS.PAGES.find((p) => p.id === activeId) || PMS.PAGES[0];
    document.title = page.title + ' · ' + hotelName + ' ★★★★★';

    const headerEl = document.getElementById('app-header');
    if (headerEl) {
      headerEl.className = 'app-header';
      headerEl.innerHTML = `
  <div>
    <h1><a href="index.html" id="hotelTitle" style="color:inherit;text-decoration:none">${PMS.esc(hotelName)}</a></h1>
    <div class="stars">★★★★★</div>
    <div class="subtitle" id="hotelSubtitle">Luxury PMS · Property Management</div>
  </div>
  <div class="header-actions">
    <span class="user-badge" id="userBadge"></span>
    <button class="btn btn-secondary btn-sm" id="btnExport">Экспорт</button>
    <button class="btn btn-secondary btn-sm" id="btnImport">Импорт</button>
    <input type="file" id="importFile" accept=".json" hidden>
    <button class="btn btn-gold" id="btnNewBooking">+ Бронирование</button>
    <button class="btn btn-secondary btn-sm" id="btnLogout">Выход</button>
  </div>`;
    }

    const badge = document.getElementById('userBadge');
    const logoutBtn = document.getElementById('btnLogout');
    if (PMS.currentUser && badge) {
      badge.textContent = PMS.currentUser.fullName || PMS.currentUser.username;
      badge.title = (PMS.currentUser.role || 'admin') + ' · ' + PMS.currentUser.username;
    }
    if (logoutBtn) {
      logoutBtn.style.display = PMS.useApi ? '' : 'none';
      logoutBtn.onclick = function () {
        PMS.Auth.logout();
      };
    }

    const navEl = document.getElementById('app-nav');
    if (navEl) {
      navEl.className = 'nav-tabs';
      navEl.innerHTML = PMS.PAGES.map(
        (p) =>
          `<a class="nav-tab${p.id === activeId ? ' active' : ''}" href="${p.file}">${p.title}</a>`
      ).join('');
    }

    if (!document.getElementById('toast')) {
      const toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
  };

  PMS.injectModals = function () {
    const root = document.getElementById('app-modals');
    if (!root) return;
    root.innerHTML = `<!-- BOOKING MODAL -->
<div class="modal-overlay" id="bookingModal">
  <div class="modal wide">
    <div class="modal-header"><h2 id="modalTitle">Бронирование</h2><button class="modal-close" data-close>&times;</button></div>
    <div class="modal-body">
      <input type="hidden" id="bookingId">
      <div class="form-row">
        <div class="form-group"><label>Гость из CRM</label><select id="guestSelect"><option value="">— Новый гость —</option></select></div>
        <div class="form-group"><label>VIP уровень</label><select id="vipLevel"><option value="">Стандарт</option><option value="silver">Silver</option><option value="gold">Gold</option><option value="platinum">Platinum</option><option value="ambassador">Ambassador</option></select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>ФИО *</label><input id="guestName"></div>
        <div class="form-group"><label>Телефон</label><input id="guestPhone"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Email</label><input type="email" id="guestEmail"></div>
        <div class="form-group"><label>Источник</label><select id="bookingSource"></select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Заезд *</label><input type="date" id="checkIn"></div>
        <div class="form-group"><label>Выезд *</label><input type="date" id="checkOut"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Номер *</label><select id="roomSelect"></select></div>
        <div class="form-group"><label>Тарифный план</label><select id="mealPlan"><option value="RO">RO — только номер</option><option value="BB">BB — завтрак</option><option value="HB">HB — полупансион</option><option value="FB">FB — полный пансион</option><option value="AI">AI — всё включено</option></select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Взрослые</label><input type="number" id="adults" min="1" value="1"></div>
        <div class="form-group"><label>Дети</label><input type="number" id="children" min="0" value="0"></div>
        <div class="form-group"><label>Сумма</label><input type="number" id="price" min="0" step="100"></div>
        <div class="form-group"><label>Статус</label><select id="statusSelect"></select></div>
      </div>
      <div class="form-group"><label>Особые пожелания</label><textarea id="notes" rows="2" placeholder="Подушки, поздний заезд, трансфер..."></textarea></div>
      <p class="form-error" id="formError"></p>
    </div>
    <div class="modal-footer">
      <button class="btn btn-danger" id="btnDelete" style="margin-right:auto;display:none">Удалить</button>
      <button class="btn btn-secondary" data-close>Отмена</button>
      <button class="btn btn-gold" id="btnSave">Сохранить</button>
    </div>
  </div>
</div>

<!-- GUEST MODAL -->
<div class="modal-overlay" id="guestModal">
  <div class="modal wide">
    <div class="modal-header"><h2 id="guestModalTitle">Профиль гостя</h2><button class="modal-close" data-close>&times;</button></div>
    <div class="modal-body">
      <input type="hidden" id="guestId">
      <div class="form-row">
        <div class="form-group"><label>ФИО *</label><input id="gName"></div>
        <div class="form-group"><label>VIP</label><select id="gVip"><option value="">Стандарт</option><option value="silver">Silver</option><option value="gold">Gold</option><option value="platinum">Platinum</option><option value="ambassador">Ambassador</option></select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Телефон</label><input id="gPhone"></div>
        <div class="form-group"><label>Email</label><input id="gEmail"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Гражданство</label><input id="gNationality"></div>
        <div class="form-group"><label>Паспорт</label><input id="gPassport"></div>
      </div>
      <div class="form-group"><label>Аллергии / диета</label><input id="gAllergies" placeholder="Орехи, глютен, веган..."></div>
      <div class="form-group"><label>Предпочтения (5★ сервис)</label><textarea id="gPreferences" rows="3" placeholder="Подушки memory foam, газета FT, красное вино, этаж высокий..."></textarea></div>
      <div class="form-group"><label>Заметки персонала</label><textarea id="gNotes" rows="2"></textarea></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-danger" id="btnDeleteGuest" style="margin-right:auto;display:none">Удалить</button>
      <button class="btn btn-secondary" data-close>Отмена</button>
      <button class="btn btn-gold" id="btnSaveGuest">Сохранить</button>
    </div>
  </div>
</div>

<!-- TASK MODAL -->
<div class="modal-overlay" id="taskModal">
  <div class="modal">
    <div class="modal-header"><h2>Задача Concierge</h2><button class="modal-close" data-close>&times;</button></div>
    <div class="modal-body">
      <input type="hidden" id="taskId">
      <div class="form-row">
        <div class="form-group"><label>Тип</label><select id="taskType"><option value="transfer">Трансфер</option><option value="restaurant">Ресторан</option><option value="spa">СПА</option><option value="flowers">Цветы</option><option value="ticket">Билеты</option><option value="other">Другое</option></select></div>
        <div class="form-group"><label>Приоритет</label><select id="taskPriority"><option value="normal">Обычный</option><option value="high">Высокий</option><option value="urgent">Срочный</option></select></div>
      </div>
      <div class="form-group"><label>Описание</label><textarea id="taskDesc" rows="2"></textarea></div>
      <div class="form-row">
        <div class="form-group"><label>Номер</label><select id="taskRoom"><option value="">—</option></select></div>
        <div class="form-group"><label>Бронь</label><select id="taskBooking"><option value="">—</option></select></div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" data-close>Отмена</button>
      <button class="btn btn-gold" id="btnSaveTask">Сохранить</button>
    </div>
  </div>
</div>`;
  };

  PMS.handleExport = function () {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(PMS.state, null, 2)]));
    a.download = 'grand-palace-pms-' + PMS.fmt(new Date()) + '.json';
    a.click();
    PMS.showToast('Экспорт');
  };

  PMS.handleImport = function (e) {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = async function () {
      try {
        PMS.state = PMS.migrate(JSON.parse(r.result));
        await PMS.saveState();
        if (PMS.onUpdate) PMS.onUpdate();
        PMS.showToast('Импорт OK');
      } catch (err) {
        PMS.showToast('Ошибка импорта');
      }
    };
    r.readAsText(f);
    e.target.value = '';
  };

  PMS.wireGlobalEvents = function () {
    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', PMS.closeModals));
    document.querySelectorAll('.modal-overlay').forEach((m) =>
      m.addEventListener('click', function (e) {
        if (e.target === m) PMS.closeModals();
      })
    );
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') PMS.closeModals();
    });

    const btnExport = PMS.$('btnExport');
    const btnImport = PMS.$('btnImport');
    const importFile = PMS.$('importFile');
    const btnNewBooking = PMS.$('btnNewBooking');
    const btnSave = PMS.$('btnSave');
    const btnDelete = PMS.$('btnDelete');
    const btnSaveGuest = PMS.$('btnSaveGuest');
    const btnSaveTask = PMS.$('btnSaveTask');
    const guestSelect = PMS.$('guestSelect');

    if (btnExport) btnExport.addEventListener('click', PMS.handleExport);
    if (btnImport && importFile) {
      btnImport.addEventListener('click', function () {
        importFile.click();
      });
      importFile.addEventListener('change', PMS.handleImport);
    }
    if (btnNewBooking) btnNewBooking.addEventListener('click', function () {
      PMS.openBookingModal(null);
    });
    if (btnSave) btnSave.addEventListener('click', PMS.saveBooking);
    if (btnDelete) btnDelete.addEventListener('click', PMS.deleteBooking);
    if (btnSaveGuest) btnSaveGuest.addEventListener('click', PMS.saveGuest);
    if (btnSaveTask) btnSaveTask.addEventListener('click', PMS.saveTask);
    if (guestSelect) {
      guestSelect.addEventListener('change', function () {
        const g = PMS.getGuest(+guestSelect.value);
        if (g) {
          PMS.$('guestName').value = g.name;
          PMS.$('guestPhone').value = g.phone || '';
          PMS.$('guestEmail').value = g.email || '';
          PMS.$('vipLevel').value = g.vipLevel || '';
        }
      });
    }
  };

  PMS.initCommon = async function (activeId) {
    await PMS.requireAuth();
    await PMS.initCore();
    PMS.initLayout(activeId);
    PMS.injectModals();
    PMS.fillBookingForm();
    PMS.wireGlobalEvents();
  };
})();
