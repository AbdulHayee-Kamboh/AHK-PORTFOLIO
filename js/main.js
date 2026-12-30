(function(){
'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const root=document.documentElement;
const motion=$('.motion'),menu=$('.menu'),nav=$('nav'),links=$$('nav a');
let off=root.classList.contains('still');
function reflectMotion(){
  const label=off?'Resume motion':'Pause motion';
  motion.title=label;
  motion.setAttribute('aria-label',label);
  motion.querySelector('use').setAttribute('href',off?'#play':'#pause');
  root.classList.toggle('still',off);
}
reflectMotion();
motion.addEventListener('click',()=>{
  off=!off;
  reflectMotion();
  try{localStorage.setItem('ah-motion',off?'off':'on')}catch(_){}
  window.dispatchEvent(new CustomEvent('motion-change',{detail:off}));
  if(off)parallax(0,0);
});
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.topnav'))setMenu(false)});
const sections=$$('main section');
let scheduled=false;
function highlight(){
  scheduled=false;
  const atBottom=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-8;
  let current=sections[0];
  for(const s of sections)if(s.getBoundingClientRect().top<=window.innerHeight*.44||atBottom)current=s;
  for(const a of links){
    if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(highlight)}}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
highlight();
/* A restrained pair of orbital paths around the original photograph. */
const scene=$('#portrait-scene');
const hero=$('#home');
function parallax(x,y){
  scene.style.setProperty('--x',x+'px');
  scene.style.setProperty('--y',y+'px');
}
hero.addEventListener('pointermove',e=>{
  if(off||e.pointerType!=='mouse')return;
  const b=hero.getBoundingClientRect();
  parallax(13*((e.clientX-b.left)/b.width-.5),13*((e.clientY-b.top)/b.height-.5));
},{passive:true});
hero.addEventListener('pointerleave',()=>parallax(0,0));
function orbitArt(){
  const sw=scene.offsetWidth,pixelRatio=Math.min(2.4,devicePixelRatio||1);
  const both=['.cosmos','.foreground'].map(sel=>{
    const canvas=scene.querySelector(sel);
    canvas.width=Math.round(sw*1.6*pixelRatio);
    canvas.height=Math.round(sw*1.26*pixelRatio);
    const ctx=canvas.getContext('2d');
    ctx.setTransform(canvas.width/1600,0,0,canvas.height/1260,canvas.width*.1875,canvas.height*.103175);
    return ctx;
  });
  const [back,front]=both,pi=Math.PI,cos=Math.cos,sin=Math.sin;
  let seed=5112;
  const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  const point=(c,x,y,r,fill)=>{c.beginPath();c.fillStyle=fill;c.arc(x,y,r,0,pi*2);c.fill()};
  function glow(c,x,y,size,alpha){
    const q=c.createRadialGradient(x,y,0,x,y,size);
    q.addColorStop(0,'rgba(255,231,166,'+alpha+')');q.addColorStop(.1,'rgba(255,197,93,'+.52*alpha+')');q.addColorStop(.44,'rgba(234,163,49,'+.16*alpha+')');q.addColorStop(1,'rgba(221,134,36,0)');
    point(c,x,y,size,q);
  }
  const dot=(c,x,y,r)=>{
    glow(c,x,y,r*8.5,.85);point(c,x,y,r,'#f7c367');point(c,x-.12*r,y-.14*r,r*.67,'#ffedc7');
  };
  function path(c,cx,cy,rx,ry,a,s,e,color,w,dashes=[]){
    c.save();c.strokeStyle=color;c.lineWidth=w;c.beginPath();
    c.setLineDash(dashes);c.ellipse(cx,cy,rx,ry,a,s,e);c.stroke();c.restore();
  }
  function orbit(c,cx,cy,rx,ry,a,t){
    return [cx+rx*cos(t)*cos(a)-ry*sin(t)*sin(a),cy+rx*cos(t)*sin(a)+ry*sin(t)*cos(a)];
  }
  function paint(c,x0,y0,x1,y1,colors){
    const g=c.createLinearGradient(x0,y0,x1,y1);
    colors.forEach((p,i)=>g.addColorStop(i/(colors.length-1),p));return g;
  }
  const zero='#c6923d00';
  const center=[500,471];
  const luminous=paint(back,130,200,778,777,['#91652f50','#c78b38cf','#ffe4a3','#96642674','#d49d41b5']);
  path(back,...center,390,390,0,0,2*pi,luminous,1.32);
  path(back,...center,400,400,0,0,2*pi,'#ffe49d36',.81);
  path(back,...center,427,427,0,0,2*pi,'#edbf6440',1.35,[1.1,7.5]);
  path(back,...center,353,353,0,-1.6,3.45,'#e5ac5434',.83);
  for(let i=0;i<150;i++){
    const t=i*pi*2/150;
    if(cos(t)<-.81||sin(t)<-.925){
      const n=i%5===0?10:4;
      back.beginPath();back.moveTo(500+cos(t)*402,471+sin(t)*402);back.lineTo(500+cos(t)*(402+n),471+sin(t)*(402+n));back.lineWidth=1;back.strokeStyle='#ebbd7043';back.stroke();
    }
  }
  const longOrbit=[509,509,629,219,-.418];
  const thin=paint(back,-80,480,1118,470,[zero,'#b883397f','#d8a252a7','#fdda8ba6','#ecac5358',zero]);
  path(back,...longOrbit,0,2*pi,thin,1.12);
  path(back,506,510,655,227,-.423,0,2*pi,'#edc48332',.8);
  path(back,522,488,681,294,.4,0,2*pi,paint(back,-110,504,1130,535,[zero,'#c689357e','#deb26855','#daa55163',zero]),.88);
  const orbitFront=paint(front,-16,850,1032,430,[zero,'#d8a54949','#fbc970ca','#ffda86a6','#e9b3536b',zero]);
  path(front,...longOrbit,0,pi,orbitFront,1.14);
  path(front,506,509,655,227,-.423,.3,2.99,paint(front,0,610,970,301,[zero,'#f8bd5c3c','#885c2384','#c99c553a',zero]),.83);
  for(let i=0;i<1750;i++){
    const x=rnd()*1490-270,y=rnd()*1120-90;
    const distance=Math.hypot(x-500,y-475);
    const visible=Math.max(0,1-Math.abs(distance-405)/386);
    const radius=.18+Math.pow(rnd(),3)*1.65;
    const alpha=(rnd()*.73+.05)*visible;
    if(i%32===0)glow(back,x,y,9*radius,alpha*.7);
    point(back,x,y,radius,'rgba(249,197,103,'+alpha+')');
  }
  for(let i=0;i<570;i++){
    const t=rnd()*pi;
    const [x,y]=orbit(front,...longOrbit,t);
    const drift=(rnd()-.5)*(rnd()**2)*109;
    const opacity=.58*rnd()*Math.sin(t);
    const size=.23+.95*rnd();
    point(front,x+drift*.5,y+drift,size,'rgba(251,193,94,'+opacity+')');
  }
  for(const t of [3.36,3.963,5.354,5.89,.285])dot(back,...orbit(back,...center,390,390,0,t),t===3.963?4.65:3.05);
  for(const t of [1.61,.934,.39,2.82])dot(front,...orbit(front,...longOrbit,t),t===.934?3.8:2.65);
  dot(back,33,334,2.85);dot(back,190,247,2.27);dot(back,917,565,3.28);
}
new ResizeObserver(orbitArt).observe(scene);
orbitArt();
/* Each 3 x 3 sheet holds nine consecutive 5-degree views. Keep the
   full-resolution front image in place until an angle is ready to draw. */
const turntable=$('.turntable'),spin=$('.spin-once'),surface=$('#cup-spin');
const ctx=surface.getContext('2d'),sheets=[],steps=72;
const tile=turntable.clientWidth<=340||navigator.connection?.saveData?416:560;
surface.width=surface.height=tile;
let loading=null,position=0,shown=0,pointer=null,paintFrame=0,run=null;

async function loadSheet(i){
  if(sheets[i])return;
  const image=new Image();
  image.decoding='async';
  image.src='media/trophy/turn/'+tile+'-'+i+'.webp';
  await image.decode();
  // Prepare the texture before playback so a turn does not trigger a decode.
  sheets[i]=window.createImageBitmap
    ? await window.createImageBitmap(image).catch(()=>image)
    : image;
  paint();
}
function prepareSpin(){
  if(!loading){
    loading=Promise.all(Array.from({length:steps/9},(_,i)=>loadSheet(i)))
      .then(()=>true).catch(()=>{
        loading=null;
        spin.textContent='Retry spin';
        return false;
      });
  }
  return loading;
}
const watchAward=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  watchAward.disconnect();
  prepareSpin();
},{rootMargin:'800px 0px'});
watchAward.observe(turntable);

function paint(){
  const k=Math.round(position)%steps;
  if(k===shown)return;
  const sheet=sheets[Math.floor(k/9)];
  if(k!==0){
    if(!sheet)return;
    const x=k%3*tile,y=Math.floor(k%9/3)*tile;
    ctx.clearRect(0,0,tile,tile);
    ctx.drawImage(sheet,x,y,tile,tile,0,0,tile,tile);
  }
  if(!shown||!k){
    surface.hidden=!k;
    turntable.classList.toggle('show-angle',!!k);
  }
  shown=k;
  turntable.setAttribute('aria-valuenow',k*5);
  turntable.setAttribute('aria-valuetext',k?k*5+' degrees':'Front view');
}
function selectAngle(value){
  position=(value%steps+steps)%steps;
  if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;paint()});
}
function stopSpin(){
  if(run)cancelAnimationFrame(run.frame);
  run=null;
  spin.textContent='Spin trophy';
}
spin.addEventListener('click',async()=>{
  if(run){stopSpin();return}
  if(pointer)return;
  const action={frame:0};
  run=action;
  spin.textContent='Loading…';
  const ready=await prepareSpin();
  if(run!==action)return;
  if(!ready){run=null;return}
  spin.textContent='Stop spin';
  const start=position;
  // Land on the front view. A drag near the end still gets a complete turn.
  const distance=steps-start+(start>steps/2?steps:0);
  const ramp=.16,msPerAngle=20,duration=distance*msPerAngle;
  let elapsed=0,last=null;
  function roll(now){
    if(run!==action)return;
    // On a slower display, lengthen the spin instead of skipping angles.
    if(last!==null)elapsed+=Math.min(msPerAngle*(1-ramp),now-last);
    last=now;
    const u=Math.min(1,elapsed/duration);
    // Accelerate, show roughly one angle per 60 Hz refresh, then slow to rest.
    const edge=2*ramp*(1-ramp);
    const t=u<ramp?u*u/edge:u>1-ramp?1-(1-u)**2/edge:(u-ramp/2)/(1-ramp);
    position=u===1?0:(start+distance*t)%steps;
    paint();
    if(u<1)action.frame=requestAnimationFrame(roll);
    else stopSpin();
  }
  action.frame=requestAnimationFrame(roll);
});
turntable.addEventListener('pointerdown',e=>{
  if(pointer||e.button!==0)return;
  stopSpin();prepareSpin();
  pointer={id:e.pointerId,x:e.clientX,at:position,scale:steps/turntable.offsetWidth};
  turntable.setPointerCapture(e.pointerId);
});
turntable.addEventListener('pointermove',e=>{
  if(pointer?.id===e.pointerId)selectAngle(pointer.at+(e.clientX-pointer.x)*pointer.scale);
});
for(const event of ['pointerup','lostpointercapture','pointercancel'])turntable.addEventListener(event,e=>{if(pointer?.id===e.pointerId)pointer=null});
turntable.addEventListener('keydown',ev=>{
  if(!['ArrowLeft','ArrowRight','Home','End','ArrowDown','ArrowUp'].includes(ev.key))return;
  ev.preventDefault();stopSpin();prepareSpin();
  if(ev.key==='Home')selectAngle(0);
  else if(ev.key==='End')selectAngle(steps-1);
  else selectAngle(position+(['ArrowRight','ArrowUp'].includes(ev.key)?2:-2));
});
window.addEventListener('motion-change',()=>{if(off)stopSpin()});
})();
(function(){
  const lesson=document.querySelector('#lesson');
  const face=lesson.querySelector('.face-diagram');
  const label=lesson.querySelector('.corner-label');
  let turns=0;
  document.querySelector('.how').addEventListener('click',()=>{
    turns=0;
    face.style.transform='rotate(0deg)';
    label.textContent='Start · Top left';
    lesson.showModal();
    lesson.scrollTop=0;
  });
  lesson.querySelector('.next-turn').addEventListener('click',()=>{
    turns++;
    face.style.transform='rotate('+turns*90+'deg)';
    label.textContent=['4 turns · Back to top left','1 turn · Top right','2 turns · Bottom right','3 turns · Bottom left'][turns%4];
  });
  lesson.querySelector('.close-lesson').addEventListener('click',()=>lesson.close());
  lesson.addEventListener('click',e=>{if(e.target===lesson)lesson.close()});
})();
