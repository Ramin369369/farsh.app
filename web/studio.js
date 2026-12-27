// Farsh design studio: assemble a rug from shape, colours, medallion, border, field and motifs,
// then save it, share it or download it as a wallpaper.
(()=>{
const F=window.__farsh;if(!F)return;
const {R,byId,esc,D}=F;const SPEC=D.SPEC||{};
const host=document.getElementById('studio');if(!host||!D.rugSpec)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const svgURL=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
// shared designs open on the website when made there, otherwise in the claude.ai app
const PUBLIC=window.FARSH_SITE?location.origin+location.pathname:'https://claude.ai/artifact/G6dxpmJKDNLKnT7jhn6ucA';
// ---- options ----
const SHAPES=[['rug','Rug','3 × 2 m'],['dozar','Dozar','2 × 1.4 m'],['square','Square','almost square'],['kellegi','Kellegi','long, 4 × 2 m'],['runner','Runner','hall runner']];
const MEDS=[['none','None'],['round','Round'],['isfahan','Isfahan'],['kerman','Kerman'],['nain','Nain'],['mashhad','Mashhad'],['heriz','Heriz'],['hamadan','Hamadan'],['senneh','Senneh'],['mazlaghan','Mazlaghan'],['bijar','Bijar'],['diamond','Diamond'],['qashqai','Qashqai'],['lori','Lori'],['karaja','Karaja'],['sarab','Sarab'],['caucasian','Caucasian'],['kelardasht','Kelardasht'],['shahsavan','Shahsavan'],['bouquet','Bouquet'],['prayer','Prayer niche'],['tree','Tree of life']];
const FIELDS=[['open','Plain'],['spray','Flower spray'],['herati','Herati'],['mahi','Mahi'],['shahabbasi','Shah Abbasi'],['palmettes','Palmettes'],['eslimi','Eslimi'],['mina','Mina khani'],['botehrows','Boteh rows'],['botehbig','Large boteh'],['vase','Vase'],['millefleur','Millefleur'],['garden','Garden'],['kheshti','Kheshti panels'],['joshaghan','Joshaghan'],['garus','Garus'],['hooklattice','Hooked lattice'],['stars','Stars'],['honeycomb','Honeycomb'],['gul','Gul'],['animals','Animals'],['birds','Birds'],['hunt','Hunting scene'],['gabbeh','Gabbeh'],['kilim','Kilim'],['jajim','Jajim stripes'],['kepse','Kepse'],['triangles','Triangles']];
const BORDERS=[['palmette','Palmette'],['rosette','Rosette'],['turtle','Turtle'],['crab','Crab (harshang)'],['cartouche','Cartouche'],['garland','Garland'],['boteh','Boteh'],['running','Running dog'],['reciprocal','Reciprocal'],['starband','Star band'],['zigzag','Zigzag']];
const DYES=[['Madder red','#a3242b'],['Brick','#b2472f'],['Cochineal crimson','#8b1e24'],['Rose','#c86b6b'],['Indigo navy','#1f2d5c'],['Sky blue','#7fa7c9'],['Teal','#2f6b6b'],['Green','#4f7a5a'],['Saffron','#d9a521'],['Weld yellow','#e0c35a'],['Henna orange','#c9692c'],['Walnut brown','#5a3b2a'],['Camel','#b89466'],['Ivory','#efe6d2'],['Grey wool','#9c968a'],['Charcoal','#2a2622']];
const MOTIFS=(D.MKEYS||[]);
const ROLES=[['f','Field'],['b','Border'],['a','Outline'],['m','Medallion'],['x','Highlight']];
const PRESETS=['kashan','tabriz','isfahan','nain','heriz','kerman','bijar','senneh','qashqai','turkmen','gabbeh','baluch','mashhad','hamadan'].filter(id=>SPEC[id]&&byId[id]);
const DEF={fmt:'rug',med:'round',field:'spray',border:'palmette',corners:'curvy',f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521',ms:1,fs:12,bw:12,guards:2,kilim:false,abrash:false,frame:false,mot:[],mpl:'ring',seed:7,name:''};
let S={...DEF};
// ---- share link codec ----
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=t=>{try{return JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,'+').replace(/_/g,'/')))))}catch{return null}};
const clean=o=>{const s={...DEF};for(const k in DEF)if(o&&o[k]!=null)s[k]=o[k];s.mot=Array.isArray(s.mot)?s.mot.filter(m=>MOTIFS.includes(m)).slice(0,4):[];for(const k of ['f','b','a','m','x'])if(!/^#[0-9a-f]{6}$/i.test(s[k]))s[k]=DEF[k];return s};
// ---- assembly ----
const motifLayer=(svg,s)=>{if(!s.mot.length)return svg;const m=/clipPath id="fc\d+"><rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/.exec(svg);if(!m)return svg;const[fx,fy,fw,fh]=m.slice(1).map(Number);const cx=fx+fw/2,cy=fy+fh/2;const sz=Math.min(fw,fh)*.16;let g='';
 const put=(k,x,y,sc=1,rot=0,i=0)=>{const col=i%2?[s.x,s.a]:[s.m,s.x];g+=`<g transform="translate(${(x).toFixed(1)} ${(y).toFixed(1)}) rotate(${rot}) scale(${(sc*sz/64).toFixed(3)}) translate(-32 -32)">${(D.M[k]||D.M.star)(col[0],col[1])}</g>`};
 const ks=s.mot;
 if(s.mpl==='ring'){const n=8;for(let i=0;i<n;i++){const t=i/n*Math.PI*2;put(ks[i%ks.length],cx+Math.cos(t)*fw*.33,cy+Math.sin(t)*fh*.33,1,0,i)}}
 else if(s.mpl==='corners'){[[.2,.14],[.8,.14],[.2,.86],[.8,.86]].forEach(([u,v],i)=>put(ks[i%ks.length],fx+fw*u,fy+fh*v,1.2,0,i))}
 else{const cols=4,rows=Math.max(3,Math.round(fh/fw*4));for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=(i+j)%ks.length;put(ks[k],fx+fw*(i+.5+(j%2?.25:-.25))/cols,fy+fh*(j+.5)/rows,.75,0,i+j)}}
 return svg.replace(/<\/g><\/svg>$/,`<g opacity=".95">${g}</g></g></svg>`)};
const build=s=>motifLayer(D.rugSpec({fmt:s.fmt,med:s.med,field:s.field,border:s.border,corners:s.corners==='none'?'':s.corners,f:s.f,b:s.b,a:s.a,m:s.m,x:s.x,ms:s.ms,fs:s.fs,bw:s.bw,guards:s.guards,kilim:s.kilim,abrash:s.abrash,frame:s.frame,wool:false},s.seed),s);
// ---- UI ----
const seg=(k,opts)=>`<div class="st-seg" data-k="${k}">${opts.map(([v,l,sub])=>`<button data-v="${v}" title="${esc(sub||l)}">${esc(l)}</button>`).join('')}</div>`;
const gallery=(k,opts)=>`<div class="st-thumbs" data-k="${k}">${opts.map(([v,l])=>`<button data-v="${v}"><span class="st-th" data-th="${k}:${v}"></span><small>${esc(l)}</small></button>`).join('')}</div>`;
host.innerHTML=`<div class="st-grid">
 <div class="st-left"><div class="st-preview" id="stPrev" aria-live="polite"></div>
  <div class="st-name"><input id="stName" maxlength="40" placeholder="Name your rug" aria-label="Rug name"></div>
  <div class="go st-actions"><button class="btn pri" id="stSave">Save</button><button class="btn" id="stShare">Share</button><button class="btn" id="stWall">Wallpaper</button><button class="btn" id="stRand" title="Random design">🎲 Surprise me</button></div>
  <div id="stMsg" class="note" role="status"></div>
  <div id="stWallBox" class="st-wall" hidden></div>
 </div>
 <div class="st-ctrl">
  <details open><summary>Start from a place</summary><div class="st-presets">${PRESETS.map(id=>{const p=SPEC[id];return `<button data-pre="${id}"><i style="background:${p.f}"></i><i style="background:${p.b}"></i><i style="background:${p.m||p.a}"></i><span>${esc(byId[id].n.replace(/ \(.*\)/,''))}</span></button>`}).join('')}</div></details>
  <details open><summary>Rug shape</summary>${seg('fmt',SHAPES)}</details>
  <details open><summary>Colours</summary><div class="st-roles">${ROLES.map(([k,l])=>`<button class="st-role" data-role="${k}"><i data-sw="${k}"></i>${l}</button>`).join('')}</div>
   <div class="st-dyes" id="stDyes">${DYES.map(([n,c])=>`<button data-dye="${c}" title="${n}" style="background:${c}"></button>`).join('')}<label class="st-custom" title="Any colour"><input type="color" id="stColor">+</label></div><p class="note" id="stRoleNote"></p></details>
  <details open><summary>Central medallion</summary>${gallery('med',MEDS)}<label class="st-sl">Size <input type="range" min="0.6" max="1.5" step="0.05" data-n="ms"></label>
   <div class="st-row"><span>Corners</span>${seg('corners',[['none','None'],['curvy','Curved'],['stepped','Stepped']])}</div></details>
  <details><summary>Field pattern</summary>${gallery('field',FIELDS)}<label class="st-sl">Pattern scale <input type="range" min="6" max="24" step="1" data-n="fs"></label></details>
  <details><summary>Border</summary>${gallery('border',BORDERS)}<label class="st-sl">Border width <input type="range" min="6" max="20" step="1" data-n="bw"></label><label class="st-sl">Guard stripes <input type="range" min="0" max="4" step="1" data-n="guards"></label></details>
  <details><summary>Motifs</summary><p class="note">Pick up to four to scatter in the field.</p><div class="st-mot">${MOTIFS.map(k=>`<button data-mot="${k}" title="${k}">${D.motif(k)}</button>`).join('')}</div>
   <div class="st-row"><span>Arrange</span>${seg('mpl',[['ring','Ring'],['corners','Corners'],['allover','All over']])}</div></details>
  <details><summary>Finish</summary><div class="st-checks"><label><input type="checkbox" data-b="kilim"> Striped kilim ends</label><label><input type="checkbox" data-b="abrash"> Abrash (colour banding)</label><label><input type="checkbox" data-b="frame"> Inner frame</label></div></details>
 </div></div>
 <h3 class="pl-h">My rugs <small id="stCount"></small></h3><div class="st-saved" id="stSaved"></div>`;
const $=id=>document.getElementById(id);
let role='f';
const sync=()=>{host.querySelectorAll('.st-seg').forEach(g=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(S[g.dataset.k])===b.dataset.v)));
 host.querySelectorAll('.st-thumbs').forEach(g=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',S[g.dataset.k]===b.dataset.v)));
 host.querySelectorAll('[data-n]').forEach(i=>i.value=S[i.dataset.n]);host.querySelectorAll('[data-b]').forEach(i=>i.checked=!!S[i.dataset.b]);
 host.querySelectorAll('[data-sw]').forEach(i=>i.style.background=S[i.dataset.sw]);host.querySelectorAll('.st-role').forEach(b=>b.setAttribute('aria-pressed',b.dataset.role===role));
 host.querySelectorAll('[data-dye]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dye.toLowerCase()===S[role].toLowerCase()));$('stColor').value=S[role];
 host.querySelectorAll('[data-mot]').forEach(b=>b.setAttribute('aria-pressed',S.mot.includes(b.dataset.mot)));
 $('stRoleNote').textContent=`Choosing the ${ROLES.find(r=>r[0]===role)[1].toLowerCase()} colour. Natural dyes first; + for any colour.`;
 if(document.activeElement!==$('stName'))$('stName').value=S.name||''};
let rt=0,layer=0;const render=()=>{cancelAnimationFrame(rt);rt=requestAnimationFrame(()=>{const p=$('stPrev');const svg=build(S);const d=document.createElement('div');d.className='st-layer';d.innerHTML=svg;p.appendChild(d);const old=[...p.children].slice(0,-1);
 if(RM.matches)old.forEach(o=>o.remove());else{requestAnimationFrame(()=>d.classList.add('in'));setTimeout(()=>old.forEach(o=>o.remove()),260)}if(RM.matches)d.classList.add('in')});sync()};
const set=(k,v)=>{S[k]=v;render()};
host.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!host.contains(t))return;
 const sg=t.closest('.st-seg,.st-thumbs');if(sg&&t.dataset.v!=null){const v=t.dataset.v;set(sg.dataset.k,v);return}
 if(t.dataset.role){role=t.dataset.role;sync();return}
 if(t.dataset.dye){set(role,t.dataset.dye);return}
 if(t.dataset.mot){const k=t.dataset.mot;S.mot=S.mot.includes(k)?S.mot.filter(m=>m!==k):[...S.mot,k].slice(-4);render();return}
 if(t.dataset.pre){const p=SPEC[t.dataset.pre];S={...S,...clean({...S,...p,corners:p.corners||'none',ms:p.ms||1,fs:p.fs||12,bw:p.bw||12,guards:p.guards??2,kilim:!!p.kilim,abrash:!!p.abrash,frame:!!p.frame,x:p.x||p.a,m:p.m||p.b,name:''}),mot:S.mot};render();return}
});
host.addEventListener('input',e=>{const t=e.target;if(t.dataset.n){set(t.dataset.n,+t.value)}else if(t.dataset.b){set(t.dataset.b,t.checked)}else if(t.id==='stColor'){set(role,t.value)}else if(t.id==='stName'){S.name=t.value}});
// thumbnails, drawn lazily when a section opens
const TH={med:v=>({med:v,field:'open',border:'running',bw:7,guards:0,corners:'',ms:1.15}),field:v=>({med:'none',field:v,border:'running',bw:7,guards:0,corners:'',fs:12}),border:v=>({med:'none',field:'open',border:v,bw:18,guards:2,corners:''})};
const thumbs=root=>{const els=[...root.querySelectorAll('[data-th]:not(.done)')];let i=0;const step=()=>{const t0=performance.now();while(i<els.length&&performance.now()-t0<12){const el=els[i++];const[k,v]=el.dataset.th.split(':');const svg=D.rugSpec({fmt:'rug',f:'#efe6d2',b:'#1f2d5c',a:'#a3242b',m:'#a3242b',x:'#d9a521',...TH[k](v)},3);el.innerHTML=`<img alt="" src="${svgURL(svg)}">`;el.classList.add('done')}if(i<els.length)setTimeout(step,0)};step()};
host.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)thumbs(d)}));
// random
const pick=a=>a[Math.floor(Math.random()*a.length)];
$('stRand').onclick=()=>{const p=SPEC[pick(PRESETS)];const dy=DYES.map(d=>d[1]);S=clean({...S,fmt:pick(['rug','rug','dozar','square','runner']),med:pick(MEDS)[0],field:pick(FIELDS)[0],border:pick(BORDERS)[0],corners:pick(['none','curvy','stepped']),f:p.f,b:p.b,a:p.a,m:p.m||pick(dy),x:p.x||pick(dy),ms:+(0.8+Math.random()*.5).toFixed(2),fs:6+Math.floor(Math.random()*14),bw:8+Math.floor(Math.random()*10),guards:Math.floor(Math.random()*4),kilim:Math.random()<.4,abrash:Math.random()<.3,frame:Math.random()<.15,mot:Math.random()<.5?[pick(MOTIFS)]:[],mpl:pick(['ring','corners','allover']),seed:Math.floor(Math.random()*9999),name:''});render()};
// ---- save / gallery ----
const KEY='farsh.studio.v1';const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};const store=a=>{try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,30)));return true}catch{return false}};
const msg=t=>{$('stMsg').textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>$('stMsg').textContent='',4000)};
const renderSaved=()=>{const a=load();$('stCount').textContent=a.length?`${a.length} saved`:'';$('stSaved').innerHTML=a.length?a.map((d,i)=>`<div class="st-card"><button class="st-open" data-open="${i}" aria-label="Open ${esc(d.s.name||'rug')}"><img loading="lazy" alt="" src="${svgURL(build(clean(d.s)))}"></button><b>${esc(d.s.name||'Untitled rug')}</b><small>${new Date(d.t).toLocaleDateString(window.__farshLang==='fa'?'fa-IR':undefined)}</small><button class="btn sm" data-delsave="${i}" aria-label="Delete">Delete</button></div>`).join(''):'<p class="note">Designs you save appear here, on this device.</p>'};
$('stSave').onclick=()=>{const a=load();if(!S.name)S.name='Rug '+(a.length+1);a.unshift({t:Date.now(),s:{...S}});msg(store(a)?`Saved “${S.name}”.`:'Could not save on this device.');sync();renderSaved()};
$('stSaved').onclick=e=>{const o=e.target.closest('[data-open]'),d=e.target.closest('[data-delsave]');const a=load();if(o){S=clean(a[+o.dataset.open].s);render();$('stPrev').scrollIntoView({behavior:RM.matches?'auto':'smooth',block:'center'})}else if(d){a.splice(+d.dataset.delsave,1);store(a);renderSaved()}};
// ---- images: PNG of the rug, wallpapers ----
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
const toPNG=async(w,h,mode)=>{const svg=build(S);const img=await loadImg(svgURL(svg));const vb=svg.match(/viewBox="0 0 (\d+) (\d+)"/);const rw=+vb[1],rh=+vb[2];const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 if(mode==='rug'){x.fillStyle='#ffffff';x.fillRect(0,0,w,h);const sc=Math.min(w/rw,h/rh)*.96;x.drawImage(img,(w-rw*sc)/2,(h-rh*sc)/2,rw*sc,rh*sc)}
 else if(mode==='close'){const sc=Math.max(w/rw,h/rh)*1.9;x.drawImage(img,(w-rw*sc)/2,(h-rh*sc)/2,rw*sc,rh*sc)}
 else{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,shade(S.b,-.15));g.addColorStop(1,shade(S.b,-.45));x.fillStyle=g;x.fillRect(0,0,w,h);const sc=Math.min(w/rw,h/rh)*.78;const dw=rw*sc,dh=rh*sc;x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=w*.04;x.shadowOffsetY=w*.015;x.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);x.restore()}
 return await new Promise(r=>c.toBlob(r,'image/png'))};
const shade=(h,k)=>{const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=k<0?0:255,t=Math.abs(k);r=Math.round((f-r)*t+r);g=Math.round((f-g)*t+g);b=Math.round((f-b)*t+b);return `rgb(${r},${g},${b})`};
const fname=s=>(S.name||'farsh-rug').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+s+'.png';
const download=(blob,name)=>{const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
$('stShare').onclick=async()=>{const link=`${PUBLIC}#studio=${enc(S)}`;let blob=null;try{blob=await toPNG(1200,1500,'rug')}catch{}
 const file=blob?new File([blob],fname(''),{type:'image/png'}):null;
 try{if(navigator.share&&file&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:S.name||'My Farsh rug',text:`My rug design from Farsh: ${link}`});return}}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(link);msg('Design link copied. Anyone who opens it sees your rug in the studio.')}catch{msg('Copy this link to share: '+link)}};
$('stWall').onclick=()=>{const b=$('stWallBox');b.hidden=!b.hidden;if(!b.hidden&&!b.dataset.ok){b.dataset.ok=1;b.innerHTML=`<div class="st-row"><span>Size</span>${seg('wsize',[['phone','Phone'],['tablet','Tablet'],['desktop','Desktop']])}</div><div class="st-row"><span>Style</span>${seg('wmode',[['wall','Rug on colour'],['close','Close-up'],['rug','Plain']])}</div><div class="go"><button class="btn pri" id="stWallGo">Make wallpaper</button></div><div id="stWallOut"></div>`;wsync()}};
let W={wsize:'phone',wmode:'wall'};const WS={phone:[1170,2532],tablet:[2048,2732],desktop:[2560,1440]};
const wsync=()=>$('stWallBox').querySelectorAll('.st-seg').forEach(g=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',W[g.dataset.k]===b.dataset.v)));
$('stWallBox').addEventListener('click',async e=>{e.stopPropagation();const t=e.target.closest('button');if(!t)return;const g=t.closest('.st-seg');if(g){W[g.dataset.k]=t.dataset.v;wsync();return}
 if(t.id==='stWallGo'){const[w,h]=WS[W.wsize];t.disabled=true;t.textContent='Weaving…';try{const blob=await toPNG(w,h,W.wmode);const u=URL.createObjectURL(blob);$('stWallOut').innerHTML=`<img class="st-wimg" src="${u}" alt="Wallpaper preview"><div class="go"><button class="btn pri" id="stWallDl">Download ${w} × ${h}</button></div><p class="note">On a phone you can also press and hold the image to save it.</p>`;$('stWallDl').onclick=()=>download(blob,fname('-wallpaper'))}catch{$('stWallOut').innerHTML='<p class="note">This browser could not make the image.</p>'}t.disabled=false;t.textContent='Make wallpaper'}},true);
// open a shared design from the link
const fromHash=()=>{const m=location.hash.match(/studio=([A-Za-z0-9_-]+)/);if(m){const o=dec(m[1]);if(o){S=clean(o);return true}}return false};
let inited=false;window.__farshStudio=()=>{if(!inited){inited=true;fromHash();render();renderSaved();host.querySelectorAll('details[open]').forEach(thumbs)}};
window.__farshStudioHash=()=>{if(fromHash()&&inited)render()};
})();
