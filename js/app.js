/* === SpendWise – Core Logic === */

function checkAuth(){if(!localStorage.getItem('sw_user'))window.location.href='index.html'}
function handleLogout(){localStorage.removeItem('sw_user');window.location.href='index.html'}

function toggleSidebar(){
  const s=document.getElementById('sidebar'),o=document.getElementById('sidebarOverlay');
  if(s)s.classList.toggle('open');if(o)o.classList.toggle('active');
}

function togglePassword(id,btn){
  const i=document.getElementById(id);
  if(i.type==='password'){i.type='text';btn.textContent='👁️'}
  else{i.type='password';btn.textContent='🔒'}
}

function showToast(msg,type='info'){
  const c=document.getElementById('toastC');if(!c)return;
  const icons={success:'✅',error:'❌',warning:'⚠️',info:'ℹ️'};
  const t=document.createElement('div');t.className=`toast ${type}`;
  t.innerHTML=`<span>${icons[type]||'ℹ️'}</span> ${msg}`;c.appendChild(t);
  setTimeout(()=>t.remove(),3000);
}

function fmt(n){return '$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function fmtDate(d){
  if(!d)return'';const dt=new Date(d),now=new Date(),y=new Date(now);y.setDate(y.getDate()-1);
  if(dt.toDateString()===now.toDateString())return'Today';
  if(dt.toDateString()===y.toDateString())return'Yesterday';
  return dt.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
}
function genId(){return Date.now().toString(36)+Math.random().toString(36).substr(2,5)}
function initials(n){return(n||'U').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)}

/* CRUD */
function getTx(){return JSON.parse(localStorage.getItem('sw_tx')||'[]')}
function saveTx(t){const all=getTx();all.push(t);localStorage.setItem('sw_tx',JSON.stringify(all))}
function delTx(id){const all=getTx().filter(t=>t.id!==id);localStorage.setItem('sw_tx',JSON.stringify(all))}
function getTxByCat(){
  const tx=getTx(),c={};
  tx.forEach(t=>{if(!c[t.category])c[t.category]=0;c[t.category]+=t.amount});return c;
}

/* ISO date helper */
function isoOff(base,days){const d=new Date(base);d.setDate(d.getDate()+days);return d.toISOString().split('T')[0]}

/* Demo data */
function demoTx(){
  const d=new Date();
  return[
    {id:'d1',name:'Salary',amount:6809.88,category:'income',date:isoOff(d,-1),type:'income'},
    {id:'d2',name:'Swiggy Order',amount:45.50,category:'food',date:isoOff(d,0),type:'expense'},
    {id:'d3',name:'Uber Ride',amount:28.00,category:'transport',date:isoOff(d,-1),type:'expense'},
    {id:'d4',name:'Netflix',amount:15.99,category:'entertainment',date:isoOff(d,-2),type:'expense'},
    {id:'d5',name:'Electricity Bill',amount:85.00,category:'bills',date:isoOff(d,-3),type:'expense'},
    {id:'d6',name:'Amazon Shopping',amount:230.00,category:'shopping',date:isoOff(d,-4),type:'expense'},
    {id:'d7',name:'Gym Membership',amount:50.00,category:'health',date:isoOff(d,-5),type:'expense'},
    {id:'d8',name:'Udemy Course',amount:12.99,category:'education',date:isoOff(d,-6),type:'expense'},
    {id:'d9',name:'Coffee & Snacks',amount:8.50,category:'food',date:isoOff(d,-7),type:'expense'},
    {id:'d10',name:'Petrol',amount:62.00,category:'transport',date:isoOff(d,-8),type:'expense'},
    {id:'d11',name:'Movie Tickets',amount:24.00,category:'entertainment',date:isoOff(d,-9),type:'expense'},
    {id:'d12',name:'Lunch',amount:18.50,category:'food',date:isoOff(d,-10),type:'expense'},
    {id:'d13',name:'Phone Recharge',amount:29.99,category:'bills',date:isoOff(d,-11),type:'expense'},
    {id:'d14',name:'Shoes',amount:89.00,category:'shopping',date:isoOff(d,-12),type:'expense'},
    {id:'d15',name:'Doctor Visit',amount:75.00,category:'health',date:isoOff(d,-14),type:'expense'},
    {id:'d16',name:'Auto Ride',amount:5.50,category:'transport',date:isoOff(d,-15),type:'expense'},
    {id:'d17',name:'Groceries',amount:120.00,category:'food',date:isoOff(d,-16),type:'expense'},
    {id:'d18',name:'Wi-Fi Bill',amount:39.99,category:'bills',date:isoOff(d,-18),type:'expense'},
    {id:'d19',name:'Book',amount:14.99,category:'education',date:isoOff(d,-20),type:'expense'},
    {id:'d20',name:'Spotify',amount:9.99,category:'entertainment',date:isoOff(d,-22),type:'expense'},
    {id:'d21',name:'Freelance Payment',amount:1233.44,category:'income',date:isoOff(d,-5),type:'income'},
    {id:'d22',name:'Street Food',amount:7.00,category:'food',date:isoOff(d,-25),type:'expense'},
    {id:'d23',name:'Medicines',amount:22.50,category:'health',date:isoOff(d,-26),type:'expense'},
    {id:'d24',name:'Gift',amount:45.00,category:'shopping',date:isoOff(d,-30),type:'expense'},
    {id:'d25',name:'Dinner Out',amount:55.00,category:'food',date:isoOff(d,-2),type:'expense'},
  ];
}

/* seed */
(function(){if(getTx().length===0)localStorage.setItem('sw_tx',JSON.stringify(demoTx()))})();
