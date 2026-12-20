// Farsh drawings: rug illustrations, knot diagrams, back-of-rug views, anatomy and motif icons. All return SVG strings.
(function(){
const rnd=seed=>{let s=seed%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647};
const hash=str=>[...String(str)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,17);
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=f<0?0:255,p=Math.abs(f);r=Math.round((t-r)*p+r);g=Math.round((t-g)*p+g);b=Math.round((t-b)*p+b);return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)};
const scallop=(cx,cy,r,sy,n)=>{let d='';for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,x=cx+Math.sin(t)*r,y=cy-Math.cos(t)*r*sy;if(!i){d+=`M${x.toFixed(1)},${y.toFixed(1)}`;continue}const u=(i-.5)/n*Math.PI*2;d+=` Q${(cx+Math.sin(u)*r*1.22).toFixed(1)},${(cy-Math.cos(u)*r*1.22*sy).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`}return d+'Z'};
const pts=a=>a.map(p=>p.map(v=>+v.toFixed(1)).join(',')).join(' ');

// ---------- motif shapes, drawn in a 64x64 box. a, b = main colours; c = light accent (ivory), d = small accent (gold)
const BOT='M30,58 C12,56 8,34 20,22 C28,14 38,12 38,3 C52,12 56,32 50,44 C45,54 38,58 30,58Z';
const BOTSEG=[[30,58],[[12,56,8,34,20,22],[28,14,38,12,38,3],[52,12,56,32,50,44],[45,54,38,58,30,58]]];
const sc=(k,cx,cy)=>`transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})"`;
const IV='#f3ead6',GD='#d9a521';
// points and outward normals along a chain of cubic curves
const bezPts=(start,segs,n)=>{const out=[];let[x0,y0]=start;for(const[a,b,c,d,e,f]of segs){for(let i=0;i<n;i++){const t=i/n,u=1-t;const x=u*u*u*x0+3*u*u*t*a+3*u*t*t*c+t*t*t*e,y=u*u*u*y0+3*u*u*t*b+3*u*t*t*d+t*t*t*f;const dx=3*u*u*(a-x0)+6*u*t*(c-a)+3*t*t*(e-c),dy=3*u*u*(b-y0)+6*u*t*(d-b)+3*t*t*(f-d),L=Math.hypot(dx,dy)||1;out.push([x,y,dy/L,-dx/L])}x0=e;y0=f}return out};
// layered rosette: pointed petals with light midribs, a ring of round petals, a pearl ring and a centre
const rosette=(x,y,r,a,b,c,d)=>`<g transform="translate(${f1(x)} ${f1(y)})"><path d="${petals(r,r*.4,8,0)}" fill="${a}"/><path d="${petals(r*.86,r*.13,8,0)}" fill="${c}" stroke="none"/><path d="${petals(r*.62,r*.34,8,.5)}" fill="${b}"/><circle r="${f1(r*.36)}" fill="${c}"/>${[...Array(8)].map((_,i)=>{const t=i/8*Math.PI*2;return `<circle cx="${f1(Math.cos(t)*r*.25)}" cy="${f1(Math.sin(t)*r*.25)}" r="${f1(r*.055)}" fill="${a}" stroke="none"/>`}).join('')}<circle r="${f1(r*.14)}" fill="${d}"/></g>`;
// lobed palmette outline: lobes along an arc from angle a0 to a1 (degrees, 0 = up), narrowing to a base
const lobes=(cx,cy,R,N,bul,a0,a1,bw,by)=>{const P=(t,k=1)=>{const r=t*Math.PI/180;return[cx+Math.sin(r)*R*k,cy-Math.cos(r)*R*k]};let d=`M${f1(cx-bw)},${by} L${P(a0).map(f1)}`;const cusp=[];for(let i=0;i<N;i++){const t0=a0+(a1-a0)*i/N,t1=a0+(a1-a0)*(i+1)/N;const q=P((t0+t1)/2,bul),e=P(t1);d+=` Q${f1(q[0])},${f1(q[1])} ${f1(e[0])},${f1(e[1])}`;if(i<N-1)cusp.push([e[0],e[1],t1])}return{d:d+` L${f1(cx+bw)},${by}Z`,cusp}};
const palmette=(a,b,c,d)=>{const O=lobes(32,38,23,9,1.2,-128,128,5,58),Bd=lobes(32,38,20.2,9,1.17,-124,124,4.4,56.5),In=lobes(32,39.5,17,7,1.22,-116,116,3.8,55);
 const sep='M31,57 C21,60 10,56 6,47 C10,49 14,49 16,46 C13,42 15,37 20,37 C20,44 24,50 31,52Z';
 return `<path d="${sep}" fill="${b}"/><path d="${sep}" transform="translate(64 0) scale(-1 1)" fill="${b}"/><path d="M9,48 C13,51 18,51 22,49" transform="" fill="none" stroke="${c}" stroke-width=".8"/><path d="M9,48 C13,51 18,51 22,49" transform="translate(64 0) scale(-1 1)" fill="none" stroke="${c}" stroke-width=".8"/>`
 +O.cusp.map(([x,y,t])=>`<path transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(t)})" d="M-1.3,0.6 L0,-3.4 L1.3,0.6Z" fill="${a}"/>`).join('')
 +`<path d="${O.d}" fill="${a}"/><path d="${Bd.d}" fill="${c}"/><path d="${In.d}" fill="${b}"/>`
 +[-72,-54,-36,-18,0,18,36,54,72].map((t,i)=>{const L=[16,20,23,25,27,25,23,20,16][i];return `<g transform="translate(32 53) rotate(${t})"><path d="M0,0 C-4,-${f1(L*.3)} -3.6,-${f1(L*.75)} 0,-${L} C3.6,-${f1(L*.75)} 4,-${f1(L*.3)} 0,0Z" fill="${i%2?c:a}"/><path d="M0,-2 L0,-${L-3}" stroke="${i%2?a:c}" stroke-width=".7"/><circle cy="-${L-2.5}" r=".9" fill="${d}" stroke="none"/></g>`}).join('')
 +`<path d="M22,55 C22,46 42,46 42,55Z" fill="${c}"/><path d="M25.5,55 C25.5,49.5 38.5,49.5 38.5,55Z" fill="${a}"/>${[27.5,32,36.5].map(x=>`<circle cx="${x}" cy="53" r="1" fill="${d}" stroke="none"/>`).join('')}`
 +bud(32,16.5,6.5,0,b,d)+`<rect x="22" y="57" width="20" height="3.4" rx="1.4" fill="${b}"/><path d="M24,58.7 L40,58.7" stroke="${c}" stroke-width=".7" stroke-dasharray="1.2 1"/>`};
const M={
herati:(a,b,c=IV,d=GD)=>`${[0,90,180,270].map(r=>`<g transform="rotate(${r} 32 32)"><path d="M7,27 C8,13 18,6 31,6 C25,10 21,13 17,17 C13,21 10,24 7,27Z" fill="${a}"/>${[9.5,13.5,18,23].map((x,i)=>`<path d="M${x},${[22.5,16.5,12,8.6][i]} l-1.6,-1.8" stroke="${a}" stroke-width="1.2"/>`).join('')}<path d="M10,23 C14,15 20,11 27,8" stroke="${c}" stroke-width=".9" fill="none"/>${flower(8,8,3.4,c,a,6)}${bud(32,12.5,5.5,0,b,d)}</g>`).join('')}<polygon points="32,13 51,32 32,51 13,32" fill="none" stroke="${a}" stroke-width="2.4"/><polygon points="32,15.6 48.4,32 32,48.4 15.6,32" fill="none" stroke="${c}" stroke-width=".7"/>${[0,90,180,270].map(r=>`<g transform="rotate(${r} 32 32)">${leaf(32,22,7,-125,b,c)}${leaf(32,22,7,-55,b,c)}</g>`).join('')}${rosette(32,32,9.5,b,a,c,d)}`,
boteh:(a,b,c=IV,d=GD)=>{const P=bezPts(...BOTSEG,14);let o=P.map(([x,y,nx,ny],i)=>`<circle cx="${f1(x+nx*1.1)}" cy="${f1(y+ny*1.1)}" r="1.5" fill="${i%2?a:b}"/>`).join('');
 o+=`<path d="${BOT}" fill="${a}"/><path d="${BOT}" ${sc(.89,31,36)} fill="${c}"/>`;o+=P.filter((_,i)=>i%2).map(([x,y])=>`<circle cx="${f1(31+(x-31)*.835)}" cy="${f1(36+(y-36)*.835)}" r=".75" fill="${a}" stroke="none"/>`).join('');
 o+=`<path d="${BOT}" ${sc(.78,31,37)} fill="${b}"/><path d="M38,3 C42,-1 48,1 47,6 C46,9 42,9 42,6" fill="none" stroke="${a}" stroke-width="2.2" stroke-linecap="round"/>`;
 o+=`<path d="M29,53 C24,44 28,33 35,26 C39,22 41,17 40,11" fill="none" stroke="${c}" stroke-width="1.3"/>`+leaf(33,28,6,-150,a,c)+leaf(37,22,5,-20,a,c)+leaf(27,47,6,-160,a,c)+leaf(30,46,5.5,-20,a,c)+bud(40,12,4,10,c,d)+flower(43,32,3,c,a,6)+flower(22,37,2.6,c,a,5);
 return o+rosette(32,41,8.5,a,b,c,d)},
mina:(a,b,c=IV,d=GD)=>`<path d="M6,6 C20,10 24,20 32,32 C40,44 44,54 58,58 M58,6 C44,10 40,20 32,32 C24,44 20,54 6,58 M32,6 C26,14 26,22 32,32 C38,42 38,50 32,58 M6,32 C14,26 22,26 32,32 C42,38 50,38 58,32" stroke="${a}" stroke-width="1.5" fill="none"/>${[[16,13,-40],[48,13,40],[16,51,-140],[48,51,140],[13,22,-100],[51,42,80]].map(([x,y,r])=>leaf(x,y,6,r,b,c)).join('')}${[[7,7],[57,7],[7,57],[57,57]].map(([x,y])=>rosette(x,y,7,a,b,c,d)).join('')}${[[32,7],[32,57],[7,32],[57,32]].map(([x,y])=>flower(x,y,4,b,c,4)).join('')}${rosette(32,32,11,b,a,c,d)}`,
shahabbasi:(a,b,c=IV,d=GD)=>palmette(a,b,c,d),
harshang:(a,b,c=IV,d=GD)=>`<polygon points="32,12 46,24 46,40 32,52 18,40 18,24" fill="${a}"/><polygon points="32,16 42,25 42,39 32,48 22,39 22,25" fill="none" stroke="${c}" stroke-width=".9"/><polygon points="32,20 40,27 40,37 32,44 24,37 24,27" fill="${b}"/><polygon points="32,25 37,32 32,39 27,32" fill="${c}"/><polygon points="32,28.5 34.5,32 32,35.5 29.5,32" fill="${d}"/>${[[1,1],[-1,1],[1,-1],[-1,-1]].map(([sx,sy])=>`<path d="M${32+12*sx},${32+6*sy} L${32+22*sx},${32+12*sy} L${32+24*sx},${32+24*sy} L${32+14*sx},${32+27*sy} L${32+14*sx},${32+20*sy}" fill="none" stroke="${a}" stroke-width="3.8" stroke-linejoin="round"/><path d="M${32+13*sx},${32+7*sy} L${32+21.5*sx},${32+12.5*sy} L${32+23*sx},${32+23*sy}" fill="none" stroke="${c}" stroke-width=".8"/><circle cx="${32+24*sx}" cy="${32+24*sy}" r="2.6" fill="${b}"/>`).join('')}`,
henna:(a,b,c=IV,d=GD)=>`<path d="M32,62 C30,48 34,30 32,10" stroke="${a}" stroke-width="2.2" fill="none"/>${[18,30,42].map((y,i)=>{const s=i%2?-1:1;return `<path d="M32,${y+10} C${32+s*8},${y+8} ${32+s*14},${y+2} ${32+s*15},${y-4}" fill="none" stroke="${a}" stroke-width="1.6"/>${rosette(32+s*15,y-4,5,b,a,c,d)}${leaf(32,y+12,9,s>0?200:-20,a,c)}${leaf(32,y+10,6,s>0?-30:210,b,c)}`}).join('')}${rosette(32,9,6,b,a,c,d)}`,
eslimi:(a,b,c=IV,d=GD)=>{const v='M6,58 C2,38 20,30 30,36 C38,41 34,52 26,50 C20,48 22,40 28,42 M58,6 C62,26 44,34 34,28 C26,23 30,12 38,14 C44,16 42,24 36,22';const sp=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,0 C3,-7 11,-10 17,-6 C12,-5 9,-3 8,0 C11,2 15,5 16,10 C10,10 3,6 0,0Z" fill="${b}"/><path d="M2,0 C5,-4 9,-6 13,-5 M2,1 C6,3 10,5 13,8" stroke="${c}" stroke-width=".7" fill="none"/></g>`;
 return `<path d="${v}" fill="none" stroke="${a}" stroke-width="3.4" stroke-linecap="round"/><path d="${v}" fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round"/>${sp(28,42,200)}${sp(36,22,20)}${sp(10,40,-70)}${sp(54,24,110)}${leaf(18,52,9,-30,a,c)}${leaf(46,12,9,150,a,c)}${bud(14,30,5,-20,a,d)}${bud(50,34,5,160,a,d)}${rosette(32,32,6.5,a,b,c,d)}`},
cloud:(a,b,c=IV,d=GD)=>{const p='M6,40 C10,24 24,30 28,36 C32,42 42,44 46,34 C50,24 40,18 34,24 C40,12 58,16 58,30 C58,46 40,54 28,46 C20,40 14,48 18,54 C8,54 4,48 6,40Z';return `<path d="${p}" fill="${a}"/><path d="${p}" ${sc(.8,32,36)} fill="${b}"/><path d="${p}" ${sc(.62,32,36)} fill="none" stroke="${c}" stroke-width="2.4"/><path d="M14,42 C18,36 24,40 26,44 M50,28 C48,24 44,24 42,28" fill="none" stroke="${d}" stroke-width="1.4"/><circle cx="32" cy="38" r="2" fill="${d}"/>`},
garus:(a,b,c=IV,d=GD)=>`<polygon points="32,21 43,32 32,43 21,32" fill="${b}"/><polygon points="32,25 39,32 32,39 25,32" fill="${c}"/><polygon points="32,28.5 35.5,32 32,35.5 28.5,32" fill="${a}"/>${[0,90,180,270].map(r=>`<g transform="rotate(${r} 32 32)"><path d="M32,24 C22,16 25,3 36,4 C47,6 45,17 38,18 C42,10 34,8 32,14 C30,18 32,22 32,24Z" fill="${a}"/><path d="M33,20 C28,14 30,7 36,7 C42,8 42,13 39,15" fill="none" stroke="${c}" stroke-width=".9"/><circle cx="38" cy="17.5" r="1.2" fill="${d}"/></g>`).join('')}`,
murgh:(a,b,c=IV,d=GD)=>`<path d="M14,32 C14,24 22,20 34,22 C38,22 40,18 42,14 C44,10 50,10 52,14 L58,16 L52,18 C50,24 48,30 46,34 C42,42 30,44 22,42 C16,40 14,36 14,32Z" fill="${a}"/><path d="M14,32 C8,28 4,20 4,14 C8,18 12,22 18,26Z" fill="${b}"/><path d="M8,22 L13,26 M6,18 L12,24" stroke="${c}" stroke-width=".8"/><path d="M22,30 C28,25 37,25 41,30 C37,36 28,38 22,34Z" fill="${b}"/><path d="M25,31 C29,29 34,29 37,31 M26,34 C29,33 33,33 35,34" stroke="${c}" stroke-width=".8" fill="none"/><circle cx="48" cy="15" r="1.6" fill="${c}"/><circle cx="48" cy="15" r=".7" fill="#120c0a"/><path d="M52,14 L58,16 L52,18Z" fill="${d}"/><path d="M28,42 L26,54 L22,56 M36,41 L38,54 L42,56" stroke="${a}" stroke-width="2.4" fill="none"/>`,
gul:(a,b,c=IV,d=GD)=>`<polygon points="22,6 42,6 58,22 58,42 42,58 22,58 6,42 6,22" fill="${a}"/><polygon points="23,9 41,9 55,23 55,41 41,55 23,55 9,41 9,23" fill="none" stroke="${c}" stroke-width="1"/><path d="M32,9 L32,55 M9,32 L55,32" stroke="${b}" stroke-width="2"/>${[[20,20,b],[44,20,c],[20,44,c],[44,44,b]].map(([x,y,f])=>`<polygon points="${x},${y-5} ${x+5},${y} ${x},${y+5} ${x-5},${y}" fill="${f}"/><circle cx="${x}" cy="${y}" r="1.2" fill="${a}"/>`).join('')}<polygon points="32,19 45,32 32,45 19,32" fill="${b}"/><polygon points="32,23 41,32 32,41 23,32" fill="${c}"/><polygon points="32,27 37,32 32,37 27,32" fill="${a}"/><circle cx="32" cy="32" r="1.6" fill="${d}"/>`,
hooked:(a,b,c=IV,d=GD)=>`<polygon points="32,6 58,32 32,58 6,32" fill="${a}"/><polygon points="32,11 53,32 32,53 11,32" fill="none" stroke="${c}" stroke-width=".9"/><polygon points="32,18 46,32 32,46 18,32" fill="${b}"/><polygon points="32,24 40,32 32,40 24,32" fill="${c}"/><polygon points="32,28 36,32 32,36 28,32" fill="${d}"/>${[[19,19],[45,19],[19,45],[45,45]].map(([x,y])=>`<path d="M${x},${y} l${x<32?-8:8},0 l0,${y<32?6:-6}" fill="none" stroke="${a}" stroke-width="3"/>`).join('')}`,
cypress:(a,b,c=IV,d=GD)=>`<path d="M32,3 C43,17 45,40 37,52 L27,52 C19,40 21,17 32,3Z" fill="${a}"/><path d="M32,8 C40,20 41,38 35,49 L29,49 C23,38 24,20 32,8Z" fill="none" stroke="${c}" stroke-width=".8"/><path d="M32,12 L32,48 ${[16,22,28,34,40,46].map(y=>`M32,${y} L${38-(y<30?(y-10)/4:5)},${y-4} M32,${y} L${26+(y<30?(y-10)/4:5)},${y-4}`).join(' ')}" stroke="${b}" stroke-width="1.1" fill="none"/><rect x="29.5" y="52" width="5" height="9" fill="${b}"/><circle cx="32" cy="5" r="1.6" fill="${d}"/>`,
tree:(a,b,c=IV,d=GD)=>`<path d="M30,62 C30,46 31,26 32,6 C33,26 34,46 34,62Z" fill="${b}"/>${[14,24,34,44].map((y,i)=>`<path d="M32,${y+8} C${24-i},${y+6} ${17-i},${y+1} ${13-i},${y-5} M32,${y+8} C${40+i},${y+6} ${47+i},${y+1} ${51+i},${y-5}" fill="none" stroke="${b}" stroke-width="1.6"/>${leaf(32,y+8,8,200,b,c)}${leaf(32,y+8,8,-20,b,c)}${leaf(22-i,y+4,5,-120,a,c)}${leaf(42+i,y+4,5,-60,a,c)}${rosette(13-i,y-5,4.2,a,b,c,d)}${rosette(51+i,y-5,4.2,a,b,c,d)}`).join('')}${rosette(32,7,6,a,b,c,d)}`,
vase:(a,b,c=IV,d=GD)=>`<path d="M32,34 C32,24 32,16 32,10 M32,28 C24,26 18,20 15,12 M32,28 C40,26 46,20 49,12 M32,22 C26,18 24,14 24,8 M32,22 C38,18 40,14 40,8" stroke="${b}" stroke-width="1.6" fill="none"/>${leaf(32,30,9,200,b,c)}${leaf(32,30,9,-20,b,c)}${leaf(32,20,6,215,b,c)}${leaf(32,20,6,-35,b,c)}${rosette(32,9,6,a,b,c,d)}${rosette(15,12,4.4,b,a,c,d)}${rosette(49,12,4.4,b,a,c,d)}${bud(24,9,3.6,-15,a,d)}${bud(40,9,3.6,15,a,d)}<path d="M23,61 L41,61 L38,53 C47,48 47,38 39,34 L41,30 L23,30 L25,34 C17,38 17,48 26,53Z" fill="${a}"/><path d="M23,40 C15,37 15,47 22,48 M41,40 C49,37 49,47 42,48" fill="none" stroke="${a}" stroke-width="2"/><path d="M20.5,41 L43.5,41 M21,46.5 L43,46.5" stroke="${c}" stroke-width="1.2"/>${[24,28,32,36,40].map(x=>`<polygon points="${x},42.3 ${x+1.6},43.8 ${x},45.3 ${x-1.6},43.8" fill="${d}" stroke="none"/>`).join('')}<path d="M25,31.5 L39,31.5" stroke="${c}" stroke-width="1"/><path d="M26,58 L38,58" stroke="${c}" stroke-width=".9"/>`,
animal:(a,b,c=IV,d=GD)=>`<path d="M10,30 C14,26 30,27 44,29 L48,21 C50,18 54,18 56,20 L58,24 L53,26 L50,33 C49,37 47,40 46,44 L42,44 L42,37 C34,38 26,38 19,37 L17,44 L13,44 L13,36 C10,35 9,33 10,30Z" fill="${a}"/><path d="M50,21 L51,13 L54,20 M53,20 L56,14 L56,21" fill="${a}" stroke="${a}" stroke-width="1"/><path d="M10,30 C6,28 4,24 6,22 C8,26 10,27 12,28Z" fill="${b}"/>${[[20,32],[27,31.5],[34,32],[40,32]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="${c}"/><circle cx="${x}" cy="${y}" r=".7" fill="${b}" stroke="none"/>`).join('')}<circle cx="53.5" cy="22" r=".9" fill="${d}"/>`,
star:(a,b,c=IV,d=GD)=>`<polygon points="32,4 38,22 58,22 42,34 48,54 32,42 16,54 22,34 6,22 26,22" fill="${a}"/><polygon points="32,15 35,25 45,25 37,31 40,41 32,35 24,41 27,31 19,25 29,25" fill="${b}"/><polygon points="32,21 34,27 38,29 34,31 32,36 30,31 26,29 30,27" fill="${c}"/><circle cx="32" cy="29" r="1.6" fill="${d}"/>`
};
// inside rugSpec, repeated motifs and rosettes are drawn once in <defs> and placed with <use>
let DEF=null,INM=0,DU=0;
const defId=(key,make)=>{let id=DEF.get(key);if(!id){id=`d${DU}_${DEF.size}`;INM++;const body=make();INM--;DEF.set(key,id);DEF.body+=`<g id="${id}">${body}</g>`}return id};
const motif=(name,a,b,x,y,s,extra='')=>{const T=`transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s/64*1000)/1000})" stroke-width="${Math.min(3,.34*64/s).toFixed(2)}" ${extra}`;if(DEF&&!INM)return `<use href="#${defId('m'+name+a+b,()=>(M[name]||M.star)(a,b))}" ${T}/>`;return `<g ${T}>${(M[name]||M.star)(a,b)}</g>`};

// ---------- rug illustration, driven by a per-place design spec
// spec: fmt rug|dozar|runner|square|kellegi; med medallion type; field pattern; fs field scale; border type; bw border width;
// guards; corners curvy|stepped; kilim (striped ends); abrash; frame (camel outer field); colours f field, b border, a accent, m medallion, x extra
const FMT={rug:180,dozar:168,runner:340,square:140,kellegi:250};
const SPEC={
tabriz:{med:'round',field:'herati',fs:9,border:'palmette',corners:'curvy',f:'#efe6d2',b:'#7a1f24',a:'#c9a34a',m:'#7a1f24',x:'#4f7a5a'},
heriz:{med:'heriz',field:'stars',border:'crab',corners:'stepped',bw:15,f:'#b2472f',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#7fa7c9'},
ahar:{med:'round',field:'spray',fs:18,border:'crab',corners:'stepped',f:'#9b2c2c',b:'#1f2d5c',a:'#efe6d2',m:'#efe6d2',x:'#6f8f6a'},
gorevan:{med:'heriz',ms:1.2,field:'stars',border:'crab',corners:'stepped',bw:16,f:'#c0392b',b:'#14213f',a:'#f2e9d8',m:'#14213f',x:'#d9a521'},
mehriban:{fmt:'dozar',med:'heriz',ms:.8,field:'stars',border:'starband',corners:'stepped',f:'#c4232f',b:'#1f2d5c',a:'#efe6d2',m:'#efe6d2',x:'#2d6a8a'},
bakhshayesh:{med:'none',field:'botehbig',border:'crab',bw:15,abrash:1,f:'#c9a46c',b:'#7a3b2a',a:'#efe6d2',m:'#7a3b2a',x:'#6d8fb8'},
karaja:{fmt:'runner',med:'karaja',field:'stars',border:'running',bw:13,f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
sarab:{fmt:'runner',med:'sarab',field:'none',border:'reciprocal',kilim:1,f:'#c9a46c',b:'#7a3b2a',a:'#efe6d2',m:'#1f2d5c',x:'#a3242b'},
ardabil:{med:'caucasian',field:'stars',border:'starband',f:'#b8282e',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
meshkin:{med:'caucasian',field:'stars',border:'zigzag',f:'#1f2d5c',b:'#c0392b',a:'#efe6d2',m:'#c0392b',x:'#d9a521'},
shahsavan:{fmt:'square',med:'shahsavan',field:'stars',border:'starband',kilim:1,f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#c9a46c',x:'#2d6a8a'},
zanjan:{med:'hamadan',field:'herati',fs:9,frame:1,border:'starband',f:'#a3242b',b:'#1f2d5c',a:'#c9a46c',m:'#1f2d5c',x:'#efe6d2'},
goltugh:{med:'none',field:'herati',fs:10,border:'rosette',bw:14,f:'#1f2d5c',b:'#a3242b',a:'#efe6d2',m:'#a3242b',x:'#d9a521'},
bijar:{med:'bijar',field:'herati',fs:9,border:'turtle',corners:'stepped',bw:14,f:'#1f2d5c',b:'#a3242b',a:'#c9a46c',m:'#a3242b',x:'#7fa7c9'},
senneh:{med:'senneh',field:'herati',fs:6,border:'rosette',bw:10,guards:3,corners:'stepped',f:'#2d4c7c',b:'#efe6d2',a:'#9b2c2c',m:'#9b2c2c',x:'#efe6d2'},
kurdish:{fmt:'square',med:'none',field:'hooklattice',border:'starband',kilim:1,f:'#7a4a2a',b:'#b8282e',a:'#d9a521',m:'#b8282e',x:'#1f2d5c'},
kolyai:{fmt:'runner',med:'lori',field:'stars',border:'running',f:'#1f2d5c',b:'#a3242b',a:'#d9a521',m:'#a3242b',x:'#efe6d2'},
sonqor:{med:'none',field:'botehrows',fs:11,border:'turtle',f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
kermanshah:{med:'bijar',field:'hooklattice',border:'starband',f:'#d9a521',b:'#7a4a2a',a:'#b8282e',m:'#b8282e',x:'#1f2d5c'},
kelardasht:{med:'kelardasht',field:'stars',border:'starband',bw:15,f:'#8e1f2f',b:'#1f2d5c',a:'#d9a521',m:'#1f2d5c',x:'#efe6d2'},
hamadan:{med:'hamadan',field:'stars',frame:1,border:'running',bw:15,f:'#a3242b',b:'#c9a46c',a:'#1f2d5c',m:'#1f2d5c',x:'#efe6d2'},
hosseinabad:{med:'none',field:'herati',fs:16,border:'rosette',bw:15,f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
mazlaghan:{fmt:'dozar',med:'mazlaghan',field:'stars',border:'starband',f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#efe6d2'},
bibikabad:{med:'diamond',ms:.7,field:'herati',fs:12,border:'boteh',f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#5f7f5a'},
borchalu:{med:'round',field:'spray',fs:20,border:'rosette',corners:'curvy',f:'#efe6d2',b:'#a3242b',a:'#1f2d5c',m:'#a3242b',x:'#5f7f5a'},
ingeles:{med:'none',field:'botehrows',fs:9,border:'rosette',bw:15,f:'#a3242b',b:'#14213f',a:'#efe6d2',m:'#14213f',x:'#d9a521'},
dergezin:{med:'diamond',ms:.8,field:'spray',border:'rosette',f:'#a3242b',b:'#efe6d2',a:'#1f2d5c',m:'#efe6d2',x:'#1f2d5c'},
kabutarahang:{med:'diamond',ms:1.1,field:'spray',border:'turtle',f:'#efe6d2',b:'#1f2d5c',a:'#b8282e',m:'#b8282e',x:'#1f2d5c'},
nahavand:{med:'hamadan',field:'animals',border:'starband',f:'#1f2d5c',b:'#a3242b',a:'#e7a8a8',m:'#a3242b',x:'#5f7f5a'},
tuyserkan:{med:'hamadan',ms:1.3,field:'stars',border:'zigzag',f:'#1f2d5c',b:'#d8c7a4',a:'#a3242b',m:'#d8c7a4',x:'#a3242b'},
asadabad:{med:'none',field:'herati',fs:12,border:'boteh',f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
malayer:{med:'none',field:'herati',fs:10,border:'turtle',guards:3,f:'#1f2d5c',b:'#9b2c2c',a:'#efe6d2',m:'#9b2c2c',x:'#5f7f5a'},
jozan:{med:'round',field:'spray',fs:16,border:'turtle',corners:'curvy',f:'#8e1f2f',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#efe6d2'},
arak:{med:'none',field:'palmettes',border:'palmette',bw:12,f:'#b0503c',b:'#8aa27a',a:'#efe6d2',m:'#1f2d5c',x:'#1f2d5c'},
sarouk:{med:'none',field:'spray',fs:22,border:'turtle',f:'#7d1626',b:'#1a2550',a:'#efe6d2',m:'#1a2550',x:'#1a2550'},
ferahan:{med:'none',field:'herati',fs:7,border:'turtle',guards:3,f:'#1f2d5c',b:'#5c7d55',a:'#a3242b',m:'#a3242b',x:'#efe6d2'},
mahal:{med:'none',field:'palmettes',fs:1.2,border:'palmette',bw:14,f:'#9b2c2c',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
mushkabad:{med:'none',field:'palmettes',fs:1.5,border:'palmette',bw:15,f:'#a3242b',b:'#14213f',a:'#d8c7a4',m:'#14213f',x:'#5f7f5a'},
lilihan:{med:'bouquet',field:'spray',fs:20,border:'turtle',f:'#c0565f',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#1f2d5c'},
serabend:{med:'none',field:'botehrows',fs:7,border:'boteh',guards:5,bw:16,f:'#a3242b',b:'#efe6d2',a:'#1f2d5c',m:'#1f2d5c',x:'#efe6d2'},
tehran:{med:'none',field:'vase',border:'cartouche',f:'#1f2d5c',b:'#9b2c2c',a:'#efe6d2',m:'#9b2c2c',x:'#d9a521'},
qazvin:{med:'round',field:'spray',fs:16,border:'cartouche',corners:'curvy',f:'#9b2c2c',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#6f8f6a'},
varamin:{med:'none',field:'mina',border:'running',f:'#1a2550',b:'#a3242b',a:'#efe6d2',m:'#a3242b',x:'#d9a521'},
kashan:{med:'round',ms:1.1,field:'shahabbasi',border:'palmette',corners:'curvy',bw:11,f:'#8b1e24',b:'#1a2550',a:'#efe6d2',m:'#1a2550',x:'#efe6d2'},
joshaghan:{med:'none',field:'joshaghan',border:'rosette',f:'#8e1f2f',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#6f8f6a'},
meymeh:{med:'none',field:'joshaghan',fs:.75,border:'rosette',f:'#1f2d5c',b:'#8e1f2f',a:'#efe6d2',m:'#8e1f2f',x:'#d9a521'},
qom:{med:'none',field:'garden',border:'cartouche',bw:11,f:'#e8dcc2',b:'#2d6a8a',a:'#b0313f',m:'#2d6a8a',x:'#6f8f6a'},
isfahan:{med:'isfahan',field:'eslimi',border:'palmette',corners:'curvy',bw:11,guards:3,f:'#efe6d2',b:'#1f2d5c',a:'#a3242b',m:'#1f2d5c',x:'#3fa3a1'},
najafabad:{med:'isfahan',ms:.9,field:'shahabbasi',border:'palmette',corners:'curvy',f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#efe6d2',x:'#3fa3a1'},
nain:{med:'nain',field:'eslimi',border:'rosette',corners:'curvy',bw:10,guards:3,f:'#efe6d2',b:'#efe6d2',a:'#6d8fb8',m:'#6d8fb8',x:'#1f2d5c'},
yazd:{med:'round',field:'spray',fs:18,border:'palmette',corners:'curvy',f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#efe6d2',x:'#1f2d5c'},
kerman:{med:'kerman',field:'open',border:'garland',corners:'curvy',bw:12,f:'#f1e7d8',b:'#e2b9b0',a:'#c03a4c',m:'#e8c9c0',x:'#6d8fb8'},
ravar:{med:'none',field:'millefleur',border:'garland',bw:11,guards:3,f:'#efe6d2',b:'#c03a4c',a:'#1f2d5c',m:'#c03a4c',x:'#6d8fb8'},
rafsanjan:{med:'round',field:'spray',fs:18,border:'garland',corners:'curvy',f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#efe6d2',x:'#d9b45a'},
afshar:{fmt:'square',med:'none',field:'botehrows',fs:12,border:'starband',kilim:1,f:'#1f2d5c',b:'#d0603a',a:'#efe6d2',m:'#d0603a',x:'#e7a8a8'},
qashqai:{med:'qashqai',field:'animals',border:'starband',kilim:1,bw:14,f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
khamseh:{med:'diamond',field:'birds',border:'reciprocal',kilim:1,f:'#1f2d5c',b:'#a3242b',a:'#efe6d2',m:'#a3242b',x:'#d9a521'},
gabbeh:{med:'none',field:'gabbeh',border:'plain',bw:5,guards:0,kilim:1,f:'#c98a2b',b:'#7a5a3a',a:'#e7dcc7',m:'#7a5a3a',x:'#a24a32'},
abadeh:{med:'diamond',field:'animals',border:'reciprocal',f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#e7a84a'},
lori:{med:'lori',field:'stars',border:'starband',kilim:1,f:'#1f2d5c',b:'#a24a32',a:'#d9a521',m:'#a24a32',x:'#efe6d2'},
yalameh:{med:'lori',ms:.8,field:'stars',border:'zigzag',f:'#b8282e',b:'#1f2d5c',a:'#e7a84a',m:'#1f2d5c',x:'#efe6d2'},
bakhtiari:{med:'none',field:'kheshti',border:'starband',bw:13,f:'#efe6d2',b:'#b8282e',a:'#1f2d5c',m:'#b8282e',x:'#d9a521'},
kashkuli:{med:'diamond',ms:.7,field:'millefleur',border:'starband',kilim:1,bw:11,guards:3,f:'#14213f',b:'#a3242b',a:'#efe6d2',m:'#a3242b',x:'#5f7f5a'},
darrashuri:{med:'qashqai',ms:1.1,field:'stars',border:'reciprocal',kilim:1,f:'#c4232f',b:'#14213f',a:'#efe6d2',m:'#14213f',x:'#e7843a'},
shishbuluki:{med:'diamond',ms:.8,field:'animals',border:'starband',kilim:1,abrash:1,f:'#e8dcc2',b:'#7a3b2a',a:'#a3242b',m:'#a3242b',x:'#7a5a3a'},
firuzabad:{med:'qashqai',field:'stars',border:'starband',f:'#1f2d5c',b:'#a3242b',a:'#efe6d2',m:'#a3242b',x:'#d9a521'},
shiraz:{med:'lori',ms:.9,field:'stars',border:'running',kilim:1,f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
arab:{med:'none',field:'birds',border:'reciprocal',kilim:1,f:'#14213f',b:'#8e1f2f',a:'#efe6d2',m:'#8e1f2f',x:'#d9a521'},
basseri:{med:'lori',ms:.75,field:'hooklattice',border:'starband',kilim:1,f:'#3a1d2e',b:'#7a2a2a',a:'#efe6d2',m:'#14213f',x:'#7a2a2a'},
baharlu:{med:'caucasian',field:'birds',border:'starband',kilim:1,f:'#8e1f2f',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
boyerahmad:{fmt:'square',med:'none',field:'hooklattice',border:'running',kilim:1,f:'#4a2e22',b:'#8e2a22',a:'#efe6d2',m:'#8e2a22',x:'#1f2d5c'},
mamasani:{med:'lori',field:'stars',border:'zigzag',kilim:1,f:'#8e2a22',b:'#14213f',a:'#efe6d2',m:'#14213f',x:'#d9a521'},
baft:{fmt:'square',med:'shahsavan',field:'stars',border:'starband',kilim:1,f:'#d0603a',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#e7a8a8'},
shahrebabak:{fmt:'square',med:'none',field:'botehrows',fs:10,border:'rosette',kilim:1,f:'#efe6d2',b:'#1f2d5c',a:'#d0603a',m:'#d0603a',x:'#e7a8a8'},
sirjan:{fmt:'square',med:'none',field:'hooklattice',border:'starband',kilim:1,f:'#1f2d5c',b:'#d0603a',a:'#efe6d2',m:'#d0603a',x:'#e7a8a8'},
bardsir:{med:'round',field:'spray',fs:18,border:'garland',corners:'curvy',f:'#efe6d2',b:'#1f2d5c',a:'#c03a4c',m:'#c03a4c',x:'#6d8fb8'},
sistan:{fmt:'dozar',med:'none',field:'honeycomb',border:'starband',kilim:1,bw:13,f:'#2a1a2e',b:'#5a1f1f',a:'#efe6d2',m:'#7e1d1d',x:'#1a2240'},
sbaluch:{fmt:'runner',med:'none',field:'kilim',border:'plain',bw:4,guards:0,kilim:1,f:'#5a1f1f',b:'#1a1414',a:'#efe6d2',m:'#1a1414',x:'#d9a521'},
marand:{med:'round',ms:.9,field:'spray',fs:20,border:'crab',corners:'stepped',f:'#9b2c2c',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#6f8f6a'},
mianeh:{med:'shahsavan',field:'stars',border:'zigzag',kilim:1,f:'#1f2d5c',b:'#a3242b',a:'#efe6d2',m:'#a3242b',x:'#c9a46c'},
qaradagh:{fmt:'runner',med:'shahsavan',field:'stars',border:'starband',kilim:1,f:'#a3242b',b:'#14213f',a:'#efe6d2',m:'#c9a46c',x:'#2d6a8a'},
khoy:{med:'round',field:'herati',fs:10,border:'palmette',corners:'curvy',f:'#a3242b',b:'#efe6d2',a:'#1f2d5c',m:'#efe6d2',x:'#6f8f6a'},
mahabad:{fmt:'kellegi',med:'none',field:'hooklattice',border:'starband',f:'#8e1f2f',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#c9a46c'},
talesh:{fmt:'runner',med:'none',field:'jajim',border:'plain',bw:4,guards:0,kilim:1,f:'#7a4a2a',b:'#3a2a20',a:'#efe6d2',m:'#a3242b',x:'#1f2d5c'},
yomud:{med:'none',field:'kepse',border:'starband',kilim:1,bw:11,f:'#5a1f2a',b:'#3a1720',a:'#efe6d2',m:'#3a1720',x:'#1f2d5c'},
goklan:{med:'none',field:'gul',border:'reciprocal',kilim:1,bw:11,f:'#8e2a22',b:'#5a1717',a:'#efe6d2',m:'#5a1717',x:'#d9a521'},
tekke:{med:'none',field:'gul',border:'starband',kilim:1,bw:10,guards:3,f:'#9b1f1f',b:'#6a1515',a:'#efe6d2',m:'#5a1212',x:'#14213f'},
sabzevar:{med:'round',field:'spray',fs:18,border:'palmette',corners:'curvy',f:'#7d1f45',b:'#1f2d5c',a:'#efe6d2',m:'#efe6d2',x:'#1f2d5c'},
torbatjam:{fmt:'square',med:'none',field:'honeycomb',border:'running',kilim:1,f:'#3b1a1d',b:'#1a2240',a:'#efe6d2',m:'#6e1f22',x:'#1a2240'},
ferdows:{fmt:'dozar',med:'prayer',field:'none',border:'starband',kilim:1,f:'#c9a46c',b:'#3b1a1d',a:'#efe6d2',m:'#5a1f2a',x:'#1a2240'},
semnan:{med:'none',field:'herati',fs:11,border:'rosette',f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
tafresh:{med:'none',field:'hunt',border:'palmette',f:'#efe6d2',b:'#8e1f2f',a:'#1f2d5c',m:'#8e1f2f',x:'#6f8f6a'},
shahreza:{med:'isfahan',ms:.85,field:'spray',fs:18,border:'palmette',corners:'curvy',f:'#1f2d5c',b:'#a3242b',a:'#efe6d2',m:'#a3242b',x:'#3fa3a1'},
khansar:{med:'round',field:'shahabbasi',border:'cartouche',corners:'curvy',f:'#a3242b',b:'#efe6d2',a:'#1f2d5c',m:'#efe6d2',x:'#1f2d5c'},
golpayegan:{med:'none',field:'shahabbasi',border:'palmette',f:'#1f2d5c',b:'#a3242b',a:'#efe6d2',m:'#a3242b',x:'#d9a521'},
mosul:{fmt:'dozar',med:'hamadan',ms:.9,field:'herati',fs:12,border:'running',f:'#a3242b',b:'#c9a46c',a:'#1f2d5c',m:'#1f2d5c',x:'#efe6d2'},
garrus:{med:'none',field:'garus',border:'turtle',bw:14,f:'#efe6d2',b:'#1f2d5c',a:'#a3242b',m:'#a3242b',x:'#1f2d5c'},
sanjabi:{med:'kelardasht',field:'animals',border:'starband',kilim:1,f:'#1f2d5c',b:'#b8282e',a:'#d9a521',m:'#b8282e',x:'#efe6d2'},
harsin:{fmt:'rug',med:'none',field:'triangles',border:'zigzag',kilim:1,f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#e7843a',x:'#1f2d5c'},
lorestan:{med:'lori',field:'stars',border:'running',kilim:1,f:'#2a1f2e',b:'#8e2a22',a:'#d9a521',m:'#8e2a22',x:'#efe6d2'},
lak:{fmt:'square',med:'shahsavan',field:'stars',border:'starband',kilim:1,f:'#7a2a2a',b:'#1f2d5c',a:'#c9a46c',m:'#1f2d5c',x:'#efe6d2'},
bakhtiaritribal:{fmt:'square',med:'none',field:'hooklattice',border:'starband',kilim:1,f:'#1f2d5c',b:'#b8282e',a:'#d9a521',m:'#b8282e',x:'#efe6d2'},
shalamzar:{med:'none',field:'kheshti',border:'starband',bw:12,f:'#1f2d5c',b:'#b8282e',a:'#d9a521',m:'#b8282e',x:'#efe6d2'},
saman:{med:'diamond',field:'kheshti',border:'rosette',f:'#efe6d2',b:'#c4232f',a:'#1f2d5c',m:'#c4232f',x:'#d9a521'},
chaleshtar:{med:'round',ms:.9,field:'vase',border:'cartouche',corners:'curvy',f:'#efe6d2',b:'#8e1f2f',a:'#1f2d5c',m:'#8e1f2f',x:'#d9a521'},
bam:{med:'round',field:'spray',fs:18,border:'garland',corners:'curvy',f:'#1f2d5c',b:'#e2b9b0',a:'#c03a4c',m:'#e8c9c0',x:'#d9b45a'},
amaleh:{med:'qashqai',ms:.85,field:'millefleur',border:'starband',kilim:1,f:'#1f2d5c',b:'#a3242b',a:'#efe6d2',m:'#a3242b',x:'#d9a521'},
farsimadan:{fmt:'dozar',med:'diamond',field:'animals',border:'reciprocal',kilim:1,f:'#a3242b',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#d9a521'},
mashhad:{med:'mashhad',field:'herati',fs:10,border:'palmette',corners:'curvy',f:'#7d1f45',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#efe6d2'},
birjand:{med:'none',field:'herati',fs:12,border:'palmette',f:'#7d1f45',b:'#efe6d2',a:'#1f2d5c',m:'#1f2d5c',x:'#efe6d2'},
dorokhsh:{med:'none',field:'botehbig',fs:.8,border:'rosette',f:'#8a3a5a',b:'#1f2d5c',a:'#e6d6b8',m:'#1f2d5c',x:'#e6d6b8'},
moud:{med:'round',ms:.8,field:'mahi',border:'rosette',corners:'curvy',f:'#efe6d2',b:'#a3242b',a:'#1f2d5c',m:'#a3242b',x:'#1f2d5c'},
kashmar:{med:'none',field:'garden',fs:.8,border:'cartouche',f:'#9b2c2c',b:'#1f2d5c',a:'#efe6d2',m:'#1f2d5c',x:'#6f8f6a'},
qaenat:{med:'round',ms:.9,field:'mahi',border:'palmette',corners:'curvy',f:'#7d1f45',b:'#efe6d2',a:'#1f2d5c',m:'#efe6d2',x:'#1f2d5c'},
quchan:{fmt:'square',med:'none',field:'hooklattice',border:'starband',kilim:1,f:'#3a1d1d',b:'#7e1d1d',a:'#d9a521',m:'#7e1d1d',x:'#1f2d5c'},
baluch:{fmt:'dozar',med:'prayer',field:'none',border:'running',kilim:1,bw:13,f:'#c9a46c',b:'#3b1a1d',a:'#efe6d2',m:'#1a2240',x:'#6e1f22'},
turkmen:{med:'none',field:'gul',border:'starband',kilim:1,bw:11,f:'#7e1d1d',b:'#5a1717',a:'#efe6d2',m:'#3a1d1d',x:'#1f2d5c'}
};
const LAYSPEC={med:{med:'round',field:'spray',corners:'curvy',border:'palmette'},medg:{med:'heriz',field:'stars',corners:'stepped',border:'crab'},herati:{med:'none',field:'herati',fs:12,border:'rosette'},garden:{med:'none',field:'kheshti',border:'starband'},lattice:{med:'none',field:'hooklattice',border:'starband'},prayer:{fmt:'dozar',med:'prayer',field:'none',border:'running'},vase:{med:'none',field:'vase',border:'cartouche'},tree:{fmt:'dozar',med:'tree',field:'none',border:'rosette'},hunt:{med:'none',field:'hunt',border:'cartouche'},multi:{med:'qashqai',field:'animals',border:'starband',kilim:1},gul:{med:'none',field:'gul',border:'starband',kilim:1},open:{med:'none',field:'gabbeh',border:'plain',bw:5,guards:0,kilim:1},mina:{med:'none',field:'mina',border:'running'},boteh:{med:'none',field:'botehrows',fs:11,border:'boteh'}};

// lancet petals radiating from the origin; one path for all petals
const f1=v=>+v.toFixed(2);
const petals=(r,w,n,off)=>{let d='';for(let i=0;i<n;i++){const t=(i+off)/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);const P=(px,py)=>`${f1(px*c-py*s)},${f1(px*s+py*c)}`;d+=`M0,0 C${P(r*.3,-w)} ${P(r*.8,-w*.6)} ${P(r,0)} C${P(r*.8,w*.6)} ${P(r*.3,w)} 0,0Z`}return d};
const flower=(x,y,r,a,b,n=6)=>{if(DEF&&!INM&&r>=2.2){const id=defId('f'+a+b+n,()=>flower(0,0,10,a,b,n));return `<use href="#${id}" transform="translate(${f1(x)} ${f1(y)}) scale(${f1(r/10*1000)/1000})" stroke-width="${f1(3.2/r)}"/>`}const T=`transform="translate(${f1(x)} ${f1(y)})"`;if(r<2.2)return `<g ${T}><path d="${petals(r,r*.42,n,0)}" fill="${a}"/><circle r="${f1(r*.3)}" fill="${b}"/></g>`;return `<g ${T}><path d="${petals(r,r*.5,n,0)}" fill="${a}"/><path d="${petals(r*.66,r*.3,n,.5)}" fill="${b}" stroke="none"/><circle r="${f1(r*.34)}" fill="${a}"/><circle r="${f1(r*.15)}" fill="${b}" stroke="none"/></g>`};
const leaf=(x,y,l,ang,c,v)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${ang.toFixed(0)})"><path d="M0,0 C${f1(l*.25)},${f1(-l*.34)} ${f1(l*.72)},${f1(-l*.32)} ${f1(l)},${f1(-l*.1)} C${f1(l*.7)},${f1(l*.12)} ${f1(l*.3)},${f1(l*.18)} 0,0Z" fill="${c}"/>${v&&l>3?`<path d="M${f1(l*.08)},0 Q${f1(l*.5)},${f1(-l*.1)} ${f1(l*.88)},${f1(-l*.1)}" stroke="${v}" stroke-width="${f1(l*.05)}" fill="none"/>`:''}</g>`;
// tulip bud: three-lobed blossom pointing up the local y axis
const bud=(x,y,s,ang,a,b)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${ang.toFixed(0)})"><path d="M0,0 C${f1(-s*.5)},${f1(-s*.1)} ${f1(-s*.55)},${f1(-s*.7)} ${f1(-s*.3)},${f1(-s)} C${f1(-s*.2)},${f1(-s*.7)} ${f1(-s*.1)},${f1(-s*.75)} 0,${f1(-s*1.05)} C${f1(s*.1)},${f1(-s*.75)} ${f1(s*.2)},${f1(-s*.7)} ${f1(s*.3)},${f1(-s)} C${f1(s*.55)},${f1(-s*.7)} ${f1(s*.5)},${f1(-s*.1)} 0,0Z" fill="${a}"/><path d="M0,${f1(-s*.1)} C${f1(-s*.22)},${f1(-s*.3)} ${f1(-s*.15)},${f1(-s*.6)} 0,${f1(-s*.7)} C${f1(s*.15)},${f1(-s*.6)} ${f1(s*.22)},${f1(-s*.3)} 0,${f1(-s*.1)}Z" fill="${b}" stroke="none"/></g>`;
const spray=(x,y,s,S,R)=>{const ang=(R()-.5)*50;let o=`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${ang.toFixed(0)})">`;o+=`<path d="M0,${f1(s*.6)} C${f1(-s*.25)},${f1(s*.2)} ${f1(s*.2)},${f1(-s*.2)} 0,${f1(-s*.5)} M0,${f1(s*.1)} C${f1(s*.25)},${f1(s*.05)} ${f1(s*.35)},${f1(-s*.05)} ${f1(s*.5)},${f1(-s*.3)} M0,${f1(s*.28)} C${f1(-s*.25)},${f1(s*.22)} ${f1(-s*.4)},${f1(s*.05)} ${f1(-s*.5)},${f1(-s*.15)} M0,${f1(s*.45)} C${f1(s*.2)},${f1(s*.45)} ${f1(s*.35)},${f1(s*.4)} ${f1(s*.45)},${f1(s*.3)}" stroke="${S.x}" stroke-width="${f1(s*.05)}" fill="none"/>`;o+=leaf(0,s*.38,s*.34,-155,S.x,S.a)+leaf(0,s*.2,s*.3,-25,S.x,S.a)+leaf(0,-s*.1,s*.22,-140,S.x)+bud(s*.45,s*.3,s*.18,60,S.m,S.a);o+=flower(0,-s*.55,s*.22,S.a,S.m,8)+flower(s*.5,-s*.3,s*.15,S.m,S.a,6)+bud(-s*.5,-s*.15,s*.2,-60,S.a,S.m);return o+'</g>'};
const stepped=(cx,cy,w,h,n)=>{const p=[];for(let i=0;i<n;i++){const t=i/n;p.push([cx+w*t,cy-h+h*t],[cx+w*(t+1/n),cy-h+h*t])}for(let i=0;i<n;i++){const t=i/n;p.push([cx+w-w*t,cy+h*t],[cx+w-w*t,cy+h*(t+1/n)])}for(let i=0;i<n;i++){const t=i/n;p.push([cx-w*t,cy+h-h*t],[cx-w*(t+1/n),cy+h-h*t])}for(let i=0;i<n;i++){const t=i/n;p.push([cx-w+w*t,cy-h*t],[cx-w+w*t,cy-h*(t+1/n)])}return pts(p)};
const hookdia=(cx,cy,w,h,fill,st,hk)=>{let o=`<polygon points="${pts([[cx,cy-h],[cx+w,cy],[cx,cy+h],[cx-w,cy]])}" fill="${fill}"${st?` stroke="${st}" stroke-width="1.2"`:''}/>`;if(hk){for(const[sx,sy]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const x=cx+sx*w/2,y=cy+sy*h/2;o+=`<path d="M${x},${y} l${sx*w*.28},${sy*-h*.05} l${0},${sy*h*.2}" stroke="${hk}" stroke-width="${Math.max(1.2,w*.08).toFixed(1)}" fill="none"/>`}}return o};
const octa=(cx,cy,r,fill)=>{const k=r*.42;return `<polygon points="${pts([[cx-k,cy-r],[cx+k,cy-r],[cx+r,cy-k],[cx+r,cy+k],[cx+k,cy+r],[cx-k,cy+r],[cx-r,cy+k],[cx-r,cy-k]])}" fill="${fill}"/>`};

function borderPaint(t,S,x0,y0,x1,y1,bw,R){
 // band between outer rect (x0,y0,x1,y1) and inner rect inset by bw
 const mx=(x0+x1)/2;let o='';const along=(fn,step)=>{let j=0;for(let x=x0+bw/2;x<=x1-bw/2+.1;x+=step,j++){o+=fn(x,y0+bw/2,0,j)+fn(x,y1-bw/2,0,j)}j=1;for(let y=y0+bw/2+step;y<=y1-bw/2-step+.1;y+=step,j++){o+=fn(x0+bw/2,y,90,j)+fn(x1-bw/2,y,90,j)}};
 const s=bw*.8;
 const vc=S.x===S.b?S.a:S.x;
 const vine=step=>{const A=bw*.22;let d='',lv='';const side=(ax,ay,bx,by,vert)=>{const L=vert?by-ay:bx-ax,n=Math.max(1,Math.round(L/step));const st=L/n;d+=`M${f1(ax)},${f1(ay)}`;for(let k=0;k<n;k++){const sg=k%2?1:-1;if(vert){const y=ay+st*k;d+=` Q${f1(ax+sg*A*2)},${f1(y+st/2)} ${f1(ax)},${f1(y+st)}`;lv+=leaf(ax+sg*A,y+st*.3,bw*.24,sg>0?60:120,vc)}else{const x=ax+st*k;d+=` Q${f1(x+st/2)},${f1(ay+sg*A*2)} ${f1(x+st)},${f1(ay)}`;lv+=leaf(x+st*.3,ay+sg*A,bw*.24,sg>0?-30:30,vc)}}};const h=bw/2;side(x0+h,y0+h,x1-h,y0+h);side(x0+h,y1-h,x1-h,y1-h);side(x0+h,y0+h,x0+h,y1-h,1);side(x1-h,y0+h,x1-h,y1-h,1);o+=`<path d="${d}" stroke="${vc}" stroke-width="${f1(Math.max(.6,bw*.07))}" fill="none"/>`+lv};
 if(['palmette','turtle','rosette','garland','cartouche'].includes(t))vine(t==='rosette'||t==='garland'?bw*.9:bw*.95);
 if(t==='palmette'||t==='turtle'){along((x,y,r,j)=>j%2?`<g transform="rotate(${r} ${x} ${y})">${t==='turtle'?`<ellipse cx="${x}" cy="${y}" rx="${s*.45}" ry="${s*.32}" fill="${S.a}"/><ellipse cx="${x}" cy="${y}" rx="${s*.25}" ry="${s*.16}" fill="${S.m}"/>`:motif('shahabbasi',S.a,S.m,x-s/2,y-s/2,s)}</g>`:flower(x,y,s*.3,S.x===S.b?S.a:S.x,S.a,5),bw*.95)}
 else if(t==='rosette'||t==='garland'){along((x,y)=>t==='garland'?flower(x,y,s*.33,S.a,S.x,6)+leaf(x+s*.2,y+s*.15,s*.3,20,S.x):flower(x,y,s*.28,S.a,S.m,6),bw*.9)}
 else if(t==='reciprocal'){const h=bw/2;let i=0;along((x,y,r)=>`<polygon transform="rotate(${r} ${x} ${y})" points="${pts([[x-h,y+h*.9],[x,y-h*.2],[x+h,y+h*.9]])}" fill="${S.a}"/><polygon transform="rotate(${r} ${x} ${y})" points="${pts([[x-h*.5,y-h*.9],[x+h*.5,y-h*.9],[x,y+h*.1]])}" fill="${S.x}"/>`,bw*.55)}
 else if(t==='cartouche'){along((x,y,r,j)=>j%2?`<ellipse transform="rotate(${r} ${x} ${y})" cx="${x}" cy="${y}" rx="${s*.62}" ry="${s*.3}" fill="${S.a}" stroke="${S.x}" stroke-width=".8"/>`:flower(x,y,s*.22,S.x,S.a,5),bw*.9)}
 else if(t==='boteh'){along((x,y,r,j)=>`<g transform="rotate(${r+(j%2?180:0)} ${x} ${y})">${motif('boteh',j%3?S.a:S.x,S.b,x-s*.38,y-s*.38,s*.76)}</g>`,bw*.8)}
 else if(t==='starband'){along((x,y,r,j)=>j%2?motif('star',S.a,S.x,x-s*.4,y-s*.4,s*.8):hookdia(x,y,s*.3,s*.36,S.x,null,null),bw*.75)}
 else if(t==='crab'){along((x,y,r,j)=>j%2?`<g transform="rotate(${r} ${x} ${y})">${motif('harshang',S.a,S.x,x-s*.5,y-s*.5,s)}</g>`:hookdia(x,y,s*.22,s*.3,S.x,null,null),bw*.9)}
 else if(t==='running'){along((x,y,r)=>`<path transform="rotate(${r} ${x} ${y})" d="M${x-bw*.45},${y+s*.25} l${bw*.3},0 l0,${-s*.5} l${bw*.3},0 l0,${s*.3}" stroke="${S.a}" stroke-width="${(bw*.12).toFixed(1)}" fill="none"/>`,bw*.6)}
 else if(t==='zigzag'){const h=bw*.3;let d='',e='';for(let x=x0;x<=x1;x+=bw*.5){d+=`${x},${y0+bw/2+((x-x0)/(bw*.5))%2*h*2-h} `;e+=`${x},${y1-bw/2+((x-x0)/(bw*.5))%2*h*2-h} `}o+=`<polyline points="${d}" stroke="${S.a}" stroke-width="${bw*.14}" fill="none"/><polyline points="${e}" stroke="${S.a}" stroke-width="${bw*.14}" fill="none"/>`;let f='',g='';for(let y=y0;y<=y1;y+=bw*.5){f+=`${x0+bw/2+((y-y0)/(bw*.5))%2*h*2-h},${y} `;g+=`${x1-bw/2+((y-y0)/(bw*.5))%2*h*2-h},${y} `}o+=`<polyline points="${f}" stroke="${S.a}" stroke-width="${bw*.14}" fill="none"/><polyline points="${g}" stroke="${S.a}" stroke-width="${bw*.14}" fill="none"/>`}
 return o;
}

function fieldPaint(t,S,fx,fy,fw,fh,R){
 let o='';const cx=fx+fw/2,cy=fy+fh/2;
 // ogival vine lattice behind floral fields: rows of waves in opposite phase meet at nodes; returns cell centres and nodes
 const scrolls=(st,col,lc)=>{let d='',lv='';const cells=[],nodes=[],A=st/2;let r=0;for(let y=fy+st*.25-st;y<fy+fh+st;y+=st,r++){const x0=fx-st*1.5;d+=`M${f1(x0)},${f1(y)}`;for(let k=0,x=x0;x<fx+fw+st;x+=st,k++){const g=(k+r)%2?1:-1,mx=x+st/2;d+=` Q${f1(mx)},${f1(y+g*A*2)} ${f1(x+st)},${f1(y)}`;(g>0?nodes:cells).push([mx,y+st/2]);lv+=leaf(x+st*.22,y+g*st*.2,st*.24,g>0?-100:100,lc)+leaf(x+st*.78,y+g*st*.2,st*.2,g>0?-80:80,lc)}}o+=`<path d="${d}" stroke="${col}" stroke-width="${f1(Math.max(.45,st*.035))}" fill="none" stroke-linecap="round"/>`+lv;return{cells,nodes}};
 const tile=(step,fn,stag=1)=>{let i=0;for(let y=fy+step/2-2;y<fy+fh+step/2;y+=step){for(let x=fx+step/2-2+(stag&&i%2?step/2:0);x<fx+fw+step/2;x+=step)o+=fn(x,y,i);i++}};
 if(t==='herati'||t==='mahi'){const st=t==='mahi'?7:(S.fs||12);if(t==='mahi'){for(let k=-fh;k<fw+fh;k+=st*2)o+=`<path d="M${fx+k},${fy} l${fh},${fh} M${fx+fw-k},${fy} l${-fh},${fh}" stroke="${S.x}" stroke-width=".5" opacity=".6"/>`}tile(st,(x,y,i)=>motif('herati',i%2?S.a:S.x,i%2?S.m:S.a,x-st*.48,y-st*.48,st*.96));if(t==='herati'){let r=0;for(let y=fy+st/2-2;y<fy+fh+st;y+=st,r++)for(let x=fx+st/2-2+(r%2?st/2:0);x<fx+fw+st;x+=st)o+=flower(x+st/2,y,st*.13,S.a,S.m,6)}}
 else if(t==='botehrows'){const st=S.fs||10;let i=0;for(let y=fy+1;y<fy+fh;y+=st*1.05){for(let x=fx+1+(i%2?st/2:0);x<fx+fw;x+=st){const c=st*.425;o+=`<g transform="rotate(${i%2?180:0} ${(x+c).toFixed(1)} ${(y+c).toFixed(1)})">${motif('boteh',[S.a,S.x,S.m][i%3]===S.f?S.b:[S.a,S.x,S.m][i%3],S.f===S.a?S.b:S.a,x,y,st*.85)}</g>`}i++}}
 else if(t==='botehbig'){const st=26*(S.fs||1);let i=0;for(let y=fy;y<fy+fh;y+=st){for(let x=fx+(i%2?st/2:0)-4;x<fx+fw;x+=st)o+=`<g transform="rotate(${i%2?15:-15} ${x+st/2} ${y+st/2})">${motif('boteh',i%2?S.b:S.x,S.a,x,y,st*.95)}</g>`;i++}}
 else if(t==='spray'){const st=(S.fs||18)*.8;const L=scrolls(st,S.x,S.x);L.cells.forEach(([x,y])=>o+=spray(x,y,st*.62,S,R));L.nodes.forEach(([x,y])=>o+=flower(x,y,st*.16,S.a,S.m,8))}
 else if(t==='shahabbasi'){const st=S.fs||15;const L=scrolls(st,S.x,S.x);L.cells.forEach(([x,y],i)=>o+=`<g transform="rotate(${(Math.round((y-fy)/st))%2?180:0} ${f1(x)} ${f1(y)})">${motif('shahabbasi',S.a,S.m,x-st*.42,y-st*.42,st*.84)}</g>`);L.nodes.forEach(([x,y])=>o+=flower(x,y,st*.2,S.a,S.m,8))}
 else if(t==='palmettes'){const st=34*(S.fs||1);let d='';for(let x=fx-st;x<fx+fw+st;x+=st/2){d+=`M${x},${fy} C${x+st*.5},${fy+fh*.25} ${x-st*.5},${fy+fh*.5} ${x},${fy+fh*.75} S${x+st*.3},${fy+fh} ${x},${fy+fh+10} `}o+=`<path d="${d}" stroke="${S.x}" stroke-width="1.2" fill="none" opacity=".8"/>`;let i=0;for(let y=fy+st*.3;y<fy+fh;y+=st*.62){for(let x=fx+(i%2?st/2:0);x<fx+fw+st/2;x+=st){o+=motif('shahabbasi',i%2?S.a:S.x,S.m,x-st*.32,y-st*.32,st*.64)+leaf(x+st*.25,y+st*.2,st*.3,30,S.x)}i++}}
 else if(t==='mina'){tile(16,(x,y)=>motif('mina',S.a,S.b,x-8,y-8,16),0)}
 else if(t==='hooklattice'){const st=22;for(let k=-fh;k<fw+fh;k+=st)o+=`<path d="M${fx+k},${fy} l${fh},${fh} M${fx+fw-k},${fy} l${-fh},${fh}" stroke="${S.a}" stroke-width="3"/>`;let i=0;for(let y=fy;y<fy+fh+st;y+=st/2){for(let x=fx+(i%2?st/2:0);x<fx+fw+st;x+=st)o+=hookdia(x,y,st*.3,st*.3,[S.b,S.x,S.a][(i+Math.round(x))%3],null,S.f);i++}}
 else if(t==='joshaghan'){const st=24*(S.fs||1);for(let k=-fh;k<fw+fh;k+=st)o+=`<path d="M${fx+k},${fy} l${fh},${fh} M${fx+fw-k},${fy} l${-fh},${fh}" stroke="${S.a}" stroke-width="1.6"/>`;let i=0;for(let y=fy;y<fy+fh+st;y+=st/2){for(let x=fx+(i%2?st/2:0);x<fx+fw+st;x+=st){o+=leaf(x,y,st*.22,-90,S.x)+leaf(x,y,st*.22,90,S.x)+leaf(x,y,st*.18,0,S.b)+leaf(x,y,st*.18,180,S.b)+flower(x,y,st*.1,S.a,S.b,5)}i++}}
 else if(t==='kheshti'){const cols=3,rows=5,cw=fw/cols,ch=fh/rows,F=['cypress','tree','vase','henna'];for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){const x=fx+q*cw,y=fy+r*ch,k=(r*cols+q);const bg=[S.f,S.a,S.x,S.b][k%4];o+=`<rect x="${x+.8}" y="${y+.8}" width="${cw-1.6}" height="${ch-1.6}" fill="${bg}" stroke="${S.b===bg?S.a:S.b}" stroke-width="1.6"/>`+motif(F[(r+q*2)%4],bg===S.f?S.b:S.f,bg===S.x?S.a:S.x,x+cw/2-9,y+ch/2-9,18)}}
 else if(t==='garden'){o+=`<rect x="${cx-3}" y="${fy}" width="6" height="${fh}" fill="#7fb2c9"/>`;for(const y of[fy+fh*.33,fy+fh*.66])o+=`<rect x="${fx}" y="${y-2.5}" width="${fw}" height="5" fill="#7fb2c9"/>`;for(const[px,py]of[[fx+fw*.25,fy+fh*.16],[fx+fw*.75,fy+fh*.16],[fx+fw*.25,fy+fh*.5],[fx+fw*.75,fy+fh*.5],[fx+fw*.25,fy+fh*.83],[fx+fw*.75,fy+fh*.83]]){o+=motif('tree',S.x,S.b,px-13,py-15,26)+motif('cypress',S.x,S.b,px+8,py-8,12)+motif('murgh',S.a,S.b,px-16,py+4,9)}o+=`<circle cx="${cx}" cy="${cy}" r="7" fill="#7fb2c9" stroke="${S.b}"/>`}
 else if(t==='eslimi'){const st=16;const L=scrolls(st,S.a,S.x);L.cells.forEach(([x,y],i)=>o+=(i%2?flower(x,y,st*.22,S.m,S.a,8):motif('eslimi',S.x,S.m,x-st*.38,y-st*.38,st*.76)));L.nodes.forEach(([x,y])=>o+=flower(x,y,st*.12,S.m,S.a,5))}
 else if(t==='animals'||t==='birds'){tile(18,(x,y,i)=>{const k=Math.floor(R()*5);const mm=t==='birds'?(k<3?'murgh':'star'):['animal','murgh','star','hooked','cypress'][k];return motif(mm,[S.a,S.x,S.b][Math.floor(R()*3)],S.f,x-5,y-5,10)})}
 else if(t==='stars'){tile(16,(x,y,i)=>(i+Math.round(x))%2?motif('star',S.a,S.x,x-4,y-4,8):hookdia(x,y,3,4,S.x,null,null))}
 else if(t==='gabbeh'){for(let y=fy;y<fy+fh;y+=5)o+=`<rect x="${fx}" y="${y}" width="${fw}" height="5" fill="${shade(S.f,(R()-.5)*.16)}"/>`;o+=`<rect x="${fx+fw*.15}" y="${fy+fh*.62}" width="${fw*.3}" height="${fh*.22}" fill="${S.x}"/>`+motif('animal',S.b,S.a,cx-12,fy+fh*.2,24)+motif('animal',S.b,S.a,cx+4,fy+fh*.38,16)+motif('cypress',S.a,S.b,fx+fw*.7,fy+fh*.62,18)}
 else if(t==='vase'){let i=0;for(let y=fy+2;y<fy+fh;y+=24){for(let x=fx+2+(i%2?12:0);x<fx+fw;x+=24)o+=motif('vase',i%2?S.a:S.m,S.x,x,y,20);i++}}
 else if(t==='millefleur'){tile(8,(x,y,i)=>flower(x,y,2.6,[S.b,S.a,S.x][(i+Math.round(x/8))%3],S.f,5))}
 else if(t==='gul'){const r=9.5;let i=0;for(let y=fy+r+3;y<fy+fh-r;y+=r*2.5){for(let x=fx+r+2.5;x<fx+fw-r;x+=r*2.45){const k=r*.42,q=[[x,y,x-k,y-r,x-r,y-k],[x,y,x+k,y-r,x+r,y-k],[x,y,x+k,y+r,x+r,y+k],[x,y,x-k,y+r,x-r,y+k]];o+=octa(x,y,r+1,S.a)+octa(x,y,r,S.m);q.forEach((p,j)=>{o+=`<polygon points="${p[0]},${p[1]} ${p[2]},${p[3]} ${j%2?p[2]:p[4]},${j%2?p[5]:p[3]} ${p[4]},${p[5]}" fill="${(j+i)%2?S.f:S.x}" opacity=".95"/>`});o+=`<path d="M${x},${y-r} L${x},${y+r} M${x-r},${y} L${x+r},${y}" stroke="${S.a}" stroke-width=".9"/>`+octa(x,y,r*.32,S.a)+hookdia(x+r*1.22,y+r*1.25,2,2.6,S.a,null,null)}i++}}
 else if(t==='honeycomb'){const r=7;let i=0;for(let y=fy+r;y<fy+fh+r;y+=r*1.75){for(let x=fx+(i%2?r:0);x<fx+fw+r;x+=r*2){const hx=[[x,y-r],[x+r*.9,y-r*.5],[x+r*.9,y+r*.5],[x,y+r],[x-r*.9,y+r*.5],[x-r*.9,y-r*.5]];o+=`<polygon points="${pts(hx)}" fill="${(i+Math.round(x/r))%3?S.m:S.x}" stroke="#0e0a0c" stroke-width="1"/>`+hookdia(x,y,r*.38,r*.45,S.a,null,null)}i++}}
 else if(t==='kilim'){let i=0;for(let y=fy;y<fy+fh;y+=12){const c=[S.f,S.b,S.f,S.x][i%4];o+=`<rect x="${fx}" y="${y}" width="${fw}" height="12" fill="${c}"/>`;if(i%2===0)for(let x=fx+4;x<fx+fw;x+=10)o+=hookdia(x,y+6,3.2,4.5,S.a,null,null);i++}}
 else if(t==='jajim'){let i=0;for(let x=fx;x<fx+fw;x+=6){o+=`<rect x="${x}" y="${fy}" width="6" height="${fh}" fill="${[S.f,S.a,S.m,S.f,S.x,S.a][i%6]}"/>`;i++}for(let y=fy+10;y<fy+fh;y+=22)o+=`<rect x="${fx}" y="${y}" width="${fw}" height="3" fill="${S.b}"/>`}
 else if(t==='kepse'){let i=0;for(let y=fy+10;y<fy+fh;y+=20){for(let x=fx+12+(i%2?10:0);x<fx+fw-4;x+=20)o+=hookdia(x,y,8,7,i%2?S.m:S.x,S.a,S.a)+hookdia(x,y,3,3,S.a,null,null);i++}}
 else if(t==='garus'){tile(26,(x,y,i)=>motif('garus',i%2?S.a:S.m,S.x,x-13,y-13,26))}
 else if(t==='triangles'){let i=0;for(let y=fy;y<fy+fh;y+=14){for(let x=fx;x<fx+fw;x+=12){const c=[S.m,S.x,S.a,S.f][(i+Math.round(x/12))%4];o+=`<polygon points="${pts([[x,y+14],[x+6,y],[x+12,y+14]])}" fill="${c}"/>`}i++}}
 else if(t==='hunt'){tile(18,(x,y,i)=>motif(i%3?'animal':'murgh',[S.a,S.x,S.m][i%3],S.f,x-7,y-6,13))}
 else if(t==='open'){o+=spray(fx+12,fy+14,16,S,R)+spray(fx+fw-12,fy+fh-14,16,S,R)}
 return o;
}

function medPaint(t,S,fx,fy,fw,fh,R){
 const cx=fx+fw/2,cy=fy+fh/2,k=S.ms||1;let o='';
 const pend=(y,s,c)=>`<path d="${scallop(cx,y,s,1,8)}" fill="${c}"/>`;
 if(t==='round'||t==='mashhad'){const r=fw*.27*k,sy=1.3,c2=S.m===S.a?S.f:S.a,p=r*.55;o+=`<path d="M${cx},${cy-r*1.8} L${cx},${cy+r*1.8}" stroke="${S.m}" stroke-width="1.6"/>`;for(const g of[0,180])o+=`<g transform="rotate(${g} ${cx} ${cy})">`+pend(cy-r*1.72,r*.3,S.m)+flower(cx,cy-r*1.72,r*.17,c2,S.x,6)+motif('shahabbasi',S.m,c2,cx-p/2,cy-r*2.02-p*.9,p)+leaf(cx,cy-r*1.95,r*.35,-160,S.x)+leaf(cx,cy-r*1.95,r*.35,-20,S.x)+'</g>';o+=`<path d="${scallop(cx,cy,r,sy,t==='mashhad'?20:14)}" fill="${S.m}" stroke="${S.a}" stroke-width=".9"/><path d="${scallop(cx,cy,r*.9,sy,t==='mashhad'?20:14)}" fill="none" stroke="${c2}" stroke-width=".6"/>`;for(let i=0;i<8;i++){const a=i/8*Math.PI*2,px=cx+Math.sin(a)*r*.64,py=cy-Math.cos(a)*r*.64*sy,ps=r*.36,deg=Math.atan2(Math.sin(a),-Math.cos(a)*sy)*180/Math.PI;o+=`<g transform="rotate(${f1(-deg+180)} ${f1(px)} ${f1(py)})">${motif('shahabbasi',c2,S.x,px-ps/2,py-ps/2,ps)}</g>`}if(t==='mashhad')for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;o+=flower(cx+Math.sin(a)*r*.74,cy-Math.cos(a)*r*.74*sy,r*.1,S.a,S.f,5)}o+=`<path d="${scallop(cx,cy,r*.46,sy,10)}" fill="${c2}"/>`+flower(cx,cy,r*.4,S.m,S.x,8)+flower(cx,cy,r*.17,c2,S.m,6)}
 else if(t==='kerman'){const r=fw*.33;o+=`<path d="${scallop(cx,cy,r,1.35,24)}" fill="${S.m}" stroke="${S.a}" stroke-width=".8"/><path d="${scallop(cx,cy,r*.7,1.35,16)}" fill="${S.f}"/>`;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;o+=flower(cx+Math.sin(a)*r*.85,cy-Math.cos(a)*r*.85*1.35,2.4,i%2?S.a:S.x,S.f,5)}o+=flower(cx,cy,r*.28,S.a,S.x,8)+motif('vase',S.m,S.a,cx-9,cy-r*1.35-20,18)+`<g transform="rotate(180 ${cx} ${cy})">${motif('vase',S.m,S.a,cx-9,cy-r*1.35-20,18)}</g>`}
 else if(t==='isfahan'){const r=fw*.3*k,p=[];for(let i=0;i<32;i++){const a=i/32*Math.PI*2,rr=i%2?r*.78:r;p.push([cx+Math.sin(a)*rr,cy-Math.cos(a)*rr*1.3])}o+=`<path d="M${cx},${cy-r*1.8} L${cx},${cy+r*1.8}" stroke="${S.m}" stroke-width="1.5"/>`+motif('shahabbasi',S.m,S.a,cx-8,cy-r*1.85-6,16)+`<g transform="rotate(180 ${cx} ${cy})">${motif('shahabbasi',S.m,S.a,cx-8,cy-r*1.85-6,16)}</g><polygon points="${pts(p)}" fill="${S.m}"/><path d="${scallop(cx,cy,r*.6,1.3,12)}" fill="${S.x}"/><path d="${scallop(cx,cy,r*.38,1.3,8)}" fill="${S.f}"/>`+motif('shahabbasi',S.a,S.m,cx-6,cy-6,12)}
 else if(t==='nain'){const w=fw*.24,h=fh*.3;o+=`<path d="M${cx},${cy-h} C${cx+w*1.3},${cy-h*.4} ${cx+w*1.3},${cy+h*.4} ${cx},${cy+h} C${cx-w*1.3},${cy+h*.4} ${cx-w*1.3},${cy-h*.4} ${cx},${cy-h}Z" fill="${S.m}"/><path d="M${cx},${cy-h*.7} C${cx+w*.85},${cy-h*.3} ${cx+w*.85},${cy+h*.3} ${cx},${cy+h*.7} C${cx-w*.85},${cy+h*.3} ${cx-w*.85},${cy-h*.3} ${cx},${cy-h*.7}Z" fill="${S.f}"/>`+motif('eslimi',S.x,S.m,cx-10,cy-10,20)+flower(cx,cy-h-6,4,S.m,S.f,6)+flower(cx,cy+h+6,4,S.m,S.f,6)}
 else if(t==='heriz'){const w=fw*.36*k,h=fh*.34*k;o+=`<path d="M${cx},${cy-h-14} L${cx},${cy+h+14}" stroke="${S.m}" stroke-width="3"/><rect x="${cx-5}" y="${cy-h-20}" width="10" height="8" fill="${S.m}" stroke="${S.a}"/><rect x="${cx-5}" y="${cy+h+12}" width="10" height="8" fill="${S.m}" stroke="${S.a}"/><polygon points="${stepped(cx,cy,w,h,5)}" fill="${S.m}" stroke="${S.a}" stroke-width="1.6"/><polygon points="${stepped(cx,cy,w*.55,h*.55,3)}" fill="${S.x}" stroke="${S.a}" stroke-width="1.2"/>`+motif('harshang',S.f,S.a,cx-9,cy-9,18)}
 else if(t==='hamadan'){const w=fw*.26*k,h=fh*.2*k;o+=`<path d="M${cx},${fy+8} L${cx},${fy+fh-8}" stroke="${S.m}" stroke-width="2.4"/>`+hookdia(cx,fy+12,6,7,S.m,null,null)+hookdia(cx,fy+fh-12,6,7,S.m,null,null)+`<polygon points="${stepped(cx,cy,w,h,4)}" fill="${S.m}" stroke="${S.x}" stroke-width="1.2"/>`+hookdia(cx,cy,w*.45,h*.45,S.a,null,S.x)}
 else if(t==='senneh'){const w=fw*.3,h=fh*.3;const hx=[[cx,cy-h],[cx+w,cy-h*.45],[cx+w,cy+h*.45],[cx,cy+h],[cx-w,cy+h*.45],[cx-w,cy-h*.45]];o+=`<clipPath id="sn${Math.round(R()*1e6)}"><polygon points="${pts(hx)}"/></clipPath><polygon points="${pts(hx)}" fill="${S.m}" stroke="${S.x}" stroke-width="1.5"/>`;for(let y=cy-h;y<cy+h;y+=6)for(let x=cx-w;x<cx+w;x+=6)if(Math.abs(x-cx)/w+Math.abs(y-cy)/h<.85)o+=motif('herati',S.x,S.b,x,y,5);o+=flower(cx,cy,5,S.x,S.m,6)}
 else if(t==='mazlaghan'){const w=fw*.34;let L=[],Rr=[];for(let y=fy+10;y<=fy+fh-10;y+=8){const z=((y-fy)/8)%2?5:0;L.push([cx-w-z,y]);Rr.unshift([cx+w+z,y])}o+=`<polygon points="${pts([[cx,fy+4],...Rr.reverse(),[cx,fy+fh-4],...L.reverse()])}" fill="${S.x}" opacity=".9"/>`;o=`<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="${S.a}"/><polygon points="${pts([[cx-w,fy+6],...(()=>{const a=[];for(let y=fy+6;y<=fy+fh-6;y+=7)a.push([cx-w-(((y-fy)/7)%2?6:0),y]);return a})(),[cx-w,fy+fh-6],[cx+w,fy+fh-6],...(()=>{const a=[];for(let y=fy+fh-6;y>=fy+6;y-=7)a.push([cx+w+(((y-fy)/7)%2?6:0),y]);return a})()])}" fill="${S.f}"/>`;o+=hookdia(cx,cy,w*.7,fh*.22,S.m,S.a,S.a)+hookdia(cx,cy,w*.3,fh*.1,S.a,null,null)}
 else if(t==='bijar'||t==='diamond'){const w=fw*.3*(t==='diamond'?k:1),h=fh*.26*(t==='diamond'?k:1);o+=`<path d="M${cx},${cy-h-16} L${cx},${cy+h+16}" stroke="${S.m}" stroke-width="2"/>`;for(const s of[-1,1])o+=`<polygon points="${pts([[cx,cy+s*(h+6)],[cx-7,cy+s*(h+18)],[cx+7,cy+s*(h+18)]])}" fill="${S.m}"/>`;o+=hookdia(cx,cy,w,h,S.m,S.a,t==='diamond'?S.a:null)+hookdia(cx,cy,w*.55,h*.55,S.x,null,null)+motif(t==='bijar'?'herati':'star',S.m,S.a,cx-6,cy-6,12)}
 else if(t==='bouquet'){o+=spray(cx,cy,22,S,R)}
 else if(t==='qashqai'||t==='lori'){const n=t==='lori'?4:3,step=fh/(n+.2);o+=`<path d="M${cx},${fy} L${cx},${fy+fh}" stroke="${S.m}" stroke-width="2"/>`;for(let i=0;i<n;i++){const y=fy+step*(i+.6),big=t==='qashqai'&&i===1?1.15:.9;const w=fw*.38*big*k,h=step*.48*big;o+=hookdia(cx,y,w,h,i%2?S.x:S.m,S.a,S.a)+hookdia(cx,y,w*.5,h*.5,i%2?S.m:S.a,null,null)+motif('star',S.f,S.a,cx-4,y-4,8)}}
 else if(t==='karaja'||t==='sarab'||t==='caucasian'||t==='kelardasht'||t==='shahsavan'){const n={karaja:3,sarab:5,caucasian:3,kelardasht:2,shahsavan:3}[t];const step=fh/n;o+=`<path d="M${cx},${fy} L${cx},${fy+fh}" stroke="${S.m}" stroke-width="2"/>`;for(let i=0;i<n;i++){const y=fy+step*(i+.5),r=Math.min(fw*.36,step*.42);if(t==='kelardasht')o+=motif('star',i%2?S.x:S.m,S.a,cx-r*1.2,y-r*1.2,r*2.4);else if(t==='shahsavan')o+=hookdia(cx,y,r*1.1,r,i%2?S.x:S.m,S.a,S.a)+hookdia(cx,y,r*.5,r*.45,S.a,null,null);else{o+=octa(cx,y,r,i%2&&t!=='sarab'?S.x:S.m)+octa(cx,y,r*.62,S.a)+motif(t==='sarab'?'hooked':'star',i%2?S.m:S.x,S.f,cx-r*.45,y-r*.45,r*.9);for(const s of[-1,1])o+=`<path d="M${cx-r*1.05},${y+s*r*.5} l${-4},0 l0,${s*4} M${cx+r*1.05},${y+s*r*.5} l4,0 l0,${s*4}" stroke="${S.m}" stroke-width="1.6" fill="none"/>`}}}
 else if(t==='prayer'||t==='tree'){if(t==='prayer'){o+=`<path d="M${fx},${fy} L${fx+fw},${fy} L${fx+fw},${fy+fh*.24} L${cx+fw*.28},${fy+fh*.24} L${cx+fw*.28},${fy+fh*.2} C${cx+fw*.2},${fy+fh*.06} ${cx-fw*.2},${fy+fh*.06} ${cx-fw*.28},${fy+fh*.2} L${cx-fw*.28},${fy+fh*.24} L${fx},${fy+fh*.24}Z" fill="${S.m}"/>`;for(const s of[-1,1])o+=`<g transform="translate(${cx+s*fw*.36-4} ${fy+fh*.05})"><rect width="8" height="10" rx="3" fill="${S.x}"/></g>`}o+=motif('tree',S.x,S.m,fx+fw*.12,fy+fh*(t==='prayer'?.26:.1),fw*.76);if(t==='prayer')o+=motif('tree',S.x,S.m,fx+fw*.12,fy+fh*.56,fw*.76)}
 return o;
}

function corners(c,S,fx,fy,fw,fh){if(!c)return '';let o='';const s=fw*.3;for(const[x,y,a]of[[fx,fy,0],[fx+fw,fy,90],[fx+fw,fy+fh,180],[fx,fy+fh,270]]){if(c==='curvy'){const q=s*.78;o+=`<g transform="rotate(${a} ${x} ${y})"><path d="M${x},${y} L${x+s},${y} C${x+s*.9},${y+s*.5} ${x+s*.5},${y+s*.9} ${x},${y+s}Z" fill="${S.m}" stroke="${S.a}" stroke-width=".8"/><path d="M${x+q},${y} C${x+q*.9},${y+q*.5} ${x+q*.5},${y+q*.9} ${x},${y+q}" fill="none" stroke="${S.a}" stroke-width=".5"/>`+flower(x+s*.24,y+s*.24,s*.15,S.a,S.x,8)+leaf(x+s*.24,y+s*.24,s*.34,0,S.x)+leaf(x+s*.24,y+s*.24,s*.34,90,S.x)+bud(x+s*.5,y+s*.36,s*.12,125,S.a,S.f)+bud(x+s*.36,y+s*.5,s*.12,145,S.a,S.f)+'</g>'}else o+=`<polygon transform="rotate(${a} ${x} ${y})" points="${pts([[x,y],[x+s,y],[x+s,y+s*.25],[x+s*.66,y+s*.25],[x+s*.66,y+s*.55],[x+s*.33,y+s*.55],[x+s*.33,y+s],[x,y+s]])}" fill="${S.m}" stroke="${S.a}" stroke-width="1"/>`}return o}

let uid=0;
function rugSpec(S,seed){
 const R=rnd(seed||7);uid++;DEF=new Map();DEF.body='';DU=uid;const W=120,H=FMT[S.fmt||'rug'];const bw=S.bw??12,gd=S.guards??2,kh=S.kilim?8:2;
 let s=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">`;
 { // knotted fringe: warp ends gathered in bundles of four, each tied off near the rug
  const fc=S.wool?'#d9cfb8':'#ece5d4',fd=shade(fc,-.22);let d='',kn='';const Rf=rnd((seed||7)+3);
  for(let x=6.2;x<=113.8;x+=3.6){for(const top of[1,0]){const y0e=top?6:H-6,dir=top?-1:1,len=5+Rf()*1.2;kn+=`<ellipse cx="${f1(x+1.2)}" cy="${f1(y0e+dir*1.6)}" rx="1.25" ry=".75" fill="${fc}" stroke="${fd}" stroke-width=".25"/>`;for(let q=0;q<4;q++){const sx=x+q*.8,w=(Rf()-.5)*1.4;d+=`M${f1(sx)},${y0e} L${f1(x+1.2+(q-1.5)*.3)},${f1(y0e+dir*1.6)} Q${f1(x+1.2+(q-1.5)*.5+w)},${f1(y0e+dir*len*.6)} ${f1(x+1.2+(q-1.5)*.7+w*1.4)},${f1(y0e+dir*len)} `}}}
  s+=`<path d="${d}" stroke="${fc}" stroke-width=".55" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${fd}" stroke-width=".18" fill="none" stroke-dasharray=".6 .9" opacity=".7"/>`+kn}
 // kilim ends
 const ky0=6,ky1=H-6;
 if(S.kilim){for(let i=0;i<4;i++){const col=[S.b,S.a,S.f,S.x][i%4];s+=`<rect x="4" y="${ky0+i*2}" width="112" height="2" fill="${col}"/><rect x="4" y="${ky1-2-i*2}" width="112" height="2" fill="${col}"/>`}}
 else s+=`<rect x="4" y="${ky0}" width="112" height="2" fill="#e7dfcc"/><rect x="4" y="${ky1-2}" width="112" height="2" fill="#e7dfcc"/>`;
 const x0=4,y0=ky0+kh,x1=116,y1=ky1-kh;
 s+=`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${shade(S.b,-.3)}"/>`;
 // guards outside
 let gx0=x0+1.2,gy0=y0+1.2,gx1=x1-1.2,gy1=y1-1.2;const gw=Math.max(1.4,bw*.13);
 const ring=(xa,ya,xb,yb,step,fn)=>{let o='';for(let x=xa;x<=xb+.01;x+=step)o+=fn(x,ya,0)+fn(x,yb,0);for(let y=ya+step;y<yb-step*.5;y+=step)o+=fn(xa,y,90)+fn(xb,y,90);return o};
 const guard=(i)=>{const col=i%2?S.x:S.a,pc=col===S.b?S.f:S.b,h=gw/2;s+=`<rect x="${f1(gx0)}" y="${f1(gy0)}" width="${f1(gx1-gx0)}" height="${f1(gy1-gy0)}" fill="${col}" stroke="${shade(S.b,-.55)}" stroke-width=".22"/>`;
  if(gw>1.9){if(i%2===0)s+=ring(gx0+h,gy0+h,gx1-h,gy1-h,gw*1.5,(x,y,r)=>`<path transform="rotate(${r} ${f1(x)} ${f1(y)})" d="M${f1(x-gw*.6)},${f1(y)} q${f1(gw*.3)},${f1(-gw*.42)} ${f1(gw*.6)},0 t${f1(gw*.6)},0" stroke="${pc}" stroke-width="${f1(gw*.16)}" fill="none"/>`);else s+=ring(gx0+h,gy0+h,gx1-h,gy1-h,gw*1.3,(x,y,r)=>`<path d="M${f1(x)},${f1(y-gw*.3)} l${f1(gw*.3)},${f1(gw*.3)} l${f1(-gw*.3)},${f1(gw*.3)} l${f1(-gw*.3)},${f1(-gw*.3)}Z" fill="${pc}"/>`)}
  gx0+=gw;gy0+=gw;gx1-=gw;gy1-=gw};
 for(let i=0;i<Math.ceil(gd/2);i++)guard(i);
 s+=`<rect x="${gx0}" y="${gy0}" width="${gx1-gx0}" height="${gy1-gy0}" fill="${S.b}"/>`;
 const ink=`stroke="${S.ink||shade(S.b,-.62)}" stroke-width=".32" stroke-linejoin="round"`;
 s+=`<g ${ink}>`+borderPaint(S.border,S,gx0,gy0,gx1,gy1,bw,R);
 if(bw>=8&&S.border!=='zigzag'){const geo=['starband','crab','running','reciprocal','zigzag'].includes(S.border);for(const[cx,cy]of[[gx0+bw/2,gy0+bw/2],[gx1-bw/2,gy0+bw/2],[gx0+bw/2,gy1-bw/2],[gx1-bw/2,gy1-bw/2]]){s+=`<rect x="${f1(cx-bw*.46)}" y="${f1(cy-bw*.46)}" width="${f1(bw*.92)}" height="${f1(bw*.92)}" fill="${S.b}" stroke="none"/>`+(geo?octa(cx,cy,bw*.38,S.a)+motif('star',S.x===S.a?S.m:S.x,S.b,cx-bw*.3,cy-bw*.3,bw*.6):flower(cx,cy,bw*.4,S.a,S.x===S.b?S.m:S.x,8)+flower(cx,cy,bw*.16,S.m===S.b?S.f:S.m,S.a,6))}}
 s+='</g>';
 gx0+=bw;gy0+=bw;gx1-=bw;gy1-=bw;
 for(let i=0;i<Math.floor(gd/2);i++)guard(i+1);
 const fx=gx0+.6,fy=gy0+.6,fw=gx1-gx0-1.2,fh=gy1-gy0-1.2;
 s+=`<rect x="${fx-.6}" y="${fy-.6}" width="${fw+1.2}" height="${fh+1.2}" fill="${S.a}"/><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="${S.f}"/>`;
 s+=`<clipPath id="fc${uid}"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}"/></clipPath><g clip-path="url(#fc${uid})">`;
 if(S.frame){s+=`<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="${S.b===S.a?S.x:'#c9a46c'}"/><polygon points="${pts([[fx+8,fy],[fx+fw-8,fy],[fx+fw,fy+12],[fx+fw,fy+fh-12],[fx+fw-8,fy+fh],[fx+8,fy+fh],[fx,fy+fh-12],[fx,fy+12]].map(([x,y])=>[x+(x<fx+fw/2?6:-6),y+(y<fy+fh/2?6:-6)]))}" fill="${S.f}"/>`}
 if(!S.abrash&&!S.flat){const Ra=rnd((seed||7)+11);for(let y=fy;y<fy+fh;y+=4+Ra()*8)if(Ra()<.4)s+=`<rect x="${fx}" y="${f1(y)}" width="${fw}" height="${f1(2+Ra()*5)}" fill="${shade(S.f,Ra()<.5?.07:-.06)}" opacity=".55"/>`}
 if(S.abrash)for(let y=fy;y<fy+fh;y+=9)if(R()<.35)s+=`<rect x="${fx}" y="${y}" width="${fw}" height="${3+R()*6}" fill="${shade(S.f,.12)}" opacity=".6"/>`;
 s+=`<g ${['gabbeh','jajim','kilim'].includes(S.field)?'':ink}>`+fieldPaint(S.field,S,fx,fy,fw,fh,R)+`</g><g ${ink}>`+corners(S.corners,S,fx,fy,fw,fh)+medPaint(S.med,S,fx,fy,fw,fh,R)+'</g>';
 s+='</g>';
 {const sc=shade(S.b,-.35);for(const x of[x0,x1])s+=`<path d="M${x},${y0} L${x},${y1}" stroke="${sc}" stroke-width="1.5"/><path d="M${x},${y0} L${x},${y1}" stroke="${shade(sc,.35)}" stroke-width="1.5" stroke-dasharray=".35 .55"/>`}
 if(!S.flat){const pw=x1-x0,ph=y1-y0;s+=`<defs><pattern id="kn${uid}" width="1.5" height="1.3" patternUnits="userSpaceOnUse"><path d="M0,0H1.5M0,0V1.3" stroke="#000" stroke-opacity=".1" stroke-width=".28"/><ellipse cx=".75" cy=".65" rx=".42" ry=".33" fill="#fff" fill-opacity=".06"/></pattern><filter id="wn${uid}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="1.3 .8" numOctaves="2" seed="${(seed||7)%97}"/><feColorMatrix values="0 0 0 0 .1 0 0 0 0 .06 0 0 0 0 .04 1.7 0 0 0 -.72"/></filter><linearGradient id="sh${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs><g pointer-events="none"><rect x="${x0}" y="${y0}" width="${pw}" height="${ph}" fill="url(#kn${uid})"/><rect x="${x0}" y="${y0}" width="${pw}" height="${ph}" filter="url(#wn${uid})" opacity=".32"/><rect x="${x0}" y="${y0}" width="${pw}" height="${ph}" fill="url(#sh${uid})"/></g>`}
 s+=`<defs>${DEF.body}</defs></svg>`;DEF=null;return s;
}
function rug(c,lay,seed){const base=LAYSPEC[lay]||LAYSPEC.med;return rugSpec(Object.assign({f:c[0],b:c[1],a:c[2],m:c[1],x:c[2]},base),seed)}
function rugFor(r){const S=SPEC[r.id];if(!S)return rug(r.c,r.lay,hash(r.id));return rugSpec(Object.assign({wool:(r.fd||[])[0]==='wool'},S),hash(r.id))}

// ---------- knot diagrams (viewBox 0 0 160 150)
const WARP='#efe6cf',WARPS='#b9a77f';
function knot(kind,pile='#a3242b',weft='#4a6fa5'){
 const P=`stroke="${pile}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
 const warpAt=x=>`<rect x="${x-4}" y="4" width="8" height="142" rx="3" fill="${WARP}" stroke="${WARPS}"/>`;
 const over=(x,y0,y1)=>`<rect x="${x-4}" y="${y0}" width="8" height="${y1-y0}" fill="${WARP}" stroke="${WARPS}"/>`;
 const wefts=(xs,ys)=>ys.map((y,i)=>`<path d="M2,${y} L158,${y}" stroke="${weft}" stroke-width="5"/>`+xs.filter((_,j)=>(j+i)%2===0).map(x=>over(x,y-4,y+4)).join('')).join('');
 const sym=(a,b)=>{const m=(a+b)/2;return `<path ${P} d="M${m-3},12 L${m-3},40 C${m-3},48 ${a+6},52 ${a},52 C${a-14},52 ${a-14},64 ${a-4},64 L${b+4},64 C${b+14},64 ${b+14},52 ${b},52 C${b-6},52 ${m+3},48 ${m+3},40 L${m+3},12"/>`+over(a,47,57)+over(b,47,57)};
 const asym=(a,b,left)=>{const m=(a+b)/2;const d=left?1:-1;if(!left){[a,b]=[b,a]}return `<path ${P} d="M${a-9*d},12 L${a-9*d},50 C${a-9*d},58 ${a-4*d},62 ${a},62 L${b},62 C${b+14*d},62 ${b+14*d},46 ${b},46 C${b-6*d},46 ${m+3*d},44 ${m+3*d},38 L${m+3*d},12"/>`+over(a,57,67)+over(b,57,67)};
 let s=`<svg viewBox="0 0 160 150" xmlns="http://www.w3.org/2000/svg">`;
 if(kind==='sym'||kind==='asymL'||kind==='asymR'){const xs=[30,58,102,130];s+=xs.map(warpAt).join('')+wefts(xs,[96,110]);s+=kind==='sym'?sym(30,58)+sym(102,130):asym(30,58,kind==='asymL')+asym(102,130,kind==='asymL')}
 else if(kind==='jufti'){const xs=[22,38,122,138];s+=xs.map(warpAt).join('')+wefts(xs,[96,110]);const a=30,b=130,m=80;s+=`<path ${P} d="M${m-3},12 L${m-3},40 C${m-3},50 ${a+14},52 ${a},52 C${a-20},52 ${a-20},66 ${a-6},66 L${b+6},66 C${b+20},66 ${b+20},52 ${b},52 C${b-14},52 ${m+3},50 ${m+3},40 L${m+3},12"/>`+xs.map(x=>over(x,47,57)).join('')}
 else if(kind==='tibetan'){const xs=[20,44,68,92,116,140];s+=xs.map(warpAt).join('')+wefts(xs,[110,122]);s+=`<rect x="2" y="66" width="156" height="8" rx="4" fill="#3a2a22"/>`;let d='M10,14';for(let i=0;i<6;i++){const x=20+i*24;d+=` C${x-6},40 ${x-12},84 ${x},84 C${x+12},84 ${x+10},56 ${x+12},40`}s+=`<path ${P} d="${d}"/>`+xs.map(x=>over(x,34,48)).join('')}
 else if(kind==='spanish'){const xs=[24,48,72,96,120,144];s+=xs.map(warpAt).join('')+wefts(xs,[100,114]);for(const x of[24,72,120])s+=`<path ${P} d="M${x-6},12 L${x-6},40 C${x-6},48 ${x-13},50 ${x-13},58 C${x-13},68 ${x+13},68 ${x+13},58 C${x+13},50 ${x+6},48 ${x+6},40 L${x+6},12"/>`+over(x,38,52)}
 return s+'</svg>';
}

// ---------- back of a rug, magnified (viewBox 0 0 240 150)
const WC={blue:'#4a6fa5',red:'#b8463c',brown:'#5a3d2b'};
function back(r){
 const R=rnd(hash(r.id));const kn=r.kn[0],wf=r.wf[0]||2,dep=r.dep||'slight';
 const cotton=(r.fd||[])[0]!=='wool';const wcol=WC[(r.wc||[])[0]]||(cotton?'#ece5d4':'#cdbf9f');
 const jufti=kn==='j',cw=jufti?40:20,rows=5,rh=wf===1?24:wf===3?32:28;
 const cols=Math.floor(232/cw);
 let s=`<svg viewBox="0 0 240 ${rows*rh+14}" xmlns="http://www.w3.org/2000/svg"><rect width="240" height="${rows*rh+14}" fill="${shade(r.c[1],-.35)}"/>`;
 for(let i=0;i<rows;i++){
  const y=8+i*rh;
  // wefts below this knot row
  const wy=y+18;
  if(wf===1){for(let j=0;j<cols;j++)s+=`<rect x="${6+j*cw+cw*.3}" y="${wy-1}" width="${cw*.45}" height="4" rx="1.5" fill="${wcol}"/>`}
  else if(wf===2){s+=`<rect x="0" y="${wy}" width="240" height="2.5" fill="${wcol}" opacity=".9"/><rect x="0" y="${wy+5}" width="240" height="2.5" fill="${wcol}" opacity=".9"/>`}
  else{s+=`<rect x="0" y="${wy-1}" width="240" height="2" fill="${wcol}"/><rect x="0" y="${wy+3}" width="240" height="5" fill="${wcol}"/><rect x="0" y="${wy+10}" width="240" height="2" fill="${wcol}"/>`}
  for(let j=0;j<cols;j++){
   const x=6+j*cw+cw/2,col=r.c[Math.floor(R()*3)],st=shade(col,-.35);
   const bump=(bx,rx,ry)=>`<ellipse cx="${bx}" cy="${y+8}" rx="${rx}" ry="${ry}" fill="${col}" stroke="${st}" stroke-width="1"/>`;
   const sp=jufti?10:4.6;
   if(dep==='deep')s+=bump(x,jufti?12:6.5,8);
   else if(kn==='s'||kn==='j')s+=bump(x-sp,jufti?8:4.2,7.5)+bump(x+sp,jufti?8:4.2,7.5);
   else s+=bump(x-sp+.5,5,7.5)+bump(x+sp+.8,dep==='level'?3.4:2.6,dep==='level'?6.5:5.5);
  }
 }
 return s+'</svg>';
}
const backCaption=r=>{const kn={s:'symmetric knots: two equal bumps',a:'asymmetric knots: one full bump and one smaller',j:'jufti knots spanning four warps'}[r.kn[0]];const wf={1:'one weft, visible as dashes between rows',2:'two wefts between rows',3:'three wefts, a thick one in the middle'}[r.wf[0]||2];const dep={deep:'deep warp depression, so only one bump per knot shows',slight:'slight depression',level:'level warps (supple rug)'}[r.dep||'slight'];const wc={blue:'blue wefts',red:'red-dyed wefts',brown:'dark brown wefts'}[(r.wc||[])[0]]||'undyed wefts';return `Typical back, magnified: ${kn}; ${wf}; ${wc}; ${dep}.`};

// ---------- anatomy of a rug (viewBox 0 0 300 440), numbered markers
function anatomy(){
 const f='#a3242b',bd='#1f2d5c',ac='#d9a521',iv='#efe6d2';
 let s=`<svg viewBox="0 0 300 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Parts of a Persian rug, numbered">`;
 for(let x=40;x<=260;x+=5)s+=`<path d="M${x},6 L${x},30 M${x},410 L${x},434" stroke="#d9cfb8" stroke-width="2"/>`;
 s+=`<rect x="30" y="28" width="240" height="384" fill="${bd}"/><rect x="34" y="30" width="232" height="10" fill="${iv}"/><rect x="34" y="400" width="232" height="10" fill="${iv}"/>`;
 for(let x=38;x<262;x+=8)s+=`<path d="M${x},32 l4,6 l4,-6 M${x},402 l4,6 l4,-6" stroke="${f}" fill="none" stroke-width="1.5"/>`;
 s+=`<rect x="28" y="40" width="6" height="360" fill="#7a5a3a"/><rect x="266" y="40" width="6" height="360" fill="#7a5a3a"/>`;
 s+=`<rect x="36" y="42" width="228" height="356" fill="${ac}"/><rect x="40" y="46" width="220" height="348" fill="${bd}"/>`;
 for(let x=48;x<=236;x+=22){s+=motif('shahabbasi',ac,f,x,48,18)+motif('shahabbasi',ac,f,x,374,18)}
 for(let y=72;y<=352;y+=22){s+=motif('shahabbasi',ac,f,42,y,18)+motif('shahabbasi',ac,f,240,y,18)}
 s+=`<rect x="62" y="68" width="176" height="304" fill="${ac}"/><rect x="66" y="72" width="168" height="296" fill="${iv}"/><rect x="69" y="75" width="162" height="290" fill="${f}"/>`;
 let i=0;for(let y=80;y<360;y+=22){for(let x=74+(i%2?11:0);x<226;x+=22)s+=motif('henna',ac,iv,x,y,12);i++}
 for(const[x,y,a]of[[69,75,0],[231,75,90],[231,365,180],[69,365,270]])s+=`<path transform="rotate(${a} ${x} ${y})" d="M${x},${y} L${x+60},${y} C${x+56},${y+28} ${x+28},${y+52} ${x},${y+60}Z" fill="${bd}" stroke="${ac}" stroke-width="2"/>`;
 const cx=150,cy=220;
 s+=`<path d="M${cx},${cy-110} L${cx},${cy+110}" stroke="${bd}" stroke-width="3"/><ellipse cx="${cx}" cy="${cy-96}" rx="16" ry="12" fill="${bd}" stroke="${ac}" stroke-width="2"/><ellipse cx="${cx}" cy="${cy+96}" rx="16" ry="12" fill="${bd}" stroke="${ac}" stroke-width="2"/>`;
 s+=`<path d="${scallop(cx,cy,48,1.35,18)}" fill="${bd}" stroke="${ac}" stroke-width="2"/><ellipse cx="${cx}" cy="${cy}" rx="32" ry="44" fill="${iv}"/>`+motif('herati',f,bd,cx-22,cy-22,44);
 s+=`<rect x="125" y="50" width="50" height="14" rx="3" fill="${iv}" stroke="${ac}"/><path d="M132,57 q6,-6 12,0 t12,0 t12,0" stroke="${bd}" fill="none" stroke-width="1.5"/>`;
 const mk=[[1,250,16],[2,250,35],[3,275,250],[4,51,190],[5,64,280],[6,110,300],[7,150,232],[8,180,124],[9,90,96],[10,186,57]];
 s+=mk.map(([n,x,y])=>`<g data-n="${n}"><circle cx="${x}" cy="${y}" r="10" fill="#fff" stroke="#111" stroke-width="1.5"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="12" font-weight="700" fill="#111" style="paint-order:normal;stroke:none">${n}</text></g>`).join('');
 return s+'</svg>';
}

window.FarshDraw={rug,rugFor,knot,back,backCaption,anatomy,motif:(name,a='#a3242b',b='#1f2d5c',c,d)=>`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" stroke="rgba(30,18,12,.5)" stroke-width=".6" stroke-linejoin="round">${(M[name]||M.star)(a,b,c,d)}</svg>`,hash,SPEC,MKEYS:Object.keys(M),rugSpec,M};
})();
