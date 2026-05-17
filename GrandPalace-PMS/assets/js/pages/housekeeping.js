(async function () {
  await PMS.initCommon('housekeeping');
  PMS.onUpdate = function () { PMS.renderHousekeeping(); };
  PMS.onUpdate();
  PMS.$('hkFilter')?.addEventListener('change', PMS.onUpdate);
  PMS.$('btnHkRefresh')?.addEventListener('click', PMS.onUpdate);
})();
