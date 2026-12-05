// Penanda versi: membandingkan halaman yang terbuka, server Pages, dan isi repo
(()=>{
const VERSI='2026.12.05-C';
const kotak=document.createElement('button');
kotak.id='aios-versi';
kotak.style.cssText='position:fixed;right:8px;top:calc(env(safe-area-inset-top) + 2px);z-index:9997;font:700 10px ui-monospace,Menlo,monospace;padding:3px 8px;border:0;border-radius:20px;background:#555;color:#fff;box-shadow:0 2px 8px #0008';
document.body.append(kotak);
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const ZONA={'Asia/Jakarta':'WIB','Asia/Pontianak':'WIB','Asia/Makassar':'WITA','Asia/Ujung_Pandang':'WITA','Asia/Jayapura':'WIT'};
const zona=d=>{let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch{}
  if(ZONA[tz])return ZONA[tz];
  const o=-d.getTimezoneOffset(),a=Math.abs(o),m=a%60;
  return 'GMT'+(o<0?'-':'+')+Math.floor(a/60)+(m?':'+String(m).padStart(2,'0'):'')};
// contoh hasil: 6 Des, 2:39 PM WITA (jam 12-an, zona waktu mengikuti HP)
const waktu=d=>{const j=d.getHours();return `${d.getDate()} ${BLN[d.getMonth()]}, ${j%12||12}:${String(d.getMinutes()).padStart(2,'0')} ${j<12?'AM':'PM'} ${zona(d)}`};
const dibuka=new Date(document.lastModified);
let info='',aksi=null;
const set=(teks,warna,ket,f)=>{kotak.textContent=teks;kotak.style.background=warna;kotak.style.color=warna==='#8dff9a'||warna==='#ffb020'?'#111':'#fff';info=ket;aksi=f||null};
async function blobSha(buf){const h=new TextEncoder().encode('blob '+buf.byteLength+'\0'),a=new Uint8Array(h.length+buf.byteLength);a.set(h);a.set(new Uint8Array(buf),h.length);return [...new Uint8Array(await crypto.subtle.digest('SHA-1',a))].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function cek(){
  const file=location.pathname.split('/').pop()||'index.html';
  set('v'+VERSI+' …','#555','Sedang memeriksa');
  try{
    const r=await fetch(file+'?cek='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;
    const buf=await r.arrayBuffer(),sha=await blobSha(buf),mod=new Date(r.headers.get('last-modified')||document.lastModified);
    const ket=`Versi dibuka: ${VERSI}\nDiterbitkan: ${waktu(mod)}\nKode file: ${sha.slice(0,7)}`;
    if(mod-dibuka>5000)return set('🆕 ADA VERSI BARU · ketuk','#ffb020',ket+'\n\nHalaman yang terbuka masih lama.',()=>location.replace(location.pathname+'?v='+sha.slice(0,7)));
    let repo='',token='';try{repo=(localStorage.getItem('repo')||'').trim();token=(localStorage.getItem('token')||'').trim()}catch{}
    if(!repo&&location.hostname.endsWith('.github.io'))repo=location.hostname.split('.')[0]+'/'+location.pathname.split('/')[1];
    let g;try{g=await fetch(`https://api.github.com/repos/${repo}/contents/${file}`,{cache:'no-store',headers:token?{Authorization:'Bearer '+token}:{}})}catch{}
    if(!g||!g.ok)return set(`v${sha.slice(0,7)} · ${waktu(mod)}`,'#555',ket+'\n\nTidak bisa membandingkan dengan repo.');
    const baru=(await g.json()).sha;
    if(baru!==sha)return set('⏳ GitHub memproses…','#c62828',ket+`\nDi repo: ${baru.slice(0,7)}\n\nFile baru sudah ada di repo, tapi website belum diperbarui. Tunggu 1–3 menit.`,cek);
    set(`✅ terbaru ${sha.slice(0,7)}`,'#8dff9a',ket+'\n\nSama dengan isi repo.');
  }catch{set('v'+VERSI+' · offline','#555','Tidak bisa memeriksa versi.')}
}
let tunggu=0;
kotak.onclick=()=>{if(aksi&&kotak.textContent.startsWith('🆕'))return aksi();alert(info);cek()};
cek();
// cek ulang berkala selama GitHub masih memproses atau saat aplikasi dibuka lagi
setInterval(()=>{if(!document.hidden&&(kotak.textContent.startsWith('⏳')||++tunggu%12===0))cek()},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)cek()});
})();
