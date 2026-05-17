(async function () {
  await PMS.initCommon('guests');
  PMS.onUpdate = function () { PMS.renderGuests(); };
  PMS.onUpdate();
  PMS.$('guestSearch')?.addEventListener('input', PMS.onUpdate);
  PMS.$('btnNewGuest')?.addEventListener('click', function () { PMS.openGuestModal(null); });
})();
