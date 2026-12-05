// Katalog library lengkap (seperti Library Manager di Arduino IDE).
// Data: libs.json + incs.json dibuat otomatis oleh robot "Katalog library" dari indeks resmi Arduino.
// Memakai elemen tab Library yang sudah ada: #q, #list, #mine, #libs. Tanpa libs.json, tampilan lama tetap jalan.
(()=>{
const $=id=>document.getElementById(id);
const q=$('q'),list=$('list'),mineBox=$('mine'),ta=$('libs');
if(!q||!list||!mineBox||!ta||window.__katalogLib)return;
window.__katalogLib=1;
const asli=typeof window.libs==='function'?window.libs:null;
const simpan=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const baca=k=>{try{return localStorage.getItem(k)}catch{return null}};

/* ---------- gaya (ikut tema terang/gelap aplikasi) ---------- */
const st=document.createElement('style');
st.textContent=`
.lb-bar{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 2px}
.lb-bar[hidden],#tab-lib select[hidden]{display:none!important}
.lb-bar button{flex:1;min-width:0;width:auto;margin:0;padding:8px 6px;font-size:13px;border-radius:10px;border:1px solid #2a333d;background:#ffffff0a;color:inherit}
.lb-bar button.on{background:#2fd5c8;color:#041113;border-color:#2fd5c8;font-weight:700}
.lb-ket{font-size:12px;color:#8d9ca6;margin:6px 2px}
.lb-r{display:flex;gap:10px;align-items:flex-start;background:#ffffff0a;border-radius:12px;padding:10px 12px;margin:6px 0}
.lb-t{flex:1;min-width:0}
.lb-n{font-weight:700;overflow-wrap:anywhere}
.lb-v{font-size:12px;color:#8d9ca6;margin-left:6px;font-weight:400}
.lb-s{font-size:13px;color:#9fb0b8;margin:2px 0 4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.lb-b{display:inline-block;font-size:11px;font-weight:700;border-radius:6px;padding:1px 6px;margin:0 4px 0 0;background:#2fd5c822;color:#2fd5c8}
.lb-b.k{background:#ffb02022;color:#ffb020}.lb-b.x{background:#ff4d6d22;color:#ff8da1}.lb-b.g{background:#ffffff14;color:#9fb0b8}
.lb-a{flex:none;width:auto!important;margin:0!important;padding:9px 14px!important;font-size:14px!important;border-radius:10px!important;white-space:nowrap}
.lb-a.ok{opacity:.6}
.lb-h{font-size:13px;font-weight:700;color:#2fd5c8;margin:12px 2px 2px}
.lb-more{width:100%;margin:8px 0}
body.light .lb-r{background:#fff}body.light .lb-bar button{background:#fff;border-color:#cfd9de}body.light .lb-s,body.light .lb-ket,body.light .lb-v{color:#4d6570}
`;
document.head.append(st);

/* ---------- elemen kontrol ---------- */
const mk=(t,a,...k)=>{const e=document.createElement(t);for(const x in a||{})x==='class'?e.className=a[x]:x==='text'?e.textContent=a[x]:e.setAttribute(x,a[x]);e.append(...k);return e};
const FILT=[['esp','Cocok ESP'],['8266','ESP8266'],['32','ESP32'],['all','Semua']];
let filt=baca('libFilter');
const papan=()=>((($('board')||{}).value)||'').toLowerCase();
if(!FILT.some(f=>f[0]===filt))filt=papan().startsWith('esp32')?'32':'8266';
const bar=mk('div',{class:'lb-bar'});
const kat=mk('select',{'aria-label':'Kategori'},mk('option',{value:'',text:'Semua kategori'}));
const ket=mk('div',{class:'lb-ket',role:'status'});
FILT.forEach(([k,t])=>{const b=mk('button',{type:'button',text:t});b.dataset.k=k;b.onclick=()=>{filt=k;simpan('libFilter',k);batas=40;tandai();render()};bar.append(b)});
function tandai(){[...bar.children].forEach(b=>b.classList.toggle('on',b.dataset.k===filt))}
q.after(bar,kat,ket);
q.placeholder='Cari library (nama, fungsi, sensor, layar...)';
const catatanLama=[...document.querySelectorAll('#tab-lib small')].find(s=>/library populer/i.test(s.textContent));

/* ---------- data ---------- */
let DB=[],NM=[],HS=[],ADA=false,tgl='',memuatData=true;
const BAWAAN=[ // sudah ada di paket board, tidak perlu dipasang
['ESP8266WiFi','WiFi ESP8266',1],['ESP8266WebServer','Web server sederhana ESP8266',1],['ESP8266HTTPClient','Permintaan HTTP/HTTPS dari ESP8266',1],['ESP8266mDNS','Alamat nama.local di jaringan',1],['ESP8266HTTPUpdateServer','Halaman update OTA lewat browser',1],['ArduinoOTA','Update lewat WiFi dari Arduino IDE',3],['LittleFS','Sistem file di flash',3],['Ticker','Menjalankan fungsi berkala',3],['EEPROM','Menyimpan data kecil permanen',3],['Wire','I2C',3],['SPI','Bus SPI',3],['SoftwareSerial','Serial lewat pin biasa',1],['DNSServer','Server DNS (captive portal)',3],['Servo','Kontrol servo',1],
['WiFi','WiFi ESP32',2],['WebServer','Web server ESP32',2],['HTTPClient','Permintaan HTTP/HTTPS dari ESP32',2],['WiFiClientSecure','Koneksi aman (TLS)',3],['ESPmDNS','Alamat nama.local di jaringan',2],['Update','Update firmware OTA',2],['SPIFFS','Sistem file lama di flash',2],['Preferences','Menyimpan pengaturan permanen',2],['BluetoothSerial','Bluetooth Classic serial',2],['BLEDevice','Bluetooth Low Energy',2],['SD','Kartu SD',3]
].map(([n,s,m])=>({n,s,m}));
const POPULER=['ArduinoJson','PubSubClient','Adafruit SSD1306','Adafruit GFX Library','DHT sensor library','Adafruit Unified Sensor','Adafruit NeoPixel','FastLED','LiquidCrystal I2C','U8g2','NTPClient','OneWire','DallasTemperature','WiFiManager','UniversalTelegramBot','IRremoteESP8266','RTClib','MFRC522','WebSockets','Blynk','Adafruit BME280 Library','Adafruit BMP280 Library','Adafruit MPU6050','Adafruit ADS1X15','Adafruit INA219','Adafruit PWM Servo Driver Library','Adafruit MQTT Library','TFT_eSPI','AccelStepper','NewPing','TinyGPSPlus','HX711','Keypad','ESP32Servo','Bounce2','OneButton','ezButton','TaskScheduler','Arduino_JSON','ESP8266 and ESP32 OLED driver for SSD1306 displays'];

function muat(){
  return Promise.all([
    fetch('libs.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}),
    fetch('incs.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}))
  ]).then(([d,inc])=>{
    DB=d.l||[];tgl=d.t||'';
    NM=DB.map(r=>r[0].toLowerCase());HS=DB.map(r=>(r[0]+' '+r[2]+' '+r[3]+' '+r[4]).toLowerCase());
    const cats=[...new Set(DB.map(r=>r[4]).filter(Boolean))].sort();
    cats.forEach(c=>kat.append(mk('option',{value:c,text:c})));
    ADA=DB.length>0;
    // lengkapi peta "file .h -> library" untuk Dokter Kode (tanpa menimpa yang sudah ada)
    try{if(typeof HEAD==='object')for(const h in inc)if(!(h in HEAD))HEAD[h]=inc[h]}catch{}
  }).catch(()=>{ADA=false});
}

/* ---------- daftar library proyek ---------- */
const mine=()=>ta.value.split('\n').map(s=>s.trim()).filter(Boolean);
function tulis(a){
  if(typeof window.setLibs==='function')return window.setLibs(a);
  ta.value=a.join('\n');ta.dispatchEvent(new Event('input'));render();
}
const pasang=n=>{if(!mine().includes(n))tulis([...mine(),n])};
const lepas=n=>tulis(mine().filter(x=>x!==n));

/* ---------- pencarian ---------- */
let batas=40,tm=0,sandi=0;
const cocok=r=>{const m=r[5];
  if(kat.value&&r[4]!==kat.value)return false;
  return filt==='all'||(filt==='esp'&&m>0)||(filt==='8266'&&(m&1))||(filt==='32'&&(m&2));};
function cari(teks){
  const t=teks.toLowerCase().split(/\s+/).filter(Boolean),o=[];
  for(let i=0;i<DB.length;i++){
    const r=DB[i];if(!cocok(r))continue;
    let s=0;
    for(const w of t){const n=NM[i];
      if(n===w)s+=200;else if(n.startsWith(w))s+=120;else if(n.includes(w))s+=80;else if(HS[i].includes(w))s+=10;else{s=-1;break}}
    if(s>=0)o.push([s-DB[i][0].length/100,r]);
  }
  return o.sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
}
const baris=(nama,ver,lencana,isi,aksi)=>{
  const t=mk('div',{class:'lb-t'},mk('div',{class:'lb-n'},nama,ver?mk('span',{class:'lb-v',text:ver}):''),
    isi?mk('div',{class:'lb-s',text:isi}):'',mk('div',null,...lencana));
  return mk('div',{class:'lb-r'},t,aksi);
};
const bdg=(txt,k)=>mk('span',{class:'lb-b'+(k?' '+k:''),text:txt});
function lencanaEsp(m,kat){const o=[];
  if(m&1)o.push(bdg('ESP8266'));if(m&2)o.push(bdg('ESP32','k'));
  if(!m)o.push(bdg('Bukan untuk ESP','x'));
  if(kat)o.push(bdg(kat,'g'));return o;}
function tombol(nama){const ada=mine().includes(nama);
  const b=mk('button',{type:'button',class:'lb-a'+(ada?' ok':''),text:ada?'✓ Terpasang':'Pasang'});
  b.onclick=()=>ada?lepas(nama):pasang(nama);return b;}
function kartuLib(r){
  return baris(r[0],r[1],lencanaEsp(r[5],r[4]),(r[2]?r[2]+' — ':'')+r[3],tombol(r[0]));
}
function kartuBawaan(b){
  const o=[bdg('Bawaan board','g')];if(b.m&1)o.push(bdg('ESP8266'));if(b.m&2)o.push(bdg('ESP32','k'));
  const x=mk('button',{type:'button',class:'lb-a ok',text:'Sudah ada'});x.onclick=()=>alert('"'+b.n+'" sudah ada di paket board. Cukup #include, tidak perlu dipasang.');
  return baris(b.n,'',o,b.s,x);
}
function render(){
  mineBox.replaceChildren(...mine().map(n=>baris(n,'',[],'',(()=>{const b=mk('button',{type:'button',class:'lb-a',text:'Hapus'});b.onclick=()=>lepas(n);return b})())));
  if(!ADA){ // katalog belum ada: pakai tampilan lama
    bar.hidden=kat.hidden=true;ket.textContent=memuatData?'Memuat katalog library...':'Katalog lengkap belum tersedia (robot "Katalog library" belum dijalankan). Memakai daftar singkat.';
    if(asli)asli();return;
  }
  bar.hidden=kat.hidden=false;tandai();
  const teks=q.value.trim(),sel=[];
  const nodes=[];
  if(!teks){
    const idx=new Map(DB.map((r,i)=>[r[0],i]));
    const pop=POPULER.filter(n=>idx.has(n)).map(n=>DB[idx.get(n)]).filter(cocok);
    ket.textContent=`${DB.length.toLocaleString('id-ID')} library tersedia · katalog ${tgl}. Ketik untuk mencari.`;
    nodes.push(mk('div',{class:'lb-h',text:'Populer'}),...pop.map(kartuLib));
  }else{
    const hasil=cari(teks),low=teks.toLowerCase();
    const bw=BAWAAN.filter(b=>filt==='all'||(filt==='esp')||(filt==='8266'&&(b.m&1))||(filt==='32'&&(b.m&2))).filter(b=>low.split(/\s+/).every(w=>(b.n+' '+b.s).toLowerCase().includes(w)));
    ket.textContent=`${hasil.length.toLocaleString('id-ID')} hasil`+(filt!=='all'?' (disaring untuk '+FILT.find(f=>f[0]===filt)[1]+')':'');
    if(bw.length)nodes.push(mk('div',{class:'lb-h',text:'Bawaan board (tanpa pasang)'}),...bw.map(kartuBawaan));
    if(hasil.length)nodes.push(mk('div',{class:'lb-h',text:'Katalog library'}),...hasil.slice(0,batas).map(kartuLib));
    if(hasil.length>batas){const m=mk('button',{type:'button',class:'lb-more',text:`Tampilkan lebih banyak (${(hasil.length-batas).toLocaleString('id-ID')} lagi)`});m.onclick=()=>{batas+=40;render()};nodes.push(m)}
    if(!hasil.length&&!bw.length){ // tidak ada di katalog: tetap bisa dipasang manual dengan nama persis
      nodes.push(mk('div',{class:'lb-h',text:'Tidak ketemu?'}),baris(teks,'',[bdg('Nama persis','g')],'Pasang sesuai nama yang diketik (harus sama persis dengan di Library Manager).',tombol(teks)));
    }
  }
  list.replaceChildren(...nodes);
}
q.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{batas=40;render()},130)};
kat.onchange=()=>{batas=40;render()};
window.libs=render; // setLibs() milik aplikasi memanggil libs() setelah mengubah daftar
board_tunggu();
function board_tunggu(){const b=$('board');if(b)b.addEventListener('change',()=>{if(!baca('libFilter')){filt=papan().startsWith('esp32')?'32':'8266';tandai();render()}})}
render();
muat().then(()=>{memuatData=false;if(ADA&&catatanLama)catatanLama.textContent='Katalog dari Library Manager resmi Arduino. Library diunduh saat compile.';render()});
})();
