// Build a portable, local gallery from the actual phone screenshots.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const root = path.resolve('public/mobile');
const langs = { vi: 'Tiếng Việt', en:'English', zh:'中文' };
const chapters = ['','Mở đầu','Làm quen','Tủ đồ','26 dáng 3D','Dấu chân Sài thành','Vị Sài Gòn','Nếp nhà phố','Hồn phố','Sài Gòn muôn ngả','Sửa hành trình','Câu hỏi · Lịch sử','Câu hỏi · Ẩm thực','Câu hỏi · Kiến trúc','Câu hỏi · Văn hóa','Câu hỏi · Tổng hợp','Khám phá','Ống kính AI','Thử thách','Hộ chiếu','Gói & Nhóm','Tài khoản','Pháp lý'];
const sectionNames = ['Hành trình','Khám phá','Tủ đồ','Trợ lý','Làm quen','Tiện ích'];
const group = n=>n<3?4:n<5?2:n<=10?0:n<=15?4:n===16?1:n===17?3:5;
const escape = t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const data={};
async function generate(){
 for(const lang of Object.keys(langs)){
   const folder=path.join(root,lang);
   if(!fs.existsSync(folder))continue;
   const meta=path.join(folder,'screenshots.json');
   const rows=fs.existsSync(meta)?JSON.parse(fs.readFileSync(meta,'utf8')).shots:[];
   const files=fs.readdirSync(folder).filter(f=>f.endsWith('.png')).sort();
   const shots=[];
   for(const file of files){
     const chapter=Number(file.slice(0,2));
     const src=path.join(folder,file);
     const dim=await sharp(src).metadata();
     if(dim.width!==780||dim.height!==1688)throw Error(file+' '+dim.width+'x'+dim.height);
     const long=file.replace('.png','-full.webp');
     const entry=rows.find(r=>r.file===file);
     const title=entry?.title||file.slice(3,-4).replaceAll('-',' ');
     const shot={file:lang+'/'+file,title,chapter,section:group(chapter),...(fs.existsSync(path.join(folder,long))?{full:lang+'/'+long}:{})};
     shots.push(shot);
   }
   data[lang]=shots;
   console.log(lang,shots.length,'phone screens +',shots.filter(s=>s.full).length,'long pages');
 }
 const list=Object.values(data).flat();
 if(!list.length)throw Error('Capture the mobile screens first');
 fs.writeFileSync(path.join(root,'screenshots.json'),JSON.stringify({viewport:[390,844],scale:2,chapters,shots:list},null,2));
 const buttons=(arr,attr)=>Object.entries(arr).map(([k,v])=>'<button '+attr+'="'+k+'">'+v+'</button>').join('');
 const html=`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Thám Văn · SaiGonPass | Giao diện điện thoại</title>
 <style>
 *{box-sizing:border-box}body{--green:#144b3d;--red:#973c2b;margin:0;background:#faf4e3;color:var(--green);font:15px/1.5 system-ui,sans-serif}
 header{padding:26px 5%;background:var(--green);color:#fff9e6;border-bottom:5px dotted #f4c16d}
 header div,nav,section,footer{max-width:1510px;margin:auto}h1{font:700 clamp(30px,4.4vw,55px)/1.2 Georgia,serif;letter-spacing:-.045em;margin:3px 0 10px}
 small{letter-spacing:.13em;font-size:11px;font-weight:700;text-transform:uppercase}header small{color:#f5cc7f}header p{margin:0;font-size:14px}nav{padding:15px 0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
 .bar{position:sticky;top:0;z-index:4;background:#faf4e3fa;padding:0 5%;border-bottom:1px solid #cdc5ad}
 .row{display:flex;gap:5px;overflow:auto;max-width:100%;scrollbar-width:thin}
 button,select,input{appearance:none;cursor:pointer;border:1px solid #bfbda9;background:#fffdf7;color:inherit;padding:9px 13px;border-radius:7px;font:600 14px/1.5 system-ui;white-space:nowrap}
 button:hover,button[aria-pressed=true]{background:var(--green);color:white}
 input{cursor:text;min-width:120px;width:min(42vw,260px)}main{padding:14px 5% 50px}
 section h2{font:700 25px/1.22 Georgia,serif;border-bottom:1px solid #c5bba5;padding-bottom:10px;margin:24px 0 18px}
 section h2 span{font:700 13px system-ui;color:var(--red);letter-spacing:.07em;margin-right:10px}
 .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(233px,100%),1fr));gap:22px;align-items:start}
 article{min-width:0}article a{display:block;color:inherit;text-decoration:none;font-weight:650}
 article img{display:block;width:100%;border:1px solid #bfbaa6;border-radius:11px;box-shadow:0 4px 0 #b09c7036;background:#ece5cd;aspect-ratio:390/844;height:auto;transition:transform .15s;margin-bottom:12px}
 article img:hover{transform:translateY(-3px)}
 .full{font-size:14px;color:var(--red);text-decoration:underline;text-underline-offset:4px;margin-top:4px}
 #summary{padding:8px 0;max-width:1510px;margin:auto;color:#49604f}
 footer{padding:20px 5% 36px;border-top:1px solid #cfbea3}
 dialog{border:0;background:#fffaf0;padding:0;border-radius:12px;max-width:min(94vw,780px);max-height:97dvh;overflow:auto;color:inherit}dialog::backdrop{background:#092b25db}
 dialog div{display:flex;align-items:center;gap:8px;padding:6px 10px;position:sticky;top:0;background:#fffaf0}
 dialog img{display:block;width:auto;max-width:100%;height:auto;max-height:85dvh;margin:auto}
 dialog.long img{max-height:none;width:min(97vw,680px)}dialog a{color:var(--red);margin-left:auto;font-weight:bold}
 @media(max-width:620px){.grid{gap:16px 10px;grid-template-columns:repeat(2,minmax(0,1fr))}button,input{font-size:12px;padding:8px}nav{padding:9px 0}article{font-size:13px}header p{font-size:12px}input{width:100%}dialog{max-width:99vw}}
 </style></head><body>
 <header><div><small>Thám Văn · SaiGonPass</small><h1>Sài Gòn trên điện thoại</h1><p>Ảnh chụp giao diện khách · 390 × 844 px · PNG 2× · Chọn ảnh để xem lớn, dùng phím ← → để chuyển ảnh.</p></div></header>
 <div class="bar"><nav><div class="row">${buttons(Object.fromEntries(Object.keys(data).map(k=>[k,langs[k]])),'data-lang')}</div>
 <div class="row"><button data-section="all">Tất cả</button>${buttons(sectionNames,'data-section')}</div>
 <input id="search" type="search" placeholder="Tìm màn hình…" aria-label="Tìm màn hình"></nav></div>
 <main><p id="summary"></p><div id="album"></div></main>
 <footer>Ảnh chụp từ Chrome ở kích thước điện thoại. Các trang quản trị, tài khoản riêng và camera trực tiếp cần tài khoản hoặc quyền truy cập.</footer>
 <dialog><div><button aria-label="Trước">←</button><button aria-label="Sau">→</button><a download>Tải ảnh</a><button aria-label="Đóng">Đóng</button></div><img alt=""></dialog>
 <script>
 const data=${JSON.stringify(data).replaceAll('<','\\u003c')},chapters=${JSON.stringify(chapters)};
 let lang=data[location.hash.slice(1)]?location.hash.slice(1):Object.keys(data)[0],group='all',shown=[],i=0;
 const album=document.getElementById('album'),search=document.getElementById('search'),dlg=document.querySelector('dialog');
 function text(t){const node=document.createElement('span');node.textContent=t;return node.innerHTML}
 function display(){
  for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',b.dataset.lang===lang);
  for(const b of document.querySelectorAll('[data-section]'))b.setAttribute('aria-pressed',b.dataset.section===group);
  shown=data[lang].filter(s=>(group==='all'||s.section==group)&&(chapters[s.chapter]+' '+s.file+' '+s.title).toLowerCase().includes(search.value.trim().toLowerCase()));
  document.getElementById('summary').textContent=shown.length+' màn hình · '+shown.filter(x=>x.full).length+' ảnh toàn trang';
  let html='';
  for(const n of [5,6,7,8,9,10,16,3,4,17,18,19,20,21,22,1,2,11,12,13,14,15]){
    const cards=shown.filter(s=>s.chapter===n);
    if(!cards.length)continue;
    html+='<section><h2><span>'+String(n).padStart(2,'0')+'</span>'+chapters[n]+'</h2><div class="grid">';
    for(const s of cards)html+='<article><a href="'+s.file+'"><img loading="lazy" width="390" height="844" src="'+s.file+'" alt="'+text(s.title).replaceAll('"','&quot;')+'">'+text(s.title)+'</a>'+(s.full?'<a class="full" href="'+s.full+'">Xem toàn trang</a>':'')+'</article>';
    html+='</div></section>'
  }
  album.innerHTML=html;scrollTo(0,0)
 }
 document.querySelector('nav').onclick=e=>{if(e.target.dataset.lang){lang=e.target.dataset.lang;location.hash=lang}else if(e.target.dataset.section){group=e.target.dataset.section}else return;display()};
 search.oninput=display;
 let links=[];
 function preview(idx){
   i=(idx+links.length)%links.length;
   const file=links[i].getAttribute('href');
   dlg.classList.toggle('long',file.endsWith('.webp'));
   dlg.querySelector('img').src=file;dlg.querySelector('img').alt=links[i].textContent;dlg.querySelector('a').href=file;
   if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
 }
 album.onclick=e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey)return;e.preventDefault();links=Array.from(album.querySelectorAll(a.classList.contains('full')?'.full':'a:not(.full)'));preview(links.indexOf(a))};
 const [prev,next,close]=dlg.querySelectorAll('button');prev.onclick=()=>preview(i-1);next.onclick=()=>preview(i+1);close.onclick=()=>dlg.close();
 dlg.onkeydown=e=>{if(e.key==='ArrowLeft')preview(i-1);if(e.key==='ArrowRight')preview(i+1)};
 display();
 </script></body></html>`;
 fs.writeFileSync(path.join(root,'index.html'),html);
}
generate().catch(e=>{console.error(e);process.exitCode=1});

