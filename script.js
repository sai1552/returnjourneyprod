const rows = [...document.querySelectorAll('#passengers tr')];
const labels = ['S.No','Passenger','Seat / Booking','Age','PNR','Ticket'];
function getStatus(value){const s=value.trim().toUpperCase();if(/CANCEL/.test(s))return 'cancelled';if(/\bRAC\b/.test(s))return 'rac';if(/WL|WAIT/.test(s))return 'waiting';if(/TATKAL/.test(s))return 'tatkal';if(/CONFIRMED|CNF/.test(s)||/^[A-Z]+\d+\s*\/\s*\d+/.test(s))return 'confirmed';return 'other';}
rows.forEach(row=>{const cells=row.cells;const status=getStatus(cells[2].textContent);row.dataset.status=status;row.classList.add(status);[...cells].forEach((cell,i)=>cell.dataset.label=labels[i]);const badge=document.createElement('span');badge.className='status';badge.textContent=cells[2].textContent;cells[2].replaceChildren(badge);const a=cells[5].querySelector('a');if(a&&a.getAttribute('href'))a.setAttribute('download','');else if(a){a.setAttribute('aria-disabled','true');a.tabIndex=-1;a.addEventListener('click',e=>e.preventDefault());}});
const stats=[['all','Total passengers'],['confirmed','Confirmed'],['tatkal','Tatkal booked'],['waiting','Waiting list'],['rac','RAC'],['cancelled','Cancelled']];
for(const [key,label] of stats){const card=document.createElement('div');card.className='stat '+key;const title=document.createElement('span');title.textContent=label;const number=document.createElement('strong');number.textContent=key==='all'?rows.length:rows.filter(r=>r.dataset.status===key).length;card.append(title,number);document.querySelector('#stats').append(card);}

const KEY = 'railway_08540_2026_12_15_food_management';
let saved = {};
const saveStatus = document.querySelector('#saveStatus');
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { saveStatus.textContent = 'Unable to load saved data'; saveStatus.classList.add('error'); }
const orders = new Map();
const money = n => n.toLocaleString('en-IN',{style:'currency',currency:'INR'});
const amount = v => Number.isFinite(Number(v)) ? Math.max(0,Number(v)) : 0;
function updateStats(){
 const all=[...orders.values()], required=all.filter(d=>d.required), paid=required.filter(d=>d.received);
 const total=required.reduce((s,d)=>s+amount(d.amount),0), received=paid.reduce((s,d)=>s+amount(d.amount),0);
 const stats=[['Food required',required.length],['Food not required',all.length-required.length],['Total food amount',money(total)],['Amount received',money(received)],['Pending amount',money(total-received)]];
 const target=document.querySelector('#foodStats');target.replaceChildren();
 for(const [label,value] of stats){const card=document.createElement('div');card.className='stat';const title=document.createElement('span');title.textContent=label;const number=document.createElement('strong');number.textContent=value;card.append(title,number);target.append(card);}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(orders)));saveStatus.textContent='✓ Auto saved locally at '+new Date().toLocaleTimeString('en-IN');saveStatus.classList.remove('error');}catch{saveStatus.textContent='Unable to save changes';saveStatus.classList.add('error');}updateStats();refresh();}
for(const row of rows){
 const id=row.cells[0].textContent.trim()+'_'+row.cells[4].textContent.trim(), name=row.cells[1].textContent;
 const old=saved[id]||{}, d={required:old.required===true,items:typeof old.items==='string'?old.items:'',amount:old.amount==null||old.amount===''?'':amount(old.amount),received:old.received===true};
 if(!d.required||amount(d.amount)<=0)d.received=false;
 orders.set(id,d);row.dataset.foodId=id;
 function field(label,type,cls){const cell=row.insertCell();cell.dataset.label=label;const input=document.createElement('input');input.type=type;input.className=cls;input.setAttribute('aria-label',label+' for '+name);cell.append(input);return input;}
 const want=field('Food required','checkbox','food-checkbox'), item=field('Food items','text','food-input'), price=field('Amount (₹)','number','amount-input'), paid=field('Amount received','checkbox','payment-checkbox');
 const label=document.createElement('span');label.className='payment-label';paid.parentElement.append(label);
 item.placeholder='Idli, Meals, etc.';price.placeholder='₹ Amount';price.min='0';price.step='0.01';item.value=d.items;price.value=d.amount;
 function sync(){want.checked=d.required;item.disabled=price.disabled=!d.required;paid.disabled=!d.required||amount(d.amount)<=0;paid.checked=d.received;label.textContent=!d.required?'Not required':d.received?'✓ Received':'Pending';row.classList.toggle('food-selected',d.required);row.classList.toggle('food-paid',d.received);}
 want.addEventListener('change',()=>{d.required=want.checked;if(!d.required)d.received=false;sync();save();});
 item.addEventListener('input',()=>{d.items=item.value;save();});
 price.addEventListener('input',()=>{const v=price.value===''?'':amount(price.value);if(v!==d.amount)d.received=false;d.amount=v;sync();save();});
 price.addEventListener('blur',()=>{price.value=d.amount;});
 paid.addEventListener('change',()=>{d.received=d.required&&amount(d.amount)>0&&paid.checked;sync();save();});sync();
}
const search=document.querySelector('#search'),filter=document.querySelector('#filter'),foodFilter=document.querySelector('#foodFilter');
function refresh(){let count=0;for(const row of rows){const d=orders.get(row.dataset.foodId),f=foodFilter.value;const foodMatch=f==='all'||(f==='required'&&d.required)||(f==='none'&&!d.required)||(f==='paid'&&d.required&&d.received)||(f==='pending'&&d.required&&!d.received);const match=[...row.cells].slice(0,5).some(c=>c.textContent.toLowerCase().includes(search.value.trim().toLowerCase()))&&(filter.value==='all'||row.dataset.status===filter.value)&&foodMatch;row.hidden=!match;if(match)count++;}document.querySelector('#count').textContent=`${count} of ${rows.length} passengers`;document.querySelector('#empty').hidden=count!==0;}
search.addEventListener('input',refresh);filter.addEventListener('change',refresh);foodFilter.addEventListener('change',refresh);updateStats();refresh();
const root=document.documentElement;try{root.dataset.theme=localStorage.getItem('rail-theme')||'dark';}catch{}document.querySelector('#theme').addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('rail-theme',root.dataset.theme);}catch{}});
