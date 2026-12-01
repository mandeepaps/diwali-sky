/* Diwali core: sound, fireworks engine, toast, reveal, share helpers */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBILE=matchMedia('(pointer:coarse)').matches;
const PAL=[['#C0362E','#FF8A7A'],['#FFC24A','#FFF4C2'],['#F4EEE6','#FFC24A'],['#FF8A7A','#F4EEE6'],['#FF9F1C','#FFC24A'],['#C0362E','#FFC24A'],['#FF8A7A','#FF9F1C']];
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];

/* sound */
let ac=null,master=null,soundOn=true,noiseBuf=null;
try{if(localStorage.getItem('dw-sound')==='0')soundOn=false}catch(e){}
function A(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=8;master=ac.createGain();master.gain.value=.9;master.connect(comp).connect(ac.destination);
 noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const c=noiseBuf.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
 if(ac.state==='suspended')ac.resume();return ac}
function noise(t,dur,type,f0,f1,vol,q=1){const a=A();if(!a)return;const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseBuf;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.02,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl).connect(g).connect(master);s.start(t,Math.random());s.stop(t+dur+.05)}
function osc(t,f0,f1,dur,vol,type='sine'){const a=A();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.05)}
let lastBang=0;
const S={
 whoosh(d=1){if(!soundOn)return;const a=A();if(!a)return;const t=a.currentTime;noise(t,d,'bandpass',500,2600,.07,2)},
 bang(sz=1){if(!soundOn)return;const a=A();if(!a)return;const t=a.currentTime;if(t-lastBang<.05)return;lastBang=t;noise(t,.9*sz,'lowpass',2400,180,.55*sz);osc(t,120,38,.5*sz,.5*sz)},
 crackle(n=18){if(!soundOn)return;const a=A();if(!a)return;const t=a.currentTime+.25;for(let i=0;i<n;i++)noise(t+Math.random()*1.1,.03,'highpass',3000,5000,.12)},
 fizz(d){if(!soundOn)return;const a=A();if(!a)return;noise(a.currentTime,d,'highpass',2500,4500,.09,.7)},
 tink(f=1320){if(!soundOn)return;const a=A();if(!a)return;const t=a.currentTime;osc(t,f,f*.98,.35,.08);osc(t+.05,f*1.5,f*1.48,.3,.05)},
 blip(f=660,d=.08){if(!soundOn)return;const a=A();if(!a)return;osc(a.currentTime,f,f,d,.1,'triangle')},
 good(){if(!soundOn)return;const a=A();if(!a)return;const t=a.currentTime;[784,988,1175].forEach((f,i)=>osc(t+i*.07,f,f,.18,.08,'triangle'))},
 bad(){if(!soundOn)return;const a=A();if(!a)return;const t=a.currentTime;osc(t,300,120,.35,.14,'sawtooth')},
 win(){if(!soundOn)return;const a=A();if(!a)return;const t=a.currentTime;[523,659,784,1047,784,1047].forEach((f,i)=>osc(t+i*.11,f,f,.25,.09,'triangle'))},
 big(){if(!soundOn)return;const a=A();if(!a)return;const t=a.currentTime;noise(t,2,'lowpass',3000,90,.9);osc(t,90,24,1.4,.9);this.crackle(40)},
 get on(){return soundOn}
};
const sndBtn=$('#snd');
if(sndBtn){sndBtn.setAttribute('aria-pressed',soundOn);sndBtn.onclick=()=>{soundOn=!soundOn;sndBtn.setAttribute('aria-pressed',soundOn);try{localStorage.setItem('dw-sound',soundOn?'1':'0')}catch(e){};if(soundOn)S.tink()}}

/* fireworks */
const cv=$('#fx');let cx=null,W=innerWidth,H=innerHeight,DPR=1;
function size(){if(!cv)return;DPR=Math.min(devicePixelRatio||1,MOBILE?1.5:2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}
if(cv){cx=cv.getContext('2d');size();addEventListener('resize',size,{passive:true})}
const CAP=MOBILE?1300:2400;let P=[],R=[],running=false,last=0,idle=0,mPts=null;
function letterPts(){if(mPts)return mPts;const c=document.createElement('canvas'),k=c.getContext('2d');c.width=c.height=120;k.fillStyle='#fff';k.font='italic 120px "Instrument Serif", Georgia, serif';k.textAlign='center';k.textBaseline='middle';k.fillText('M',60,66);const d=k.getImageData(0,0,120,120).data,pts=[];for(let y=0;y<120;y+=4)for(let x=0;x<120;x+=4)if(d[(y*120+x)*4+3]>128)pts.push([x-60,y-60]);mPts=pts;return pts}
function part(x,y,vx,vy,c,o={}){if(P.length<CAP)P.push({x,y,vx,vy,c,life:0,max:o.max||rnd(55,85),g:o.g??.06,drag:o.drag??.975,s:o.s||rnd(1.4,2.4),tw:o.tw||0,split:o.split||0,trail:o.trail||0})}
function explode(x,y,type,pal,silent){if(!cx)return;pal=pal||pick(PAL);
 switch(type){
 case 'ring':{const k=RM?24:70,sp=rnd(3.6,4.6);for(let i=0;i<k;i++){const a=i/k*Math.PI*2;part(x,y,Math.cos(a)*sp,Math.sin(a)*sp,pal[i%2],{g:.04})}break}
 case 'heart':{const k=RM?30:80;for(let i=0;i<k;i++){const t=i/k*Math.PI*2,hx=16*Math.pow(Math.sin(t),3),hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));part(x,y,hx*.26,hy*.26,pal[i%2],{g:.03,drag:.97,max:80})}break}
 case 'willow':{const k=RM?30:110;for(let i=0;i<k;i++){const a=Math.random()*Math.PI*2,sp=rnd(1,4.2);part(x,y,Math.cos(a)*sp,Math.sin(a)*sp,i%3?'#FFC24A':'#FFF4C2',{g:.045,drag:.985,max:rnd(110,150),tw:1,s:rnd(1.2,2)})}S.crackle(24);break}
 case 'crossette':{const k=RM?10:22;for(let i=0;i<k;i++){const a=i/k*Math.PI*2,sp=rnd(3,4.2);part(x,y,Math.cos(a)*sp,Math.sin(a)*sp,pal[0],{split:1,max:42,g:.04,s:2.4})}break}
 case 'M':{for(const [px,py] of letterPts())part(x,y,px*.09+rnd(-.2,.2),py*.09+rnd(-.2,.2),Math.random()<.5?pal[0]:pal[1],{drag:.92,g:.012,max:rnd(90,120),s:rnd(1.6,2.4),tw:.5});break}
 case 'mini':{for(let i=0;i<(RM?10:28);i++){const a=Math.random()*Math.PI*2,v=rnd(1,3.2);part(x,y,Math.cos(a)*v,Math.sin(a)*v,pal[i%2],{max:rnd(25,45),g:.05})}break}
 default:{const k=RM?30:rnd(80,120)|0,sp=rnd(4,6);for(let i=0;i<k;i++){const a=Math.random()*Math.PI*2,v=Math.pow(Math.random(),.45)*sp;part(x,y,Math.cos(a)*v,Math.sin(a)*v,pal[i%2],{trail:Math.random()<.3?1:0})}}
 }
 if(!silent)S.bang(type==='mini'?.35:rnd(.6,1));go()}
const TYPES=['peony','peony','ring','willow','crossette','heart','peony','M'];
function rocket(tx,ty,type){if(!cx)return;const x0=tx+rnd(-60,60),y0=H+10,f=rnd(50,64);R.push({x:x0,y:y0,vx:(tx-x0)/f,vy:(ty-y0)/f,f,t:0,type:type||pick(TYPES),pal:pick(PAL)});S.whoosh(f/60);go()}
function sparkAt(x,y,n=16,cols){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=rnd(.5,3.5);part(x,y,Math.cos(a)*sp,Math.sin(a)*sp,pick(cols||['#FFF4C2','#FFC24A','#fff','#FF9F1C']),{g:.05,max:rnd(14,28),s:rnd(1,1.8),tw:.5})}go()}
function confettiAt(el,n=40){const r=el.getBoundingClientRect();explode(r.left+r.width/2,r.top+r.height/2,'mini',pick(PAL),true);sparkAt(r.left+r.width/2,r.top+r.height/2,n)}
function show(n=6){for(let i=0;i<n;i++)setTimeout(()=>rocket(rnd(W*.12,W*.88),rnd(H*.12,H*.42),i===n-1?'M':undefined),i*260)}
function go(){if(!cx)return;if(!running){running=true;last=performance.now();requestAnimationFrame(tick)}}
function tick(now){const dt=Math.min(3,(now-last)/16.67);last=now;
 cx.globalCompositeOperation='destination-out';cx.fillStyle=`rgba(0,0,0,${RM?.5:.22})`;cx.fillRect(0,0,W,H);cx.globalCompositeOperation='lighter';
 for(let i=R.length-1;i>=0;i--){const r=R[i];r.t+=dt;r.x+=r.vx*dt+Math.sin(r.t*.5)*.3;r.y+=r.vy*dt;part(r.x,r.y,rnd(-.3,.3),rnd(.5,1.5),'#FFC24A',{max:18,g:.02,s:1.4});cx.fillStyle='#FFF4C2';cx.beginPath();cx.arc(r.x,r.y,2.4,0,7);cx.fill();if(r.t>=r.f){R.splice(i,1);explode(r.x,r.y,r.type,r.pal)}}
 const nP=[];
 for(const p of P){p.life+=dt;if(p.life>=p.max)continue;const dr=Math.pow(p.drag,dt);p.vx*=dr;p.vy=p.vy*dr+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.split&&p.life>36){for(let k=0;k<4;k++){const a=k*Math.PI/2+rnd(-.3,.3);part(p.x,p.y,Math.cos(a)*2.2,Math.sin(a)*2.2,'#FFF4C2',{max:30,g:.04,s:1.5})}continue}
  if(p.trail&&Math.random()<.4)part(p.x,p.y,0,0,p.c,{max:14,g:.03,s:p.s*.6});
  let al=1-p.life/p.max;if(p.tw&&Math.random()<p.tw*.35)al*=.2;cx.globalAlpha=al;cx.fillStyle=p.c;const s=p.s*(.6+al*.6);cx.fillRect(p.x-s/2,p.y-s/2,s,s);nP.push(p)}
 P=nP;cx.globalAlpha=1;
 if(P.length||R.length){idle=0;requestAnimationFrame(tick)}else if(++idle<40)requestAnimationFrame(tick);else{cx.clearRect(0,0,W,H);running=false}}

/* sky taps (opt-in with body[data-sky]) */
if(document.body.dataset.sky!==undefined){addEventListener('pointerdown',e=>{if(e.button>0)return;if(e.target.closest('button,a,input,textarea,select,label,form,.card,.bar,.menu,canvas:not(#fx),.noshoot'))return;rocket(e.clientX,Math.max(80,e.clientY))},{passive:true})}

/* toast */
function toast(t,k='Diwali update',ms=3200){const el=$('#toast');if(!el)return;$('#toastK').textContent=k;$('#toastT').textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),ms)}

/* bang effects */
function shake(){document.body.classList.remove('shake');void document.body.offsetWidth;document.body.classList.add('shake');setTimeout(()=>document.body.classList.remove('shake'),700)}
function flash(){const f=$('#flash');if(!f)return;f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
function reveal(){$$('.reveal:not(.in)').forEach(el=>io.observe(el))}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reveal);else reveal();

/* share helpers */
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity=0;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();return ok}}
const wa=(text,url)=>`https://wa.me/?text=${encodeURIComponent(text+(url?' '+url:''))}`;
const pageURL=p=>{const base=/^https?:/.test(location.protocol)?location.origin:'https://diwali.itsmandeep.in';return base+p};
function downloadCanvas(c,name){c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png')}
async function shareCanvas(c,name,text,url){if(navigator.canShare){const blob=await new Promise(r=>c.toBlob(r,'image/png'));const file=new File([blob],name,{type:'image/png'});if(navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text:text+(url?' '+url:'')});return true}catch(e){return false}}}window.open(wa(text,url),'_blank','noopener');return true}

window.DW={reveal,S,A,rocket,explode,sparkAt,confettiAt,show,toast,shake,flash,copy,wa,pageURL,downloadCanvas,shareCanvas,rnd,pick,RM,MOBILE,PAL,get W(){return W},get H(){return H}};
})();
