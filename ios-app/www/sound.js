// Farsh sound: two small effects, synthesised live with the Web Audio API.
// 1) a short loom sound (comb beats and a knot snip) when moving between sections;
// 2) a soft hand-across-wool brush when the tassels are touched. Each can be switched off.
(()=>{
const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
const KEY='farsh.sound.v2';let pref={tabs:true,wool:true};try{Object.assign(pref,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(pref))}catch{}};
let ctx=null,out,noiseBuf;
const rnd=(a,b)=>a+Math.random()*(b-a);
const init=()=>{if(ctx)return ctx;ctx=new AC();out=ctx.createGain();out.gain.value=.8;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;out.connect(comp).connect(ctx.destination);
 const n=ctx.sampleRate*2;noiseBuf=ctx.createBuffer(1,n,ctx.sampleRate);const d=noiseBuf.getChannelData(0);let b=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;b=(b+.02*w)/1.02;d[i]=w*.7+b*3}return ctx};
const ready=()=>{if(!ctx)init();if(ctx.state!=='running')ctx.resume();const b=document.getElementById('sndBtn');if(b){b.classList.add('play');clearTimeout(ready.t);ready.t=setTimeout(()=>b.classList.remove('play'),900)}return ctx};
const noise=()=>{const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.loopStart=Math.random();return s};
const env=(g,t,a,peak,dec)=>{g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)};
// ---- loom: weft swish, two comb beats, a knot snip ----
const thump=(t,v)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(48,t+.16);env(g,t,.003,.45*v,.2);o.connect(g).connect(out);o.start(t);o.stop(t+.3);
 const n=noise(),f=ctx.createBiquadFilter(),g2=ctx.createGain();f.type='bandpass';f.frequency.value=700;f.Q.value=.9;env(g2,t,.002,.35*v,.07);n.connect(f).connect(g2).connect(out);n.start(t);n.stop(t+.12)};
const snip=(t,v)=>{for(const dt of [0,.035]){const n=noise(),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='highpass';f.frequency.value=rnd(3500,5200);env(g,t+dt,.001,.12*v,.025);n.connect(f).connect(g).connect(out);n.start(t+dt);n.stop(t+dt+.05)}};
const swish=(t,dur,f0,f1,v)=>{const n=noise(),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(f0,t);f.frequency.linearRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+dur*.35);g.gain.linearRampToValueAtTime(0.0001,t+dur);n.connect(f).connect(g).connect(out);n.start(t);n.stop(t+dur+.05)};
let lastLoom=0;
const loom=()=>{if(!pref.tabs)return;ready();const t=ctx.currentTime+.02;if(t-lastLoom<.5)return;lastLoom=t;
 swish(t,.32,900,2200,.06);thump(t+.3,.75);thump(t+.62,1);snip(t+.95,.8)};
// ---- wool: a soft, fibrous brush ----
const brush=(strength=1,dur=.45)=>{if(!pref.wool)return;ready();const t=ctx.currentTime+.01;const v=Math.min(1,strength);
 const n=noise(),hp=ctx.createBiquadFilter(),bp=ctx.createBiquadFilter(),g=ctx.createGain(),am=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain();
 hp.type='highpass';hp.frequency.value=500;bp.type='bandpass';bp.Q.value=.7;bp.frequency.setValueAtTime(rnd(1500,2000),t);bp.frequency.linearRampToValueAtTime(rnd(2600,3400),t+dur);
 lfo.type='sawtooth';lfo.frequency.value=rnd(28,46);lg.gain.value=.45;am.gain.value=.55;lfo.connect(lg).connect(am.gain);
 g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(.16*v,t+dur*.25);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 n.connect(hp).connect(bp).connect(am).connect(g).connect(out);n.start(t);lfo.start(t);n.stop(t+dur+.05);lfo.stop(t+dur+.05)};
// ---- hooks: section changes and tassels ----
const viewOf=h=>{h=(h||'').replace(/^#/,'')||'identify';if(h.startsWith('region-'))return'regions';if(h.startsWith('studio='))return'studio';return h};
let view=viewOf(location.hash);
addEventListener('hashchange',()=>{const v=viewOf(location.hash);if(v!==view){view=v;loom()}});
let lastMove=0;
['fringeTop','fringeEnd'].forEach(id=>{const el=document.getElementById(id);if(!el)return;
 el.addEventListener('pointerdown',()=>brush(1,.5));
 let lx=null,lt=0;el.addEventListener('pointermove',e=>{const now=performance.now();if(lx!==null){const sp=Math.abs(e.clientX-lx)/Math.max(1,now-lt);if(sp>.25&&now-lastMove>140){lastMove=now;brush(Math.min(1,sp/1.5),.3)}}lx=e.clientX;lt=now});
 el.addEventListener('pointerleave',()=>{lx=null})});
// ---- UI: small dock with two switches ----
const dock=document.createElement('div');dock.className='snd';dock.innerHTML=`<button class="snd-btn" id="sndBtn" aria-expanded="false" aria-label="Sound settings"><span class="snd-eq"><i></i><i></i><i></i><i></i></span></button>
<div class="snd-panel" id="sndPanel" hidden><div class="snd-head"><b>Sound</b></div>
<div class="snd-tog"><label><input type="checkbox" data-l="tabs"> Loom sound when changing sections</label><label><input type="checkbox" data-l="wool"> Wool sound when touching the tassels</label></div></div>`;document.body.appendChild(dock);
const $=id=>document.getElementById(id);
const ui=()=>{const any=pref.tabs||pref.wool;$('sndBtn').classList.toggle('on',any);$('sndBtn').setAttribute('aria-label',any?'Sound on: settings':'Sound off: settings');dock.querySelectorAll('[data-l]').forEach(i=>i.checked=!!pref[i.dataset.l])};
$('sndBtn').onclick=()=>{const p=$('sndPanel');p.hidden=!p.hidden;$('sndBtn').setAttribute('aria-expanded',!p.hidden)};
dock.addEventListener('change',e=>{const l=e.target.dataset.l;if(!l)return;pref[l]=e.target.checked;save();ui();if(pref[l]){if(l==='tabs'){lastLoom=0;loom()}else brush(1,.5)}});
document.addEventListener('pointerdown',()=>{if(pref.tabs||pref.wool)ready()},{capture:true,once:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sndPanel').hidden){$('sndPanel').hidden=true;$('sndBtn').setAttribute('aria-expanded','false')}});
document.addEventListener('click',e=>{if(!dock.contains(e.target)&&!$('sndPanel').hidden){$('sndPanel').hidden=true;$('sndBtn').setAttribute('aria-expanded','false')}});
ui();
})();
