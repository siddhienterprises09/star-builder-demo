let db;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '\u20B9' + Number(n || 0).toLocaleString('en-IN',{maximumFractionDigits:2});

function init(){
  try { db=JSON.parse(localStorage.getItem('star-builder-demo') || 'null'); } catch(e) { db=null; }
  if(!db) db={sites:[],workers:[],contracts:[],expenses:[],payments:[]};
  render();
}
function save(){localStorage.setItem('star-builder-demo',JSON.stringify(db));render();}
function addForm(id,key,mapper){
  $(id).addEventListener('submit',e=>{
    e.preventDefault();
    const f=new FormData(e.target);
    db[key].push(mapper(Object.fromEntries(f.entries())));
    save();
    e.target.reset();
  });
}
function list(id,items,fn){
  $(id).innerHTML=items.length?items.map(x=>`<div class="entry">${fn(x)}</div>`).join(''):'<p>No records added yet.</p>';
}
function refreshSiteOptions(){
  document.querySelectorAll('.siteOptions').forEach(s=>{
    const old=s.value;
    s.innerHTML='<option value="">Select site</option>'+db.sites.map(x=>`<option>${esc(x.name)}</option>`).join('');
    if(db.sites.some(x=>x.name===old))s.value=old;
  });
}
function render(){
  refreshSiteOptions();
  $('stats').innerHTML=[['Sites',db.sites.length],['Workers',db.workers.length],['Contract value',money(db.contracts.reduce((a,x)=>a+x.total,0))],['Site expenses',money(db.expenses.reduce((a,x)=>a+Number(x.amount),0))]].map(x=>`<div class="stat">${x[0]}<strong>${x[1]}</strong></div>`).join('');
  list('siteList',db.sites,x=>`<b>${esc(x.name)}</b> — ${esc(x.location)} · Client: ${esc(x.client)}`);
  list('workerList',db.workers,x=>`<b>${esc(x.name)}</b> — ${esc(x.type)} · ${esc(x.payType)} · Rate: ${money(x.rate)}`);
  list('contractList',db.contracts,x=>`<b>${esc(x.site)}</b> — ${esc(x.work)} · ${esc(x.quantity)} ${esc(x.unit)} × ${money(x.rate)} = <b>${money(x.total)}</b> · ${esc(x.contractor)}`);
  list('expenseList',db.expenses,x=>`<b>${esc(x.date)}</b> · ${esc(x.site)} · ${esc(x.description)} · ${money(x.amount)} · ${esc(x.mode)}`);
  list('paymentList',db.payments,x=>`<b>${esc(x.date)}</b> · ${esc(x.direction)} · ${esc(x.site)} · ${esc(x.person)} · ${esc(x.purpose)} · ${money(x.amount)} · ${esc(x.mode)}`);
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  $(b.dataset.tab).classList.add('active');
});
addForm('siteForm','sites',x=>x);
addForm('workerForm','workers',x=>({...x,rate:Number(x.rate||0)}));
addForm('contractForm','contracts',x=>({...x,quantity:Number(x.quantity||0),rate:Number(x.rate||0),total:x.unit==='Lump Sum'?Number(x.rate||0):Number(x.quantity||0)*Number(x.rate||0)}));
addForm('expenseForm','expenses',x=>({...x,amount:Number(x.amount)}));
addForm('paymentForm','payments',x=>({...x,amount:Number(x.amount)}));

$('backup').onclick=()=>{
  const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='STAR-BUILDER-Backup.json';
  a.click();
  URL.revokeObjectURL(a.href);
};
$('restore').onclick=()=>{
  const file=document.createElement('input');
  file.type='file';
  file.accept='.json,application/json';
  file.onchange=()=>{
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        const data=JSON.parse(reader.result);
        if(!data || !['sites','workers','contracts','expenses','payments'].every(k=>Array.isArray(data[k]))) throw Error();
        if(confirm('Restore will replace current demo records. Continue?')){
          db=data;
          save();
          alert('Data restored successfully.');
        }
      }catch(e){alert('Invalid STAR BUILDER backup file.');}
    };
    reader.readAsText(file.files[0]);
  };
  file.click();
};
init();