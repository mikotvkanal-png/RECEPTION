(async function () {
  await PMS.initCommon('settings');
  PMS.onUpdate = function () { PMS.renderSettings(); };
  PMS.onUpdate();
  PMS.$('btnSaveSettings')?.addEventListener('click', function () {
    PMS.state.settings.hotelName = PMS.$('setHotelName').value;
    PMS.state.settings.currency = PMS.$('setCurrency').value;
    PMS.state.settings.checkInTime = PMS.$('setCheckIn').value;
    PMS.state.settings.checkOutTime = PMS.$('setCheckOut').value;
    document.querySelectorAll('[data-rate-cat]').forEach(function (inp) {
      var cat = inp.dataset.rateCat;
      if (PMS.state.rates[cat] !== undefined) PMS.state.rates[cat] = +inp.value;
    });
    PMS.saveState();
    PMS.initLayout('settings');
    PMS.onUpdate();
    PMS.showToast('Настройки сохранены');
  });
  PMS.$('btnResetData')?.addEventListener('click', function () {
    if (confirm('Сбросить все данные к демо?')) {
      PMS.state = PMS.defaultState();
      PMS.updateNextIds();
      PMS.saveState();
      PMS.initLayout('settings');
      PMS.onUpdate();
      PMS.showToast('Сброшено');
    }
  });
})();
