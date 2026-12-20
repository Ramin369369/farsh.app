// Farsh timeline: swipe through Persian weaving history, watch the style change, and compare two rugs with a slider.
(()=>{
const F=window.__farsh;if(!F)return;
const {R,byId,esc,D}=F;
const host=document.getElementById('timeline');if(!host||!D.rugSpec)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const svgURL=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const rugURL=F.rugURL||(r=>svgURL(D.rugFor(r)));
const P=[
 {id:'achaemenid',n:'Achaemenid era and the Pazyryk carpet',fa:'هخامنشی',when:'About 550 to 330 BC',y:-500,
  s:'The oldest surviving knotted-pile carpet, the Pazyryk carpet, was found frozen in a burial mound in the Altai mountains of Siberia. Its horsemen, deer and grid of star-like squares echo Achaemenid art, so many scholars link it to Persia; others argue for Armenian or local Central Asian weavers.',
  st:[['Design','A grid of square panels in the field; borders with processions of deer and horsemen'],['Colours','Red ground with ochre, blue and green'],['Knots','Symmetric knots, about 36 per cm² (roughly 230 per square inch)'],['Where to see it','The Hermitage Museum, St Petersburg']],
  note:'Dating: about 5th to 3rd century BC. Origin is debated.',
  spec:{fmt:'square',med:'none',field:'kheshti',fs:11,border:'running',bw:16,guards:3,corners:'',f:'#9b2c2c',b:'#5c2a1c',a:'#d9a521',m:'#2f6b6b',x:'#c9a46c'}},
 {id:'sasanian',n:'Sasanian empire',fa:'ساسانی',when:'224 to 651',y:224,
  s:'The Sasanian court at Ctesiphon owned the legendary "Spring of Khosrow" (Baharestan) carpet: a vast garden of silk, gold and jewels, with paths, streams and flowerbeds. Arab historians describe it being cut up as booty after the city fell in 637. No Sasanian pile carpet survives.',
  st:[['Design','The paradise garden: water channels dividing beds of flowers and trees'],['Materials','Silk with gold and silver thread, set with jewels (per written accounts)'],['Legacy','The garden layout returns in Safavid and later Persian rugs'],['Evidence','Written accounts only']],
  note:'Known only from texts; the drawing is a reconstruction of the idea, not of a surviving rug.',
  spec:{fmt:'square',med:'none',field:'garden',border:'rosette',bw:13,guards:2,corners:'',f:'#4f7a5a',b:'#1f2d5c',a:'#d9a521',m:'#7fa7c9',x:'#efe6d2'}},
 {id:'timurid',n:'Seljuk, Ilkhanid and Timurid',fa:'سلجوقی تا تیموری',when:'11th to 15th century',y:1100,
  s:'Few carpets survive, but Persian miniature paintings, especially from the Timurid school of Herat, show them clearly: small geometric repeats of stars and octagons, framed by borders of angular "kufic" script-like patterns.',
  st:[['Design','Small allover geometric repeats; stars, octagons, interlace'],['Borders','Kufic-style angular borders'],['Evidence','Miniature paintings, such as Behzad\'s work in Herat'],['Shift','Late Timurid book art brings in the floral style that Safavid weavers adopt']],
  note:'Based on paintings; real carpets of this period from Iran are very rare.',
  spec:{fmt:'rug',med:'none',field:'stars',fs:9,border:'cartouche',bw:14,guards:2,corners:'',f:'#2f6b4f',b:'#a3242b',a:'#efe6d2',m:'#d9a521',x:'#1f2d5c'}},
 {id:'safavid',n:'Safavid dynasty',fa:'صفوی',when:'1501 to 1736',y:1501,
  s:'The golden age. Court workshops in Tabriz, Kashan, Isfahan and Kerman turned carpet design into a court art drawn by book illuminators. The Ardabil carpet (dated 1539 to 1540, signed by Maqsud of Kashan) set the classic medallion-and-corners plan; Isfahan and Kashan wove silk "Polonaise" carpets with gold thread; Kerman wove vase carpets.',
  st:[['Design','Medallion and corners, Shah Abbasi palmettes, arabesques, hunting scenes, vase designs'],['Colours','Deep indigo and madder with ivory and gold'],['Knots','Asymmetric, very fine in court pieces'],['Where to see them','Ardabil carpet: Victoria and Albert Museum, London, and LACMA, Los Angeles']],
  note:'Drawn in the Ardabil spirit: indigo field, golden medallion.',
  spec:{fmt:'rug',med:'isfahan',ms:1.1,field:'shahabbasi',fs:12,border:'palmette',bw:12,guards:2,corners:'curvy',f:'#1f2d5c',b:'#7a1f24',a:'#efe6d2',m:'#d9a521',x:'#a3242b'}},
 {id:'zand',n:'Afghan invasion, Afsharid and Zand',fa:'افشاری و زند',when:'1722 to 1794',y:1722,
  s:'The fall of Isfahan in 1722 ended court patronage. Carpet weaving carried on in villages and among nomadic tribes, keeping bold, geometric and personal designs alive.',
  st:[['Design','Village and tribal geometry: hooked medallions, stars, animals'],['Colours','Natural dyes; madder reds, indigo, undyed wool'],['Makers','Tribes such as the Qashqai, Lur, Kurds and Afshar'],['Legacy','The tribal styles collectors prize today']],
  note:'Few dated pieces; the style is reconstructed from later tribal weaving.',
  spec:{fmt:'rug',med:'qashqai',field:'animals',fs:13,border:'starband',bw:13,guards:3,corners:'stepped',kilim:true,abrash:true,f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'}},
 {id:'qajar',n:'Qajar period',fa:'قاجار',when:'1789 to 1925',y:1789,
  s:'From about 1870 an export boom revived weaving. Tabriz merchants organised production, the Manchester firm Ziegler & Co. ran workshops in Sultanabad (Arak) from 1883 with large, soft designs for Western homes, and Kashan produced the fine Mohtasham rugs. Pictorial rugs appeared, and synthetic aniline dyes arrived.',
  st:[['Design','Vase and millefleur fields, Ziegler-style large palmettes, pictorial rugs'],['Colours','Softer reds, pinks and blues; some early synthetic dyes faded'],['Centres','Tabriz, Kashan, Sultanabad (Arak), Kerman, Mashhad'],['Market','Most antique Persian rugs for sale today are Qajar']],
  note:'',
  spec:{fmt:'rug',med:'kerman',ms:.9,field:'vase',fs:12,border:'garland',bw:12,guards:2,corners:'curvy',f:'#efe6d2',b:'#c86b6b',a:'#1f2d5c',m:'#c86b6b',x:'#7fa7c9'}},
 {id:'pahlavi',n:'Pahlavi period',fa:'پهلوی',when:'1925 to 1979',y:1925,
  s:'The state founded the Iran Carpet Company in 1935 to organise production and quality. Qom and Nain rose as new centres of very fine wool-and-silk rugs, and Isfahan workshops such as Seirafian became famous. The Carpet Museum of Iran opened in Tehran in 1978.',
  st:[['Design','Refined classical medallions and arabesques; precise drawing'],['Colours','Ivory and blue (Nain), clear reds, silk sheen (Qom)'],['Knots','Very fine; Nain and Isfahan often 300 to 700 KPSI'],['Centres','Nain, Qom, Isfahan, Kashan, Tabriz']],
  note:'',
  spec:{fmt:'rug',med:'nain',field:'eslimi',fs:11,border:'rosette',bw:11,guards:3,corners:'curvy',f:'#efe6d2',b:'#1f2d5c',a:'#7fa7c9',m:'#1f2d5c',x:'#b89466'}},
 {id:'contemporary',n:'Contemporary weaving',fa:'فرش معاصر',when:'1979 to today',y:1979,
  s:'Sanctions and competition from India, Pakistan and China cut exports at several points, but weaving has renewed itself: the Gabbeh revival from Fars brought simple, colourful, modern-looking rugs to the world, natural dyes returned, and designers experiment with abstract and minimalist rugs. In 2010 UNESCO listed the carpet weaving skills of Fars and Kashan as intangible heritage.',
  st:[['Design','Gabbeh and open fields, abstract and contemporary designs alongside classics'],['Colours','Bold natural-dye colours, undyed wool, modern pastels'],['Makers','Qashqai and Lur weavers, city studios, designer workshops'],['Recognition','UNESCO intangible heritage (2010)']],
  note:'',
  spec:{fmt:'rug',med:'none',field:'gabbeh',fs:14,border:'running',bw:7,guards:1,corners:'',kilim:true,abrash:true,f:'#c9692c',b:'#5a3b2a',a:'#efe6d2',m:'#d9a521',x:'#2f6b6b'}}
];
P.forEach(p=>p.img=null);
const img=p=>p.img||(p.img=svgURL(D.rugSpec(p.spec,7)));
const pid=id=>P.findIndex(p=>p.id===id);
let cur=0;
host.innerHTML=`
<div class="tl-rail" id="tlRail" role="tablist" aria-label="Periods">${P.map((p,i)=>`<button role="tab" data-i="${i}" aria-label="${esc(p.n)}"><span class="tl-dot"></span><b>${esc(p.n.split(' and the')[0].split(',')[0])}</b><small>${esc(p.when)}</small></button>`).join('')}<div class="tl-prog" id="tlProg"></div></div>
<div class="tl-stage">
 <button class="tl-nav prev" id="tlPrev" aria-label="Earlier period">‹</button>
 <div class="tl-track" id="tlTrack">${P.map((p,i)=>`<article class="tl-card" data-i="${i}" style="--c1:${p.spec.f};--c2:${p.spec.b};--c3:${p.spec.m}">
  <div class="tl-pic"><img loading="${i<2?'eager':'lazy'}" src="${img(p)}" alt="Drawing in the style of the ${esc(p.n)}"></div>
  <div class="tl-txt"><p class="tl-when">${esc(p.when)}</p><h3>${esc(p.n)} <span class="fa">${esc(p.fa)}</span></h3><p>${esc(p.s)}</p>
   <dl>${p.st.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${p.note?`<p class="note">${esc(p.note)}</p>`:''}
   <button class="btn sm" data-cmpset="${p.id}">Compare this period</button></div></article>`).join('')}</div>
 <button class="tl-nav next" id="tlNext" aria-label="Later period">›</button>
</div>
<div class="tl-evo" aria-label="Style evolution">${P.map((p,i)=>`<button data-i="${i}" title="${esc(p.n)}"><img loading="lazy" src="${img(p)}" alt=""><small>${esc(p.when.replace('About ','c. '))}</small></button>`).join('<i class="tl-arrow">→</i>')}</div>
<h3 class="pl-h">Compare two rugs</h3>
<p class="note">Drag the handle across to wipe from one rug to the other. Pick any period or any place.</p>
<div class="tl-cmpsel"><select id="tlA" aria-label="Left rug"></select><span>vs</span><select id="tlB" aria-label="Right rug"></select><button class="btn sm" id="tlSwap" title="Swap">⇄</button></div>
<div class="tl-cmp" id="tlCmp"><div class="tl-cl tl-a"><img id="tlImgA" alt=""></div><div class="tl-cl tl-b" id="tlClipB"><img id="tlImgB" alt=""></div>
 <div class="tl-handle" id="tlHandle" role="slider" tabindex="0" aria-label="Comparison position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span>‹ ›</span></div>
 <div class="tl-lab a" id="tlLabA"></div><div class="tl-lab b" id="tlLabB"></div></div>
<div class="tl-diff" id="tlDiff"></div>`;
const $=id=>document.getElementById(id);
const track=$('tlTrack');
// ---- swipe track ----
const go=(i,smooth=true)=>{i=Math.max(0,Math.min(P.length-1,i));const c=track.children[i];track.scrollTo({left:c.offsetLeft-track.offsetLeft,behavior:smooth&&!RM.matches?'smooth':'auto'})};
const mark=i=>{cur=i;host.querySelectorAll('#tlRail [data-i]').forEach(b=>{b.setAttribute('aria-selected',+b.dataset.i===i);b.classList.toggle('past',+b.dataset.i<i)});$('tlProg').style.width=(i/(P.length-1)*100)+'%';
 host.querySelectorAll('.tl-evo [data-i]').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));const p=P[i];host.style.setProperty('--tl1',p.spec.f);host.style.setProperty('--tl2',p.spec.b);$('tlPrev').disabled=i===0;$('tlNext').disabled=i===P.length-1};
let st=0;track.addEventListener('scroll',()=>{cancelAnimationFrame(st);st=requestAnimationFrame(()=>{const w=track.clientWidth;const i=Math.round(track.scrollLeft/w);if(i!==cur)mark(i);
 [...track.children].forEach((c,j)=>{const d=(c.offsetLeft-track.offsetLeft-track.scrollLeft)/w;const k=Math.max(-1,Math.min(1,d));c.style.setProperty('--d',k.toFixed(3))})})},{passive:true});
$('tlPrev').onclick=()=>go(cur-1);$('tlNext').onclick=()=>go(cur+1);
host.addEventListener('click',e=>{const b=e.target.closest('#tlRail [data-i],.tl-evo [data-i]');if(b)go(+b.dataset.i);const c=e.target.closest('[data-cmpset]');if(c){const a=$('tlA');const cv='p:'+c.dataset.cmpset;if($('tlB').value===cv){$('tlB').value=a.value}a.value=cv;cmpRender();$('tlCmp').scrollIntoView({behavior:RM.matches?'auto':'smooth',block:'center'})}});
track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}});track.tabIndex=0;
// mouse drag to swipe on desktop
(()=>{let x0=null,s0=0,moved=0,i0=0;track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;x0=e.clientX;s0=track.scrollLeft;moved=0;i0=cur;track.classList.add('drag')});
 addEventListener('pointermove',e=>{if(x0===null)return;moved=e.clientX-x0;track.scrollLeft=s0-moved});
 addEventListener('pointerup',()=>{if(x0===null)return;x0=null;track.classList.remove('drag');const w=track.clientWidth;go(Math.abs(moved)>w*.12?i0+(moved<0?1:-1):i0)})})();
// ---- compare slider ----
const opts=`<optgroup label="Periods">${P.map(p=>`<option value="p:${p.id}">${esc(p.n.split(' and the')[0])} (${esc(p.when)})</option>`).join('')}</optgroup><optgroup label="Places">${R.filter(r=>r.x).map(r=>`<option value="r:${r.id}">${esc(r.n)}</option>`).join('')}</optgroup>`;
$('tlA').innerHTML=opts;$('tlB').innerHTML=opts;$('tlA').value='p:safavid';$('tlB').value='p:qajar';
const info=v=>{const[t,id]=v.split(':');if(t==='p'){const p=P[pid(id)];return{name:p.n.split(' and the')[0],src:img(p),sub:p.when,spec:p.spec,rows:p.st}}const r=byId[id];return{name:r.n,src:rugURL(r),sub:r.t?({city:'City workshop',village:'Village',tribal:'Tribal'})[r.t]:'',spec:(D.SPEC||{})[id]||{},rows:[['Knot',r.k],['Density',(r.d||'')+' KPSI'],['Colours',r.p],['Design',r.g]]}};
const NAMES={med:'Medallion',field:'Field',border:'Border',fmt:'Shape'};const LBL={shahabbasi:'Shah Abbasi',botehrows:'boteh rows',botehbig:'large boteh',hooklattice:'hooked lattice',kheshti:'panels (kheshti)',none:'none',open:'plain',isfahan:'Isfahan',kerman:'Kerman',nain:'Nain',qashqai:'Qashqai',heriz:'Heriz',mashhad:'Mashhad',hamadan:'Hamadan',senneh:'Senneh',bijar:'Bijar',lori:'Lori',karaja:'Karaja',sarab:'Sarab',kelardasht:'Kelardasht',shahsavan:'Shahsavan',mazlaghan:'Mazlaghan',caucasian:'Caucasian',joshaghan:'Joshaghan',garus:'Garus',kepse:'Kepse',jajim:'jajim stripes',starband:'star band',running:'running dog'};const lb=v=>LBL[v]||v;
const cmpRender=()=>{const a=info($('tlA').value),b=info($('tlB').value);$('tlImgA').src=a.src;$('tlImgB').src=b.src;$('tlImgA').alt=a.name;$('tlImgB').alt=b.name;$('tlLabA').textContent=a.name;$('tlLabB').textContent=b.name;
 const diffs=Object.keys(NAMES).map(k=>[NAMES[k],a.spec[k]||'—',b.spec[k]||'—']).filter(([,x,y])=>x!==y);
 const sw=s=>['f','b','m','a'].filter(k=>s[k]).map(k=>`<i style="background:${s[k]}"></i>`).join('');
 $('tlDiff').innerHTML=`<div class="tl-dcol"><h4>${esc(a.name)}</h4><p class="note">${esc(a.sub)}</p><div class="tl-sw">${sw(a.spec)}</div><dl>${a.rows.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v||'')}</dd>`).join('')}</dl></div>
  <div class="tl-dmid">${diffs.length?`<h4>What changes</h4><ul>${diffs.map(([n,x,y])=>`<li><b>${n}:</b> ${esc(lb(x))} → ${esc(lb(y))}</li>`).join('')}</ul>`:''}</div>
  <div class="tl-dcol"><h4>${esc(b.name)}</h4><p class="note">${esc(b.sub)}</p><div class="tl-sw">${sw(b.spec)}</div><dl>${b.rows.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v||'')}</dd>`).join('')}</dl></div>`};
$('tlA').onchange=cmpRender;$('tlB').onchange=cmpRender;$('tlSwap').onclick=()=>{const t=$('tlA').value;$('tlA').value=$('tlB').value;$('tlB').value=t;cmpRender()};
let pos=50;const setPos=v=>{pos=Math.max(0,Math.min(100,v));$('tlClipB').style.clipPath=`inset(0 0 0 ${pos}%)`;$('tlHandle').style.left=pos+'%';$('tlHandle').setAttribute('aria-valuenow',Math.round(pos))};
(()=>{const box=$('tlCmp');let drag=false;const at=e=>{const b=box.getBoundingClientRect();setPos((e.clientX-b.left)/b.width*100)};
 box.addEventListener('pointerdown',e=>{drag=true;box.setPointerCapture(e.pointerId);at(e)});box.addEventListener('pointermove',e=>{if(drag)at(e)});box.addEventListener('pointerup',()=>drag=false);box.addEventListener('pointercancel',()=>drag=false);
 $('tlHandle').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){setPos(pos-5);e.preventDefault()}else if(e.key==='ArrowRight'){setPos(pos+5);e.preventDefault()}else if(e.key==='Home')setPos(0);else if(e.key==='End')setPos(100)})})();
let inited=false;window.__farshTimeline=()=>{if(inited)return;inited=true;mark(0);cmpRender();setPos(50);
 if(!RM.matches){const t0=performance.now();const hint=t=>{const k=(t-t0)/1400;if(k>1){setPos(50);return}setPos(50+Math.sin(k*Math.PI*2)*18);requestAnimationFrame(hint)};setTimeout(()=>requestAnimationFrame(hint),700)}};
})();
