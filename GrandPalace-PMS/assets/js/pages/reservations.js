(async function () {
  await PMS.initCommon('reservations');
  PMS.onUpdate = function () { PMS.renderReservations(); };
  PMS.onUpdate();
  PMS.$('resSearch')?.addEventListener('input', PMS.onUpdate);
  PMS.$('resFilter')?.addEventListener('change', PMS.onUpdate);
  PMS.$('resSource')?.addEventListener('change', PMS.onUpdate);
})();
