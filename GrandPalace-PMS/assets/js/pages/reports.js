(async function () {
  await PMS.initCommon('reports');
  PMS.onUpdate = function () { PMS.renderReports(); };
  PMS.onUpdate();
})();
