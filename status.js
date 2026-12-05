// Kontrol dari admin + hitung perangkat online (ID acak, tanpa data pribadi)
(()=>{
const TOPIK='arduinoios/fathirpono9/hadir';
let st={};
const buat=(id,css)=>{let e=document.getElementById(id);if(!e){e=document.createElement('div');e.id=id;e.style.cssText=css;document.body.append(e);}return e;};
function terapkan(){
  const tutup=document.getElementById('aios-tutup');
  if(st.istirahat){
    const e=buat('aios-tutup','position:fixed;inset:0;z-index:99999;background:#0a0d10;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:32px;font:600 20px/1.6 sans-serif;white-space:pre-line');
    e.textContent='🛠\n'+(st.pesan||'Server sedang diistirahatkan.');
    if(window.stopSiar)window.stopSiar();
  }else if(tutup)tutup.remove();
  const p=document.getElementById('aios-umum');
  if(st.umum&&localStorage.aiosUmum!==st.umum){
    const e=buat('aios-umum','position:fixed;left:10px;right:10px;bottom:110px;z-index:9998;background:#ffa23a;color:#111;border-radius:14px;padding:12px;font:600 14px sans-serif');
    e.textContent='📢 '+st.umum+'  ✕';
    e.onclick=()=>{localStorage.aiosUmum=st.umum;e.remove();};
  }else if(p)p.remove();
}
async function muat(){
  try{
    const r=await fetch('status.json?t='+Date.now(),{cache:'no-store'});
    if(r.ok){st=await r.json();terapkan();}
    else if(r.status===404){st={};terapkan();}
  }catch{}
}
document.addEventListener('click',e=>{
  const kena=(sel,mati)=>mati&&e.target.closest(sel);
  if(kena('#build',st.matiUpload)||kena('#start',st.matiKamera)||kena('#siar',st.matiLive)){
    e.preventDefault();e.stopImmediatePropagation();alert('Fitur ini sedang dimatikan sementara oleh admin.');
  }
},true);
muat();setInterval(muat,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)muat();});

let id=localStorage.aiosId;
if(!id){id=Math.random().toString(36).slice(2,12);localStorage.aiosId=id;}
const os=/iPhone|iPad/.test(navigator.userAgent)?'iOS':/Android/.test(navigator.userAgent)?'Android':'Lainnya';
function mulai(){
  const mq=window.mqtt.connect('wss://broker.emqx.io:8084/mqtt');
  const lapor=()=>{if(mq.connected&&!document.hidden)mq.publish(TOPIK,JSON.stringify({id,os}));};
  mq.on('connect',lapor);setInterval(lapor,30000);
}
addEventListener('load',()=>{
  if(window.mqtt)return mulai();
  const s=document.createElement('script');
  s.src='https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';s.onload=mulai;document.head.append(s);
});
})();
