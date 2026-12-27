// Farsh pattern library: pick a motif, inspect it (rotate, zoom, mirror, repeat), see which rugs use it,
// compare how it is knotted in different places, read its history, and find motifs by drawing or by photo.
(()=>{
const F=window.__farsh;if(!F)return;
const {R,byId,AREAS,TYPES,esc,D,MOTIFS}=F;
const SPEC=D.SPEC||{};
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const host=document.getElementById('plib');if(!host)return;
const svgURL=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const rugURL=F.rugURL||(r=>svgURL(D.rugFor(r)));
const inner=s=>s.replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const kpsi=r=>{const n=String(r.d||'').match(/\d+/g);if(!n)return 120;const v=n.map(Number);return v.length>1?(v[0]+v[1])/2:v[0]};
const short=r=>r.n.replace(/ \(.*\)/,'');
// ---- the library: motifs, with history and readings ----
const base=Object.fromEntries((MOTIFS||[]).map(([k,n,fa,tr,d,w])=>[k,{k,n,fa,tr,d,w}]));
const EXTRA={
 cypress:{n:'Cypress',fa:'سرو',tr:'sarv',d:'A tall, tapering tree, often in rows or flanking a niche',w:'Bakhtiari garden rugs, Kerman, Joshaghan, prayer rugs'},
 tree:{n:'Tree of life',fa:'درخت زندگی',tr:'derakht-e zendegi',d:'A single tree rising up the field, branches in pairs',w:'Prayer rugs, Bakhtiari, Kerman, Qom'},
 vase:{n:'Vase (Zell-e Soltan)',fa:'گلدانی',tr:'goldani',d:'Flowers rising from a vase, often repeated in rows',w:'Kashan, Qom, Ferahan, Kerman, Isfahan'},
 star:{n:'Eight-point star',fa:'ستاره هشت‌پر',tr:'setareh-ye hasht-par',d:'A star of two crossed squares or eight rays',w:'Heriz, Qashqai, Afshar, Shahsavan, Kurdish'}
};
const HIST={
 herati:{h:'Named after Herat (now in Afghanistan), a Timurid and early Safavid art centre. By the 19th century it was the most widespread repeat in Persian weaving, from fine city rugs to coarse village pieces.',m:'Weavers call it mahi (fish): the curling leaves are read as fish around a pool, sometimes told as fish swimming under the moon. The fish reading is folk tradition, not documented intent.',c:'Origin: medium. Fish reading: low (folk story)'},
 boteh:{h:'A very old Iranian form, prominent in Qajar textiles and Kerman shawls. Kashmir shawls carried it to Europe, where the Scottish town of Paisley mass-produced it in the 19th century and gave it its English name.',m:'Read as a flame (linked to Zoroastrian fire), a cypress bending in the wind, a seed or a droplet; often tied to life and fertility. Scholars do not agree on one meaning.',c:'History: high. Meaning: low to medium'},
 mina:{h:'Associated with Varamin near Tehran and with Kurdish weaving. The name is often said to come from a person called Mina Khan, but the source of the name is uncertain.',m:'No documented symbolic meaning; it is a flower lattice.',c:'Name origin: low'},
 shahabbasi:{h:'Named after Shah Abbas I (ruled 1588 to 1629), whose court workshops in Isfahan, Kashan and Kerman made these large palmettes and scrolling vines the classic city design.',m:'Read as royal patronage and the flowering garden; the palmette derives from the lotus and peony forms of Timurid and Chinese art.',c:'History: high'},
 harshang:{h:'A Kurdish and northwestern stylisation of the large Safavid palmette, simplified into an angular form with claw-like arms.',m:'Kharchang means crab; the name describes its look rather than a symbol.',c:'Origin: medium'},
 henna:{h:'A small flowering-plant repeat typical of Ferahan and Hamadan villages, often with a herati-like lattice.',m:'Henna is used for dyeing hair and hands at weddings and celebrations; the flower is read as joy and festivity.',c:'Meaning: low to medium'},
 eslimi:{h:'The arabesque of Islamic art: endlessly spiralling vines and split leaves, refined in Timurid and Safavid book illumination and then carried into carpets.',m:'Often read as infinity and unity: the line never ends. The name is usually linked to "Islamic", though that is debated.',c:'History: high. Meaning: medium'},
 cloud:{h:'The Chinese cloud collar and cloud band (chi) reached Iran with the Mongols and Timurids and became common in Safavid court carpets.',m:'In Chinese art the cloud signals heaven and immortality; in Iranian rugs it is mainly ornament.',c:'Origin: high'},
 garus:{h:'Named after the Garrus district of Kurdistan around Bijar. It descends from the bold lattices of Safavid vase carpets.',m:'Ornamental; no documented symbolic reading.',c:'Origin: medium'},
 murgh:{h:'Birds, goats, dogs and lions are scattered through tribal and village fields, especially Khamseh, Qashqai and Afshar rugs. Court rugs of the Safavid era also had hunting and animal scenes.',m:'Birds are read as good news or the soul; the peacock as royalty; the lion as courage. Tribal animals often simply record the weaver\'s world.',c:'Meaning: low to medium'},
 gul:{h:'The gul is the emblem of a Turkmen tribe: Tekke, Yomud, Salor and Saryk each had their own. When one tribe absorbed another it could adopt or retire the other\'s gul.',m:'A sign of tribal identity. Its earliest origin may be a flower or lotus form.',c:'Tribal identity: high. Earliest origin: low'},
 hooked:{h:'An ancient geometric form shared across Anatolia, the Caucasus and western Iran, made with the straight lines that coarse knotting favours.',m:'Often read as protection from the evil eye, or as ram\'s horns. These readings are popular, not documented.',c:'Meaning: low'},
 cypress:{h:'Cypress rows go back to Persian garden design; the Cypress of Kashmar was said to have been planted by Zoroaster.',m:'Eternal life and resilience; also mourning, since cypresses stand in cemeteries.',c:'Meaning: medium'},
 tree:{h:'The tree rising through the field is common on prayer rugs and garden rugs.',m:'A link between earth and heaven; growth and continuity of the family.',c:'Meaning: medium'},
 vase:{h:'Safavid "vase technique" carpets of Kerman used vases in the field. The Qajar Zell-e Soltan design, a vase of flowers repeated in rows, is named after a Qajar prince and is classic in Kashan and Qom.',m:'Abundance and the garden; the vase holds the flowers of paradise.',c:'History: medium'},
 star:{h:'Eight-point stars appear in Heriz, Qashqai, Afshar and Caucasian-influenced weaving.',m:'Protection and good fortune; sometimes linked to the eight gates of paradise. Popular readings.',c:'Meaning: low'}
};
const LIB=[...Object.keys(base),...Object.keys(EXTRA)].filter(k=>(D.MKEYS||[]).includes(k)).map(k=>({...(base[k]||{k}),...(EXTRA[k]||{}),k,...HIST[k]}));
// which places use each motif: drawn design spec + design text + "typical in" names
const FIELD={herati:['herati','mahi'],boteh:['botehrows','botehbig'],mina:['mina'],shahabbasi:['shahabbasi','palmettes'],eslimi:['eslimi'],garus:['garus'],murgh:['animals','birds','hunt'],gul:['gul'],hooked:['hooklattice'],vase:['vase'],star:['stars'],tree:['garden'],cypress:['garden']};
const MED={hooked:['qashqai','lori','caucasian','shahsavan'],tree:['tree'],star:['heriz','caucasian']};
const BORDER={harshang:['crab']};
const RX={herati:/herati|mahi/i,boteh:/boteh|paisley/i,mina:/mina ?khani/i,shahabbasi:/shah abbasi|palmette/i,harshang:/harshang|crab/i,henna:/henna/i,eslimi:/eslimi|arabesque/i,cloud:/cloud/i,garus:/garr?us/i,murgh:/bird|animal|murgh|hen\b/i,gul:/\bg[uoö]ls?\b/i,hooked:/hook/i,cypress:/cypress/i,tree:/tree/i,vase:/vase|zell/i,star:/\bstars?\b/i};
const uses=m=>{const names=(m.w||'').toLowerCase();return R.filter(r=>{const s=SPEC[r.id]||{};return (FIELD[m.k]||[]).includes(s.field)||(MED[m.k]||[]).includes(s.med)||(BORDER[m.k]||[]).includes(s.border)||RX[m.k]?.test((r.g||'')+' '+(r.aka||''))||names.includes(short(r).toLowerCase())})};
LIB.forEach(m=>m.places=uses(m));
const hx=h=>{h=String(h).replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0)};
const cd=(p,q)=>{const a=hx(p),b=hx(q);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
const colsFor=r=>{const s=SPEC[r.id]||{};const c=r.c||[];const f=s.f||c[2]||'#efe6d2';const pick=(list,avoid)=>list.filter(Boolean).find(x=>avoid.every(y=>cd(x,y)>90))||list.filter(Boolean)[0];
 const a=pick([s.m,s.a,s.b,s.x,...c,'#efe6d2','#1f2d5c'],[f]);const b=pick([s.b,s.x,s.a,s.m,...c,'#d9a521','#efe6d2','#1f2d5c'],[f,a]);return{f,a,b}};
// ---- state ----
let cur=LIB[0],rot=0,zoom=1,mirror=false,tile=false,guides=false,pal=null,cmp=[];
const pickCmp=m=>{const ps=[...m.places].sort((a,b)=>kpsi(b)-kpsi(a));if(ps.length<=3)return ps.map(r=>r.id);return[ps[0],ps[Math.floor(ps.length/2)],ps[ps.length-1]].map(r=>r.id)};
// ---- layout ----
host.innerHTML=`
<div class="pl-pick" id="plPick" role="listbox" aria-label="Motifs">${LIB.map(m=>`<button class="pl-chip" role="option" data-k="${m.k}"><span>${D.motif(m.k)}</span><b>${esc(m.n.split(' (')[0])}</b><small class="fa">${esc(m.fa)}</small></button>`).join('')}</div>
<div class="pl-main">
 <div class="pl-stage-wrap">
  <div class="pl-stage" id="plStage"></div>
  <div class="pl-tools">
   <label class="pl-rot">Rotate <input type="range" id="plRot" min="0" max="359" value="0"></label>
   <button class="btn sm" data-t="r-">⟲ 45°</button><button class="btn sm" data-t="r+">⟳ 45°</button>
   <button class="btn sm" data-t="z+" aria-label="Zoom in">+</button><button class="btn sm" data-t="z-" aria-label="Zoom out">−</button>
   <button class="btn sm" data-t="mir" aria-pressed="false">Mirror</button><button class="btn sm" data-t="tile" aria-pressed="false">Repeat as field</button><button class="btn sm" data-t="guide" aria-pressed="false">Symmetry lines</button><button class="btn sm" data-t="reset">Reset</button>
  </div>
  <div class="pl-pal" id="plPal"></div>
 </div>
 <div class="pl-info" id="plInfo"></div>
</div>
<h3 class="pl-h">Rugs with this motif <small id="plCount"></small></h3>
<div class="pl-rugs" id="plRugs"></div>
<h3 class="pl-h">The same motif, knotted in different places</h3>
<p class="note">Each panel redraws the motif on a knot grid at that place's typical density and in its colours. Fine city rugs keep the curves; coarse village and tribal rugs turn them into steps. Tap "Compare" on any rug above to swap it in.</p>
<div class="pl-cmp" id="plCmp"></div>
<h3 class="pl-h">Find a motif</h3>
<div class="pl-find">
 <div class="pl-draw"><h4>Draw a shape</h4><p class="note">Sketch a motif with your finger or mouse. Results update as you draw.</p>
  <canvas id="plCanvas" width="280" height="280" aria-label="Drawing pad"></canvas>
  <div class="go"><button class="btn sm" id="plClear">Clear</button><button class="btn sm" id="plUndo">Undo</button></div>
  <div id="plDrawRes" class="pl-res"></div></div>
 <div class="pl-photo"><h4>Use a rug photo</h4><p class="note">Upload a photo or close-up. Claude names the motifs it sees, and the colours are matched against every place in the library.</p>
  <label class="btn pri pl-up">Choose a photo<input type="file" id="plFile" accept="image/*"></label>
  <div id="plPhotoRes" class="pl-res"></div></div>
</div>`;
const $=id=>document.getElementById(id);
// ---- inspector ----
const renderStage=()=>{const c=pal?colsFor(byId[pal]):{f:'#efe6d2',a:'#a3242b',b:'#1f2d5c'};const g=inner(D.motif(cur.k,c.a,c.b));const sx=mirror?-zoom:zoom;
 const body=tile?`<defs><pattern id="plTile" patternUnits="userSpaceOnUse" width="70" height="70" patternTransform="rotate(${rot}) scale(${zoom*.55})"><rect width="70" height="70" fill="${c.f}"/><g transform="translate(3 3)${mirror?' translate(64 0) scale(-1 1)':''}">${g}</g><g transform="translate(38 38) scale(.5)" opacity=".8">${g}</g><g transform="translate(-32 38) scale(.5)" opacity=".8">${g}</g></pattern></defs><rect x="-200" y="-200" width="400" height="400" fill="url(#plTile)"/>`
  :`<rect x="-200" y="-200" width="400" height="400" fill="${c.f}"/><g class="pl-m" transform="rotate(${rot}) scale(${sx} ${zoom}) translate(-32 -32)">${g}</g>`;
 const gl=guides?`<g class="pl-guides">${[0,45,90,135].map(a=>`<line x1="-140" y1="0" x2="140" y2="0" transform="rotate(${a+rot})"/>`).join('')}<circle r="${(30*zoom).toFixed(1)}"/></g>`:'';
 $('plStage').innerHTML=`<svg viewBox="-80 -80 160 160" role="img" aria-label="${esc(cur.n)} motif">${body}${gl}</svg>`;
 $('plRot').value=Math.round(((rot%360)+360)%360);
 host.querySelectorAll('[data-t=mir]').forEach(b=>b.setAttribute('aria-pressed',mirror));host.querySelectorAll('[data-t=tile]').forEach(b=>b.setAttribute('aria-pressed',tile));host.querySelectorAll('[data-t=guide]').forEach(b=>b.setAttribute('aria-pressed',guides))};
let rAnim=0;const animRot=to=>{if(RM.matches){rot=to;renderStage();return}cancelAnimationFrame(rAnim);const from=rot,t0=performance.now();const st=t=>{const k=Math.min(1,(t-t0)/320);rot=from+(to-from)*(1-Math.pow(1-k,3));renderStage();if(k<1)rAnim=requestAnimationFrame(st)};rAnim=requestAnimationFrame(st)};
host.querySelector('.pl-tools').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t;
 if(t==='r-')animRot(rot-45);else if(t==='r+')animRot(rot+45);else if(t==='z+')zoom=Math.min(4,zoom*1.3);else if(t==='z-')zoom=Math.max(.4,zoom/1.3);else if(t==='mir')mirror=!mirror;else if(t==='tile')tile=!tile;else if(t==='guide')guides=!guides;else if(t==='reset'){rot=0;zoom=1;mirror=false;tile=false;guides=false}
 if(!['r-','r+'].includes(t))renderStage()};
$('plRot').oninput=e=>{rot=+e.target.value;renderStage()};
(()=>{const st=$('plStage');const ptrs=new Map();let a0=null,r0=0,d0=0,z0=1;
 const ang=e=>{const b=st.getBoundingClientRect();return Math.atan2(e.clientY-(b.top+b.height/2),e.clientX-(b.left+b.width/2))*180/Math.PI};
 st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,e);if(ptrs.size===1){a0=ang(e);r0=rot}else if(ptrs.size===2){const[p,q]=[...ptrs.values()];d0=Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY);z0=zoom}});
 st.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,e);if(ptrs.size===2){const[p,q]=[...ptrs.values()];const d=Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY);zoom=Math.max(.4,Math.min(4,z0*d/d0));renderStage()}else if(a0!==null){rot=r0+ang(e)-a0;renderStage()}});
 const up=e=>{ptrs.delete(e.pointerId);if(!ptrs.size)a0=null};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
 st.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.4,Math.min(4,zoom*Math.exp(-e.deltaY*.0015)));renderStage()},{passive:false})})();
const renderPal=()=>{const ps=cur.places.slice(0,14);$('plPal').innerHTML=`<span class="note">Colours:</span><button class="pl-sw${pal?'':' on'}" data-p="" title="Classic"><i style="background:#a3242b"></i><i style="background:#1f2d5c"></i></button>`+ps.map(r=>{const c=colsFor(r);return `<button class="pl-sw${pal===r.id?' on':''}" data-p="${r.id}" title="${esc(r.n)}"><i style="background:${c.a}"></i><i style="background:${c.b}"></i><i style="background:${c.f}"></i></button>`}).join('')};
$('plPal').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;pal=b.dataset.p||null;renderPal();renderStage()};
const renderInfo=()=>{const m=cur;$('plInfo').innerHTML=`<h3>${esc(m.n)} <span class="fa">${esc(m.fa)}</span></h3><p class="tr">${esc(m.tr||'')}</p><p>${esc(m.d||'')}</p>
 <h4>History</h4><p>${esc(m.h||'')}</p><h4>Cultural readings</h4><p>${esc(m.m||'')}</p><p class="pl-conf">Confidence: ${esc(m.c||'')}</p><p class="note">Typical in: ${esc(m.w||'')}</p>`};
const renderRugs=()=>{const ps=cur.places;$('plCount').textContent=`${ps.length} places`;
 $('plRugs').innerHTML=ps.length?ps.map(r=>`<div class="pl-rug${cmp.includes(r.id)?' in':''}"><a href="#region-${r.id}" title="Open ${esc(r.n)}"><img loading="lazy" src="${rugURL(r)}" alt=""></a><b>${esc(short(r))}</b><small>${esc(TYPES[r.t]||'')} · ~${Math.round(kpsi(r))} KPSI</small><button class="btn sm" data-c="${r.id}" aria-pressed="${cmp.includes(r.id)}">${cmp.includes(r.id)?'Comparing':'Compare'}</button></div>`).join(''):'<p class="note">No place in the library is tagged with this motif yet.</p>'};
$('plRugs').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const id=b.dataset.c;if(cmp.includes(id))cmp=cmp.filter(x=>x!==id);else{cmp.push(id);if(cmp.length>3)cmp.shift()}renderRugs();renderCmp()};
// ---- knot-grid rendering: same motif at each place's density ----
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
const hex=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const knotDraw=async(cv,m,r)=>{const c=colsFor(r);const k=kpsi(r);const N=Math.max(9,Math.min(46,Math.round(Math.sqrt(k)*2.3)));
 const img=await loadImg(svgURL(D.motif(m.k,'#ff0000','#0000ff','#00ff00','#0000ff')));const t=document.createElement('canvas');t.width=t.height=N;const x=t.getContext('2d');x.fillStyle='#00ff00';x.fillRect(0,0,N,N);x.drawImage(img,0,0,N,N);let px;try{px=x.getImageData(0,0,N,N).data}catch{return N}
 const P=[hex(c.f),hex(c.a),hex(c.b)];const S=cv.width,cell=S/N;const g=cv.getContext('2d');g.clearRect(0,0,S,S);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=(j*N+i)*4,rr=px[o],gg=px[o+1],bb=px[o+2];const idx=Math.max(rr,bb)>85?(rr>=bb?1:2):0;const col=P[idx];
  g.fillStyle=`rgb(${col})`;g.fillRect(i*cell,j*cell,cell+.5,cell+.5);
  if(cell>3){g.fillStyle='rgba(255,255,255,.13)';g.fillRect(i*cell,j*cell,cell,cell*.35);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(i*cell+cell*.5,j*cell,Math.max(.6,cell*.06),cell)}}
 return N};
const renderCmp=async()=>{const ids=cmp.filter(id=>cur.places.some(r=>r.id===id));const list=(ids.length?ids:pickCmp(cur)).map(id=>byId[id]);
 $('plCmp').innerHTML=list.length?list.map(r=>`<figure class="pl-cf"><canvas width="240" height="240" data-r="${r.id}"></canvas><figcaption><b>${esc(short(r))}</b> <span class="fa">${esc(r.fa||'')}</span><br><small>${esc(TYPES[r.t]||'')} · ~${Math.round(kpsi(r))} KPSI · <span data-n="${r.id}"></span></small></figcaption></figure>`).join(''):'<p class="note">Pick a motif that has places tagged to compare.</p>';
 for(const r of list){const cv=$('plCmp').querySelector(`canvas[data-r="${r.id}"]`);const n=await knotDraw(cv,cur,r);const s=$('plCmp').querySelector(`[data-n="${r.id}"]`);if(s)s.textContent=`${n} × ${n} knots for this motif`}};
const select=k=>{cur=LIB.find(m=>m.k===k)||LIB[0];pal=null;cmp=[];host.querySelectorAll('.pl-chip').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===cur.k));renderStage();renderPal();renderInfo();renderRugs();renderCmp()};
$('plPick').onclick=e=>{const b=e.target.closest('[data-k]');if(b)select(b.dataset.k)};
// ---- shape matching ----
const S=40;
const maskFrom=(data,W,H,test)=>{const m=new Uint8Array(W*H);for(let i=0;i<W*H;i++)m[i]=test(data,i*4)?1:0;return m};
const fillHoles=(m,W,H)=>{const out=new Uint8Array(W*H).fill(1);const st=[];for(let x=0;x<W;x++){st.push(x,(H-1)*W+x)}for(let y=0;y<H;y++){st.push(y*W,y*W+W-1)}while(st.length){const p=st.pop();if(out[p]===0||m[p])continue;out[p]=0;const x=p%W,y=(p/W)|0;if(x>0)st.push(p-1);if(x<W-1)st.push(p+1);if(y>0)st.push(p-W);if(y<H-1)st.push(p+W)}return out};
const norm=(m,W,H)=>{let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m[y*W+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return null;const bw=x1-x0+1,bh=y1-y0+1,sc=(S-4)/Math.max(bw,bh);const ox=(S-bw*sc)/2,oy=(S-bh*sc)/2;const o=new Float32Array(S*S);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const sx=Math.floor((x-ox)/sc)+x0,sy=Math.floor((y-oy)/sc)+y0;if(sx>=x0&&sx<=x1&&sy>=y0&&sy<=y1&&m[sy*W+sx])o[y*S+x]=1}return blur(blur(o))};
const blur=a=>{const o=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){let s=0,n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&X<S&&Y>=0&&Y<S){s+=a[Y*S+X];n++}}o[y*S+x]=s/n}return o};
const edge=(m,W,H)=>{const e=new Uint8Array(W*H);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const p=y*W+x;if(m[p]&&(!m[p-1]||!m[p+1]||!m[p-W]||!m[p+W]))e[p]=1}return e};
const rot90=a=>{const o=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)o[x*S+(S-1-y)]=a[y*S+x];return o};
const flip=a=>{const o=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)o[y*S+(S-1-x)]=a[y*S+x];return o};
const cos=(a,b)=>{let d=0,na=0,nb=0;for(let i=0;i<a.length;i++){d+=a[i]*b[i];na+=a[i]*a[i];nb+=b[i]*b[i]}return na&&nb?d/Math.sqrt(na*nb):0};
const variants=f=>{const v=[];let a=f.fill,b=f.edge;for(let i=0;i<4;i++){v.push({fill:a,edge:b},{fill:flip(a),edge:flip(b)});a=rot90(a);b=rot90(b)}return v};
const feat=(m,W,H)=>{const filled=fillHoles(m,W,H);const f=norm(filled,W,H);if(!f)return null;return{fill:f,edge:norm(edge(filled,W,H),W,H)||f,raw:norm(m,W,H)}};
let LIBF=null;const libFeatures=async()=>{if(LIBF)return LIBF;const out=[];for(const m of LIB){try{const img=await loadImg(svgURL(D.motif(m.k,'#000','#000','#000','#000')));const W=96;const c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d');x.drawImage(img,0,0,W,W);const d=x.getImageData(0,0,W,W).data;const ms=maskFrom(d,W,W,(d,o)=>d[o+3]>60);const f=feat(ms,W,W);if(f)out.push({m,f})}catch{}}return LIBF=out};
const match=async f=>{const lib=await libFeatures();const vs=variants(f);return lib.map(({m,f:g})=>{let best=0;for(const v of vs){const s=.55*cos(v.fill,g.fill)+.45*cos(v.edge,g.edge);if(s>best)best=s}return{m,s:best}}).sort((a,b)=>b.s-a.s)};
const resList=(el,rows,label)=>{el.innerHTML=rows.length?`<p class="note">${label}</p><div class="pl-hits">${rows.map(({m,s,extra})=>`<button class="pl-hit" data-k="${m.k}"><span>${D.motif(m.k)}</span><b>${esc(m.n.split(' (')[0])}</b><small>${s!=null?Math.round(s*100)+'% match':''}${extra?esc(extra):''}</small><i style="width:${s!=null?Math.round(s*100):0}%"></i></button>`).join('')}</div>`:''};
// drawing pad
(()=>{const cv=$('plCanvas'),x=cv.getContext('2d');let strokes=[],curS=null,tmr=0;
 const paint=()=>{x.clearRect(0,0,cv.width,cv.height);x.lineCap=x.lineJoin='round';x.lineWidth=9;x.strokeStyle=getComputedStyle(cv).color||'#1f2d5c';for(const s of strokes){x.beginPath();s.forEach(([px,py],i)=>i?x.lineTo(px,py):x.moveTo(px,py));if(s.length===1)x.lineTo(s[0][0]+.1,s[0][1]);x.stroke()}};
 const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*cv.width/b.width,(e.clientY-b.top)*cv.height/b.height]};
 const run=async()=>{if(!strokes.length){$('plDrawRes').innerHTML='';return}const d=x.getImageData(0,0,cv.width,cv.height).data;const m=maskFrom(d,cv.width,cv.height,(d,o)=>d[o+3]>40);const f=feat(m,cv.width,cv.height);if(!f)return;const r=(await match(f)).slice(0,5);resList($('plDrawRes'),r,'Closest motifs (tap one to open it):')};
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);curS=[pos(e)];strokes.push(curS);paint()});
 cv.addEventListener('pointermove',e=>{if(!curS)return;curS.push(pos(e));paint()});
 const end=()=>{if(!curS)return;curS=null;clearTimeout(tmr);tmr=setTimeout(run,150)};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 $('plClear').onclick=()=>{strokes=[];paint();run()};$('plUndo').onclick=()=>{strokes.pop();paint();run()};
 F.__plDraw=pts=>{strokes=pts;paint();return run()}})();
host.addEventListener('click',e=>{const b=e.target.closest('.pl-hit[data-k]');if(b){select(b.dataset.k);host.scrollIntoView({behavior:RM.matches?'auto':'smooth'})}});
// photo: Claude names motifs + local colour matching
const kmeans=(px,k=5)=>{let c=[];for(let i=0;i<k;i++)c.push(px[Math.floor(i*px.length/k)].slice());for(let it=0;it<8;it++){const s=c.map(()=>[0,0,0,0]);for(const p of px){let bi=0,bd=1e9;c.forEach((q,i)=>{const d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<bd){bd=d;bi=i}});const t=s[bi];t[0]+=p[0];t[1]+=p[1];t[2]+=p[2];t[3]++}c=s.map((t,i)=>t[3]?[t[0]/t[3],t[1]/t[3],t[2]/t[3],t[3]]:[...c[i].slice(0,3),0])}return c.sort((a,b)=>b[3]-a[3])};
const colourMatch=cl=>{const tot=cl.reduce((s,c)=>s+c[3],0)||1;return R.filter(r=>r.c&&r.c.length).map(r=>{const rc=r.c.map(hex);let d=0;for(const c of cl){const w=c[3]/tot;d+=w*Math.min(...rc.map(q=>Math.sqrt((c[0]-q[0])**2+(c[1]-q[1])**2+(c[2]-q[2])**2)))}return{r,s:Math.max(0,1-d/160)}}).sort((a,b)=>b.s-a.s).slice(0,6)};
$('plFile').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;const out=$('plPhotoRes');const blob=F.shrink?await F.shrink(f):f;const url=URL.createObjectURL(blob);
 out.innerHTML=`<img class="pl-photoimg" src="${url}" alt="Your photo"><div id="plAI"></div><div id="plCol"></div>`;
 try{const bm=await createImageBitmap(blob);const c=document.createElement('canvas');const sc=64/Math.max(bm.width,bm.height);c.width=Math.max(1,Math.round(bm.width*sc));c.height=Math.max(1,Math.round(bm.height*sc));const x=c.getContext('2d');x.drawImage(bm,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data;const px=[];for(let i=0;i<d.length;i+=4)px.push([d[i],d[i+1],d[i+2]]);const cl=kmeans(px,5);const top=colourMatch(cl);
  $('plCol').innerHTML=`<h4>Its colours</h4><div class="pl-swrow">${cl.map(c=>`<i style="background:rgb(${c.slice(0,3).map(Math.round)})"></i>`).join('')}</div><h4>Places with similar colouring</h4><div class="pl-rugs small">${top.map(({r,s})=>`<a class="pl-rug" href="#region-${r.id}"><img src="${rugURL(r)}" alt=""><b>${esc(short(r))}</b><small>${Math.round(s*100)}% colour match</small></a>`).join('')}</div><p class="note">Colour alone is a weak clue: dyes vary and photos shift colour.</p>`}catch{}
 const sample=F.getSample?F.getSample():null;const ai=$('plAI');
 if(!sample){ai.innerHTML='<p class="note">Motif recognition from photos works when this page is open in Claude. Colour matching works everywhere.</p>'+(window.FARSH_SITE?`<p><a class="btn" href="${window.FARSH_SITE.claudeUrl}#patterns" target="_blank" rel="noopener">Open in Claude</a></p>`:'');return}
 ai.innerHTML='<div class="think"><div class="loom"></div><span>Looking for motifs…</span></div>';
 const list=LIB.map(m=>`${m.k}: ${m.n} (${m.fa}) - ${m.d}`).join('\n');
 try{const res=await sample.json(`You are an expert in Persian rug design. Look at the photo and say which of these motifs appear in it. Only use ids from this list:\n${list}\n\nReturn JSON: {"motifs":[{"id":"<id>","confidence":<0-100>,"where":"<where in the photo, a few words>"}],"layout":"<overall layout if visible, e.g. medallion and corners, allover repeat, prayer niche, garden; or unknown>","note":"<one short sentence>"}. List at most 5 motifs, strongest first. If none match, return an empty list.`+(window.__farshLang==='fa'?'\n\nWrite "where", "layout" and "note" in Persian (Farsi). Keep ids in English.':''),{images:[blob],modelTier:'complex'});
  const ms=(res?.motifs||[]).filter(x=>LIB.some(m=>m.k===x.id));
  ai.innerHTML='';resList(ai,ms.map(x=>({m:LIB.find(m=>m.k===x.id),s:Math.max(0,Math.min(100,+x.confidence||0))/100,extra:x.where?' · '+x.where:''})),ms.length?'Motifs Claude sees in your photo (tap one to open it):':'');
  ai.insertAdjacentHTML('beforeend',`${!ms.length?'<p>No library motif was recognised in this photo. Try a closer shot of the field.</p>':''}${res?.layout?`<p><b>Layout:</b> ${esc(res.layout)}</p>`:''}${res?.note?`<p class="note">${esc(res.note)}</p>`:''}`)}
 catch(err){ai.innerHTML=`<p class="note">Could not reach Claude for motif recognition${err?.code?` (${esc(err.code)})`:''}. Colour matching is below.</p>`}};
let inited=false;window.__farshPatterns=()=>{if(!inited){inited=true;select(LIB[0].k)}};
})();
