(async function () {
  await PMS.initCommon('dashboard');
  PMS.onUpdate = function () {
    PMS.renderDashboard();
  };
  PMS.onUpdate();
})();
