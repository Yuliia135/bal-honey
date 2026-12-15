/* Scroll story and interactive honey animations for the Bal concept.
   Runs once on the client after the page markup is in place. */
export function startExperience(HONEYS, onCheckout) {
  if (typeof window === 'undefined' || window.__balStarted) return;
  window.__balStarted = true;
const H=HONEYS.map(h=>({n:h.name,o:h.origin,p:h.price,img:h.image,handle:h.handle,cur:h.currency}));
const money=(v,c)=>new Intl.NumberFormat('en-IE',{style:'currency',currency:c||'EUR'}).format(v);
const jar=h=>`<img class="jarpic" src="${h.img}" alt="Jar of ${h.n} honey" width="420" height="475" loading="lazy">`;
document.getElementById('jars').innerHTML=H.map(h=>`<div class="jar">${jar(h)}<b>${h.n}</b><small>${h.o} · ${money(h.p,h.cur)}</small></div>`).join('');
let size=6,set=[0,1,4,5];
const sizes=document.getElementById('sizes'),opts=document.getElementById('opts'),wood=document.getElementById('wood'),addBtn=document.getElementById('add'),msg=document.getElementById('cartmsg');
const draw=()=>{
 sizes.innerHTML=[3,4,6].map(n=>`<button type="button" aria-pressed="${n===size}" data-n="${n}">Tray of ${n}</button>`).join('');
 opts.innerHTML=H.map((h,i)=>`<button type="button" class="opt" aria-pressed="${set.includes(i)}" data-i="${i}">${jar(h)}<b>${h.n}</b><small>${money(h.p/2,h.cur)}</small></button>`).join('');
 wood.style.gridTemplateColumns=`repeat(${size===4?2:3},1fr)`;
 wood.innerHTML=Array.from({length:size},(_,k)=>`<div class="cell">${set[k]!=null?jar(H[set[k]]):'Empty'}</div>`).join('');
 const l=size-set.length;
 document.getElementById('left').textContent=l>0?`Pick ${l} more to fill the tray.`:'Your tray is full.';
 document.getElementById('sum').textContent=money(set.reduce((a,i)=>a+H[i].p/2,0)+4,H[0]&&H[0].cur);
 addBtn.disabled=l>0;
};
sizes.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;size=+b.dataset.n;set=set.slice(0,size);draw()});
opts.addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b)return;const i=+b.dataset.i;if(set.includes(i))set=set.filter(x=>x!==i);else if(set.length<size)set.push(i);draw()});
draw();
addBtn.addEventListener('click',async()=>{
 if(addBtn.disabled)return;
 addBtn.disabled=true;const was=addBtn.textContent;addBtn.textContent='Opening checkout…';msg.textContent='';
 try{const r=await onCheckout(set.map(i=>H[i].handle));if(r.ok){location.href=r.url;return}msg.textContent=r.message}
 catch{msg.textContent='Checkout is not available right now. Try again in a minute.'}
 addBtn.textContent=was;draw();
});
document.getElementById('nl').addEventListener('submit',e=>{e.preventDefault();document.getElementById('nlmsg').textContent='Thanks. In this concept no email is sent.'});

const p=document.getElementById('pollen');
p.innerHTML=Array.from({length:34},(_,i)=>{const s=2+(i%4),x=(i*37)%100,d=9+(i%7)*2,dl=-(i*1.3)%14,dx=((i%5)-2)*20;return `<i style="left:${x}%;width:${s}px;height:${s}px;animation-duration:${d}s;animation-delay:${dl}s;--dx:${dx}px"></i>`}).join('');
const hero=document.querySelector('.hero'),play=document.getElementById('play'),snd=document.getElementById('snd');
play.addEventListener('click',()=>{const on=play.getAttribute('aria-pressed')==='true';play.setAttribute('aria-pressed',String(!on));play.textContent=on?'Play':'Pause';hero.querySelectorAll('*').forEach(e=>e.style.animationPlayState=on?'paused':'running');document.body.classList.toggle('paused',on)});
/* Sound: a soft generated ambience (warm drone + quiet garden air) and a bee buzz that follows the bee's flight. No audio files. */
let AC=null,master=null,buzzG=null,buzzTarget=0;
const buildSound=()=>{
 AC=new (window.AudioContext||window.webkitAudioContext)();
 master=AC.createGain();master.gain.value=0;master.connect(AC.destination);
 const comp=AC.createDynamicsCompressor();comp.connect(master);
 /* drone: three soft triangles in a warm chord, slowly breathing */
 const pad=AC.createGain();pad.gain.value=.05;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;pad.connect(lp);lp.connect(comp);
 [[110,0],[164.8,3],[220,-4],[329.6,2]].forEach(([f,det],i)=>{const o=AC.createOscillator();o.type='triangle';o.frequency.value=f;o.detune.value=det;
  const g=AC.createGain();g.gain.value=i===3?.25:.6;const l=AC.createOscillator();l.frequency.value=.05+i*.031;const lg=AC.createGain();lg.gain.value=.25;l.connect(lg);lg.connect(g.gain);
  o.connect(g);g.connect(pad);o.start();l.start()});
 /* air: filtered noise, like wind in the grass */
 const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);let last=0;
 for(let i=0;i<len;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.5}
 const air=AC.createBufferSource();air.buffer=buf;air.loop=true;const af=AC.createBiquadFilter();af.type='bandpass';af.frequency.value=900;af.Q.value=.6;
 const ag=AC.createGain();ag.gain.value=.05;air.connect(af);af.connect(ag);ag.connect(comp);air.start();
 /* bee buzz: sawtooth with wobble through a narrow filter */
 const b=AC.createOscillator();b.type='sawtooth';b.frequency.value=210;const wob=AC.createOscillator();wob.frequency.value=7;const wg=AC.createGain();wg.gain.value=9;wob.connect(wg);wg.connect(b.frequency);
 const bf=AC.createBiquadFilter();bf.type='bandpass';bf.frequency.value=420;bf.Q.value=3.5;buzzG=AC.createGain();buzzG.gain.value=0;
 b.connect(bf);bf.connect(buzzG);buzzG.connect(comp);b.start();wob.start();
};
const setBuzz=v=>{buzzTarget=v;if(buzzG&&AC)buzzG.gain.setTargetAtTime(v*.06,AC.currentTime,.12)};
window.__balBuzz=setBuzz;
snd.addEventListener('click',async()=>{const on=snd.getAttribute('aria-pressed')==='true';
 if(!on){if(!AC)buildSound();if(AC.state==='suspended')await AC.resume();master.gain.setTargetAtTime(.9,AC.currentTime,.6);setBuzz(buzzTarget)}
 else if(AC){master.gain.setTargetAtTime(0,AC.currentTime,.25)}
 snd.setAttribute('aria-pressed',String(!on));snd.textContent=on?'Sound off':'Sound on'});


const fly=document.getElementById('fly'),stage=document.querySelector('.stage'),land=document.getElementById('landing'),s2=document.getElementById('s2');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCENES=false; /* pinned one-screen story is switched off: the page scrolls normally */
const story=document.getElementById('story');
/* Timeline in screen-heights of scrolling: every chapter holds for HOLD, then the next one slides over it during TR. */
const HOLD=.4,TR=1,T_FILM=3*(HOLD+TR),FILM_LEN=2;
let PV=0;
const filmEnd=()=>SCENES?story.offsetTop+story.offsetHeight-innerHeight:document.getElementById('film').offsetTop+document.getElementById('film').offsetHeight-innerHeight;
if(SCENES)document.documentElement.classList.add('scenes');


/* Keep the menu visible and mark where the reader is. */
{const bar=document.getElementById('top-bar'),links=[...bar.querySelectorAll('.pill a')];let shown='honeys',pending=null,spyT=0;
 const pick=()=>{let cur='honeys',dark=false;const mid=innerHeight*.45;
  const at=id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top<=mid&&r.bottom>mid};
  if(SCENES&&scrollY<story.offsetTop+story.offsetHeight-innerHeight*.5){const P=(scrollY-story.offsetTop)/innerHeight;
   const ch=P<HOLD+TR*.5?0:P<2*(HOLD+TR)-TR*.5?1:P<3*(HOLD+TR)-TR*.5?2:3;cur=ch===1?'s2':'honeys';dark=ch===3}
  else{if(at('s2'))cur='s2';if(at('recipes'))cur='recipes';if(at('foot'))cur='foot';
   const top=r=>document.getElementById(r).getBoundingClientRect();
   const fr=top('film'),fo=top('foot');dark=(fr.top<60&&fr.bottom>160)||fo.top<-170}
  /* switch the highlighted item only after the reader has stayed in a section for a moment */
  if(cur!==shown){if(cur!==pending){pending=cur;clearTimeout(spyT);spyT=setTimeout(()=>{shown=pending;links.forEach(a=>{if(a.getAttribute('href')==='#'+shown)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})},450)}}
  else{pending=null;clearTimeout(spyT)}
  bar.classList.toggle('dark',dark);bar.classList.toggle('scrolled',scrollY>innerHeight*.6)};
 addEventListener('scroll',pick,{passive:true});addEventListener('resize',pick);pick()}
/* In-page links. Chapters inside the pinned story live at scroll positions, not at their own offsets. */
const chapterOf={top:0,s2:1,honeys:2,film:3};
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1);if(!id)return;
 let y=null;
 if(id in chapterOf&&(SCENES||id==='top')){y=id==='top'?0:story.offsetTop+(chapterOf[id]*(HOLD+TR)+(chapterOf[id]?.05:0))*innerHeight}
 else{const el=document.getElementById(id);if(el)y=el.getBoundingClientRect().top+scrollY}
 if(y===null)return;e.preventDefault();scrollTo({top:y,behavior:reduce?'auto':'smooth'});history.replaceState(null,'','#'+id);
});
const bee=document.getElementById('bee'),bsh=document.getElementById('bsh');
var A,B,HV,end,fw,fh,ld;
const pos=el=>{const r=el.getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height}};
const layout=()=>{const st=pos(stage);ld=pos(land);fw=fly.offsetWidth;fh=fly.offsetHeight;
 A={x:st.x+st.w/2-fw/2,y:st.y+st.h*.5-fh/2};
 B={x:ld.x+ld.w*.42-fw*.5,y:ld.y+ld.h*.145-fh*.7};
 HV={x:B.x-fw*.04,y:B.y-fh*.55};
 end=Math.max(1,s2.offsetTop+s2.offsetHeight*.15-innerHeight*.5)};
const cl=v=>Math.min(1,Math.max(0,v)),sm=t=>t*t*(3-2*t);
const bez=(a,b,c,d,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d};
let beeClock=0,ps=0,px=null,py=null,vx=0,vy=0,rot=0,last=performance.now(),wasLanded=false,nextTwitch=0;
const path=q=>{if(q<.78){const u=sm(q/.78),W=innerWidth,Hh=innerHeight;
  const c1={x:A.x+W*.30,y:A.y-Hh*.10},c2={x:HV.x-W*.16,y:HV.y-Hh*.30};
  return {x:bez(A.x,c1.x,c2.x,HV.x,u),y:bez(A.y,c1.y,c2.y,HV.y,u)}}
 const v=cl((q-.78)/.22),e=1-Math.pow(1-v,3);return {x:HV.x+(B.x-HV.x)*e,y:HV.y+(B.y-HV.y)*e}};
const tick=now=>{if(SCENES)return;requestAnimationFrame(tick);if(!A)return;
 const dt=Math.min(.05,(now-last)/1000);last=now;const pz=document.body.classList.contains('paused');beeClock+=pz?0:dt;const t=beeClock;
 const p=cl(scrollY/end);ps=reduce?p:ps+(p-ps)*(1-Math.pow(1-.07,dt*60));
 if(Math.abs(p-ps)<.0005)ps=p;
 if(ps===p&&p>=1&&scrollY>B.y+fh*2&&wasLanded)return;
 const P=path(ps),lf=cl((ps-.78)/.22),amp=reduce?0:Math.pow(1-lf,1.6)*fw*.045;
 const nx=(Math.sin(t*1.3)*.6+Math.sin(t*2.9+1)*.4+Math.sin(t*21)*.06)*amp,
       ny=(Math.sin(t*1.7+2)*.6+Math.sin(t*3.7)*.4+Math.sin(t*26+.5)*.08)*amp*.8;
 const x=P.x+nx,y=P.y+ny;
 if(px!==null&&dt>0){vx+=((x-px)/dt-vx)*.15;vy+=((y-py)/dt-vy)*.15}px=x;py=y;
 const landed=ps>.993,sc=1-.32*sm(ps);
 const target=landed?6:Math.max(-20,Math.min(20,vx*.02+vy*.012))+lf*6+Math.sin(t*1.9)*3*(1-lf);
 rot+=(target-rot)*.12;
 fly.style.transform=`translate(${x}px,${y}px)`;
 const bt=`rotate(${rot}deg) scale(${sc})`;bee.style.setProperty('--bt',bt);bee.style.transform=bt;
 if(landed&&!wasLanded){fly.classList.add('settle');setTimeout(()=>fly.classList.remove('settle'),460);nextTwitch=t+3}
 wasLanded=landed;fly.classList.toggle('landed',landed);setBuzz(pz?0:landed?.15:.6);
 if(landed&&!reduce&&t>nextTwitch){fly.classList.add('twitch');setTimeout(()=>fly.classList.remove('twitch'),420);nextTwitch=t+4+Math.random()*4}
 const sw=fw*.42*.68,gx=B.x+fw*.46-sw/2,gy=ld.y+ld.h*.145+fh*.11;
 const near=sm(lf),spread=1+(1-near)*1.2;
 bsh.style.width=sw+'px';bsh.style.height=sw*.28+'px';
 bsh.style.transform=`translate(${gx+(x-B.x)*.5}px,${gy}px) scale(${spread})`;
 bsh.style.opacity=(near*.75).toFixed(3)};
addEventListener('resize',layout);addEventListener('load',layout);document.querySelector('.comb img').addEventListener('load',layout);layout();requestAnimationFrame(tick);
const drip=document.getElementById('drip'),dimg=drip.querySelector('.hang'),dfree=drip.querySelector('.free'),bj=document.getElementById('bigjar');
var sy=scrollY,hang,jarEl,jt,dw,dh,fs,fe,landedJar=false;
const dlayout=()=>{const c=pos(land);dw=c.w*.085;dh=dw*672/255;drip.style.width=dw+'px';
 hang={x:c.x+c.w*.36,y:c.y+c.h*.915};
 jarEl=bj;const r=pos(bj);jt={x:r.x+r.w*.36,y:r.y+r.h*.14};
 fs=end+60;fe=fs+innerHeight*.35};
const dtick=now=>{if(SCENES)return;requestAnimationFrame(dtick);if(!hang||!jt)return;const t=now/1000;
 sy=reduce?scrollY:sy+(scrollY-sy)*.09;
 const D=Math.max(1,jt.y-hang.y),form=cl((sy-fs)/(fe-fs)),fall=cl((sy-fe)/D);
 const sc=.32+.5*sm(form);
 let x=hang.x,y=hang.y-dh*sc*.06,sx=1+Math.sin(t*3.1)*.025*(1-fall),syy=1,op=1;
 if(fall>0){const g=Math.pow(fall,1.5);x=hang.x+(jt.x-hang.x)*sm(fall);
  y=hang.y+(jt.y-hang.y-dh*sc)*g;sx=.94;syy=1.06;
  if(fall>.94){const k=(fall-.94)/.06;op=1-k;sx=.94+k*.5;syy=1.06-k*.6}}
 drip.style.transform=`translate(${x-dw/2}px,${y}px) scale(${sc*sx},${sc*syy})`;
 dimg.style.opacity=fall>0?0:1;dfree.style.opacity=fall>0?1:0;drip.style.opacity=op.toFixed(3);
 const hit=fall>=.97;if(hit&&!landedJar){bj.classList.remove('go');void bj.offsetWidth;bj.classList.add('go')}
 if(fall<.5)bj.classList.remove('go');landedJar=hit};
addEventListener('resize',dlayout);
const film=document.getElementById('film'),pour=document.getElementById('pour'),ftxt=document.getElementById('ftxt');let vt=0;
const scrub=()=>{requestAnimationFrame(scrub);const d=pour.duration;if(!d)return;
 const pr=SCENES?cl((PV-T_FILM)/FILM_LEN):cl((scrollY-film.offsetTop)/(film.offsetHeight-innerHeight));const tgt=reduce?d*.6:pr*(d-.05);
 vt+=(tgt-vt)*.18;if(!pour.seeking&&Math.abs(pour.currentTime-vt)>.02)pour.currentTime=vt;
 const tp=SCENES?cl((PV-T_FILM+.55)/.6):cl((scrollY-film.offsetTop+innerHeight*.4)/(innerHeight*.8));ftxt.style.opacity=reduce?1:tp.toFixed(3);ftxt.style.transform=`translateY(${(1-tp)*30}px)`};

const foot=document.getElementById('foot'),cv=document.getElementById('combbg'),cx=cv.getContext('2d');
const CI={empty:new Image(),full:new Image(),cap:new Image()};CI.empty.src='/img/cell-empty.webp';CI.full.src='/img/cell-full.webp';CI.cap.src='/img/cell-cap.webp';let baseCv=null;
let fDrawn=false,cells=[],R=30,FW,FH,mx=-999,my=-999,wave=-1,seen=false;
const hexPath=(x,y,r)=>{cx.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;cx.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}cx.closePath()};
const fsize=()=>{fDrawn=false;const dpr=Math.min(1.5,devicePixelRatio||1);FW=foot.offsetWidth;FH=foot.offsetHeight;cv.width=FW*dpr;cv.height=FH*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
 R=FW<700?22:30;const w=Math.sqrt(3)*R,h=1.5*R;cells=[];
 for(let row=0,y=0;y<FH+R;row++,y=row*h)for(let x=(row%2?w/2:0);x<FW+w;x+=w){const n=Math.sin(x*12.9898+y*78.233)*43758.5453;const rnd=n-Math.floor(n);cells.push({x,y,f:0,base:rnd<.13&&rnd>=.05?.5+rnd*2:0,cap:rnd<.05})}
 cells.forEach(c=>{const row=Math.round(c.y/h),n=Math.sin(c.x*3.7+1.3)*9999,rr=n-Math.floor(n);c.edge=row===0||(row===1&&rr<.45)});buildBase();buildTop()};
const ctop=document.getElementById('combtop'),tx=ctop.getContext('2d');
const buildTop=()=>{if(!FW)return;const dpr=Math.min(1.5,devicePixelRatio||1);ctop.width=FW*dpr;ctop.height=FH*dpr;tx.setTransform(dpr,0,0,dpr,0,0);
 const vg=tx.createLinearGradient(0,0,0,FH);vg.addColorStop(0,'rgba(36,18,7,.74)');vg.addColorStop(.45,'rgba(36,18,7,.62)');vg.addColorStop(.72,'rgba(36,18,7,.28)');vg.addColorStop(.86,'rgba(36,18,7,.55)');vg.addColorStop(1,'rgba(36,18,7,.82)');tx.fillStyle=vg;tx.fillRect(0,0,FW,FH);
 tx.fillStyle='#F3E2BF';for(const c of cells)if(c.edge){tx.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;tx.lineTo(c.x+(R+.6)*Math.cos(a),c.y+(R+.6)*Math.sin(a))}tx.closePath();tx.fill()}};
const buildBase=()=>{if(!CI.empty.complete||!CI.cap.complete||!cells.length)return;fDrawn=false;const dpr=Math.min(1.5,devicePixelRatio||1);baseCv=document.createElement('canvas');baseCv.width=FW*dpr;baseCv.height=FH*dpr;const b=baseCv.getContext('2d');b.setTransform(dpr,0,0,dpr,0,0);
 const tw=Math.sqrt(3)*R*1.07,th=tw*161/144;for(const c of cells)b.drawImage(c.cap?CI.cap:CI.empty,c.x-tw/2,c.y-th/2,tw,th)};
Object.values(CI).forEach(i=>i.addEventListener('load',buildBase));
const fdraw=now=>{requestAnimationFrame(fdraw);if(!FW)return;const r=foot.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
 if(!seen&&r.top<innerHeight*.7){seen=true;wave=now}
 const wy=wave<0?FH+99:FH-(now-wave)*0.45; // honey fill rising from the bottom
 let moving=false;for(const c of cells){const d=Math.hypot(c.x-mx,c.y-my);let tg=c.base;
  if(!reduce&&d<R*4.2)tg=Math.max(tg,1-d/(R*4.2));
  if(wave>=0&&c.y>wy&&c.y<wy+R*5&&!reduce)tg=Math.max(tg,.9*(1-(c.y-wy)/(R*5)));
  const df=(tg-c.f)*(tg>c.f?.25:.035);if(Math.abs(df)>.0015)moving=true;c.f+=df}
 if(!moving&&fDrawn&&!(wave>=0&&wy>-R*5))return;fDrawn=true;
 cx.clearRect(0,0,FW,FH);if(baseCv)cx.drawImage(baseCv,0,0,FW,FH);const tw=Math.sqrt(3)*R*1.07,th=tw*161/144;
 for(const c of cells){
  if(c.f>.02&&!c.cap){if(CI.full.complete&&CI.full.naturalWidth){cx.globalAlpha=Math.min(1,c.f*1.1);cx.drawImage(CI.full,c.x-tw/2,c.y-th/2,tw,th);cx.globalAlpha=1}}}

 };

foot.addEventListener('pointermove',e=>{const r=foot.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
foot.addEventListener('pointerleave',()=>{mx=my=-999});
addEventListener('resize',fsize);addEventListener('load',fsize);fsize();requestAnimationFrame(fdraw);
const archs=[...document.querySelectorAll('.arch img')];
const par=()=>{requestAnimationFrame(par);if(reduce)return;archs.forEach(im=>{const r=im.parentNode.getBoundingClientRect();const q=(r.top+r.height/2-innerHeight/2)/innerHeight;im.style.transform=`translateY(${(-q*7).toFixed(2)}%)`})};requestAnimationFrame(par);
// stretchy honey edge: each drip below the honey band stretches on a spring
const hcv=document.getElementById('hcv'),hx=hcv.getContext('2d'),hsrc=new Image();hsrc.src='/img/honey-edge.webp';
let hScaled=null,hBase=null,hDrawn=false,hLastFb=0,tinted=null,HW=0,HH=0,HDPR=1,lastSY=scrollY,svel=0,hmx=-9999,hmy=-9999;const EXT=1.5,SW=3;
// drips found in the source image (x0,x1,bottom in source px, image 1800x559); each drip stretches as one piece: the neck grows, the bulb keeps its shape
const DR=[[101,179,486],[273,334,303],[439,542,257],[698,759,387],[876,926,332],[1122,1210,558],[1390,1481,425],[1597,1677,361]].map(([x0,x1,bt])=>{const y0=180,bs=Math.max(y0+20,bt-(x1-x0)*1.15);return {x0:x0-2,x1:x1+2,y0,bs,v:1,vel:0,cx:(x0+x1)/2}});
const hsize=()=>{if(!tinted)return;hDrawn=false;HDPR=Math.min(1.5,devicePixelRatio||1);HW=hcv.parentNode.offsetWidth;HH=HW*tinted.height/tinted.width;hcv.width=HW*HDPR;hcv.style.height=HH*EXT+'px';hcv.height=HH*EXT*HDPR;
 hScaled=document.createElement('canvas');hScaled.width=Math.round(HW*HDPR);hScaled.height=Math.round(HH*HDPR);hScaled.getContext('2d').drawImage(tinted,0,0,hScaled.width,hScaled.height);
 hBase=document.createElement('canvas');hBase.width=hScaled.width;hBase.height=hScaled.height;const bx=hBase.getContext('2d');bx.drawImage(hScaled,0,0);const kk=HW/tinted.width;
 DR.forEach(d=>{const Y0=Math.round(d.y0*kk*HDPR)/HDPR;bx.clearRect(d.x0*kk*HDPR,(Y0+4)*HDPR,(d.x1-d.x0)*kk*HDPR,hBase.height)})};
const hbuild=()=>{if(!hsrc.naturalWidth)return;const w=hsrc.naturalWidth,h=hsrc.naturalHeight;tinted=document.createElement('canvas');tinted.width=w;tinted.height=h;const t=tinted.getContext('2d');
 t.drawImage(hsrc,0,0);t.globalCompositeOperation='multiply';const g=t.createLinearGradient(0,0,0,h);[[0,'#1E1007'],[.09,'#2E1508'],[.17,'#6A3410'],[.26,'#B87A3E'],[.38,'#FFFFFF'],[1,'#FFFFFF']].forEach(([o,c])=>g.addColorStop(o,c));t.fillStyle=g;t.fillRect(0,0,w,h);
 t.globalCompositeOperation='destination-in';t.drawImage(hsrc,0,0);t.globalCompositeOperation='source-over';
 try{const id=t.getImageData(0,0,w,h),dd=id.data;for(let i=3;i<dd.length;i+=4){if(dd[i]>170)dd[i]=255}t.putImageData(id,0,0)}catch(e){}hsize()};
hsrc.addEventListener('load',hbuild);if(hsrc.complete)hbuild();addEventListener('resize',hsize);
addEventListener('pointermove',e=>{const r=hcv.getBoundingClientRect();hmx=e.clientX-r.left;hmy=e.clientY-r.top},{passive:true});
const dripT=now=>{requestAnimationFrame(dripT);if(!tinted||!HW)return;const r=hcv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
 const t=now/1000,dy=scrollY-lastSY;lastSY=scrollY;svel+=(dy-svel)*.15;
 const q=cl((scrollY-filmEnd())/(innerHeight*.8));
 const sx=tinted.width/HW,base=reduce?1:.9+q*.12,kick=reduce?0:Math.max(-.15,Math.min(.35,svel*.012)),near=hmy>-40&&hmy<HH*EXT;
 let hm=false;DR.forEach((d,i)=>{let tg=base+kick*(1+i%3*.25);
  if(near&&!reduce){const dx=(d.cx/sx)-hmx;tg+=.55*Math.exp(-dx*dx/(2*60*60))*cl(1-Math.max(0,hmy-HH)/(HH*.6))}
  d.vel+=(tg-d.v)*.04-d.vel*.11;d.v+=d.vel;d.v=Math.max(.85,Math.min(1.9,d.v));if(Math.abs(d.vel)>.0003||Math.abs(tg-d.v)>.002)hm=true});
 const fbNow=film.getBoundingClientRect().bottom-r.top;if(!hm&&hDrawn&&Math.abs(fbNow-hLastFb)<.5)return;hDrawn=true;hLastFb=fbNow;
 hx.setTransform(HDPR,0,0,HDPR,0,0);hx.clearRect(0,0,HW,HH*EXT);
 const fb=film.getBoundingClientRect().bottom-r.top+2;hx.fillStyle='#FBF3E2';hx.fillRect(0,HH*.07,HW,Math.max(0,fb-HH*.07));
 const k=HW/tinted.width;
 hx.drawImage(hBase,0,0,HW,HH);const D=HDPR;
 DR.forEach(d=>{const X=d.x0*k,W=(d.x1-d.x0)*k,Y0=Math.round(d.y0*k*HDPR)/HDPR,BS=d.bs*k,BH=HH-BS,neck=(BS-Y0)*d.v;
  if(Y0+4<fb){hx.fillStyle='#FBF3E2';hx.fillRect(X,Y0+4,W,fb-Y0-4)}
  hx.drawImage(hScaled,X*D,Y0*D,W*D,(BS-Y0)*D,X,Y0,W,neck+.6);
  hx.drawImage(hScaled,X*D,BS*D,W*D,BH*D,X,Y0+neck,W,BH)});
 hx.globalCompositeOperation='destination-out';const fg=hx.createLinearGradient(0,0,0,HH*EXT*.095);fg.addColorStop(0,'#000');fg.addColorStop(1,'rgba(0,0,0,0)');hx.fillStyle=fg;hx.fillRect(0,0,HW,HH*EXT*.095);hx.globalCompositeOperation='source-over'};
requestAnimationFrame(dripT);
pour.addEventListener('loadedmetadata',()=>{pour.pause();pour.currentTime=0});
let vidStarted=false;const loadVid=async()=>{if(vidStarted)return;vidStarted=true;removeEventListener('scroll',vidNear);const src=pour.getAttribute('src');try{const r=await fetch(src);if(r.ok){const bl=await r.blob();pour.src=URL.createObjectURL(bl)}}catch(e){}
 pour.load();try{await pour.play();pour.pause()}catch(e){}};
/* The film is 1.7 MB: fetch it once the reader starts scrolling, or a few seconds after load. */
const vidNear=()=>{if(scrollY>innerHeight*.6)loadVid()};
addEventListener('scroll',vidNear,{passive:true});setTimeout(loadVid,4000);vidNear();requestAnimationFrame(scrub);

const dps=[bj.querySelector('.under .dp'),bj.querySelector('.over .dp')],dwU=bj.querySelector('.under'),dwO=bj.querySelector('.over'),stirEl=null;
let bxS=null,thS=0,lastTh=0,spd=0,userOff=0,dragA=null,lift=0,liftT=0,dY0=0,dL0=0,tOut=0,dropT=0;const drops=[];const sp=document.getElementById('sp'),sh=document.getElementById('sh'),sr=[document.getElementById('sr1'),document.getElementById('sr2')],sdrops=document.getElementById('sdrops'),spool=document.getElementById('spool');
const unwrap=(a,ref)=>{while(a-ref>Math.PI)a-=Math.PI*2;while(a-ref<-Math.PI)a+=Math.PI*2;return a};
const angAt=e=>{const r=bj.getBoundingClientRect(),u=r.width/800;const dx=(e.clientX-r.left-400*u)/(125*u),dy=Math.max(-1,Math.min(1,(e.clientY-r.top-124*u)/(70*u)));return Math.atan2(dy,dx)};
const grabEls=[bj,bj.querySelector('.over .dp')];
grabEls.forEach(el=>el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();dragA=unwrap(angAt(e),thS);dY0=e.clientY;dL0=liftT;bj.classList.add('grabbing');try{el.setPointerCapture(e.pointerId)}catch(_){}}));
addEventListener('pointermove',e=>{if(dragA===null)return;dragA=unwrap(angAt(e),dragA);const u=bj.offsetWidth/800;liftT=cl(dL0+(dY0-e.clientY)/(300*u))},{passive:true});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>{if(dragA!==null){dragA=null;liftT=0;bj.classList.remove('grabbing')}}));
const stick=now=>{requestAnimationFrame(stick);if(!jt||!fe)return;
 const W=bj.offsetWidth,H=bj.offsetHeight,u=W/800,k=(W*.86)/700;
 const s0=fe+(jt.y-hang.y),s1=s0+innerHeight*1.3,pr=cl((sy-s0)/(s1-s0));
 const scr=pr*Math.PI*2*1.5;if(dragA!==null)userOff=unwrap(dragA-scr,userOff);const th=scr+userOff;thS+=(th-thS)*(dragA!==null?.35:.2);spd+=(Math.abs(thS-lastTh)*60-spd)*.1;lastTh=thS;
 const t=now/1000,P={x:(400+125*Math.cos(thS))*u,y:(124+38*Math.sin(thS))*u};
 const rot=-6+10*Math.cos(thS)+Math.sin(t*1.3)*.6,sc=1+.04*Math.sin(thS),px=357*k,py=552*k;
 const dt=1/60;lift+=(liftT-lift)*(dragA!==null?.18:.05);const LM=620*k,Lpx=lift*LM,ax=.45,ay=-.893;
 dps.forEach((im,i)=>{im.style.width=728*k+'px';im.style.transformOrigin=`${px}px ${py}px`;
  im.style.transform=`translate(${P.x-px+(i?0:W*.012)}px,${P.y-py}px) rotate(${rot}deg) translate(${ax*Lpx}px,${ay*Lpx}px) scale(${sc})`});
 // honey running off the lifted dipper back into the jar
 const ra=rot*Math.PI/180,lx=(110-357)*k*sc+ax*Lpx,ly=(995-552)*k*sc+ay*Lpx;
 const Hd={x:P.x+lx*Math.cos(ra)-ly*Math.sin(ra),y:P.y+lx*Math.sin(ra)+ly*Math.cos(ra)},surf=(124+10)*u;
 const out=Hd.y<surf-4*u;tOut=out?tOut+dt:Math.max(0,tOut-dt*3);
 if(out){const th2=Math.max(.3,Math.exp(-tOut/5)),len=surf-Hd.y;if(bxS===null)bxS=Hd.x;bxS+=(Hd.x+Math.sin(t*1.7)*2*u-bxS)*.06;
  const ws=(8+9*th2)*u,w0=(34+10*th2)*u,N=18;let L='',R='',HL='';
  for(let j=0;j<=N;j++){const f=j/N,e=f*f*(3-2*f),cx=Hd.x+(bxS-Hd.x)*e,cy=Hd.y-18*u+(len+18*u)*f,w=ws+(w0-ws)*Math.exp(-f*9)+ws*.25*Math.exp(-(1-f)*14);
   L+=(j?' L':'M')+(cx-w).toFixed(1)+','+cy.toFixed(1);R=' L'+(cx+w).toFixed(1)+','+cy.toFixed(1)+R;if(f>.12&&f<.94)HL+=(HL?' L':'M')+(cx-w*.38).toFixed(1)+','+cy.toFixed(1)}
  sp.setAttribute('d',L+R+' Z');sh.setAttribute('d',HL);sh.setAttribute('stroke-width',(ws*.22).toFixed(2));sh.setAttribute('opacity',.45);
  const mr=ws*(2.6+.25*Math.sin(t*6));spool.setAttribute('cx',bxS);spool.setAttribute('cy',surf);spool.setAttribute('rx',mr*1.9);spool.setAttribute('ry',mr*.62);spool.setAttribute('opacity',.95);
  sr.forEach((e,i)=>{const ph=((t*.9+i*.5)%1);e.setAttribute('cx',bxS);e.setAttribute('cy',surf);e.setAttribute('rx',mr*1.9+ph*26*u);e.setAttribute('ry',(mr*1.9+ph*26*u)*.3);e.setAttribute('stroke-width',1.4*u+.6);e.setAttribute('opacity',((1-ph)*.45*th2).toFixed(2))});
  dropT-=dt;if(th2<.55&&dropT<=0&&!reduce){drops.push({x:Hd.x,y:Hd.y,v:0,r:(7+Math.random()*4)*u});dropT=.7+Math.random()*.8}}
 else{sp.setAttribute('d','');sh.setAttribute('opacity',0);spool.setAttribute('opacity',0);sr.forEach(e=>e.setAttribute('opacity',0));bxS=null}
 let dh='';for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.v+=900*u*dt*dt*60;d.y+=d.v*dt;if(d.y>surf){drops.splice(i,1);continue}dh+=`<ellipse cx="${d.x+Math.sin(t*2.3)*3*u}" cy="${d.y}" rx="${d.r*.8}" ry="${d.r}" fill="url(#sg)"/>`}sdrops.innerHTML=dh;
 dwO.style.clipPath=`polygon(-60% -200%,160% -200%,160% ${P.y}px,-60% ${P.y}px)`;
 dwU.style.clipPath=`polygon(0 ${P.y}px,100% ${P.y}px,100% 100%,0 100%)`;

 };
requestAnimationFrame(stick);addEventListener('load',dlayout);land.querySelector('img').addEventListener('load',dlayout);dlayout();requestAnimationFrame(dtick);


if(SCENES){
 const scenes=[hero,s2,document.querySelector('.ramp'),document.getElementById('film')];
 const prog=document.getElementById('prog'),progN=prog.querySelector('.n'),bars=[...prog.querySelectorAll('i')];
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 const R=el=>el.getBoundingClientRect();
 let sv=0,lastT=performance.now(),bc=0,brot=0,bpx=null,bpy=null,bvx=0,bvy=0,bLanded=false,bTw=0,jarHit=false,lastChap=-1;
 /* transition amount into scene k (k>=1): 0 before, 1 after */
 const into=(P,k)=>cl((P-(k*(HOLD+TR)-TR))/TR);
 const frame=now=>{requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  const raw=Math.max(0,(scrollY-story.offsetTop)/innerHeight);
  sv+=(raw-sv)*(1-Math.pow(1-.14,dt*60));if(Math.abs(raw-sv)<.0005)sv=raw;
  const P=sv;PV=P;
  /* scenes */
  for(let k=0;k<scenes.length;k++){
   const el=scenes[k],inn=k===0?1:ease(into(P,k)),out=k<scenes.length-1?ease(into(P,k+1)):0;
   const vis=inn>0&&out<1;
   el.style.visibility=vis?'visible':'hidden';
   if(!vis)continue;
   const y=(1-inn)*100-out*18;
   el.style.transform=`translate3d(0,${y.toFixed(3)}vh,0)`;
   el.style.setProperty('--dim',(out*.35).toFixed(3));
  }
  /* chapter counter */
  const ch=P<HOLD+TR*.5?0:P<2*(HOLD+TR)-TR*.5?1:P<3*(HOLD+TR)-TR*.5?2:3;
  if(ch!==lastChap){lastChap=ch;progN.textContent='0'+(ch+1);bars.forEach((b,i)=>b.classList.toggle('on',i<=ch));prog.classList.toggle('dark',ch===3);prog.setAttribute('aria-label',`Chapter ${ch+1} of 7`)}
  prog.style.opacity=P>T_FILM+FILM_LEN-.2?'0':'1';
  /* bee: flies from the hero to the comb while chapter 02 slides in, then rides the comb */
  const pz=document.body.classList.contains('paused');bc+=pz?0:dt;const t=bc;
  const st=R(stage),lr=R(land);fw=fly.offsetWidth;fh=fly.offsetHeight;
  const a={x:st.left+st.width/2-fw/2,y:st.top+st.height*.5-fh/2};
  const b={x:lr.left+lr.width*.42-fw*.5,y:lr.top+lr.height*.145-fh*.7};
  const hv={x:b.x-fw*.04,y:b.y-fh*.55};
  const q=cl(P/(HOLD+TR)),W=innerWidth,Hh=innerHeight;let pt;
  if(q<.78){const u=sm(q/.78);const c1={x:a.x+W*.30,y:a.y-Hh*.10},c2={x:hv.x-W*.16,y:hv.y-Hh*.30};pt={x:bez(a.x,c1.x,c2.x,hv.x,u),y:bez(a.y,c1.y,c2.y,hv.y,u)}}
  else{const v=cl((q-.78)/.22),e=1-Math.pow(1-v,3);pt={x:hv.x+(b.x-hv.x)*e,y:hv.y+(b.y-hv.y)*e}}
  const lf=cl((q-.78)/.22),amp=Math.pow(1-lf,1.6)*fw*.045;
  const x=pt.x+(Math.sin(t*1.3)*.6+Math.sin(t*2.9+1)*.4+Math.sin(t*21)*.06)*amp,
        y=pt.y+(Math.sin(t*1.7+2)*.6+Math.sin(t*3.7)*.4+Math.sin(t*26+.5)*.08)*amp*.8;
  if(bpx!==null&&dt>0){bvx+=((x-bpx)/dt-bvx)*.15;bvy+=((y-bpy)/dt-bvy)*.15}bpx=x;bpy=y;
  const landed=q>.993,sc=1-.32*sm(q);
  const tg=landed?6:Math.max(-20,Math.min(20,bvx*.02+bvy*.012))+lf*6+Math.sin(t*1.9)*3*(1-lf);brot+=(tg-brot)*.12;
  const beeOut=into(P,2);
  fly.style.visibility=beeOut>=1?'hidden':'visible';
  fly.style.transform=`translate(${x}px,${y}px)`;
  /* the next chapter slides over the comb: hide the part of the bee it already covers */
  const coverTop=beeOut>0?R(scenes[2]).top:1e9,cut=Math.max(0,y+fh-coverTop);
  fly.style.clipPath=cut>0?`inset(-40% -40% ${cut}px -40%)`:'';
  bsh.style.visibility=coverTop<lr.top+lr.height*.2?'hidden':'visible';
  const btf=`rotate(${brot}deg) scale(${sc})`;bee.style.setProperty('--bt',btf);bee.style.transform=btf;
  if(landed&&!bLanded){fly.classList.add('settle');setTimeout(()=>fly.classList.remove('settle'),460);bTw=t+3}
  bLanded=landed;fly.classList.toggle('landed',landed);
  setBuzz(pz||beeOut>=1?0:landed?.15:.55+Math.min(.45,Math.hypot(bvx,bvy)/2500));
  if(landed&&t>bTw){fly.classList.add('twitch');setTimeout(()=>fly.classList.remove('twitch'),420);bTw=t+4+Math.random()*4}
  const sw=fw*.42*.68,near=sm(lf);
  bsh.style.width=sw+'px';bsh.style.height=sw*.28+'px';
  bsh.style.transform=`translate(${b.x+fw*.46-sw/2+(x-b.x)*.5}px,${lr.top+lr.height*.145+fh*.11}px) scale(${1+(1-near)*1.2})`;
  bsh.style.opacity=beeOut>=1?'0':(near*.75).toFixed(3);
  /* honey drop: forms on the comb during chapter 02, falls into the big jar as chapter 03 slides in */
  const dW=lr.width*.085,dH=dW*672/255;drip.style.width=dW+'px';
  const hg={x:lr.left+lr.width*.36,y:lr.top+lr.height*.915};
  const jr=R(bj),jp={x:jr.left+jr.width*.36,y:jr.top+jr.height*.14};
  const t1=HOLD+TR,form=cl((P-t1+.05)/(HOLD*.9)),fall=cl((P-(t1+HOLD))/(TR*.92));
  const dsc=.32+.5*sm(form);
  let dx=hg.x,dy=hg.y-dH*dsc*.06,sx=1+Math.sin(t*3.1)*.025*(1-fall),sy2=1,op=P<t1-.4?0:1;
  if(fall>0){const g=Math.pow(fall,1.5);dx=hg.x+(jp.x-hg.x)*sm(fall);dy=hg.y+(jp.y-hg.y-dH*dsc)*g;sx=.94;sy2=1.06;
   if(fall>.94){const k=(fall-.94)/.06;op=1-k;sx=.94+k*.5;sy2=1.06-k*.6}}
  if(fall>=1)op=0;
  drip.style.transform=`translate(${dx-dW/2}px,${dy}px) scale(${dsc*sx},${dsc*sy2})`;
  dimg.style.opacity=fall>0?0:1;dfree.style.opacity=fall>0?1:0;drip.style.opacity=op.toFixed(3);
  const hit=fall>=.97;if(hit&&!jarHit){bj.classList.remove('go');void bj.offsetWidth;bj.classList.add('go')}
  if(fall<.5)bj.classList.remove('go');jarHit=hit;
 };
 requestAnimationFrame(frame);
}
}
