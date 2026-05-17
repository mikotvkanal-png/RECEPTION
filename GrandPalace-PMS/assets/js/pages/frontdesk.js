(async function () {
  await PMS.initCommon('frontdesk');
  PMS.onUpdate = function () { PMS.renderFrontDesk(); };
  PMS.onUpdate();
})();
