(async function () {
  await PMS.initCommon('minibar');
  PMS.onUpdate = function () { PMS.renderMinibar(); };
  PMS.onUpdate();
  PMS.$('btnAddMbItem')?.addEventListener('click', function () {
    var name = PMS.$('newMbName').value.trim(), price = +PMS.$('newMbPrice').value;
    if (!name || !price) return;
    PMS.state.minibarItems.push({ id: Date.now(), name: name, price: price });
    PMS.saveState(); PMS.onUpdate();
    PMS.$('newMbName').value = ''; PMS.$('newMbPrice').value = '';
  });
  PMS.$('btnPostMinibar')?.addEventListener('click', function () {
    var bid = +PMS.$('mbBooking').value, item = PMS.state.minibarItems.find(function (i) { return i.id === +PMS.$('mbItem').value; });
    var qty = +PMS.$('mbQty').value || 1;
    if (!bid || !item) return;
    PMS.ensureFolio(bid).charges.push({ id: Date.now(), type: 'minibar', desc: item.name + ' ×' + qty, amount: item.price * qty, date: PMS.fmt(new Date()) });
    PMS.saveState(); PMS.showToast('Списано на folio');
  });
})();
