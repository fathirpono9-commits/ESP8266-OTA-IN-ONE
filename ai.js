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

const sistem=()=>`Kamu asisten AI di dalam aplikasi ArduinoIOS: aplikasi web untuk iPhone untuk menulis kode, mengupload ke ESP8266 lewat WiFi (OTA), merangkai rangkaian, membuat grafik sensor, dan Kamera AI (deteksi gerak, warna, wajah, QR yang mengirim perintah ke ESP8266 lewat MQTT). Jawab dalam bahasa Indonesia yang santai, singkat, dan jelas untuk pemula. Pakai langkah bernomor bila perlu. Tulis kode di dalam blok \`\`\` dan pastikan kode ESP8266 (Arduino) bisa dikompilasi. Jangan mengarang fitur aplikasi yang tidak kamu ketahui; kalau tidak yakin, katakan. Jangan minta sandi WiFi atau token. Halaman yang sedang dibuka: ${document.title||'ArduinoIOS'}.`;

/* ---------- gaya ---------- */
const css=document.createElement('style');
css.textContent=`
#ai-bd[hidden],#ai-pn[hidden],#ai-pn [hidden]{display:none!important}
#ai-orb{position:fixed;left:0;top:0;width:58px;height:58px;margin:0;padding:0;border:0;border-radius:50%;z-index:9996;
  display:flex;align-items:center;justify-content:center;font:800 18px Orbitron,ui-sans-serif,-apple-system,sans-serif;color:#041113;
  background:radial-gradient(circle at 32% 26%,#b9f7fa,#3fd0d6 46%,#00878f);box-shadow:0 6px 22px #3fd0d688,0 2px 8px #000b;
  touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;cursor:grab}
#ai-orb.snap{transition:left .26s cubic-bezier(.2,.8,.2,1),top .26s cubic-bezier(.2,.8,.2,1)}
#ai-orb.geser{cursor:grabbing;scale:1.1}
#ai-orb.baru::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid #3fd0d6;animation:ai-napas 1.6s ease-out 3}
@keyframes ai-napas{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(1.55)}}
#ai-bd{position:fixed;inset:0;z-index:99980;background:#000a;opacity:0;transition:opacity .2s}
#ai-bd.on{opacity:1}
#ai-pn{position:fixed;left:8px;right:8px;bottom:8px;margin:0 auto;max-width:560px;height:min(80vh,680px);z-index:99990;display:flex;flex-direction:column;
  background:#12171c;color:#eef3f5;border:1px solid #26313a;border-radius:20px;box-shadow:0 12px 40px #000c;overflow:hidden;
  font:15px/1.5 -apple-system,ui-sans-serif,sans-serif;transform:translateY(24px);opacity:0;transition:transform .24s cubic-bezier(.2,.8,.2,1),opacity .2s}
#ai-pn.on{transform:none;opacity:1}
#ai-pn *{box-sizing:border-box}
#ai-pn button{width:auto;margin:0;line-height:1.2;-webkit-appearance:none;appearance:none}
#ai-pn button.ai-s,#ai-pn .ai-f .ai-b{width:100%}
#ai-pn textarea,#ai-pn input,#ai-pn select{width:auto;margin:0}
#ai-pn .ai-f input,#ai-pn .ai-f select{width:100%}
#ai-pn .ai-ft textarea{flex:1;width:100%}
.ai-hd{display:flex;align-items:center;gap:6px;padding:12px 12px 10px 16px;border-bottom:1px solid #26313a}
.ai-hd b{font:600 14px Orbitron,ui-sans-serif,sans-serif;letter-spacing:.5px;color:#3fd0d6}
.ai-hd small{flex:1;min-width:0;color:#7d8d96;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ai-hd button{flex:none;font-weight:600;font-size:13px;font-family:inherit;color:#eef3f5;background:#1a2127;border:1px solid #26313a;border-radius:10px;padding:7px 11px;cursor:pointer}
.ai-log{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:14px 14px 6px}
.ai-m{max-width:88%;margin:0 0 10px;padding:9px 12px;border-radius:14px;word-wrap:break-word;overflow-wrap:anywhere}
.ai-m p{margin:0 0 8px;white-space:pre-wrap}.ai-m p:last-child{margin:0}
.ai-u{margin-left:auto;background:#1d3a40;border-bottom-right-radius:4px}
.ai-a{background:#1a2127;border:1px solid #26313a;border-bottom-left-radius:4px}
.ai-e{background:#3a1a22;border:1px solid #ff4d6d66;color:#ffd0d8}
.ai-m code{font:12.5px ui-monospace,Menlo,monospace;background:#05080a;padding:1px 5px;border-radius:6px;color:#8ff0f4}
.ai-k{position:relative;margin:6px 0}
.ai-k pre{margin:0;background:#05080a;border:1px solid #26313a;border-radius:12px;padding:10px;overflow-x:auto;font:12px/1.5 ui-monospace,Menlo,monospace;color:#d7f7f8;white-space:pre}
.ai-k pre code{background:none;padding:0;color:inherit;font:inherit}
.ai-k button{position:absolute;top:6px;right:6px;font-weight:600;font-size:11px;font-family:inherit;color:#041113;background:#3fd0d6;border:0;border-radius:8px;padding:4px 9px}
.ai-kosong{padding:18px 6px;color:#9fb0b8}
.ai-kosong p{margin:0 0 12px}
.ai-s{display:block;width:100%;text-align:left;margin:0 0 8px;padding:11px 13px;font:inherit;font-size:14px;color:#eef3f5;background:#1a2127;border:1px solid #26313a;border-radius:12px;cursor:pointer}
.ai-t{display:inline-flex;gap:5px;padding:4px 2px}
.ai-t i{width:7px;height:7px;border-radius:50%;background:#7d8d96;animation:ai-t 1s infinite ease-in-out}
.ai-t i:nth-child(2){animation-delay:.15s}.ai-t i:nth-child(3){animation-delay:.3s}
@keyframes ai-t{0%,80%,100%{opacity:.25}40%{opacity:1}}
.ai-ft{display:flex;gap:8px;align-items:flex-end;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #26313a}
.ai-ft textarea{flex:1;min-width:0;resize:none;max-height:110px;font:inherit;font-size:16px;line-height:1.4;color:#eef3f5;background:#1a2127;border:1px solid #26313a;border-radius:14px;padding:10px 12px;margin:0;outline:none}
.ai-ft textarea:focus,.ai-f input:focus,.ai-f select:focus{border-color:#3fd0d6}
.ai-ft button{font-weight:700;font-size:15px;font-family:inherit;color:#041113;background:#3fd0d6;border:0;border-radius:14px;padding:11px 16px;cursor:pointer}
.ai-ft button:disabled{opacity:.45}
.ai-f{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:14px 16px}
.ai-f label{display:block;margin:12px 0 4px;font-size:13px;color:#9fb0b8}
.ai-f input,.ai-f select{width:100%;font:inherit;font-size:16px;color:#eef3f5;background:#1a2127;border:1px solid #26313a;border-radius:12px;padding:11px 12px;margin:0;outline:none}
.ai-f .ai-b{display:block;width:100%;margin:10px 0 0;font-weight:700;font-size:15px;font-family:inherit;color:#041113;background:#3fd0d6;border:0;border-radius:12px;padding:12px;cursor:pointer;text-align:center;text-decoration:none}
.ai-f .ai-b2{background:#1a2127;color:#eef3f5;border:1px solid #26313a;font-weight:600}
.ai-f a{color:#3fd0d6}.ai-f p{margin:8px 0;color:#9fb0b8;font-size:13.5px}.ai-f ol{margin:8px 0;padding-left:20px;color:#c9d5da;font-size:14px}
.ai-f .ai-ok{color:#8dff9a}.ai-f .ai-no{color:#ff8da1}.ai-f .ai-nb{color:#ffb020;font-size:14px}
#ai-pn [hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){#ai-orb.snap,#ai-pn,#ai-bd{transition:none}#ai-orb.baru::after,.ai-t i{animation:none}}
`;
document.head.append(css);

/* ---------- elemen ---------- */
const el=(tag,att,...anak)=>{const e=document.createElement(tag);for(const k in att||{}){k==='class'?e.className=att[k]:k==='text'?e.textContent=att[k]:e.setAttribute(k,att[k])}e.append(...anak);return e};
const orb=el('button',{id:'ai-orb',type:'button','aria-label':'Buka asisten AI',text:'AI'});
const bd=el('div',{id:'ai-bd',hidden:''});
const judul=el('small');
const bSet=el('button',{type:'button',text:'Atur'}),bBaru=el('button',{type:'button',text:'Baru'}),bTutup=el('button',{type:'button',text:'Tutup','aria-label':'Tutup'});
const log=el('div',{class:'ai-log',role:'log','aria-live':'polite'});
const form=el('div',{class:'ai-f',hidden:''});
const inp=el('textarea',{rows:'1',placeholder:'Tanya apa saja...',enterkeyhint:'send'});
const kirimBtn=el('button',{type:'button',text:'Kirim'});
const foot=el('div',{class:'ai-ft'},inp,kirimBtn);
const panel=el('div',{id:'ai-pn',role:'dialog','aria-label':'Asisten AI',hidden:''},
  el('div',{class:'ai-hd'},el('b',{text:'AI'}),judul,bSet,bBaru,bTutup),log,form,foot);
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
function isiPesan(box,teks){
  const re=/```[^\n]*\n?([\s\S]*?)(```|$)/g;let i=0,m;
  const teksBiasa=t=>t.split(/\n{2,}/).forEach(par=>{
    par=par.replace(/^#{1,6}\s*(.+)$/gm,'**$1**').trim();if(!par)return;
    const p=el('p');inline(p,par);box.append(p);});
  while((m=re.exec(teks))){
    if(m.index>i)teksBiasa(teks.slice(i,m.index));
    const kode=m[1].replace(/\n$/,'');
    const salin=el('button',{type:'button',text:'Salin'});
    salin.onclick=async()=>{try{await navigator.clipboard.writeText(kode);salin.textContent='Tersalin';}catch{salin.textContent='Gagal';}setTimeout(()=>salin.textContent='Salin',1500);};
    box.append(el('div',{class:'ai-k'},el('pre',null,el('code',{text:kode})),salin));
    i=m.index+m[0].length;if(m[0].length===0)re.lastIndex++;
  }
  if(i<teks.length)teksBiasa(teks.slice(i));
}
const turun=()=>{log.scrollTop=log.scrollHeight;};
function balon(r,teks,galat){
  const b=el('div',{class:'ai-m '+(galat?'ai-e':r==='user'?'ai-u':'ai-a')});
  if(r==='user'||galat){b.append(el('p',{text:teks}));}else isiPesan(b,teks);
  log.append(b);turun();return b;
}
function gambarLog(){
  log.textContent='';
  if(!riwayat.length){
    const h=(document.title||'').toLowerCase();
    const saran=[];
    if(h.includes('kamera'))saran.push('Cara membuat buzzer bunyi saat ada gerakan','Kenapa deteksi wajah lambat di iPhone?');
    else if(h.includes('grafik'))saran.push('Cara mengirim data sensor ke grafik','Kenapa grafik tidak bergerak?');
    else saran.push('Contoh kode menyalakan LED dari ESP8266');
    saran.push('Jelaskan arti error kompilasi yang sering muncul','Contoh kode membaca sensor suhu DHT11');
    const k=el('div',{class:'ai-kosong'},el('p',{text:'Tanya soal kode, rangkaian, atau error. Ketuk salah satu contoh:'}));
    saran.slice(0,3).forEach(s=>{const b=el('button',{type:'button',class:'ai-s',text:s});b.onclick=()=>kirim(s);k.append(b);});
    log.append(k);
  }else riwayat.forEach(m=>balon(m.r,m.t));
  turun();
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
  inp.value='';ukur();
  sibuk=true;kirimBtn.disabled=true;
  const mikir=el('div',{class:'ai-m ai-a'},el('span',{class:'ai-t'},el('i'),el('i'),el('i')));log.append(mikir);turun();
  try{const j=await tanya(c,riwayat);mikir.remove();riwayat.push({r:'ai',t:j});simpanRiwayat();balon('ai',j);}
  catch(e){mikir.remove();balon('ai',e.message,true);}
  finally{sibuk=false;kirimBtn.disabled=false;}
}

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
    simpanCfg();form.hidden=true;log.hidden=false;foot.hidden=false;labelModel();gambarLog();
  };
  const bBatal=el('button',{type:'button',class:'ai-b ai-b2',text:'Batal'});
  bBatal.onclick=()=>{form.hidden=true;log.hidden=false;foot.hidden=false;};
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
function labelModel(){const c=aktif();judul.textContent=c.model?c.model:'belum diatur';}
bSet.onclick=()=>formAtur();
bBaru.onclick=()=>{if(sibuk)return;riwayat=[];simpanRiwayat();gambarLog();};

/* ---------- buka / tutup panel ---------- */
function ukur(){inp.style.height='auto';inp.style.height=Math.min(inp.scrollHeight,110)+'px';}
inp.addEventListener('input',ukur);
inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();kirim(inp.value);}});
kirimBtn.onclick=()=>kirim(inp.value);
function sesuaikan(){ // naikkan panel di atas papan ketik iPhone
  if(!terbuka||!window.visualViewport)return;
  const v=visualViewport,bawah=Math.max(0,innerHeight-v.height-v.offsetTop);
  panel.style.bottom=(8+bawah)+'px';panel.style.height=Math.min(v.height-16,680,v.height*0.86)+'px';
}
if(window.visualViewport){visualViewport.addEventListener('resize',sesuaikan);visualViewport.addEventListener('scroll',sesuaikan);}
function buka(){
  if(terbuka)return;terbuka=true;
  simpan('aiosSeen','1');orb.classList.remove('baru');
  labelModel();
  bd.hidden=false;panel.hidden=false;orb.style.visibility='hidden';
  const c=aktif();
  if(c.butuhKunci&&!c.key){formAtur(riwayat.length?'':'Pertama kali: pilih penyedia dan tempel kunci API.');}
  else{form.hidden=true;log.hidden=false;foot.hidden=false;gambarLog();}
  requestAnimationFrame(()=>{bd.classList.add('on');panel.classList.add('on');sesuaikan();turun();});
}
function tutup(){
  if(!terbuka)return;terbuka=false;
  bd.classList.remove('on');panel.classList.remove('on');
  setTimeout(()=>{if(!terbuka){bd.hidden=true;panel.hidden=true;panel.style.bottom='';panel.style.height='';orb.style.visibility='';}},220);
  inp.blur();
}
bTutup.onclick=tutup;bd.addEventListener('click',tutup);
addEventListener('keydown',e=>{if(e.key==='Escape')tutup();});

// jalankan terakhir, setelah semua fungsi dan variabel siap
document.body?pasang():document.addEventListener('DOMContentLoaded',pasang);
})();
