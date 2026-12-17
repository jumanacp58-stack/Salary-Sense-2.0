

const $=id=>document.getElementById(id),money=n=>(n<0?'−':'')+'₹'+Math.abs(Math.round(n)).toLocaleString('en-IN'),fmt=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}),iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),day=86400000,now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),shift=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),diff=(a,b)=>Math.round((a-b)/day)
const types=['Income','Expense','Investment'],cats={Income:['Salary','Freelance','Other income'],Expense:['Housing','Food','Travel','Shopping','Bills','Health','Other'],Investment:['SIP','Stocks','Gold','Fixed deposit','Other investment']},colors=['#4cf18a','#baff81','#1e9d59','#a4ffdc','#5eae29','#2c7148','#d5ffb0'],paths=['M3 7h18v13H3z M3 7l14-4v4 M15 12h6v4h-6z','M3 12h18M12 4v16m-6-6 6 6 6-6','M4 7h16v14H4z M8 10V7a4 4 0 0 1 8 0v3','M4 20v-5m7 5V9m7 11V4']
function icon(i){return '<span class="icon" style="background:'+'#193823'+';color:'+'#73fa9f'+'"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg></span>'}
let cash,capacity,unfunded,state,begin,end,elapsed,left,balance,rate,mode='demo'
function load(m,reset=false,personal=null){
 $('scope').selectedIndex=0;$('demoBar').hidden=m!=='demo';mode=m;$('filter').selectedIndex=0
 state=personal
 if(mode==='demo'&&!reset){try{state=JSON.parse(localStorage.getItem('ss2demo'))}catch{}}
if(!state){state={pay:1,rows:[]};if(m==='demo'){
state.pay=shift(today,-Math.min(12,today.getDate()-1)).getDate()
if(state.pay>28)state.pay=28
state.rows=[['Monthly salary',60000,0,0,0],['Rent',14500,1,0,0],['Index fund',8000,2,0,1],['Groceries',2350,1,1,3],['Metro pass',1400,1,2,5],['Headphones',3200,1,3,7],['Electricity',1650,1,4,9],['Dinner',850,1,1,11],['Cab ride',450,1,2,12]].map(([name,a,t,c,n])=>({name,a,t,c,date:iso(shift(today,Math.round((n-12)*Math.min(12,today.getDate()-1)/12)))}))
for(let k=1;k<=3;k++){
 const d=new Date(today.getFullYear(),today.getMonth()-k,1)
 for(const [name,a,t,c,n] of [['Salary',60000,0,0,1],['Rent',14500,1,0,2],['Index fund',8000,2,0,4],['Food',4200+k*650,1,1,9],['Shopping',k===1?4300:2100,1,3,13],['Transport',2600-k*150,1,2,16],['Power',1500,1,4,22]]){
 state.rows.push({name,a,t,c,date:iso(shift(d,n-1))})
 }
}
}}
if(!state.goals)state.goals=mode==='demo'?[{name:'New phone',price:100000,saved:20000,daily:500}]:[]
save();render()}

// Find the pay cycle, total each transaction type and redraw the dashboard.
function render(){
;[begin,end]=cycleDates(state.pay);elapsed=diff(today,begin)+1;left=diff(end,today)
$('cycle').textContent=fmt(begin)+' – '+fmt(shift(end,-1))+' · '+left+' days until payday'
let rows=state.rows.map((r,i)=>({...r,i})).filter(r=>r.date>=iso(begin)&&r.date<=iso(today)).sort((a,b)=>b.date.localeCompare(a.date)||b.i-a.i)
let sums=types.map((_,t)=>rows.reduce((s,r)=>s+(r.t===t?r.a:0),0))
state.transfers??=[];state.loans??=[]
const contributed=state.transfers.filter(t=>t.date>=iso(begin)&&t.date<=iso(today)).reduce((a,t)=>a+t.a,0)
cash=sums[0]-sums[1]-sums[2]-contributed+movements().filter(r=>r.date>=iso(begin)&&r.date<=iso(today)).reduce((n,r)=>n+r.a,0)
unfunded=Math.max(0,(state.goal||0)-contributed)
let bills=state.bills||[],reserved=unfunded
let list=bills.map((item,i)=>{
 if(dueInCycle(item)>=end)return ""
 const paid=rows.find(r=>r.bill===item.id)
 const due=dueInCycle(item)
 const days=diff(due,today)
 if(!paid)reserved+=item.a
 const status=paid?'Paid':days<0?'Overdue':days===0?'Due today':'Due in '+days+' days'
 return '<div class="entry line"><div class="details"><b>'+escapeText(item.name)+'</b><small>'+status+' · '+fmt(due)+' · '+types[item.t]+'</small></div>'+money(paid?paid.a:item.a)+'<button onclick="payBill('+i+')">'+(paid?'Undo paid':'Mark paid')+'</button></div>'
})
const owed=state.loans.reduce((n,l)=>n+(l.sign===1&&l.due&&l.due<iso(end)?outstanding(l):0),0)
reserved+=owed
balance=cash-reserved
drawLoans()
capacity=Math.max(0,balance+unfunded)
rate=rows.filter(r=>r.t===1&&!r.bill).reduce((a,r)=>a+r.a,0)/elapsed
$('plan').innerHTML=`<div class="row"><h2>Monthly plan</h2><button onclick="settings()">Edit plan</button></div><small>Unpaid bills ${money(reserved-unfunded-owed)} · Savings target ${money(state.goal||0)} ${owed?'· Repayments '+money(owed):''}</small>`+list.join('')
$('metrics').innerHTML=[cash,Math.max(0,balance),...sums,contributed].map((v,i)=>'<div class="card metric"><div class="line">'+icon([0,0,1,2,3,3][i])+['Remaining balance','Safe to spend','Total income','Expenses','Invested','Saved for goals'][i]+'</div><strong>'+money(v)+'</strong></div>').join('')
$('metrics').classList.toggle('deficit',cash<0)

let projected=balance-rate*left,risk=projected<0,cap=Math.max(0,Math.floor(balance/left)),top=Math.max(balance,1),bottom=Math.min(0,projected,balance)
let pos=v=>12+96*(top-v)/(top-bottom),zero=pos(0),line=Array.from({length:left+1},(_,i)=>[6+528*i/left,pos(balance-rate*i)]),stroke=risk?'#ffc176':'#62ffa0'
$('forecast').innerHTML=`<div class="row"><h2>Payday forecast</h2><span class="pill ${risk?'warn':''}">${!rows.length?'No data':balance<=0?'No spare cash':risk?'At risk':'On track'}</span></div>
<div style="margin-top:18px" class="row"><div><small>Daily spending limit</small><div class="big">${money(cap)}</div></div><div style="text-align:right"><small>Next payday</small><h2>${fmt(end)}</h2></div></div>
<svg class="chart" viewBox="0 0 540 140" role="img" aria-label="Projected budget after commitments from today to payday"><defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="${stroke}" stop-opacity=".32"/><stop offset="1" stop-color="${stroke}" stop-opacity=".02"/></linearGradient></defs>
${[12,44,76,108].map(v=>'<path d="M6 '+v+'h528" stroke="#ffffff23" stroke-dasharray="3 5"/>').join('')}
<polygon points="${line.join(' ')} 534,${zero} 6,${zero}" fill="url(#fill)"/><path d="M6 ${pos(balance)} L534 ${pos(Math.min(0,balance))}" stroke="#e9eeee" stroke-width="2" stroke-dasharray="6 6"/><polyline points="${line.join(' ')}" stroke="${stroke}" stroke-width="3" fill="none"/>
${[0,left].map(i=>'<circle cx="'+line[i][0]+'" cy="'+line[i][1]+'" r="5" fill="'+stroke+'"/>').join('')}
<g fill="#bfe2c9" font-size="16"><text x="2" y="135">Today · ${money(balance)}</text><text x="538" y="135" text-anchor="end">${fmt(end)} · ${money(projected)}</text></g></svg>
<div class="line legend"><span><b class="key" style="background:${stroke}"></b>Average excluding bills · ${money(rate)}/day</span><span>┄┄ Limit: ${money(cap)}/day</span></div>
<p>At this pace · ${risk?'shortfall':'money left'} · ${money(Math.abs(projected))}</p>`
if(balance<=0){
 const gap=Math.max(0,reserved-unfunded-cash)
 $('forecast').innerHTML+=`
 <p>${gap?money(gap)+' short for expenses and payments':cash>0?'All remaining cash is reserved.':'No spending money left.'}</p>
 ${unfunded>capacity?'<p class="delay">'+money(unfunded-capacity)+' short of your savings target.</p>':''}`
}
$('forecast').innerHTML+='<details><summary>How is this calculated?</summary><small>We set aside unpaid bills, repayments due before payday and your remaining savings target. The daily limit splits any money left across '+left+' days. The solid line projects your budget after commitments using average spending outside planned bills. The dashed line follows your daily limit. Negative values show a funding gap.</small></details>' 
let parts=cats.Expense.map((name,i)=>({name,i,a:rows.reduce((s,r)=>s+(r.t===1&&r.c===i?r.a:0),0)})).filter(r=>r.a).sort((a,b)=>b.a-a.a),p=0
let stops=parts.map(r=>colors[r.i]+' '+p+'% '+(p+=100*r.a/sums[1])+'%')
$('breakdown').innerHTML='<div class="ring" style="background:conic-gradient('+(stops.join(',')||'#25382c,#25382c')+')"><div><small>Total spent</small><b>'+money(sums[1])+'</b></div></div>'+ (parts.map(r=>'<div class="row category"><span><b class="key" style="background:'+colors[r.i]+'"></b>'+r.name+'</span><b>'+money(r.a)+'</b></div>').join('')||'No expenses yet.')
if(parts.length){
 const openCat=r=>show(r.name,rows.filter(x=>x.t===1&&x.c===r.i).map(x=>`<div class="row entry"><span>${escapeText(x.name)} · ${fmt(parseDate(x.date))}</span><b>${money(x.a)}</b></div>`).join(''))
 const ring=$('breakdown').querySelector('.ring')
 ring.onclick=e=>{
 const box=ring.getBoundingClientRect(),x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2
 const a=((Math.atan2(x,-y)/Math.PI/2+1)%1)*sums[1]
 let n=0;openCat(parts.find(r=>(n+=r.a)>a)||parts[0])
 }
 $('breakdown').querySelectorAll('.category').forEach((el,i)=>{
 el.tabIndex=0;el.setAttribute('role','button');el.onclick=()=>openCat(parts[i]);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openCat(parts[i])}}
 })
}
if(state.loans.length){
 for(const sign of [1,-1]){
 const total=state.loans.filter(l=>l.sign===sign).reduce((n,l)=>n+outstanding(l),0)
 $('metrics').insertAdjacentHTML('beforeend',`<a href="#loans" class="card metric debt"><div class="line">${icon(sign===1?0:1)}${sign===1?'Money I owe':'Money owed to me'}</div><strong>${money(total)}</strong></a>`)
 }
}
drawGoals()
reportMenu()
let ledger=$('scope').selectedIndex?state.rows.map((r,i)=>({...r,i})).sort((a,b)=>b.date.localeCompare(a.date)):rows
$('entries').innerHTML=ledger.filter(r=>!$('filter').selectedIndex||r.t===$('filter').selectedIndex-1).map(r=>'<div class="line entry">'+icon(r.t+1)+'<div class="details"><b>'+r.name.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</b><small>'+cats[types[r.t]][r.c]+' · '+longDate(parseDate(r.date))+'</small></div><b style="color:'+(r.t?'inherit':'#6af79c')+'">'+(r.t?'−':'+')+money(r.a)+'</b>'+(r.bill?'':'<button onclick="edit('+r.i+')">Edit</button>')+'<button class="danger" onclick="dropRow('+r.i+')">'+(r.bill?'Undo paid':'Delete')+'</button></div>').join('')||'No matching transactions.'
}

// New outflows must fit the recorded pay-cycle cash. Preserve corrections
// that reduce an existing deficit, including undoing earlier payments.
function ledgerTotals(){
 const [start]=cycleDates(state.pay),first=iso(start)
 const totals=new Map()
 function add(date,amount){
  if(date>iso(today))return
  let key=first
  if(date<first){
   const d=parseDate(date)
   key=iso(monthAt(d,monthAt(d,0,state.pay)>d?-1:0,state.pay))
  }
  if(date<first&&key>=first)key=date
  totals.set(key,(totals.get(key)||0)+amount)
 }
 state.rows.forEach(r=>add(r.date,r.t===0?r.a:-r.a))
 state.transfers.forEach(r=>add(r.date,-r.a))
 movements().forEach(r=>add(r.date,r.a))
 return totals
}
function blocked(amount,available,date){
 show('Insufficient balance','<p>Change not saved · Cycle from '+longDate(parseDate(date))+'</p><div class="row">Amount needed <b>'+money(amount)+'</b></div><div class="row">Available <b>'+money(Math.max(0,available))+'</b></div><div class="line actions"><button type="button" id="fundIncome">Add income</button><button type="button" id="fundLoan">Record borrowing</button></div>')
 $('form').lastElementChild.innerHTML='<button type="button" onclick="this.form.parentElement.close()">Cancel</button>'
 $('fundIncome').onclick=()=>{edit(undefined,date===iso(begin)?iso(today):date);$('kind').selectedIndex=0;$('kind').onchange();$('cat').selectedIndex=2}
 $('fundLoan').onclick=()=>{loan();if(date!==iso(begin)){$('loanDate').value=date;$('loanDate').onchange()}}
}
function commitChange(action){
 const original=JSON.stringify(state),before=ledgerTotals(),cycle=iso(begin)
 action()
 const after=ledgerTotals(),current=iso(cycleDates(state.pay)[0])
 for(const [key,value] of after){
  if(current!==cycle&&key!==current)continue
  const previous=key===current?cash:(before.get(key)||0)
  if(value<Math.min(0,previous)){
   state=JSON.parse(original)
   blocked(previous-value,previous,key)
   return false
  }
 }
 save();render();return true
}
// Shared popup for settings, transactions and simulations.
function show(title,html,action){
$('form').innerHTML='<h2>'+title+'</h2>'+html+'<div class="row" style="margin-top:18px"><button type="button" onclick="document.getElementById(\'modal\').close()">Cancel</button><button class="primary">'+(action?'Save':'Done')+'</button></div>'
$('form').onsubmit=e=>{e.preventDefault();if(action&&!commitChange(action))return;$('modal').close()};$('modal').showModal()}
const amount='<label>Amount (₹)<input id="amt" type="number" min="1" max="999999999" required></label>',options=list=>list.map(n=>'<option>'+n+'</option>').join('')

// Save a new transaction or change an existing one.
function edit(i,date=iso(today)){
let r=state.rows[i]
if(r?.bill){payBill(state.bills.findIndex(b=>b.id===r.bill));return}
show(r?'Edit transaction':'Add transaction','<label>Type<select id="kind">'+options(types)+'</select></label><label>Category<select id="cat"></select></label><label>Description<input maxlength="45" id="desc" placeholder="Optional"></label>'+amount+'<label>Date<input type="date" id="when" required max="'+iso(today)+'"></label>'+(r?'<button class="danger" type="button" id="remove">Delete transaction</button>':''),()=>{
let t=$('kind').selectedIndex,c=$('cat').selectedIndex
state.rows[i??state.rows.length]={t,c,name:$('desc').value.trim()||$('cat').value,a:+$('amt').value,date:$('when').value};$('filter').selectedIndex=0})
$('kind').onchange=()=>{$('cat').innerHTML=options(cats[$('kind').value])}
$('kind').selectedIndex=r?.t??(state.rows.length?1:0);$('kind').onchange();$('cat').selectedIndex=r?.c??0;$('desc').value=r?.name||'';$('amt').value=r?.a||'';$('when').value=r?.date||date
if(r)$('remove').onclick=()=>dropRow(i)}
function dropRow(i){
 const r=state.rows[i]
 show(r.bill?'Undo payment?':'Delete transaction?', '<p>'+escapeText(r.name)+' · '+money(r.a)+' · '+longDate(parseDate(r.date))+'</p><small>'+(r.bill?'The bill will return to unpaid.':'The totals will update immediately.')+'</small>',()=>state.rows.splice(i,1))
 $('form').querySelector('.primary').textContent=r.bill?'Undo payment':'Delete transaction'
}
function escapeText(str){return str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')}
function payBill(i){
 const b=state.bills[i]
 if(!b||dueInCycle(b)>=end)return
 const j=state.rows.findIndex(r=>r.bill===b.id&&r.date>=iso(begin)&&r.date<=iso(today))
 if(j>=0)return dropRow(j)
 if(b.a>cash)return blocked(b.a,cash,iso(begin))
 state.rows.push({name:b.name,t:b.t,c:b.t===2?4:/rent/i.test(b.name)?0:4,a:b.a,date:iso(today),bill:b.id})
 save();render()
}
function addBill(b={}){
 const el=document.createElement('div')
 el.className='bill'
 el.dataset.id=b.id||Date.now()+'-'+Math.random()
 el.innerHTML=`<div class="pair"><label>Payment name<input required maxlength="40" placeholder="Rent, electricity, SIP" value="${escapeText(b.name||'')}"></label><label>Type<select><option>Expense</option><option>Investment</option></select></label></div>
 <div class="pair"><label>Amount (₹)<input required type="number" min="1" max="999999999" value="${b.a||''}"></label><label>First due date<input class="dueDay" required type="date" value="${b.first||(b.d?iso(billDate(begin,b.d)):'')}"></label></div>
 <p class="preview"></p><button type="button" onclick="this.parentNode.remove()">Remove</button>`
 el.querySelector('select').selectedIndex=b.t===2?1:0
 $('bills').append(el);previewDates()
}
function settings(){
 const salary=state.rows.find(r=>r.t===0&&r.c===0&&r.date>=iso(begin)&&r.date<=iso(today))
 show(mode==='mine'?'Set up my plan':'Edit demo plan',`

 <div class="pair"><label>Last payday<input id="pay" type="date" max="${iso(today)}" value="${iso(begin)}" required></label>
 <label>Next payday<input id="nextPay" type="date" min="${iso(shift(today,1))}" value="${iso(end)}" required></label></div><div class="pair">
 <label>Salary received (₹)<input id="salary" type="number" required min="0" max="999999999" value="${salary?.a??''}" placeholder="50000"></label></div>
<p id="period" class="preview"></p>
 <label>Monthly savings target (₹)<input type="number" min="0" max="999999999" id="goal" required value="${state.goal||0}"></label>
 <h3>Monthly bills & investments</h3>
<small>Choose the first due date. Bills repeat monthly.</small>
 <div class="line shortcuts"><button type="button" onclick="addBill({name:'Rent'})">＋ Rent</button><button type="button" onclick="addBill({name:'Electricity'})">＋ Electricity</button><button type="button" onclick="addBill({name:'SIP',t:2})">＋ SIP</button></div>
 <div id="bills"></div><button type="button" style="margin:10px 0" onclick="addBill()">＋ Add monthly payment</button>`,()=>{
 state.start=$('pay').value;state.end=$('nextPay').value;state.pay=parseDate(state.end).getDate()
 state.goal=+$('goal').value
 const date=state.start
 const existing=salary||state.rows.find(r=>r.t===0&&r.c===0&&r.date>=date&&r.date<=iso(today))
 const a=+$('salary').value
 if(existing&&!a)state.rows.splice(state.rows.indexOf(existing),1)
 if(a){
 const record={t:0,c:0,date,name:'Monthly salary',a}
 if(existing)Object.assign(existing,record)
 else state.rows.push(record)
 }
 state.bills=Array.from($('bills').children,el=>{
 const [name,amt,due]=el.querySelectorAll('input')
 return {id:el.dataset.id,name:name.value.trim()||'Payment',a:+amt.value,first:due.value,d:parseDate(due.value).getDate(),t:el.querySelector('select').selectedIndex+1}
 })
 for(const r of state.rows)if(r.bill&&!state.bills.some(b=>b.id===r.bill))delete r.bill
 })
 $('nextPay').oninput=previewDates;$('pay').oninput=()=>{if($('pay').validity.valid){let d=parseDate($('pay').value);$('nextPay').value=iso(monthAt(d,1,d.getDate()))}previewDates()};$('bills').oninput=previewDates;previewDates()
 ;(state.bills||[]).forEach(addBill)
 $('form').querySelector('.primary').textContent='Save plan'
}
const parseDate=v=>new Date(v+'T00:00:00')
function monthAt(d,n,k){
 const y=d.getFullYear(),m=d.getMonth()+n
 return new Date(y,m,Math.min(k,new Date(y,m+1,0).getDate()))
}
function cycleDates(pay){
 if(state.start&&state.start<=iso(today)&&state.end>iso(today))return [parseDate(state.start),parseDate(state.end)]
 const n=monthAt(today,0,pay)>today?-1:0
 return [monthAt(today,n,pay),monthAt(today,n+1,pay)]
}
function dueInCycle(b){
 if(b.first&&b.first>=iso(begin))return parseDate(b.first)
 return billDate(begin,b.d)
}
function billDate(start,d){
 const y=start.getFullYear(),m=start.getMonth()+Number(monthAt(start,0,d)<start)
 return new Date(y,m,Math.min(d,new Date(y,m+1,0).getDate()))
}
const longDate=d=>fmt(d)+' '+d.getFullYear()
function previewDates(){
 if(!$('pay').validity.valid||!$('nextPay').validity.valid){$('period').textContent='Choose dates spanning today.';return}
 const start=parseDate($('pay').value),next=parseDate($('nextPay').value)
 $('period').textContent='Current cycle: '+longDate(start)+' – '+longDate(shift(next,-1))
 for(const el of $('bills').children){
  const v=el.querySelector('.dueDay').value
  if(!v)continue
  const due=v>=iso(start)?parseDate(v):billDate(start,parseDate(v).getDate())
  el.querySelector('.preview').textContent=(due>=next?'Upcoming: ':'Due this cycle: ')+longDate(due)
 }
}
function resetDemo(){
 if(mode==='demo'&&confirm('Restore sample transactions and remove your demo edits? My data stays unchanged.')){$('periodSelect').innerHTML='';load('demo',true)}
}
function daysNeeded(g){return Math.max(0,Math.ceil((g.price-g.saved)/g.daily-1e-8))}
function finishDate(n){return n>300000?'Over 800 years':longDate(shift(today,n))}
// Assign each goal up to its daily rate, in priority order. Reassign spare
// capacity as soon as a goal finishes. Advance directly to the next finish.
function schedule(goals,limit){
 const steps=goals.map(g=>({gap:Math.max(0,g.price-g.saved),pace:g.daily,days:0}))
 let elapsedDays=0
 for(let round=0;round<steps.length;round++){
  let spare=limit, span=Infinity
  for(const s of steps){
   s.rate=s.gap>0?Math.min(spare,s.pace):0
   spare=Math.max(0,spare-s.rate)
   if(s.rate>0)span=Math.min(span,s.gap/s.rate)
  }
  if(!Number.isFinite(span))break
  elapsedDays+=span
  for(const s of steps)if(s.rate>0){
   s.gap-=span*s.rate
   if(s.gap<1e-6){s.gap=0;s.days=Math.ceil(elapsedDays-1e-8)}
  }
 }
 return steps.map(s=>s.days)
}
function priority(i){
 state.goals.unshift(state.goals.splice(i,1)[0])
 save();render()
}
function budgetForm(){
 show('Shared daily savings limit','<p>How much can you save across all goals each day?</p>'+amount+'<small>This changes estimates only. Use Add savings when you actually set money aside.</small>',()=>state.limit=+$('amt').value)
 $('amt').value=Math.ceil(dailyLimit())
}
function dailyLimit(){
 if(state.goals.filter(g=>g.price>g.saved).length===1)return state.goals.find(g=>g.price>g.saved).daily
 return state.limit||Math.max(1,...state.goals.filter(g=>g.price>g.saved).map(g=>g.daily))
}
function drawGoals(){
 const limit=dailyLimit(),dates=schedule(state.goals,limit)
 const active=state.goals.filter(g=>g.price>g.saved).length
 $('goals').innerHTML=`<div class="row"><h2>My goals</h2><button onclick="goalForm()">＋ New goal</button></div>
 ${active>1?`<div class="row allocation"><b>Shared budget · ${money(limit)}/day</b><button onclick="budgetForm()">Edit</button></div>`:''}
 ${active&&!capacity?'<p class="delay">No funds available · Next payday '+fmt(end)+'</p>':''}`+








 (state.goals.map((g,i)=>{
 const solo=daysNeeded(g),days=dates[i],delay=Math.max(0,days-solo),pct=Math.min(100,Math.floor(100*g.saved/g.price))
 return `<article class="goal"><div class="row"><h3>${i+1}. ${escapeText(g.name)}</h3><b>${money(g.saved)} of ${money(g.price)} · ${pct}%</b></div><progress max="100" value="${pct}"></progress>
 ${days?`<p>${money(g.price-g.saved)} left · ${money(g.daily)}/day · ${days} saving days</p>
 <small>${!capacity?'Awaiting funds':capacity<Math.min(g.price-g.saved,days*g.daily,left*g.daily)?'Depends on future funds':'Estimated '+finishDate(days)}${delay&&active>1?' · +'+delay+' days at this priority':''}</small>

 ${g.target?'<small>Target '+longDate(parseDate(g.target))+'</small>':''}`:'<p>Goal reached</p>'}
 <div class="line actions">${days&&capacity?'<button onclick="addSavings('+i+')">Add savings</button>':''}${days&&i&&active>1?'<button onclick="priority('+i+')">Prioritise</button>':''}<button onclick="goalForm(${i})">Edit goal</button><button class="danger" onclick="deleteGoal(${i})">Delete</button></div></article>`
 }).join('')||'<p>No goals yet.</p>')+
 (state.transfers.length?'<details><summary>Savings history ('+state.transfers.length+')</summary>'+state.transfers.map((r,i)=>'<div class="row entry"><span>'+escapeText(r.name)+' · '+longDate(parseDate(r.date))+'</span><b>'+money(r.a)+'</b><button onclick="undoSavings('+i+')">Undo</button></div>').reverse().join('')+'</details>':'')
}
function deleteGoal(i){
 show('Delete goal?',escapeText(state.goals[i].name)+' will be removed. Recorded savings stay in Savings history. Use Undo there if you want to reverse a contribution.',()=>state.goals.splice(i,1))
 $('form').querySelector('.primary').textContent='Delete goal'
}
function undoSavings(i){
 const t=state.transfers[i]
 show('Undo contribution?',money(t.a)+' · '+escapeText(t.name)+' · '+longDate(parseDate(t.date))+'<p>This reverses the contribution in its original pay cycle.</p>',()=>{
 const g=state.goals.find(g=>g.id===t.id)
 if(g)g.saved-=t.a
 state.transfers.splice(i,1)
 })
}
function deposit(g,a){
 if(!Number.isSafeInteger(a)||a<1||a>capacity||a>g.price-g.saved)return false
 g.id??=Date.now()+'-'+Math.random()
 state.transfers.push({id:g.id,a,date:iso(today),name:g.name})
 g.saved+=a
 return true
}
function addSavings(i){
 const g=state.goals[i],max=Math.min(capacity,g.price-g.saved)
 if(max<1){show('No funds available','Your remaining money is already committed. Review upcoming bills or record income before adding savings.');return}
 show('Add savings','<p>'+escapeText(g.name)+' · '+money(g.price-g.saved)+' left</p><small>Maximum today '+money(max)+' after protecting unpaid commitments.</small>'+amount+'<p id="effect" aria-live="polite"></p>',()=>deposit(g,+$('amt').value))
 $('amt').max=max
 $('amt').value=Math.min(max,Math.ceil(g.daily))
 $("amt").oninput=()=>{
 const a=+$('amt').value
 $('effect').textContent=$('amt').validity.valid?'Remaining balance after saving: '+money(cash-a)+'. Safe to spend: '+money(Math.max(0,balance-Math.max(0,a-unfunded)))+'.':'Enter ₹1 to '+money(max)+'.'
 }
 $('amt').oninput()
}




function goalForm(i,seed={}){
 const g=state.goals[i]||seed
 show(i===undefined?'Start saving':'Edit goal',`
 <label>Goal name<input id="goalName" required maxlength="50" placeholder="New phone" value="${escapeText(g.name||'')}"></label>
 <div class="pair"><label>Target (₹)<input id="price" type="number" min="1" max="999999999" required value="${g.price||''}"></label><label>Prior savings (₹)<input ${i===undefined?'':'readonly'} id="saved" type="number" min="0" value="${g.saved||0}" required></label></div>
<label>Plan by<select id="method"><option>How much I can save</option><option>When I want to buy</option></select></label>
 <div id="paceFields" class="pair"><label>Amount (₹)<input type="number" id="pace" min="1" max="999999999" required value="${g.daily||500}"></label><label>Per<select id="unit"><option>Day</option><option>Month</option><option>Year</option></select></label></div>
 <label id="targetLabel">Target date<input id="target" type="date" min="${iso(shift(today,1))}" value="${g.target||iso(shift(today,100))}" required></label>
 <div id="goalResult" aria-live="polite"></div><small>Creating a goal leaves your balance unchanged.</small>`,()=>{
 const plan=recalc()
 state.goals[i??state.goals.length]={id:g.id,name:$('goalName').value.trim()||'Savings goal',price:+$('price').value,saved:+$('saved').value,daily:plan.daily,target:plan.target}
 setTimeout(()=>$('goals').scrollIntoView(),0)
 })
 function recalc(){
 const deadline=$('method').selectedIndex===1
 $('targetLabel').hidden=!deadline;$('target').disabled=!deadline;$('paceFields').hidden=deadline;$('pace').disabled=deadline
 $('saved').max=$('price').value||999999999
 const gap=+$('price').value-Number($('saved').value)
 const days=deadline?diff(parseDate($('target').value),today):0
 const daily=deadline?Math.max(1,Math.ceil(gap/days)):+$('pace').value/[1,30,365][$('unit').selectedIndex]
 const count=Math.ceil(gap/daily)
 $('goalResult').textContent=!$('price').value||gap<0||!isFinite(count)||daily<=0?'Check the target and savings amounts.':gap===0?'Goal reached':money(gap)+' left · '+money(Math.ceil(daily))+'/day · '+count+' saving days'+(capacity>=Math.min(gap,left*daily)?' · '+finishDate(count):' · Awaiting funds')
 return {daily,target:deadline?$('target').value:null}
 }
 $('method').selectedIndex=g.target&&g.target>iso(today)?1:0
 if(g.daily&&!Number.isInteger(g.daily)){
 const monthly=Math.abs(g.daily*30-Math.round(g.daily*30))<0.000001
 $('unit').selectedIndex=monthly?1:2;$('pace').value=Math.round(g.daily*(monthly?30:365))
 }
 $('form').oninput=recalc
 $('modal').addEventListener('close',()=>{$('form').oninput=null},{once:true})
 recalc()
}
// Loan movements change cash only on the date money changes hands.
const outstanding=l=>l.a-l.payments.reduce((s,p)=>s+p.a,0)
function movements(){
 return state.loans.flatMap(l=>[{date:l.date,a:l.sign*l.a},...l.payments.map(p=>({date:p.date,a:-l.sign*p.a}))])
}
function drawLoans(){
 const total=sign=>money(state.loans.reduce((s,l)=>s+(l.sign===sign?outstanding(l):0),0))
 $('loans').innerHTML=`<div class="row"><h2>Borrow & lend</h2><button onclick="loan()">＋ Add record</button></div>
 <div class="pair"><p>I owe <b>${total(1)}</b></p><p>Owed to me <b>${total(-1)}</b></p></div>`+
 state.loans.map((l,i)=>{
 const rem=outstanding(l),d=l.due?diff(parseDate(l.due),today):null
 const due=d===null?'':d<0?'Overdue':d===0?'Due today':'Due '+longDate(parseDate(l.due))
 return `<details class="loan"><summary>${escapeText(l.name)} · ${rem?(l.sign===1?'I owe ':'Owes me ')+money(rem):'Settled'} <span class="delay">${rem?due:''}</span></summary>
 <p>${l.sign===1?'Borrowed':'Lent'} ${money(l.a)} · ${longDate(parseDate(l.date))} ${escapeText(l.note)}</p>
 ${l.payments.map((p,j)=>`<div class="row entry">${l.sign===1?'Paid':'Received'} ${money(p.a)} · ${fmt(parseDate(p.date))}<button onclick="removeLoan(${i},${j})">Undo</button></div>`).join('')}
 <div class="line actions">${rem?`<button class="primary" onclick="repay(${i})">${l.sign===1?'Repay':'Record repayment'}</button>`:''}
 <button onclick="loan(${i})">Edit</button><button onclick="removeLoan(${i})">Delete</button></div></details>`
 }).join('')
}
function loan(i){
 const l=state.loans[i]||{payments:[],date:iso(today),sign:1}
 show(i===undefined?'Borrow or lend':'Edit record',`<label>Type<select id="direction" ${l.payments.length?'disabled':''}><option>I borrowed</option><option>I lent</option></select></label>
 <label>Person’s name<input id="person" maxlength="45" required pattern=".*\\S.*"></label>${amount}
 <div class="pair"><label>Date<input type="date" required id="loanDate" max="${l.payments.reduce((d,p)=>p.date<d?p.date:d,iso(today))}"></label>
 <label>Due date (optional)<input id="dueDate" type="date"></label></div>
 <label>Purpose (optional)<input id="purpose" maxlength="80"></label>`,()=>{
 state.loans[i??state.loans.length]={name:$('person').value.trim(),sign:$('direction').selectedIndex?-1:1,date:$('loanDate').value,due:$('dueDate').value,note:$('purpose').value.trim(),a:+$('amt').value,payments:l.payments}
 })
 $('direction').selectedIndex=l.sign===1?0:1
 $('person').value=l.name||'';$('purpose').value=l.note||''
 $('amt').value=l.a||'';$('amt').min=Math.max(1,l.payments.reduce((s,p)=>s+p.a,0))
 $('loanDate').value=l.date;$('dueDate').value=l.due||''
 $('loanDate').onchange=()=>{$('dueDate').min=$('loanDate').value};$('loanDate').onchange()
}
function repay(i){
 const l=state.loans[i]
 show(l.sign===1?'Repay':'Receive repayment',escapeText(l.name)+' · '+money(outstanding(l))+' left'+amount+`<label>Date<input type="date" id="paidOn" value="${iso(today)}" min="${l.date}" max="${iso(today)}" required></label>`,()=>l.payments.push({date:$('paidOn').value,a:+$('amt').value}))
 $('amt').max=outstanding(l)
}
function removeLoan(i,j){
 show(j===undefined?'Delete record and repayments?':'Undo repayment?','This will update your balance.',()=>j===undefined?state.loans.splice(i,1):state.loans[i].payments.splice(j,1))
}
function purchaseImpact(cost){
 const available=Math.max(0,balance),remaining=cash-cost
 const loans=state.loans.reduce((n,l)=>n+(l.sign===1&&l.due&&l.due<iso(end)?outstanding(l):0),0)
 const bills=Math.max(0,cash-balance-unfunded-loans)
 const safe=cost<=available,possible=remaining>=0
 const impact=[]
 let rest=remaining
 for(const [label,amount] of [['Bills',bills],['Repayments',loans],['Savings target',unfunded]]){
  const gap=Math.max(0,amount-Math.max(0,rest))
  if(gap)impact.push(label+' short by '+money(gap))
  rest-=amount
 }
 return {safe,possible,available,remaining,impact}
}
function trial(){
 show('Try a purchase','<label>Item<input id="purchase" placeholder="e.g. Shoes" maxlength="50"></label>'+amount+'<button class="primary" id="check">Check affordability</button><div id="result" aria-live="polite"></div>')
 $('form').lastElementChild.innerHTML='<button type="button" onclick="document.getElementById(\'modal\').close()">Close</button>'
 $('amt').oninput=()=>{$('result').innerHTML=''}
 $('form').onsubmit=e=>{
 e.preventDefault()
 const cost=+$('amt').value,{safe,possible,available,remaining,impact}=purchaseImpact(cost)
 const funds=state.goals.filter(g=>g.saved>=cost)
 const title=safe?'Safe to buy':possible?'Can buy with consequences':'Insufficient funds'
 $('result').innerHTML=`<h3 class="${safe?'good':possible?'caution':'low'}">${title}</h3>
 <div class="row">Balance <b>${money(cash)}</b></div>
 <div class="row">Safe to spend <b>${money(available)}</b></div>
 ${possible?`<div class="row">After purchase <b>${money(remaining)}</b></div>
 ${safe?'<p>'+money(Math.floor((available-cost)/left))+'/day left until payday</p>':'<div class="consequences">'+impact.join('<br>')+'</div>'}
 <button type="button" class="primary" id="record">${safe?'Record purchase':'Record anyway'}</button>`:`<p>Need ${money(-remaining)} more in cash.</p><small>Next payday · ${longDate(end)}</small>`}
 <div class="line actions"><button type="button" id="planBuy">${available?'Save for later':'Plan for next salary'}</button>
 <button type="button" id="finance">Explore EMI</button>
 ${funds.length?'<button type="button" id="delayBtn">Check goal impact</button>':''}</div><div id="extra"></div>`
 if(possible)$('record').onclick=()=>{
 const name=$('purchase').value
 edit();$('kind').selectedIndex=1;$('kind').onchange();$('cat').selectedIndex=3;$('amt').value=cost;$('desc').value=name
 }
 $('planBuy').onclick=()=>goalForm(undefined,{name:$('purchase').value,price:cost})
 $('finance').onclick=()=>{
 $('extra').innerHTML=`<div class="pair"><label>Annual rate (%)<input id="apr" type="number" min="0" max="100" step="0.01" value="12" required></label><label>Months<input id="term" type="number" min="1" max="360" value="12" required></label></div><p id="estimate"></p><small>Estimate excludes processing fees and other lender charges.</small>`
 const update=()=>{
 const m=+$('term').value,j=+$('apr').value/1200,emi=j?cost*j/(1-Math.pow(1+j,-m)):cost/m
 $('estimate').textContent=$('term').validity.valid&&$('apr').validity.valid?money(emi)+'/month · '+money(emi*m)+' total · '+money(emi*m-cost)+' interest':'Check rate and months'
 }
 $('term').oninput=$('apr').oninput=update;update()
 }
 if(funds.length)$('delayBtn').onclick=()=>{
 $('extra').innerHTML='<label>Preview using savings<select id="fund">'+options(funds.map(g=>escapeText(g.name)))+'</select></label><p id="impact"></p>'
 $('fund').onchange=()=>{const g=funds[$('fund').selectedIndex];$('impact').textContent='At '+money(g.daily)+'/day, replacing '+money(cost)+' takes '+Math.ceil(cost/g.daily)+' days.'}
 $('fund').onchange()
 }
 }
}











































$('filter').onchange=render

// Browser-local profiles. Only the encrypted payload, salt and IV are persisted.
const enc=new TextEncoder(),dec=new TextDecoder()
const bytes=n=>crypto.getRandomValues(new Uint8Array(n))
const pack=b=>btoa(Array.from(new Uint8Array(b),x=>String.fromCharCode(x)).join(''))
const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function unlockKey(password,salt){
 const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(key,salt,json){
 const iv=bytes(12)
 const payload=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(json))
 return JSON.stringify({salt:pack(salt),iv:pack(iv),data:pack(payload)})
}
async function unseal(key,box){
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:unpack(box.iv)},key,unpack(box.data))
 return JSON.parse(dec.decode(raw))
}
let account=null,writing=Promise.resolve(),creating=false,dirty=false
function save(){
 if(mode==='demo'){
  try{localStorage.setItem('ss2demo',JSON.stringify(state))}catch{$('notice').textContent='Demo changes will last only for this session.'}
  return
 }
 const {key,salt,id}=account,json=JSON.stringify(state)
 dirty=true
 writing=writing.then(async()=>{
  const box=await seal(key,salt,json)
  localStorage.setItem(id,box)
  if(JSON.stringify(state)===json){dirty=false;$('notice').textContent=''}
 }).catch(()=>{$('notice').textContent='Unable to save. Check browser storage before leaving.'})
}
function gate(create){
 creating=create
 $('nameBox').hidden=!create
 $('username').required=create
 $('greeting').textContent=create?'Create your profile':'Welcome back'
 $('password').autocomplete=create?'new-password':'current-password'
 $('enter').textContent=create?'Create profile':'Log in'
 $('toggle').textContent=create?'Already registered? Log in':'Create a profile'
 $('error').textContent=''
}
function openDashboard(personal){
 $('welcome').hidden=true;$('app').hidden=false
 $('who').textContent=personal?personal.username:'Guest'
 $('exit').textContent=personal?'Log out':'Exit demo'
 $('access').reset()
 load(personal?'mine':'demo',false,personal)
 if(personal&&!state.bills)settings()
}
$('toggle').onclick=()=>gate(!creating)
$('demo').onclick=()=>openDashboard(null)
$('access').onsubmit=async e=>{
 e.preventDefault()
 const name=$('username').value.trim(),email=$('email').value.trim().toLowerCase(),password=$('password').value
 if(creating&&!name){$('error').textContent='Choose a username.';return}
 const buttons=[...$('welcome').querySelectorAll('button')]
 buttons.forEach(b=>b.disabled=true)
 $('error').textContent=''
 try{
  if(!globalThis.crypto?.subtle)throw Error('Use HTTPS or localhost for encrypted profiles.')
  const id='ss3.'+pack(await crypto.subtle.digest('SHA-256',enc.encode(email)))
  const existing=localStorage.getItem(id)
  if(creating&&existing)throw Error('This profile exists in this browser. Choose Log in.')
  if(!creating&&!existing)throw Error('No profile here. Create one or use the browser where you registered.')
  const box=existing?JSON.parse(existing):null
  const salt=box?unpack(box.salt):bytes(16)
  const key=await unlockKey(password,salt)
  let profile
  if(box){
   try{profile=await unseal(key,box)}catch{throw Error('Could not unlock this profile. Check your password.')}
  }else{
   profile={username:name,pay:1,rows:[],goals:[]}
   localStorage.setItem(id,await seal(key,salt,JSON.stringify(profile)))
  }
  account={id,key,salt}
  openDashboard(profile)
 }catch(err){$('error').textContent=err.message}
 finally{buttons.forEach(b=>b.disabled=false)}
}
$('exit').onclick=async()=>{
 await writing
 if(dirty)return
 $('app').hidden=true
 location.reload()
}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})

// Calendar reports use ledger dates, never projected payments.
const monthKey=d=>iso(d).slice(0,7)
const prior=k=>monthKey(new Date(+k.slice(0,4),+k.slice(5)-2,1))
const monthTitle=k=>parseDate(k+'-01').toLocaleString('en-GB',{month:'short',year:'numeric'})
function reportMenu(){
 const sel=$('periodSelect'),current=monthKey(today),last=prior(current)
 const keys=[...new Set([current,last,...state.rows.concat(state.transfers,movements()).map(r=>r.date.slice(0,7))])].sort().reverse()
 const keep=sel.value
 sel.innerHTML=keys.map(k=>'<option value="'+k+'">'+monthTitle(k)+(k===current?' · to date':k===last?' · last month':'')+'</option>').join('')
 sel.value=keys.includes(keep)?keep:state.rows.some(r=>r.date.startsWith(last))?last:current
 sel.onchange=monthly
 monthly()
}
function totals(key,until=31){
 const matches=r=>r.date.startsWith(key)&&+r.date.slice(-2)<=until
 const rows=state.rows.filter(matches),deposits=state.transfers.filter(matches)
 const sum=list=>list.reduce((s,r)=>s+r.a,0)
 const groups=types.map((_,i)=>sum(rows.filter(r=>r.t===i)))
 const categories=cats.Expense.map((_,i)=>sum(rows.filter(r=>r.t===1&&r.c===i)))
 const saved=sum(deposits)
 const loans=movements().filter(matches),net=sum(loans)
 return {values:[...groups,saved,groups[0]-groups[1]-groups[2]-saved+net,...categories,net],count:rows.length+deposits.length+loans.length}
}
function monthly(){
 const key=$('periodSelect').value,prev=prior(key),partial=key===monthKey(today)
 const cutoff=partial?today.getDate():31
 const a=totals(key,cutoff),b=totals(prev,cutoff),v=a.values,w=b.values
 const labels=['Income','Expenses','Invested','Goal savings','Net cash flow',...cats.Expense,'Loan cash flow']
 const dates=[monthTitle(key),monthTitle(prev)].map(t=>t+(partial?' through day '+cutoff:''))
 $('csv').disabled=!a.count
 $('csv').onclick=()=>{
  const rows=[['INR', ...dates],...labels.map((l,i)=>[l,v[i],b.count?w[i]:''])]
  const url=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}))
  const link=document.createElement('a');link.href=url;link.download='SalarySense-'+key+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 if(!a.count){$('analysis').innerHTML='<p>No entries for '+monthTitle(key)+'. Add a dated transaction to see this report.</p>';return}
 const notes=[]
 if(b.count){
 const delta=v[1]-w[1]
 notes.push(delta?'Spending was '+money(Math.abs(delta))+(delta>0?' higher':' lower')+' than '+dates[1]+'.':'Spending matched '+dates[1]+'.')
 const spikes=cats.Expense.map((l,i)=>({l,x:v[i+5],y:w[i+5]})).filter(r=>r.y&&r.x>=r.y*1.5&&r.x-r.y>=500).sort((a,b)=>b.x-b.y-(a.x-a.y))
 if(spikes.length){const {l,x,y}=spikes[0];notes.push('Spending alert · '+l+' rose from '+money(y)+' to '+money(x)+'.')}
 }
 if(v[3]&&v[0])notes.push((v[3]*100/v[0]).toFixed(1)+'% of income saved for goals.')


 const max=Math.max(1,...v.slice(5,-1),...(b.count?w.slice(5,-1):[]))
 const col=(n,color)=>'<div style="background:'+color+';width:'+100*n/max+'%;height:7px;border-radius:6px"></div>'
 const row=(l,x,y)=>`<div class="reportRow ${b.count?'':'single'}"><span>${l}</span><b>${x}</b>${b.count?'<span>'+y+'</span>':''}</div>`
 $('analysis').innerHTML='<div class="reportGrid"><div>'+row(partial?'Days 1–'+cutoff:'Full month',monthTitle(key),monthTitle(prev))+
 [0,1,2,3,...(v.at(-1)||w.at(-1)?[v.length-1]:[]),4].map(i=>row(labels[i],money(v[i]),money(w[i]))).join('')+
 '<details><summary>About these figures</summary><small>Net cash flow is money in minus money out during the selected dates. Loans are separate from income. Alerts highlight category increases of at least ₹500 and 50%.</small></details></div><div><h3>Expenses by category</h3>'+
 (cats.Expense.map((l,i)=>{const x=v[i+5],y=w[i+5];return x||y?`<div class="barLabel">${l} · ${money(x)} ${v[1]?'('+Math.round(100*x/v[1])+'%)':''}</div>`+col(x,'#77ffa7')+(b.count?col(y,'#8da497'):'' ):''}).join('')||'<small>No expenses</small>')+
 (b.count?'<small>Green · '+monthTitle(key)+'　Grey · '+monthTitle(prev)+'</small>':'')+'</div></div>'+
 (notes.length?'<div class="allocation">'+notes.map(n=>'<p>'+n+'</p>').join('')+'</div>':'')




}
let readyOffline=false
function connection(){
 $('network').textContent=navigator.onLine?'Online':'Offline';$('network').title=readyOffline?'Offline ready':'Preparing offline access'
}
connection()
window.addEventListener('online',connection)
window.addEventListener('offline',connection)
if('serviceWorker' in navigator && location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
 readyOffline=true;connection()
 }).catch(()=>{$('network').textContent='Offline setup unavailable'})
}