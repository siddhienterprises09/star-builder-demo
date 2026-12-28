function renderReports() {
  const sum = a => a.reduce((n, x) => n + Number(x.amount || x.total || 0), 0);

  const received = db.payments.filter(x =>
    String(x.direction || '').toLowerCase() === 'received'
  );

  const paid = db.payments.filter(x =>
    String(x.direction || '').toLowerCase() === 'paid'
  );

  $('reportContent').innerHTML = `
    <div class="stats">
      <div class="stat">Contract Value<strong>${money(sum(db.contracts))}</strong></div>
      <div class="stat">Total Expenses<strong>${money(sum(db.expenses))}</strong></div>
      <div class="stat">Payments Received<strong>${money(sum(received))}</strong></div>
      <div class="stat">Payments Made<strong>${money(sum(paid))}</strong></div>
    </div>`;
}
document.querySelectorAll('nav button').forEach(b=,()===='reports')renderReports()}));
