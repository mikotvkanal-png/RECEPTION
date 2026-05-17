(async function () {
  await PMS.initCommon('folio');
  PMS.onUpdate = function () { PMS.renderFolio(); };
  PMS.onUpdate();
  PMS.$('folioBooking')?.addEventListener('change', PMS.renderFolioDetail);
  PMS.$('btnAddCharge')?.addEventListener('click', function () {
    var bid = +PMS.$('folioBooking').value, amt = +PMS.$('chargeAmount').value, desc = PMS.$('chargeDesc').value.trim();
    if (!bid || !amt) return;
    PMS.ensureFolio(bid).charges.push({ id: Date.now(), type: PMS.$('chargeType').value, desc: desc || PMS.$('chargeType').value, amount: amt, date: PMS.fmt(new Date()) });
    PMS.saveState(); PMS.renderFolioDetail(); PMS.showToast('Начислено');
    PMS.$('chargeAmount').value = ''; PMS.$('chargeDesc').value = '';
  });
  PMS.$('btnAddPayment')?.addEventListener('click', function () {
    var bid = +PMS.$('folioBooking').value, amt = +PMS.$('paymentAmount').value;
    if (!bid || !amt) return;
    PMS.ensureFolio(bid).payments.push({ id: Date.now(), amount: amt, method: PMS.$('paymentMethod').value, date: PMS.fmt(new Date()) });
    PMS.saveState(); PMS.renderFolioDetail(); PMS.showToast('Оплата принята');
    PMS.$('paymentAmount').value = '';
  });
  PMS.$('btnPrintFolio')?.addEventListener('click', function () { window.print(); });
})();
