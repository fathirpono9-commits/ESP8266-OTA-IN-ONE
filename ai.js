// Asisten AI: bulatan mengambang yang bisa digeser + panel obrolan.
// Kunci API disimpan hanya di HP pengguna (localStorage), tidak pernah ada di repo.
(()=>{
if(window.__aiosAI)return;window.__aiosAI=1;

/* ---------- penyimpanan aman ---------- */
const simpan=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const baca=k=>{try{return localStorage.getItem(k)}catch{return null}};
const json=(k,d)=>{try{return JSON.parse(baca(k))??d}catch{return d}};

/* ---------- penyedia AI ---------- */
const PRESET={
  gemini:{nama:'Google Gemini (gratis)',tipe:'gemini',base:'https://generativelanguage.googleapis.com/v1beta',model:'gemini-2.5-flash',kunci:true,link:'https://aistudio.google.com/apikey'},
  groq:{nama:'Groq (gratis)',tipe:'openai',base:'https://api.groq.com/openai/v1',model:'llama-3.3-70b-versatile',kunci:true,link:'https://console.groq.com/keys'},
  openrouter:{nama:'OpenRouter (model :free)',tipe:'openai',base:'https://openrouter.ai/api/v1',model:'openrouter/free',kunci:true,link:'https://openrouter.ai/keys'},
  pollinations:{nama:'Tanpa kunci (1 pesan / 45 detik)',tipe:'openai',base:'https://text.pollinations.ai/v1',model:'openai',kunci:false,daftar:'https://text.pollinations.ai/models'},
  lain:{nama:'Lainnya (OpenAI-compatible)',tipe:'openai',base:'',model:'',kunci:true}
};
let cfg=json('aiosCfg',{p:'gemini',d:{}});
if(!PRESET[cfg.p])cfg={p:'gemini',d:{}};
const aktif=()=>{
  const p=PRESET[cfg.p],d=cfg.d[cfg.p]||{};
  return{id:cfg.p,tipe:p.tipe,butuhKunci:p.kunci,link:p.link,daftar:p.daftar,
    key:(d.key||'').trim(),model:(d.model||p.model||'').trim(),base:((cfg.p==='lain'?d.base:p.base)||'').trim().replace(/\/+$/,'')};
};
const simpanCfg=()=>simpan('aiosCfg',JSON.stringify(cfg));

const sistem=()=>`Kamu asisten AI di dalam aplikasi ArduinoIOS: aplikasi web untuk iPhone untuk menulis kode, mengupload ke ESP8266 lewat WiFi (OTA), merangkai rangkaian, membuat grafik sensor, dan Kamera AI (deteksi gerak, warna, wajah, QR yang mengirim perintah ke ESP8266 lewat MQTT). Jawab dalam bahasa Indonesia yang santai, singkat, dan jelas untuk pemula. Pakai langkah bernomor bila perlu. Tulis kode di dalam blok \`\`\` dan pastikan kode ESP8266 (Arduino) bisa dikompilasi. Fakta proyek Kamera AI + MQTT di aplikasi ini: broker publik broker.emqx.io (ESP port 1883, library PubSubClient). Isi pesan "PIN,1" atau "PIN,0" (PIN: LED, D1, D2, D5, D6, D7), contoh D5,1. Topik unik tiap pengguna, tertulis di halaman Kamera tab Aturan. Aturan dibuat di tab Aturan, mode deteksi dipilih di tab Mode, dan halaman kamera harus tetap terbuka. WiFi sudah diurus firmware aplikasi, jadi sketch tidak perlu WiFi.begin. Untuk pemula, sarankan tombol "Salin sketch ESP8266" di tab Aturan atau menu "Kamera + MQTT" di panel AI ini. Broker publik tidak cocok untuk alat berbahaya atau kunci pintu. Jangan mengarang fitur aplikasi yang tidak kamu ketahui; kalau tidak yakin, katakan. Jangan minta sandi WiFi atau token. Halaman yang sedang dibuka: ${document.title||'ArduinoIOS'}.`;

/* ---------- gaya ---------- */
const css=document.createElement('style');
css.textContent=`
#ai-bd[hidden],#ai-pn[hidden],#ai-pn [hidden]{display:none!important}
#ai-orb{position:fixed;left:0;top:0;width:58px;height:58px;margin:0;padding:0;border:0;border-radius:50%;z-index:9996;
  display:flex;align-items:center;justify-content:center;color:#fff;
  background:linear-gradient(140deg,#5ef0e6,#14a9c4 48%,#6a5cff);box-shadow:0 8px 24px #14a9c477,0 2px 8px #000b,inset 0 1px 1px #fff8;
  touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;cursor:grab}
#ai-orb svg{width:30px;height:30px;pointer-events:none}
#ai-orb.snap{transition:left .26s cubic-bezier(.2,.8,.2,1),top .26s cubic-bezier(.2,.8,.2,1)}
#ai-orb.geser{cursor:grabbing;scale:1.1}
#ai-orb.baru::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid #5ef0e6;animation:ai-napas 1.6s ease-out 3}
@keyframes ai-napas{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(1.55)}}
#ai-bd{position:fixed;inset:0;z-index:99980;background:#02060acc;opacity:0;transition:opacity .2s;touch-action:none;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
#ai-bd.on{opacity:1}
#ai-pn{position:fixed;left:8px;right:8px;top:12vh;height:80vh;margin:0 auto;max-width:560px;z-index:99990;display:flex;flex-direction:column;text-align:left;
  background:radial-gradient(120% 55% at 50% 0,#12303a 0,#0c1217 62%),#0c1217;color:#eef3f5;border:1px solid #ffffff1c;border-radius:26px;box-shadow:0 18px 60px #000d;overflow:hidden;
  font:15px/1.5 -apple-system,ui-sans-serif,sans-serif;transform:translateY(28px);opacity:0;transition:transform .26s cubic-bezier(.2,.8,.2,1),opacity .2s}
#ai-pn.on{transform:none;opacity:1}
#ai-pn.ketik{border-radius:18px}
#ai-pn *{box-sizing:border-box}
#ai-pn button{width:auto;margin:0;line-height:1.2;font-family:inherit;-webkit-appearance:none;appearance:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
#ai-pn textarea,#ai-pn input,#ai-pn select{width:auto;margin:0;font-family:inherit}
#ai-pn svg{width:20px;height:20px;display:block;pointer-events:none}

.ai-hd{flex:none;display:flex;align-items:center;gap:8px;padding:14px 12px 12px 14px;border-bottom:1px solid #ffffff12}
.ai-av{flex:none;width:38px;height:38px;border-radius:13px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(140deg,#5ef0e6,#14a9c4 48%,#6a5cff)}
.ai-jd{flex:1;min-width:0;line-height:1.25}
.ai-jd b{display:block;font-size:15.5px;font-weight:700}
.ai-jd small{display:block;color:#8397a1;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ai-pn .ai-ik{flex:none;width:36px;height:36px;padding:0;display:flex;align-items:center;justify-content:center;color:#cfdbe0;background:#ffffff0f;border:0;border-radius:12px}
#ai-pn.ketik .ai-hd{padding-top:8px;padding-bottom:8px}
#ai-pn.ketik .ai-av{width:30px;height:30px;border-radius:10px}
#ai-pn.ketik .ai-jd small,#ai-pn.ketik .ai-chips{display:none}

.ai-log,.ai-f{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.ai-log{padding:14px 14px 6px}
.ai-m{width:fit-content;max-width:90%;margin:0 0 12px;padding:10px 14px;border-radius:18px;word-wrap:break-word;overflow-wrap:anywhere}
.ai-m p{margin:0 0 8px;white-space:pre-wrap}.ai-m p:last-child{margin:0}
.ai-u{margin-left:auto;color:#fff;background:linear-gradient(135deg,#0f8c9a,#3d56c9);border-bottom-right-radius:6px}
.ai-a{background:#ffffff0d;border:1px solid #ffffff14;border-bottom-left-radius:6px}
.ai-a.ai-penuh{width:100%;max-width:100%}
.ai-e{background:#3a1a22;border:1px solid #ff4d6d66;color:#ffd0d8}
#ai-pn code{font:12.5px ui-monospace,Menlo,monospace;background:#05080a;padding:1px 5px;border-radius:6px;color:#8ff0f4}
.ai-k{margin:8px 0;background:#05080a;border:1px solid #ffffff17;border-radius:14px;overflow:hidden}
.ai-kh{display:flex;justify-content:space-between;align-items:center;padding:5px 6px 5px 12px;background:#ffffff0a;color:#8397a1;font-size:11.5px}
#ai-pn .ai-kh button{font-weight:700;font-size:11.5px;color:#041113;background:#5ef0e6;border:0;border-radius:8px;padding:5px 11px}
.ai-k pre{margin:0;padding:10px 12px;max-height:240px;overflow:auto;font:12px/1.55 ui-monospace,Menlo,monospace;color:#d7f7f8;white-space:pre;-webkit-overflow-scrolling:touch}
#ai-pn .ai-k pre code{background:none;padding:0;color:inherit;font:inherit}

.ai-kosong{padding:4px 2px 8px;text-align:center}
.ai-kosong h4{margin:6px 0 2px;font-size:21px;line-height:1.3;font-weight:800;color:#fff;letter-spacing:0;text-transform:none}
.ai-kosong p{margin:0 0 14px;color:#93a6af;font-size:13.5px}
.ai-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:left}
#ai-pn .ai-s{font-weight:500;width:100%;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left;padding:12px;font-size:13px;line-height:1.35;color:#e4eef1;background:#ffffff0b;border:1px solid #ffffff17;border-radius:16px}
.ai-s i{font-style:normal;font-size:19px}
#ai-pn .ai-s.ai-utama{grid-column:1/-1;flex-direction:row;align-items:center;gap:12px;background:linear-gradient(135deg,#0f8c9a55,#3d56c955);border-color:#5ef0e655;font-weight:700;font-size:14px}
.ai-s.ai-utama small{display:block;font-weight:400;font-size:12px;color:#b4c7cf}
#ai-pn .ai-sambung{width:100%;margin:0 0 12px;padding:12px;border:0;border-radius:14px;font-weight:700;font-size:14px;color:#041113;background:#ffb020}

.ai-t{display:inline-flex;gap:5px;padding:4px 2px}
.ai-t i{width:7px;height:7px;border-radius:50%;background:#5ef0e6;animation:ai-t 1s infinite ease-in-out}
.ai-t i:nth-child(2){animation-delay:.15s}.ai-t i:nth-child(3){animation-delay:.3s}
@keyframes ai-t{0%,80%,100%{opacity:.25}40%{opacity:1}}

.ai-bw{flex:none;padding:6px 10px calc(10px + env(safe-area-inset-bottom,0px))}
#ai-pn.ketik .ai-bw{padding-bottom:8px}
.ai-chips{display:flex;gap:6px;overflow-x:auto;padding:0 0 8px;scrollbar-width:none}
#ai-pn .ai-chips button{flex:none;font-size:12.5px;color:#cfe3e8;background:#ffffff0d;border:1px solid #ffffff17;border-radius:20px;padding:7px 12px}
.ai-ft{display:flex;gap:8px;align-items:flex-end;padding:5px 5px 5px 6px;background:#ffffff0e;border:1px solid #ffffff1c;border-radius:24px}
.ai-ft:focus-within{border-color:#5ef0e6}
#ai-pn .ai-ft textarea{flex:1;width:100%;min-width:0;min-height:40px;height:40px;resize:none;max-height:110px;font-size:16px;line-height:22px;color:#eef3f5;background:none;border:0;border-radius:0;padding:9px 10px;outline:none;box-shadow:none}
#ai-pn .ai-ft button{flex:none;width:40px;height:40px;padding:0;display:flex;align-items:center;justify-content:center;color:#041113;background:#5ef0e6;border:0;border-radius:50%}
#ai-pn .ai-ft button:disabled{opacity:.4}

.ai-f{padding:6px 16px calc(16px + env(safe-area-inset-bottom,0px))}
.ai-f label{display:block;margin:12px 0 4px;font-size:13px;color:#9fb0b8}
#ai-pn .ai-f input,#ai-pn .ai-f select{width:100%;font-size:16px;color:#eef3f5;background:#151d23;border:1px solid #ffffff1c;border-radius:14px;padding:11px 12px;outline:none}
#ai-pn .ai-f input:focus,#ai-pn .ai-f select:focus{border-color:#5ef0e6}
#ai-pn .ai-f .ai-b{display:block;width:100%;margin:10px 0 0;font-weight:700;font-size:15px;color:#041113;background:#5ef0e6;border:0;border-radius:14px;padding:12px;text-align:center;text-decoration:none}
#ai-pn .ai-f .ai-b2{background:#ffffff0f;color:#eef3f5;border:1px solid #ffffff1c;font-weight:600}
.ai-f a{color:#5ef0e6}.ai-f p{margin:8px 0;color:#9fb0b8;font-size:13.5px}.ai-f ol,.ai-f ul{margin:6px 0;padding-left:20px;color:#c9d5da;font-size:14px}
.ai-f li{margin:3px 0}
.ai-f .ai-ok{color:#8dff9a}.ai-f .ai-no{color:#ff8da1}.ai-f .ai-nb{color:#ffb020;font-size:14px}
.ai-lk{margin:12px 0;padding:12px 14px;background:#ffffff0a;border:1px solid #ffffff14;border-radius:16px}
.ai-lk h5{margin:0 0 4px;font-size:14.5px;line-height:1.35;color:#5ef0e6;text-transform:none;letter-spacing:0}
@media (prefers-reduced-motion:reduce){#ai-orb.snap,#ai-pn,#ai-bd{transition:none}#ai-orb.baru::after,.ai-t i{animation:none}}
`;
document.head.append(css);

/* ---------- elemen ---------- */
const el=(tag,att,...anak)=>{const e=document.createElement(tag);for(const k in att||{}){k==='class'?e.className=att[k]:k==='text'?e.textContent=att[k]:e.setAttribute(k,att[k])}e.append(...anak);return e};
const ikon=d=>{const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),p=document.createElementNS(N,'path');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');
  for(const[k,v]of[['d',d],['fill','none'],['stroke','currentColor'],['stroke-width','2'],['stroke-linecap','round'],['stroke-linejoin','round']])p.setAttribute(k,v);
  s.append(p);return s;};
const KILAU='M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 16v5M16.5 18.5h5';
const tombolIkon=(label,d)=>el('button',{type:'button',class:'ai-ik','aria-label':label},ikon(d));
const orb=el('button',{id:'ai-orb',type:'button','aria-label':'Buka asisten AI'},ikon(KILAU));
const bd=el('div',{id:'ai-bd',hidden:''});
const judul=el('small');
const bSet=tombolIkon('Atur','M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6'),
  bBaru=tombolIkon('Obrolan baru','M12 5v14M5 12h14'),bTutup=tombolIkon('Tutup','M6 6l12 12M18 6L6 18');
const log=el('div',{class:'ai-log',role:'log','aria-live':'polite'});
const form=el('div',{class:'ai-f',hidden:''});
const inp=el('textarea',{rows:'1',placeholder:'Tanya apa saja...'});
const kirimBtn=el('button',{type:'button','aria-label':'Kirim'},ikon('M12 19V5M6 11l6-6 6 6'));
const chips=el('div',{class:'ai-chips'});
const foot=el('div',{class:'ai-bw'},chips,el('div',{class:'ai-ft'},inp,kirimBtn));
const panel=el('div',{id:'ai-pn',role:'dialog','aria-label':'Asisten AI',hidden:''},
  el('div',{class:'ai-hd'},el('span',{class:'ai-av'},ikon(KILAU)),el('div',{class:'ai-jd'},el('b',{text:'Asisten AI'}),judul),bSet,bBaru,bTutup),log,form,foot);
const pasang=()=>{document.body.append(bd,panel,orb);if(!baca('aiosSeen'))orb.classList.add('baru');posisi();};

/* ---------- bulatan: geser, tempel ke tepi, ketuk untuk buka ---------- */
const U=58,M=6;
let pos=json('aiosOrb',null)||{s:'r',y:null};
const aman=()=>{const p=el('div');p.style.cssText='position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';
  document.body.append(p);const c=getComputedStyle(p),r={t:parseFloat(c.paddingTop)||0,b:parseFloat(c.paddingBottom)||0};p.remove();return r;};
let px=0,py=0;
function tempat(x,y){const a=aman();
  px=Math.min(Math.max(x,M),innerWidth-U-M);
  py=Math.min(Math.max(y,a.t+M),innerHeight-U-a.b-M);
  orb.style.left=px+'px';orb.style.top=py+'px';}
function posisi(){
  const y=pos.y==null?innerHeight-U-150:pos.y*innerHeight;
  orb.classList.remove('snap');
  tempat(pos.s==='l'?M:innerWidth-U-M,y);
}
addEventListener('resize',posisi);addEventListener('orientationchange',()=>setTimeout(posisi,200));
let dr=null;
orb.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;
  try{orb.setPointerCapture(e.pointerId)}catch{}
  dr={id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:px,oy:py,jalan:false};});
orb.addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.id)return;
  const dx=e.clientX-dr.sx,dy=e.clientY-dr.sy;
  if(!dr.jalan&&Math.hypot(dx,dy)>6){dr.jalan=true;orb.classList.remove('snap');orb.classList.add('geser');}
  if(dr.jalan){tempat(dr.ox+dx,dr.oy+dy);e.preventDefault();}});
function lepas(e){if(!dr||e.pointerId!==dr.id)return;
  const d=dr;dr=null;orb.classList.remove('geser');
  if(d.jalan){
    const kiri=px+U/2<innerWidth/2;
    pos={s:kiri?'l':'r',y:py/innerHeight};simpan('aiosOrb',JSON.stringify(pos));
    orb.classList.add('snap');tempat(kiri?M:innerWidth-U-M,py);
  }else if(e.type==='pointerup'){buka();}
}
orb.addEventListener('pointerup',lepas);orb.addEventListener('pointercancel',lepas);
orb.addEventListener('click',e=>{if(e.detail===0)buka();}); // papan ketik / aksesibilitas
orb.addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- riwayat ---------- */
let riwayat=json('aiosChat',[]).filter(m=>m&&typeof m.t==='string'&&(m.r==='user'||m.r==='ai')).slice(-30);
const simpanRiwayat=()=>simpan('aiosChat',JSON.stringify(riwayat.slice(-30)));
let sibuk=false,terbuka=false;

/* ---------- tampilan pesan (aman: tanpa innerHTML) ---------- */
function inline(p,teks){
  teks.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/).forEach(b=>{
    if(!b)return;
    if(b.startsWith('**')&&b.endsWith('**')&&b.length>4)p.append(el('b',{text:b.slice(2,-2)}));
    else if(b.startsWith('`')&&b.endsWith('`')&&b.length>2)p.append(el('code',{text:b.slice(1,-1)}));
    else p.append(b);
  });
}
async function salinTeks(teks){
  try{await navigator.clipboard.writeText(teks);return true;}catch{}
  const t=el('textarea');t.value=teks;t.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.append(t);t.select();
  let ok=false;try{ok=document.execCommand('copy');}catch{}t.remove();return ok;
}
function blokKode(kode,nama='kode'){
  const salin=el('button',{type:'button',text:'Salin'});
  salin.onclick=async()=>{salin.textContent=await salinTeks(kode)?'Tersalin':'Gagal';setTimeout(()=>salin.textContent='Salin',1500);};
  return el('div',{class:'ai-k'},el('div',{class:'ai-kh'},el('span',{text:nama}),salin),el('pre',null,el('code',{text:kode})));
}
function isiPesan(box,teks){
  const re=/```[^\n]*\n?([\s\S]*?)(```|$)/g;let i=0,m;
  const teksBiasa=t=>t.split(/\n{2,}/).forEach(par=>{
    par=par.replace(/^#{1,6}\s*(.+)$/gm,'**$1**').trim();if(!par)return;
    const p=el('p');inline(p,par);box.append(p);});
  while((m=re.exec(teks))){
    if(m.index>i)teksBiasa(teks.slice(i,m.index));
    const kode=m[1].replace(/\n$/,'');
    box.append(blokKode(kode));
    i=m.index+m[0].length;if(m[0].length===0)re.lastIndex++;
  }
  if(i<teks.length)teksBiasa(teks.slice(i));
}
const turun=()=>{log.scrollTop=log.scrollHeight;};
function balon(r,teks,galat){
  const b=el('div',{class:'ai-m '+(galat?'ai-e':r==='user'?'ai-u':'ai-a')+(r!=='user'&&teks.includes('```')?' ai-penuh':'')});
  if(r==='user'||galat){b.append(el('p',{text:teks}));}else isiPesan(b,teks);
  log.append(b);turun();return b;
}
function gambarLog(){
  log.textContent='';
  if(!riwayat.length){
    const h=(document.title||'').toLowerCase(),c=aktif();
    const saran=[];
    if(h.includes('kamera'))saran.push(['🔔','Buzzer bunyi saat ada gerakan, bagaimana caranya?'],['🙂','Kenapa deteksi wajah lambat di iPhone?']);
    else if(h.includes('grafik'))saran.push(['📈','Cara mengirim data sensor ke grafik'],['🤔','Kenapa grafik tidak bergerak?']);
    else saran.push(['💡','Contoh kode menyalakan LED di ESP8266'],['🌡️','Contoh kode membaca sensor suhu DHT11']);
    saran.push(['🛠️','Jelaskan error kompilasi yang sering muncul'],['🔌','Cara merangkai relay ke ESP8266 dengan aman']);
    const k=el('div',{class:'ai-kosong'},el('h4',{text:'Mau bikin apa hari ini?'}),el('p',{text:'Tanya soal kode, rangkaian, atau error.'}));
    if(c.butuhKunci&&!c.key){const s=el('button',{type:'button',class:'ai-sambung',text:'🔑 Sambungkan AI dulu (gratis)'});s.onclick=()=>formAtur('Pilih penyedia dan tempel kunci API.');k.append(s);}
    const g=el('div',{class:'ai-grid'});
    const p=el('button',{type:'button',class:'ai-s ai-utama'},el('i',{text:'📷'}),el('span',null,'Proyek Kamera + MQTT',el('small',{text:'Panduan langkah demi langkah, tanpa kunci'})));
    p.onclick=panduan;g.append(p);
    saran.forEach(([e,s])=>{const b=el('button',{type:'button',class:'ai-s'},el('i',{text:e}),el('span',{text:s}));b.onclick=()=>kirim(s);g.append(b);});
    k.append(g);
    log.append(k);
  }else riwayat.forEach(m=>balon(m.r,m.t));
  if(riwayat.length)turun();else log.scrollTop=0;
}

/* ---------- permintaan ke penyedia AI ---------- */
const rapikan=ms=>{const o=[];for(const m of ms){const r=m.r==='user'?'user':'model';
  if(o.length&&o[o.length-1].r===r)o[o.length-1].t+='\n\n'+m.t;else o.push({r,t:m.t});}
  while(o.length&&o[0].r!=='user')o.shift();return o;};
async function galatHttp(r){
  let m='';try{const j=await r.json();m=(j.error&&(j.error.message||j.error))||j.message||j.detail||'';if(typeof m!=='string')m=JSON.stringify(m);}catch{}
  const s=r.status;
  if(s===400&&/api key|key not valid|API_KEY/i.test(m))return'Kunci API tidak valid. Periksa lagi di Atur.';
  if(s===401||s===403)return`Kunci ditolak (kode ${s}). Periksa kunci di Atur.`;
  if(s===404)return'Model tidak ditemukan. Buka Atur, lalu ketuk Cek model.';
  if(s===402||s===429)return'Batas pemakaian tercapai. Tunggu sebentar lalu coba lagi.';
  return`Gagal (kode ${s})`+(m?': '+m.slice(0,160):'');
}
async function minta(url,opt,ms=60000){
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);
  try{return await fetch(url,{...opt,signal:ac.signal});}
  catch(e){throw new Error(e.name==='AbortError'?'Terlalu lama menunggu jawaban. Coba lagi.':'Tidak bisa terhubung. Cek internet, atau layanan ini memblokir akses dari browser.');}
  finally{clearTimeout(t);}
}
async function tanya(c,pesan){
  const ms=rapikan(pesan.slice(-12));
  if(c.tipe==='gemini'){
    const r=await minta(`${c.base}/models/${encodeURIComponent(c.model)}:generateContent`,{method:'POST',
      headers:{'Content-Type':'application/json','x-goog-api-key':c.key},
      body:JSON.stringify({systemInstruction:{parts:[{text:sistem()}]},contents:ms.map(m=>({role:m.r,parts:[{text:m.t}]})),generationConfig:{maxOutputTokens:4096}})});
    if(!r.ok)throw new Error(await galatHttp(r));
    const j=await r.json();
    const t=(j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts||[]).map(p=>p.text||'').join('').trim();
    if(t)return t;
    const b=j.promptFeedback&&j.promptFeedback.blockReason;
    throw new Error(b?'Pertanyaan diblokir oleh filter ('+b+'). Coba ubah kalimatnya.':'Jawaban kosong. Coba tanya dengan cara lain.');
  }
  const h={'Content-Type':'application/json'};if(c.key)h.Authorization='Bearer '+c.key;
  const r=await minta(c.base+'/chat/completions',{method:'POST',headers:h,
    body:JSON.stringify({model:c.model,messages:[{role:'system',content:sistem()},...ms.map(m=>({role:m.r==='user'?'user':'assistant',content:m.t}))]})});
  if(!r.ok)throw new Error(await galatHttp(r));
  const j=await r.json();
  const t=(j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content||'').trim();
  if(!t)throw new Error('Jawaban kosong. Coba tanya dengan cara lain.');
  return t;
}
async function kirim(teks){
  teks=(teks||'').trim();if(!teks||sibuk)return;
  const c=aktif();
  if(c.butuhKunci&&!c.key)return formAtur('Isi kunci API dulu supaya AI bisa menjawab.');
  if(!c.model||!c.base)return formAtur('Lengkapi alamat API dan nama model.');
  if(!riwayat.length)log.textContent='';
  riwayat.push({r:'user',t:teks});simpanRiwayat();balon('user',teks);
  inp.value='';ukur();chips.hidden=false;
  sibuk=true;kirimBtn.disabled=true;
  const mikir=el('div',{class:'ai-m ai-a'},el('span',{class:'ai-t'},el('i'),el('i'),el('i')));log.append(mikir);turun();
  try{const j=await tanya(c,riwayat);mikir.remove();riwayat.push({r:'ai',t:j});simpanRiwayat();balon('ai',j);}
  catch(e){mikir.remove();balon('ai',e.message,true);}
  finally{sibuk=false;kirimBtn.disabled=false;}
}

/* ---------- panduan Kamera + MQTT (jalan tanpa kunci AI) ---------- */
const SKETCH=`#include <ESP8266WiFi.h>
#include <PubSubClient.h>

WiFiClient net;
PubSubClient mqtt(net);
unsigned long coba = 0;
const char* NAMA[] = {"LED", "D1", "D2", "D5", "D6", "D7"};
const int PIN[] = {2, D1, D2, D5, D6, D7};

void terima(char* topic, byte* data, unsigned int len) {
  String p;
  for (unsigned int i = 0; i < len; i++) p += (char)data[i];
  int koma = p.indexOf(',');
  if (koma < 0) return;
  String nama = p.substring(0, koma);
  bool nyala = p.substring(koma + 1) == "1";
  for (int i = 0; i < 6; i++) {
    if (nama != NAMA[i]) continue;
    pinMode(PIN[i], OUTPUT);
    digitalWrite(PIN[i], (i == 0 ? !nyala : nyala) ? HIGH : LOW);
  }
}

void setup() {
  mqtt.setServer("broker.emqx.io", 1883);
  mqtt.setCallback(terima);
}

void loop() {
  if (!mqtt.connected() && millis() - coba > 5000) {
    coba = millis();
    String id = "esp" + String(ESP.getChipId());
    if (mqtt.connect(id.c_str())) mqtt.subscribe("TOPIK");
  }
  mqtt.loop();
}
`;
function topikKamera(){ // sama dengan yang dipakai kamera.html
  let t=baca('camTopik');
  if(!t){t='aios/'+Math.random().toString(36).slice(2,12);simpan('camTopik',t);}
  return t;
}
const muatMqtt=()=>window.mqtt?Promise.resolve():new Promise((ok,gagal)=>{
  const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';
  s.onload=ok;s.onerror=()=>{s.remove();gagal(new Error('library'));};document.head.append(s);});
async function tesPin(pin,hasil){
  const kabar=(k,t)=>{hasil.className=k;hasil.textContent=t;};
  kabar('','Menyambung ke server...');
  let mq;
  try{
    await muatMqtt();
    mq=window.mqtt.connect('wss://broker.emqx.io:8084/mqtt',{reconnectPeriod:0,connectTimeout:10000});
    await new Promise((ok,gagal)=>{const t=setTimeout(()=>gagal(new Error('waktu')),12000);
      mq.on('connect',()=>{clearTimeout(t);ok();});mq.on('error',e=>{clearTimeout(t);gagal(e);});});
    const topik=topikKamera();
    mq.publish(topik,pin+',1');kabar('ai-ok','Perintah NYALA terkirim...');
    await new Promise(r=>setTimeout(r,2000));
    mq.publish(topik,pin+',0');
    kabar('ai-ok','Perintah NYALA lalu MATI sudah dikirim. Kalau '+(pin==='LED'?'LED di ESP':'buzzer')+' tidak bereaksi, cek ESP: sudah di-upload, sudah di-RST, dan tersambung internet.');
  }catch{kabar('ai-no','Gagal tersambung ke server MQTT. Cek internet lalu coba lagi.');}
  finally{if(mq)try{mq.end();}catch{}}
}
function panduan(){
  const topik=topikKamera(),kode=SKETCH.replace('"TOPIK"','"'+topik+'"');
  const kartu=(judulnya,...isi)=>el('div',{class:'ai-lk'},el('h5',{text:judulnya}),...isi);
  const daftarIsi=(tag,...baris)=>el(tag,null,...baris.map(t=>el('li',{text:t})));
  const hasil=el('p',{'aria-live':'polite'});
  const bLed=el('button',{type:'button',class:'ai-b ai-b2',text:'Tes LED bawaan'}),bBuz=el('button',{type:'button',class:'ai-b ai-b2',text:'Tes buzzer di D5'});
  const tes=async pin=>{bLed.disabled=bBuz.disabled=true;await tesPin(pin,hasil);bLed.disabled=bBuz.disabled=false;};
  bLed.onclick=()=>tes('LED');bBuz.onclick=()=>tes('D5');
  const kembali=el('button',{type:'button',class:'ai-b ai-b2',text:'‹ Kembali ke obrolan'});kembali.onclick=keObrolan;
  form.textContent='';
  form.append(
    el('p',{text:'Contoh proyek: buzzer bunyi saat kamera melihat gerakan. Alurnya: kamera HP → internet (MQTT) → ESP8266 → buzzer.'}),
    kartu('Yang disiapkan',daftarIsi('ul','ESP8266 yang sudah pernah dipasang firmware aplikasi (upload pertama pakai komputer)','Buzzer aktif dan 2 kabel jumper')),
    kartu('1. Pasang kabel',daftarIsi('ul','Kaki + buzzer ke D5','Kaki − buzzer ke GND')),
    kartu('2. Upload kode ke ESP',daftarIsi('ol','Tekan Salin pada kode di bawah. Topikmu sudah terisi.','Buka tab Kode di aplikasi, hapus isinya, tempel.','Pasang library PubSubClient di tab Library.','Tekan ▶ Upload, tunggu ✅, lalu tekan RST di ESP.'),blokKode(kode,'sketch ESP8266')),
    kartu('3. Tes dulu tanpa kamera',el('p',{text:'Tunggu sekitar 1 menit setelah ESP menyala, lalu coba:'}),bLed,bBuz,hasil),
    kartu('4. Buat 2 aturan',el('p',{text:'Di Kamera AI, tab Aturan:'}),daftarIsi('ul','Ada gerakan → D5 → NYALA','Tidak ada gerakan → D5 → MATI')),
    kartu('5. Jalankan',daftarIsi('ol','Di tab Mode pilih Deteksi gerak.','Tekan Nyalakan kamera, tunggu tulisan ✅ Siap.','Lambaikan tangan di depan kamera. Halaman harus tetap terbuka.'),el('a',{class:'ai-b',href:'kamera.html',text:'📷 Buka Kamera AI'})),
    el('p',{text:'Topik kamu: '+topik+'. Jangan disebarkan, karena siapa pun yang tahu topiknya bisa mengendalikan ESP-mu. Server ini publik: jangan dipakai untuk kunci pintu atau alat berbahaya.'}),
    kembali);
  log.hidden=true;foot.hidden=true;form.hidden=false;form.scrollTop=0;
}
function keObrolan(){form.hidden=true;log.hidden=false;foot.hidden=false;gambarLog();}

[['📷 Kamera + MQTT',panduan],['🛠️ Jelaskan error',()=>isiInput('Tolong jelaskan error ini dan cara memperbaikinya:\n')],['💡 Buatkan kode',()=>isiInput('Buatkan kode ESP8266 untuk ')]]
  .forEach(([t,f])=>{const b=el('button',{type:'button',text:t});b.onclick=f;chips.append(b);});
function isiInput(t){inp.value=t;ukur();inp.focus();inp.setSelectionRange(t.length,t.length);}

/* ---------- pengaturan ---------- */
function formAtur(catatan){
  const c=aktif();
  form.textContent='';
  const pilih=el('select',{id:'ai-p'});
  for(const k in PRESET)pilih.append(el('option',{value:k,text:PRESET[k].nama}));
  pilih.value=cfg.p;
  const kunci=el('input',{type:'password',autocomplete:'off',autocapitalize:'off',spellcheck:'false',placeholder:'Tempel kunci API'});kunci.value=c.key;
  const model=el('input',{type:'text',autocapitalize:'off',spellcheck:'false'});model.value=c.model;
  const base=el('input',{type:'text',autocapitalize:'off',spellcheck:'false',placeholder:'https://.../v1'});base.value=c.base;
  const info=el('p');
  const daftar=el('select',{hidden:''});
  const lKunci=el('label',{text:'Kunci API'}),lBase=el('label',{text:'Alamat API'});
  const tautan=el('p');
  const rakit=()=>{const p=PRESET[pilih.value];
    kunci.hidden=lKunci.hidden=!p.kunci;lBase.hidden=base.hidden=pilih.value!=='lain';
    tautan.textContent='';
    if(p.link){tautan.append('Belum punya kunci? ',el('a',{href:p.link,target:'_blank',rel:'noopener',text:'Buat kunci gratis'}),'. Daftar, salin kuncinya, lalu tempel di sini.');}
    else if(!p.kunci)tautan.textContent='Tanpa kunci, tapi sangat dibatasi (1 pesan tiap 45 detik) dan bisa berhenti kapan saja. Untuk pemakaian rutin, pakai kunci sendiri.';
  };
  pilih.onchange=()=>{const d=cfg.d[pilih.value]||{},p=PRESET[pilih.value];
    kunci.value=d.key||'';model.value=d.model||p.model||'';base.value=d.base||p.base||'';daftar.hidden=true;info.textContent='';rakit();};
  const bCek=el('button',{type:'button',class:'ai-b ai-b2',text:'Cek model'});
  bCek.onclick=async()=>{
    const id=pilih.value,p=PRESET[id],k=kunci.value.trim(),bs=(id==='lain'?base.value:p.base).trim().replace(/\/+$/,'');
    if(p.kunci&&!k){info.className='ai-no';info.textContent='Isi kunci API dulu.';return;}
    info.className='';info.textContent='Memeriksa...';
    try{
      let ids=[];
      if(p.tipe==='gemini'){
        const r=await minta(bs+'/models?pageSize=200',{headers:{'x-goog-api-key':k}},20000);
        if(!r.ok)throw new Error(await galatHttp(r));
        const j=await r.json();
        ids=(j.models||[]).filter(m=>/gemini/i.test(m.name)&&(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace(/^models\//,''));
        ids.sort((a,b)=>(/flash/.test(b)-/flash/.test(a))||a.localeCompare(b));
      }else{
        const h=k?{Authorization:'Bearer '+k}:{};
        const r=await minta(p.daftar||bs+'/models',{headers:h},20000);
        if(!r.ok)throw new Error(await galatHttp(r));
        const j=await r.json();const arr=Array.isArray(j)?j:(j.data||[]);
        ids=arr.map(m=>typeof m==='string'?m:(m.id||m.name)).filter(Boolean);
      }
      if(!ids.length)throw new Error('Tidak ada model yang ditemukan.');
      daftar.textContent='';daftar.append(el('option',{value:'',text:'Pilih model ('+ids.length+')'}));
      ids.slice(0,80).forEach(m=>daftar.append(el('option',{value:m,text:m})));
      daftar.hidden=false;daftar.onchange=()=>{if(daftar.value)model.value=daftar.value;};
      info.className='ai-ok';info.textContent='Kunci dan koneksi berfungsi. Pilih model dari daftar.';
    }catch(e){daftar.hidden=true;info.className='ai-no';info.textContent=e.message;}
  };
  const bSimpan=el('button',{type:'button',class:'ai-b',text:'Simpan'});
  bSimpan.onclick=()=>{
    const id=pilih.value;cfg.p=id;
    cfg.d[id]={key:kunci.value.trim(),model:model.value.trim(),base:base.value.trim()};
    simpanCfg();labelModel();keObrolan();
  };
  const bBatal=el('button',{type:'button',class:'ai-b ai-b2',text:'Batal'});
  bBatal.onclick=keObrolan;
  form.append(
    ...(catatan?[el('p',{class:'ai-nb',text:catatan})]:[]),
    el('label',{text:'Penyedia AI'}),pilih,
    lKunci,kunci,lBase,base,tautan,
    el('label',{text:'Model'}),model,daftar,info,bCek,
    el('p',{text:'Kunci disimpan hanya di HP ini dan dikirim langsung ke penyedia yang kamu pilih. Jangan kirim sandi atau token lewat chat. Penyedia gratis bisa memakai isi chat untuk meningkatkan produk mereka.'}),
    bSimpan,bBatal);
  rakit();
  log.hidden=true;foot.hidden=true;form.hidden=false;
}
function labelModel(){const c=aktif();judul.textContent=c.butuhKunci&&!c.key?'belum tersambung':c.model||'belum diatur';}
bSet.onclick=()=>formAtur();
bBaru.onclick=()=>{if(sibuk)return;riwayat=[];simpanRiwayat();gambarLog();};

/* ---------- buka / tutup panel ---------- */
function ukur(){inp.style.setProperty('height','40px','important');inp.style.setProperty('height',Math.max(40,Math.min(inp.scrollHeight,110))+'px','important');}
inp.addEventListener('input',ukur);
inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();kirim(inp.value);}});
kirimBtn.addEventListener('mousedown',e=>e.preventDefault()); // keyboard tidak menutup saat menekan Kirim
kirimBtn.onclick=()=>kirim(inp.value);

/* Posisi panel mengikuti area yang BENAR-BENAR terlihat (visualViewport).
   Dihitung dari atas, bukan dari bawah: di iPhone, saat keyboard muncul halaman ikut tergeser
   sehingga hitungan dari bawah membuat panel terlempar ke atas layar. */
const sedangKetik=()=>{const a=document.activeElement;return !!a&&panel.contains(a)&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'))&&matchMedia('(pointer:coarse)').matches;};
function sesuaikan(){
  if(!terbuka)return;
  const v=window.visualViewport,tinggi=v?v.height:innerHeight,atas=v?v.offsetTop:0,k=sedangKetik();
  panel.classList.toggle('ketik',k);
  const tepi=k?4:8,jarakAtas=k?4:Math.max(8,aman().t);
  const h=k?tinggi-2*tepi:Math.min(tinggi-jarakAtas-tepi,Math.max(tinggi*.86,420),720);
  panel.style.height=h+'px';
  panel.style.top=(atas+tinggi-h-tepi)+'px';
}
let jadwal=[];
function susul(){jadwal.forEach(clearTimeout);sesuaikan();jadwal=[60,180,350,600].map(ms=>setTimeout(sesuaikan,ms));} // iOS telat melaporkan ukuran
if(window.visualViewport){visualViewport.addEventListener('resize',sesuaikan);visualViewport.addEventListener('scroll',sesuaikan);}
addEventListener('resize',sesuaikan);
panel.addEventListener('focusin',e=>{susul();
  if(form.contains(e.target))setTimeout(()=>e.target.scrollIntoView({block:'nearest'}),360);
  else if(riwayat.length)setTimeout(turun,360);});
panel.addEventListener('focusout',()=>setTimeout(susul,50));
inp.addEventListener('input',()=>{chips.hidden=!!inp.value;});

// cegah halaman di belakang ikut tergulir saat jari menggeser panel
bd.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
panel.addEventListener('touchmove',e=>{
  for(let n=e.target;n&&n!==panel;n=n.parentElement){
    if(n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY))return;
    if(n.scrollWidth>n.clientWidth+1&&/auto|scroll/.test(getComputedStyle(n).overflowX))return;
  }
  e.preventDefault();
},{passive:false});

let gulirAsal=0,luapAsal='';
function buka(){
  if(terbuka)return;terbuka=true;
  simpan('aiosSeen','1');orb.classList.remove('baru');
  labelModel();
  if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
  gulirAsal=scrollY;luapAsal=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
  bd.hidden=false;panel.hidden=false;orb.style.visibility='hidden';chips.hidden=!!inp.value;
  keObrolan();sesuaikan();
  requestAnimationFrame(()=>{bd.classList.add('on');panel.classList.add('on');if(riwayat.length)turun();});
}
function tutup(){
  if(!terbuka)return;inp.blur();if(panel.contains(document.activeElement))document.activeElement.blur();
  terbuka=false;jadwal.forEach(clearTimeout);
  document.documentElement.style.overflow=luapAsal;scrollTo(0,gulirAsal);
  bd.classList.remove('on');panel.classList.remove('on');
  setTimeout(()=>{if(!terbuka){bd.hidden=true;panel.hidden=true;panel.classList.remove('ketik');panel.style.top='';panel.style.height='';orb.style.visibility='';}},220);
}
bTutup.onclick=tutup;bd.addEventListener('click',tutup);
addEventListener('keydown',e=>{if(e.key==='Escape')tutup();});

// jalankan terakhir, setelah semua fungsi dan variabel siap
document.body?pasang():document.addEventListener('DOMContentLoaded',pasang);
})();
