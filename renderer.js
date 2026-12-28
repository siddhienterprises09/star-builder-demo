
function updateExtraDashboard() {
  const p = document.getElementById('progressOverview');
  const q = document.getElementById('paymentStatusOverview');

  if (p) {
    p.innerHTML = db.sites.length
      ? db.sites.map(x => '<div><strong>' + esc(x.name) +
        '</strong><div class="progress-track"><div class="progress-fill" style="width:' + Math.max(0, Math.min(100, Number(x.progress || 0))) + '%"></div></div><small>' + Math.max(0, Math.min(100, Number(x.progress || 0))) + '% completed</small></div>').join('')
      : 'No sites added yet.';
  }

  if (q) {
    const received = db.payments
      .filter(x => String(x.direction).toLowerCase().includes('receiv'))
      .reduce((a, x) => a + Number(x.amount || 0), 0);

    const paid = db.payments
      .filter(x => String(x.direction).toLowerCase().includes('paid'))
      .reduce((a, x) => a + Number(x.amount || 0), 0);

    q.innerHTML = 'Payments: ' + db.payments.length +
      '<div>Received: ' + money(received) + '</div>' +
      '<div>Paid: ' + money(paid) + '</div>';
  }
}


let db;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const money = n => '\u20B9' + Number(n || 0).toLocaleString('en-IN', {
  maximumFractionDigits: 2
});

const fields = {
  sites: ['name', 'location', 'client'],
  workers: ['name', 'type', 'payType', 'rate'],
  contracts: ['site', 'contractor', 'work', 'unit', 'quantity', 'rate'],
  dailyCosts: ['site','date','work','unit','quantity','billingRate','labourCost','materialCost','otherCost','notes'],
  expenses: ['site', 'date', 'description', 'amount', 'mode'],
  payments: ['site', 'date', 'person', 'purpose', 'amount', 'mode', 'direction']
};

const labels = {
  name: 'Name', location: 'Location', client: 'Client',
  type: 'Worker Type', payType: 'Payment Type', rate: 'Rate',
  site: 'Site', contractor: 'Contractor', work: 'Work Type',
  unit: 'Unit', quantity: 'Quantity', date: 'Date',
  description: 'Description', amount: 'Amount',
  mode: 'Payment Mode', person: 'Person / Party',
  purpose: 'Purpose', direction: 'Received / Paid'
};

function init() {
  try {
    db = JSON.parse(localStorage.getItem('star-builder-demo') || 'null');
  } catch (e) {
    db = null;
  }

  if (!db) db = { sites: [], workers: [], contracts: [], expenses: [], payments: [] };

  Object.keys(fields).forEach(k => {
    if (!Array.isArray(db[k])) db[k] = [];
  });

  render();
}

function save() {
  localStorage.setItem('star-builder-demo', JSON.stringify(db));
  render();
}

function addForm(id, key, mapper) {
  $(id).addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    db[key].push(mapper(Object.fromEntries(f.entries())));
    save();
    e.target.reset();
  });
}

function actions(key, index) {
  return `<div class="record-actions">
    <button type="button" data-edit="${key}" data-index="${index}">Edit</button>
    <button type="button" data-delete="${key}" data-index="${index}">Delete</button>
  </div>`;
}

function list(id, key, fn) {
  const items = db[key];

  $(id).innerHTML = items.length
    ? items.map((x, i) =>
        `<div class="entry">${fn(x)}${actions(key, i)}</div>`
      ).join('')
    : '<p>No records added yet.</p>';
}

function refreshSiteOptions() {
  document.querySelectorAll('.siteOptions').forEach(s => {
    const old = s.value;
    s.innerHTML = '<option value="">Select site</option>' +
      db.sites.map(x => `<option value="${esc(x.name)}">${esc(x.name)}</option>`).join('');
    if (db.sites.some(x => x.name === old)) s.value = old;
  });
}

function render() {
  if ($('dailyCostSummary')) renderDailyCosting();
  updateExtraDashboard();
  refreshSiteOptions();

  $('stats').innerHTML = [
    ['Sites', db.sites.length],
    ['Workers', db.workers.length],
    ['Contract value', money(db.contracts.reduce((a, x) => a + Number(x.total || 0), 0))],
    ['Site expenses', money(db.expenses.reduce((a, x) => a + Number(x.amount || 0), 0))]
  ].map(x => `<div class="stat">${x[0]}<strong>${x[1]}</strong></div>`).join('');

  const received=db.payments.filter(x=>String(x.direction).toLowerCase().includes('receiv')).reduce((a,x)=>a+Number(x.amount||0),0);  const paid=db.payments.filter(x=>!String(x.direction).toLowerCase().includes('receiv')).reduce((a,x)=>a+Number(x.amount||0),0);  $('siteOverview').innerHTML=db.sites.length?db.sites.map(x=>'<div><b>'+esc(x.name)+'</b> - '+esc(x.location||'Location not set')+'</div>').join(''):'No sites added yet.';  const types={};db.workers.forEach(x=>{const t=x.type||'Other';types[t]=(types[t]||0)+1;});  $('workerOverview').innerHTML='<b>Total Workers: '+db.workers.length+'</b>'+Object.entries(types).map(x=>'<div>'+esc(x[0])+': '+x[1]+'</div>').join('');  const contractTotal=db.contracts.reduce((a,x)=>a+Number(x.total||0),0);  const expenseTotal=db.expenses.reduce((a,x)=>a+Number(x.amount||0),0);  $('financeOverview').innerHTML='<div>Contract Value: <b>'+money(contractTotal)+'</b></div><div>Total Expenses: <b>'+money(expenseTotal)+'</b></div><div>Payments Received: <b>'+money(received)+'</b></div><div>Payments Made: <b>'+money(paid)+'</b></div>';  const recent=[...db.sites.map(x=>({title:'Site: '+x.name,detail:x.location||''})),...db.workers.map(x=>({title:'Worker: '+x.name,detail:x.type||''})),...db.contracts.map(x=>({title:'Contract: '+x.work,detail:x.site||''})),...db.expenses.map(x=>({title:'Expense: '+x.description,detail:(x.date||'')+' · '+money(x.amount)})),...db.payments.map(x=>({title:'Payment: '+x.direction+' · '+x.person,detail:(x.date||'')+' · '+money(x.amount)}))].slice(-5).reverse();  $('recentOverview').innerHTML=recent.length?recent.map(x=>'<div><b>'+esc(x.title)+'</b><br>'+esc(x.detail)+'</div>').join(''):'No recent activities yet.';  list('siteList', 'sites', x =>
    `<b>${esc(x.name)}</b> — ${esc(x.location)} · Client: ${esc(x.client)}`
  );

  list('workerList', 'workers', x =>
    `<b>${esc(x.name)}</b> — ${esc(x.type)} · ${esc(x.payType)} · Rate: ${money(x.rate)}`
  );

  list('contractList', 'contracts', x =>
    `<b>${esc(x.site)}</b> — ${esc(x.work)} · ${esc(x.quantity)} ${esc(x.unit)} × ${money(x.rate)} = <b>${money(x.total)}</b> · ${esc(x.contractor)}`
  );

  list('expenseList', 'expenses', x =>
    `<b>${esc(x.date)}</b> · ${esc(x.site)} · ${esc(x.description)} · ${money(x.amount)} · ${esc(x.mode)}`
  );

  list('paymentList', 'payments', x =>
    `<b>${esc(x.date)}</b> · ${esc(x.direction)} · ${esc(x.site)} · ${esc(x.person)} · ${esc(x.purpose)} · ${money(x.amount)} · ${esc(x.mode)}`
  );
}

function editRecord(key, index) {
  const item = db[key][index];
  if (!item) return;

  const updated = { ...item };

  for (const field of fields[key]) {
    const value = prompt('Edit ' + labels[field], item[field] ?? '');
    if (value === null) return;
    updated[field] = value;
  }

  ['rate', 'quantity', 'amount'].forEach(f => {
    if (fields[key].includes(f)) updated[f] = Number(updated[f] || 0);
  });

  if (key === 'contracts') {
    updated.total = updated.unit === 'Lump Sum'
      ? updated.rate
      : updated.quantity * updated.rate;
  }

  db[key][index] = updated;
  save();
  alert('Record updated.');
}

function deleteRecord(key, index) {
  if (!confirm('Are you sure you want to delete this record?')) return;
  db[key].splice(index, 1);
  save();
  alert('Record deleted.');
}

document.addEventListener('click', e => {
  const edit = e.target.closest('[data-edit]');
  const del = e.target.closest('[data-delete]');

  if (edit) editRecord(edit.dataset.edit, Number(edit.dataset.index));
  if (del) deleteRecord(del.dataset.delete, Number(del.dataset.index));
});

document.querySelectorAll('nav button').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    $(b.dataset.tab).classList.add('active');
    if (b.dataset.tab === 'reports') renderReports();
  };
});

addForm('siteForm', 'sites', x => ({ ...x, progress: Math.max(0, Math.min(100, Number(x.progress || 0))) }));
addForm('workerForm', 'workers', x => ({ ...x, rate: Number(x.rate || 0) }));

addForm('contractForm', 'contracts', x => ({
  ...x,
  quantity: Number(x.quantity || 0),
  rate: Number(x.rate || 0),
  total: x.unit === 'Lump Sum'
    ? Number(x.rate || 0)
    : Number(x.quantity || 0) * Number(x.rate || 0)
}));


addForm('dailyCostForm', 'dailyCosts', x => ({
  ...x,
  quantity: Number(x.quantity || 0),
  billingRate: Number(x.billingRate || 0),
  labourCost: Number(x.labourCost || 0),
  materialCost: Number(x.materialCost || 0),
  otherCost: Number(x.otherCost || 0)
}));

addForm('expenseForm', 'expenses', x => ({ ...x, amount: Number(x.amount) }));
addForm('paymentForm', 'payments', x => ({ ...x, amount: Number(x.amount) }));

$('backup').onclick = () => {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'STAR-BUILDER-Backup.json';
  a.click();
  URL.revokeObjectURL(a.href);
};

$('restore').onclick = () => {
  const file = document.createElement('input');
  file.type = 'file';
  file.accept = '.json,application/json';

  file.onchange = () => {
    if (!file.files[0]) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || !['sites','workers','contracts','expenses','payments'].every(k => Array.isArray(data[k])) || (data.dailyCosts !== undefined && !Array.isArray(data.dailyCosts))) throw Error();

        if (confirm('Restore will replace current demo records. Continue?')) {
          db = data;
if (!Array.isArray(db.dailyCosts)) db.dailyCosts = [];
          save();
          alert('Data restored successfully.');
        }
      } catch (e) {
        alert('Invalid STAR BUILDER backup file.');
      }
    };

    reader.readAsText(file.files[0]);
  };

  file.click();
};


function renderDailyCosting() {
  const records = db.dailyCosts || [];
  const revenue = x => x.quantity * x.billingRate;
  const cost = x => x.labourCost + x.materialCost + x.otherCost;
  const totalRevenue = records.reduce((a,x) => a + revenue(x), 0);
  const totalCost = records.reduce((a,x) => a + cost(x), 0);
  const profit = totalRevenue - totalCost;

  $('dailyCostSummary').innerHTML =
    '<div class="stats">' +
    '<div class="stat">Earned Value<strong>' + money(totalRevenue) + '</strong></div>' +
    '<div class="stat">Daily Costs<strong>' + money(totalCost) + '</strong></div>' +
    '<div class="stat">Profit / Loss<strong>' + money(profit) + '</strong></div>' +
    '</div>';

  $('dailyCostList').innerHTML = records.length
    ? records.slice().reverse().map(x => {
        const r = revenue(x), c = cost(x), p = r-c;
        return '<div class="entry"><b>' + esc(x.site) + '</b> · ' +
          esc(x.date) + ' · ' + esc(x.work) + '<br>' +
          esc(x.quantity) + ' ' + esc(x.unit) +
          ' × ' + money(x.billingRate) +
          '<br>Earned: ' + money(r) +
          ' · Cost: ' + money(c) +
          ' · Profit/Loss: <b>' + money(p) + '</b>' +
          (x.notes ? '<br>' + esc(x.notes) : '') +
          '</div>';
      }).join('')
    : '<p>No daily costing entries yet.</p>';
}

function renderReports() { const sum = a => a.reduce((n,x) => n + Number(x.amount || x.total || 0), 0); const received = db.payments.filter(x => String(x.direction || '').toLowerCase() === 'received'); const paid = db.payments.filter(x => String(x.direction || '').toLowerCase() === 'paid'); $('reportContent').innerHTML = '<div class="stats"><div class="stat">Contract Value<strong>'+money(sum(db.contracts))+'</strong></div><div class="stat">Total Expenses<strong>'+money(sum(db.expenses))+'</strong></div><div class="stat">Payments Received<strong>'+money(sum(received))+'</strong></div><div class="stat">Payments Made<strong>'+money(sum(paid))+'</strong></div></div>';}
init();
