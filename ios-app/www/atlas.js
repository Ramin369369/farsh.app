// Farsh rug atlas: a mosaic map of Iran where each weaving region is filled with its own rug,
// zoomable, with hotspots, weaving links, historical trade routes and a "map becomes the rug" morph.
(()=>{
const F=window.__farsh;if(!F)return;
const {R,byId,AREAS,OUT,CASPIAN,GULF,TYPES,TC,esc,D,favs}=F;
const NS='http://www.w3.org/2000/svg';
const X=l=>(l-43.4)*50,Y=a=>(40.6-a)*58,VW=1020,VH=940;
const pts=a=>a.map(([x,y])=>X(x).toFixed(1)+','+Y(y).toFixed(1)).join(' ');
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const SITE_IDS=['tabriz','heriz','ardabil','zanjan','talesh','bijar','senneh','kurdish','kermanshah','hamadan','malayer','arak','tehran','kelardasht','qom','kashan','isfahan','nain','yazd','bakhtiari','bakhtiaritribal','lori','gabbeh','shiraz','afshar','kerman','bam','turkmen','mashhad','baluch','birjand','sistan','sbaluch'];
const SITES=SITE_IDS.map(id=>byId[id]).filter(r=>r&&r.x);
const MAJOR=new Set(['tabriz','ardabil','hamadan','arak','tehran','qom','kashan','isfahan','nain','yazd','shiraz','kerman','mashhad','senneh','bijar','birjand','turkmen','sbaluch','kermanshah','bakhtiari']);
const short=r=>r.n.replace(/ \(.*\)/,'').replace(' tribal','');
// historical routes (approximate lines through the main stations)
const ROUTES=[
 {id:'khorasan',n:'Great Khorasan Road (Silk Road)',fa:'جاده خراسان بزرگ',c:'#d9a521',p:[[44.4,33.3],[47.06,34.31],[48.51,34.8],[50.0,35.6],[51.43,35.59],[53.39,35.57],[54.34,36.17],[57.7,36.2],[58.8,36.21],[59.6,36.3],[61.83,37.6]],note:'Baghdad, Kermanshah, Hamadan, Rey, Semnan, Damghan, Nishapur, Mashhad, Merv'},
 {id:'tabriz',n:'Tabriz branch of the Silk Road',fa:'شاخه تبریز',c:'#e07b39',p:[[44.9,39.6],[46.3,38.08],[47.5,37.4],[48.48,36.67],[50.0,36.27],[51.43,35.59]],note:'Anatolia, Tabriz, Zanjan, Qazvin, Rey'},
 {id:'royal',n:'Safavid road to the Persian Gulf',fa:'راه شاهی به خلیج فارس',c:'#a3242b',p:[[51.43,35.59],[50.88,34.64],[51.44,33.98],[51.67,32.65],[52.0,31.2],[52.53,29.61],[54.34,27.68],[56.27,27.18]],note:'Rey, Qom, Kashan, Isfahan, Shiraz, Lar, Bandar Abbas (Hormuz)'},
 {id:'desert',n:'Yazd and Kerman caravan route',fa:'راه کاروانی یزد و کرمان',c:'#2f7d6b',p:[[51.67,32.65],[53.09,32.86],[54.37,31.9],[55.9,30.9],[57.08,30.28],[56.9,28.6],[56.27,27.18]],note:'Isfahan, Nain, Yazd, Rafsanjan, Kerman, Bandar Abbas'}
];
// ---- Voronoi cells (half-plane clipping) ----
const clip=(poly,a,b)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,nx=b[0]-a[0],ny=b[1]-a[1];const f=p=>(p[0]-mx)*nx+(p[1]-my)*ny;const out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],fp=f(p),fq=f(q);if(fp<=0)out.push(p);if((fp<=0)!==(fq<=0)){const t=fp/(fp-fq);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return out};
const site=r=>[X(r.x),Y(r.y)];
const cells=SITES.map(r=>{const s=site(r);let poly=[[-60,-60],[VW+60,-60],[VW+60,VH+60],[-60,VH+60]];SITES.forEach(o=>{if(o!==r)poly=clip(poly,s,site(o))});const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);return{r,poly,bx:Math.min(...xs),by:Math.min(...ys),bw:Math.max(...xs)-Math.min(...xs),bh:Math.max(...ys)-Math.min(...ys)}});
// rug images, made once and cached
const imgCache={};const rugURL=F.rugURL||(r=>imgCache[r.id]||(imgCache[r.id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(D.rugFor(r))));
const palette=r=>(r.c&&r.c.length?r.c:['#a3242b','#1f2d5c','#efe6d2']);
// ---- build ----
const host=document.getElementById('atlas'),panel=document.getElementById('atlasPanel'),legend=document.getElementById('atlasRoutes');
let built=false,svg,vb={x:0,y:0,w:VW,h:VH},sel=null,showRoutes=true;
const build=()=>{built=true;
 const iran=pts(OUT);
 const defs=cells.map(c=>{const k=1.12,w=c.bw*k,h=c.bh*k;return `<pattern id="ap-${c.r.id}" patternUnits="userSpaceOnUse" x="${(c.bx-(w-c.bw)/2).toFixed(1)}" y="${(c.by-(h-c.bh)/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"><rect width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${palette(c.r)[0]}"/><image data-rug="${c.r.id}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="xMidYMid slice"/></pattern>`}).join('');
 host.innerHTML=`<svg id="atlasSvg" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Rug map of Iran: each weaving region is filled with its typical rug">
 <defs>${defs}<clipPath id="aclip"><polygon points="${iran}"/></clipPath>
 <filter id="asoft"><feGaussianBlur stdDeviation="18"/></filter>
 <mask id="amask" maskUnits="userSpaceOnUse" x="0" y="0" width="${VW}" height="${VH}"><rect width="${VW}" height="${VH}" fill="#000"/><circle id="amc" cx="0" cy="0" r="0" fill="#fff" filter="url(#asoft)"/></mask>
 <filter id="ashadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#2a1c0c" flood-opacity=".35"/></filter></defs>
 <rect class="a-sea-bg" x="-2000" y="-2000" width="${VW+4000}" height="${VH+4000}"/>
 <polygon class="a-sea" points="${pts(CASPIAN)}"/><polygon class="a-sea" points="${pts(GULF)}"/>
 <g class="a-sealab">${[[51.5,39.6,0,'Caspian Sea','دریای خزر'],[52.4,26.6,33,'Persian Gulf','خلیج فارس'],[59.6,24.9,-8,'Sea of Oman','دریای عمان']].map(([x,y,a,t,f])=>`<text transform="translate(${X(x)} ${Y(y)}) rotate(${a})" text-anchor="middle"><tspan class="${t==='Persian Gulf'?'pg':''}">${t}</tspan><tspan class="fa" x="0" dy="18">${f}</tspan></text>`).join('')}</g>
 <polygon points="${iran}" class="a-land" transform="translate(0 6)" fill="#2a1c0c" opacity=".22" style="fill:#2a1c0c"/><polygon points="${iran}" class="a-land"/>
 <g clip-path="url(#aclip)" id="aCells">${cells.map(c=>`<polygon class="a-cell" data-id="${c.r.id}" points="${c.poly.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="url(#ap-${c.r.id})"><title>${esc(c.r.n)}</title></polygon>`).join('')}</g>
 <g clip-path="url(#aclip)"><g mask="url(#amask)" id="aMorph" style="display:none"><rect id="aMorphBg" width="${VW}" height="${VH}"/><image id="aMorphImg" width="${VW}" height="${VH}" preserveAspectRatio="xMidYMid slice"/></g></g>
 <polygon points="${iran}" class="a-outline"/>
 <g id="aRoutes">${ROUTES.map(rt=>{const d='M'+rt.p.map(([x,y])=>X(x).toFixed(1)+' '+Y(y).toFixed(1)).join(' L');return `<g class="a-route" data-rt="${rt.id}"><path d="${d}" class="rt-base"/><path d="${d}" class="rt-dash" stroke="${rt.c}"/><circle r="5" class="rt-caravan" fill="${rt.c}">${RM.matches?'':`<animateMotion dur="${(rt.p.length*2.2).toFixed(1)}s" repeatCount="indefinite" path="${d}"/>`}</circle><title>${esc(rt.n)}: ${esc(rt.note)}</title></g>`}).join('')}</g>
 <g id="aLinks"></g>
 <g id="aDots">${R.filter(r=>r.x&&!SITE_IDS.includes(r.id)).map(r=>`<circle class="a-pl" data-id="${r.id}" cx="${X(r.x).toFixed(1)}" cy="${Y(r.y).toFixed(1)}" r="3.2" fill="${TC[r.t]||'var(--ind)'}"><title>${esc(r.n)}</title></circle>`).join('')}</g>
 <g id="aHots">${SITES.map(r=>{const[x,y]=site(r);const right=r.x<57;return `<g class="a-hs${MAJOR.has(r.id)?' major':''}" data-id="${r.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(r.n)}"><circle class="ring" r="9"/><circle class="core" r="6.5" fill="${TC[r.t]||'var(--ind)'}"/><text x="${right?12:-12}" y="5" text-anchor="${right?'start':'end'}">${esc(short(r))}</text></g>`}).join('')}</g>
 </svg>
 <div class="a-ctrl"><button class="btn sm" data-z="in" aria-label="Zoom in">+</button><button class="btn sm" data-z="out" aria-label="Zoom out">−</button><button class="btn sm" data-z="reset">Reset</button></div>
 <button class="btn sm a-back" id="aBack" hidden>↺ Back to the mosaic</button>`;
 svg=host.querySelector('svg');(async()=>{for(const im of svg.querySelectorAll('pattern image[data-rug]')){const r=F.byId[im.dataset.rug];if(!r)continue;im.setAttribute('href',F.rugPNG?await F.rugPNG(r):rugURL(r));await new Promise(z=>setTimeout(z,16))}})();
 legend.innerHTML=`<label class="a-tog"><input type="checkbox" id="aRtOn" checked> Show historical trade routes</label>`+ROUTES.map(rt=>`<button class="a-rtl" data-rt="${rt.id}"><i style="background:${rt.c}"></i><span><b>${esc(rt.n)}</b> <span class="fa">${rt.fa}</span><br><small>${esc(rt.note)}</small></span></button>`).join('')+`<p class="note">Routes are drawn through their main stations and are approximate.</p>`;
 legend.onmouseover=e=>{const b=e.target.closest('[data-rt]');svg.querySelectorAll('.a-route').forEach(g=>g.classList.toggle('dim',!!b&&g.dataset.rt!==b.dataset.rt))};
 legend.onmouseleave=()=>svg.querySelectorAll('.a-route').forEach(g=>g.classList.remove('dim'));
 legend.onclick=e=>{const b=e.target.closest('[data-rt]');if(b){const rt=ROUTES.find(r=>r.id===b.dataset.rt);const xs=rt.p.map(p=>X(p[0])),ys=rt.p.map(p=>Y(p[1]));fitBox(Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys),60)}};
 document.getElementById('aRtOn').onchange=e=>{showRoutes=e.target.checked;svg.querySelector('#aRoutes').style.display=showRoutes?'':'none'};
 wire();renderPanel();setVB(vb);
};
// ---- view box, zoom and pan ----
const setVB=v=>{vb=v;svg.setAttribute('viewBox',`${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`);const z=VW/v.w;svg.style.setProperty('--z',z.toFixed(3));svg.classList.toggle('zoomed',z>1.6);svg.classList.toggle('zoomed2',z>2.6)};
const clampVB=v=>{const w=Math.max(160,Math.min(VW*1.15,v.w)),h=w*VH/VW;return{x:Math.max(-VW*.3,Math.min(VW*1.3-w,v.x+(v.w-w)/2*0)),y:Math.max(-VH*.3,Math.min(VH*1.3-h,v.y)),w,h}};
let anim=0;const tweenVB=(to,ms=650)=>{cancelAnimationFrame(anim);const from={...vb};if(RM.matches){setVB(to);return}const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;setVB({x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e,w:from.w+(to.w-from.w)*e,h:from.h+(to.h-from.h)*e});if(k<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)};
const zoomAt=(cx,cy,f,smooth)=>{const w=Math.max(160,Math.min(VW*1.15,vb.w*f)),h=w*VH/VW;const nx=cx-(cx-vb.x)*(w/vb.w),ny=cy-(cy-vb.y)*(h/vb.h);const v=clampVB({x:nx,y:ny,w,h});smooth?tweenVB(v,350):setVB(v)};
const fitBox=(x,y,w,h,pad=40)=>{w+=pad*2;h+=pad*2;x-=pad;y-=pad;const aw=Math.max(w,h*VW/VH,170),ah=aw*VH/VW;tweenVB({x:x+w/2-aw/2,y:y+h/2-ah/2,w:aw,h:ah})};
const toSVG=(cx,cy)=>{const p=svg.createSVGPoint();p.x=cx;p.y=cy;return p.matrixTransform(svg.getScreenCTM().inverse())};
const wire=()=>{
 const ptrs=new Map();let moved=0,start=null,pinch=0;
 svg.addEventListener('wheel',e=>{e.preventDefault();const p=toSVG(e.clientX,e.clientY);zoomAt(p.x,p.y,Math.exp(e.deltaY*.0015),false)},{passive:false});
 svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;start={x:e.clientX,y:e.clientY,vb:{...vb}};if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}});
 svg.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch){const m=toSVG((a.x+b.x)/2,(a.y+b.y)/2);zoomAt(m.x,m.y,pinch/d,false)}pinch=d;moved=99;return}
  const dx=e.clientX-start.x,dy=e.clientY-start.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved<6)return;const s=vb.w/svg.clientWidth;setVB(clampVB({x:start.vb.x-dx*s,y:start.vb.y-dy*s,w:vb.w,h:vb.h}))});
 const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=0;if(ptrs.size===1){const[a]=[...ptrs.values()];start={x:a.x,y:a.y,vb:{...vb}}}};
 svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 svg.addEventListener('click',e=>{if(moved>6)return;const t=e.target.closest('[data-id]');if(t)select(t.dataset.id);else if(e.target.closest('.a-sea,.a-sea-bg'))clearSel()});
 svg.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.a-hs')){e.preventDefault();select(e.target.closest('.a-hs').dataset.id)}});
 host.querySelector('.a-ctrl').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;if(b.dataset.z==='reset'){tweenVB({x:0,y:0,w:VW,h:VH});return}zoomAt(vb.x+vb.w/2,vb.y+vb.h/2,b.dataset.z==='in'?.6:1.65,true)};
 document.getElementById('aBack').onclick=clearSel;
 panel.onclick=e=>{const b=e.target.closest('[data-go]');if(b){select(b.dataset.go);host.scrollIntoView({behavior:RM.matches?'auto':'smooth',block:'nearest'})}};
};
// ---- morph: the map turns into the selected place's rug ----
let manim=0;const morph=(r,on)=>{const g=svg.querySelector('#aMorph'),c=svg.querySelector('#amc');cancelAnimationFrame(manim);
 if(on){svg.querySelector('#aMorphImg').setAttribute('href',rugURL(r));svg.querySelector('#aMorphBg').setAttribute('fill',palette(r)[0]);const[x,y]=site(r);c.setAttribute('cx',x);c.setAttribute('cy',y);g.style.display=''}
 const from=+c.getAttribute('r'),to=on?Math.hypot(VW,VH):0,ms=on?2600:900;
 if(RM.matches){c.setAttribute('r',to);if(!on)g.style.display='none';return}
 const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/ms),e=on?1-Math.pow(1-k,3):k*k;c.setAttribute('r',(from+(to-from)*e).toFixed(1));if(k<1)manim=requestAnimationFrame(step);else if(!on)g.style.display='none'};manim=requestAnimationFrame(step)};
const links=r=>{const g=svg.querySelector('#aLinks');if(!r){g.innerHTML='';return}const[x,y]=site(r);const sib=R.filter(o=>o.ar===r.ar&&o.id!==r.id&&o.x);
 g.innerHTML=sib.map((o,i)=>{const ox=X(o.x),oy=Y(o.y),len=Math.hypot(ox-x,oy-y);return `<g class="a-link" style="--len:${len.toFixed(0)};--d:${(i*70)}ms" data-id="${o.id}"><path d="M${x.toFixed(1)} ${y.toFixed(1)} L${ox.toFixed(1)} ${oy.toFixed(1)}"/><circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="4.5"/><text x="${(ox+8).toFixed(1)}" y="${(oy+4).toFixed(1)}">${esc(short(o))}</text></g>`}).join('')};
const select=id=>{const r=byId[id];if(!r)return;const siteR=SITES.find(s=>s.id===id)||null;sel=r;
 svg.classList.add('has-sel');svg.querySelectorAll('.a-cell').forEach(c=>c.classList.toggle('on',c.dataset.id===id));svg.querySelectorAll('.a-hs').forEach(h=>h.classList.toggle('on',h.dataset.id===id));
 morph(r,true);links(r);document.dispatchEvent(new CustomEvent('farsh:region',{detail:id}));document.getElementById('aBack').hidden=false;
 const cell=cells.find(c=>c.r.id===id);if(cell){const[x,y]=site(r);const w=Math.min(VW,Math.max(560,cell.bw*2.6));fitBox(x-w/2,y-w*VH/VW/2,w,w*VH/VW,0)}else{const[x,y]=site(r);fitBox(x-180,y-160,360,320,0)}
 renderPanel()};
const clearSel=()=>{if(!sel)return;sel=null;svg.classList.remove('has-sel');svg.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));morph(null,false);links(null);document.dispatchEvent(new CustomEvent('farsh:region',{detail:null}));document.getElementById('aBack').hidden=true;tweenVB({x:0,y:0,w:VW,h:VH});renderPanel()};
const band=c=>`<div class="a-band" style="background:repeating-linear-gradient(90deg,${c[0]} 0 12px,${c[2]||'#efe6d2'} 12px 15px,${c[1]||c[0]} 15px 27px,${c[2]||'#efe6d2'} 27px 30px)"></div>`;
const renderPanel=()=>{const r=sel;
 if(!r){panel.style.cssText='';panel.innerHTML=`<h3>Explore the rug map</h3><p>Each region of the map is filled with the rug its weavers are known for. Pinch or scroll to zoom, drag to move, and tap a region or a glowing dot to open its collection. The map then turns into that region's rug.</p><div class="a-quick">${['tabriz','kashan','qom','isfahan','shiraz','kerman','mashhad','hamadan','senneh','turkmen','sbaluch'].filter(id=>byId[id]).map(id=>`<button class="chip" data-go="${id}">${esc(short(byId[id]))}</button>`).join('')}</div>`;return}
 const c=palette(r);const sib=R.filter(o=>o.ar===r.ar&&o.id!==r.id);
 panel.style.cssText=`--p0:${c[0]};--p1:${c[1]||c[0]};--p2:${c[2]||'#efe6d2'}`;
 panel.innerHTML=`<div class="a-id">${band(c)}<div class="a-head"><img class="a-hero" src="${rugURL(r)}" alt="Typical ${esc(r.n)} design, drawn"><div><h3>${esc(r.n)} <span class="fa">${esc(r.fa||'')}</span></h3><p class="note">${esc(TYPES[r.t]||'')}${AREAS[r.ar]?' · '+esc(AREAS[r.ar]):''}</p><div class="a-sw">${c.map(x=>`<i style="background:${x}" title="${x}"></i>`).join('')}</div></div></div>
 <p>${esc(r.g||'')}</p><dl class="a-facts"><dt>Knot</dt><dd>${esc(r.k||'')}</dd><dt>Density</dt><dd>${esc(r.d||'')} KPSI</dd><dt>Colours</dt><dd>${esc(r.p||'')}</dd></dl>
 <div class="go"><a class="btn pri" href="#region-${r.id}">Open full profile</a><a class="btn" href="#compare" data-cmpfrom="${r.id}">Compare</a></div>${band(c)}</div>
 ${sib.length?`<h3 class="a-colh">The ${esc((AREAS[r.ar]||'').split(' (')[0].split(':')[0])} collection <small>${sib.length+1} rugs</small></h3><div class="a-coll">${[r,...sib].map(o=>`<button class="a-card${o===r?' cur':''}" data-go="${o.id}"><img loading="lazy" src="${rugURL(o)}" alt=""><span>${favs&&favs.has(o.id)?'★ ':''}${esc(short(o))}</span></button>`).join('')}</div>`:''}`;
 const cb=panel.querySelector('[data-cmpfrom]');if(cb)cb.onclick=()=>{const a=document.getElementById('cmpA');if(a){a.value=r.id;a.dispatchEvent(new Event('change'))}}};
window.__farshAtlas=()=>{if(!built)build()};
})();
