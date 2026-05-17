(async function () {
  await PMS.initCommon('tape');
  PMS.onUpdate = function () {
    PMS.renderTape();
    var rs = PMS.$('rangeStart');
    if (rs) rs.value = PMS.fmt(PMS.viewStart);
  };
  PMS.onUpdate();

  PMS.$('btnPrev')?.addEventListener('click', function () {
    PMS.viewStart = PMS.addDays(PMS.viewStart, -7);
    PMS.onUpdate();
  });
  PMS.$('btnNext')?.addEventListener('click', function () {
    PMS.viewStart = PMS.addDays(PMS.viewStart, 7);
    PMS.onUpdate();
  });
  PMS.$('btnToday')?.addEventListener('click', function () {
    PMS.viewStart = PMS.addDays(PMS.startOfDay(new Date()), -1);
    PMS.onUpdate();
  });
  PMS.$('rangeStart')?.addEventListener('change', function () {
    PMS.viewStart = PMS.parseDate(PMS.$('rangeStart').value);
    PMS.onUpdate();
  });
  PMS.$('daysCount')?.addEventListener('change', function () {
    PMS.totalDays = +PMS.$('daysCount').value;
    PMS.onUpdate();
  });
  PMS.$('filterStatus')?.addEventListener('change', function () {
    PMS.filterStatus = PMS.$('filterStatus').value;
    PMS.onUpdate();
  });
  PMS.$('searchGuest')?.addEventListener('input', function () {
    PMS.searchQuery = PMS.$('searchGuest').value.toLowerCase();
    PMS.onUpdate();
  });
})();
