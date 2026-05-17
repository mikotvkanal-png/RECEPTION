(async function () {
  await PMS.initCommon('concierge');
  PMS.onUpdate = function () { PMS.renderConcierge(); };
  PMS.onUpdate();
  PMS.$('btnNewTask')?.addEventListener('click', function () { PMS.openTaskModal(null); });
  PMS.$('taskFilter')?.addEventListener('change', PMS.onUpdate);
})();
