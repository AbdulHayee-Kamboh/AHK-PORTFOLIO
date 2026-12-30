/* A 3 × 3 cube. Matrices are column-major, with positive z pointing towards the camera. */
(function(){
'use strict';
const E=[1,0,0, 0,1,0, 0,0,1];
const xyz=[[1,0,0],[0,1,0],[0,0,1]];
const axes={R:[0,1],L:[0,-1],U:[1,1],D:[1,-1],F:[2,1],B:[2,-1]};
const names=Object.keys(axes);
const angle=Math.PI/2;
const colors=[[.9,.068,.045],[1,.325,.016],[.97,.96,.894],[1,.745,.035],[.018,.293,.861],[.022,.661,.318]];
const cos=Math.cos,sin=Math.sin;
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const scale=(p,k)=>[p[0]*k,p[1]*k,p[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function apply(m,v){const[x,y,z]=v;return [m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z]}
function mul(m,n){return [...apply(m,n),...apply(m,n.slice(3,6)),...apply(m,n.slice(6))]}
function rot(i,t){let c=cos(t),s=sin(t);return i===0?[1,0,0, 0,c,s, 0,-s,c]:i===1?[c,0,-s, 0,1,0, s,0,c]:[c,s,0,-s,c,0,0,0,1]}
function view(yaw,pitch,roll){return mul(rot(2,roll),mul(rot(0,pitch),rot(1,yaw)))}
function newCube(){
  const pieces=[];
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
    const at=[x,y,z];
    pieces.push({at,original:at.slice(),basis:E.slice()});
  }
  return pieces;
}
function moveData(move){
  const [axis,side]=axes[move[0]];
  return {axis,side,radians:angle*side*(move.length>1?1:-1)};
}
function turn(pieces,move){
  const {axis,side,radians}=moveData(move),rotation=rot(axis,radians);
  for(const p of pieces)if(p.at[axis]===side){
    p.at=apply(rotation,p.at).map(Math.round);
    p.basis=mul(rotation,p.basis).map(Math.round);
  }
}
function complete(pieces){
  return pieces.every(p=>p.original.every((x,i)=>!x||x===p.at[i]&&p.basis[i*4]===1));
}
const invert=m=>m.length===1?m+"'":m[0];
function projected(pieces,orientation,move,fraction){
  const step=move&&moveData(move);
  const twist=step&&mul(orientation,rot(step.axis,step.radians*fraction));
  return pieces.map(p=>{
    const frame=twist&&p.at[step.axis]===step.side?twist:orientation;
    return {at:apply(frame,p.at),basis:mul(frame,p.basis),original:p.original};
  });
}
const distance=11.8, extent=2.64;
function projectPoint(pt){
  const s=distance/(distance-pt[2])/extent*.5;
  return [.5+pt[0]*s,.5-pt[1]*s];
}
function pick(x,y,orientation){
  const origin=[0,0,distance],ray=[(x-.5)*2*extent,(.5-y)*2*extent,-distance];
  let best=Infinity,chosen=null;
  for(const name of names){
    const [axis,sign]=axes[name];
    const n=apply(orientation,scale(xyz[axis],sign));
    const d=dot(ray,n);
    if(d>=-.00001)continue;
    const t=(1.5-dot(origin,n))/d;
    const hit=plus(origin,scale(ray,t));
    if(t>0&&t<best&&xyz.every(v=>Math.abs(dot(hit,apply(orientation,v)))<=1.501)){best=t;chosen=name}
  }
  return chosen;
}
/* Rounded cubies, with a raised lacquer finish on the six outside faces. */
function makeMesh(){
  let data=[];
  const h=.498,r=.088,k=h-r;
  const marks=[-h,-k-r*.65,-k-r*.33,-k,0,k,k+r*.33,k+r*.65,h];
  for(let f=0;f<6;f++){
    const axis=f>>1,sign=f%2?-1:1,face=scale(xyz[axis],sign);
    const u=xyz[(axis+1)%3],v=scale(xyz[(axis+2)%3],sign);
    const point=(a,b)=>{
      const s=plus(scale(face,h),plus(scale(u,a),scale(v,b)));
      const core=s.map(q=>Math.min(k,Math.max(-k,q)));
      const delta=plus(s,scale(core,-1)),normal=scale(delta,1/Math.hypot(...delta));
      const pos=plus(core,scale(normal,r));
      return [...pos,...normal,dot(pos,u),dot(pos,v),f];
    };
    for(let i=0;i<marks.length-1;i++)for(let j=0;j<marks.length-1;j++){
      const a=point(marks[i],marks[j]),b=point(marks[i+1],marks[j]),c=point(marks[i+1],marks[j+1]),d=point(marks[i],marks[j+1]);
      data.push(...a,...b,...c,...a,...c,...d);
    }
  }
  return new Float32Array(data);
}
const vertex=`
attribute vec3 vert, norm;
attribute vec2 coord;
attribute float face;
uniform vec3 center, origin;
uniform mat3 frame;
varying vec3 world, normal, plastic;
varying vec2 uv;
void main(){
  world=frame*vert+center; normal=frame*norm; uv=coord;
  plastic=vec3(0.);
  if(face<.5){if(origin.x>.5)plastic=vec3(.91,.068,.041);}
  else if(face<1.5){if(origin.x<-.5)plastic=vec3(1.,.347,.018);}
  else if(face<2.5){if(origin.y>.5)plastic=vec3(.958,.942,.896);}
  else if(face<3.5){if(origin.y<-.5)plastic=vec3(1.,.768,.03);}
  else if(face<4.5){if(origin.z>.5)plastic=vec3(.019,.33,.904);}
  else if(origin.z<-.5)plastic=vec3(.012,.69,.322);
  float w=11.8-world.z;
  gl_Position=vec4(world.xy*(11.8/2.64),-world.z*2.1,w);
}`;
const fragment=`
precision highp float;
varying vec3 world, normal, plastic;
varying vec2 uv;
float spec(vec3 r,vec3 light,float power){return pow(max(0.,dot(r,normalize(light))),power);}
void main(){
  vec3 n=normalize(normal);
  vec3 eye=normalize(vec3(0.,0.,11.8)-world);
  vec3 ref=reflect(-eye,n);
  vec2 edge=abs(uv)-.331;
  float d=length(max(edge,vec2(0.)))+min(max(edge.x,edge.y),0.)-.094;
  float tile=(1.-smoothstep(-.004,.004,d))*step(.01,dot(plastic,plastic));
  float lambert=max(0.,dot(n,normalize(vec3(-.56,.87,.61))));
  float fill=max(0.,dot(n,normalize(vec3(.86,.33,.05))));
  float curvature=pow(1.-max(dot(n,eye),0.),3.);
  float glint=spec(ref,vec3(-.6,.85,.36),16.)*.31+spec(ref,vec3(.74,.62,-.85),25.)*.38;
  float strip=spec(ref,vec3(.8,.85,.35),80.)*.6+spec(ref,vec3(-1.,.43,-.1),65.)*.49;
  float studio=smoothstep(.48,.53,ref.y)*(1.-smoothstep(.53,.76,ref.y))*(.28+.72*max(0.,ref.x));
  float brightness=.71+lambert*.27+fill*.16+world.y*.038;
  vec3 tint=vec3(1.,.974,.924);
  vec3 base=vec3(.037,.039,.047)+vec3(.037)*lambert+.048*fill;
  vec3 color=mix(base,plastic*brightness,tile);
  color+=tint*(glint+strip+studio*.25)*(.76-tile*.43);
  color+=tint*curvature*(.16-.035*tile);
  color+=tint*.11*tile*smoothstep(-.035,-.013,d)*(1.-smoothstep(-.01,.0,d))*clamp(uv.y-uv.x+.27,0.,1.);
  color*=1.-tile*.16*smoothstep(-.014,.003,d);
  color+=vec3(.045,.055,.083)*tile*(world.y*.31+.68);
  gl_FragColor=vec4(color,1.);
}`;
function gpuRenderer(gl){
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const mesh=makeMesh(),vbo=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
  for(const [key,size,offset] of [['vert',3,0],['norm',3,3],['coord',2,6],['face',1,8]]){
    const loc=gl.getAttribLocation(program,key);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,size,gl.FLOAT,false,36,offset*4);
  }
  const u=k=>gl.getUniformLocation(program,k);
  const center=u('center'),frame=u('frame'),original=u('origin');
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
  return objects=>{
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    for(const p of objects){
      gl.uniform3fv(center,p.at);gl.uniformMatrix3fv(frame,false,p.basis);gl.uniform3fv(original,p.original);
      gl.drawArrays(gl.TRIANGLES,0,mesh.length/9);
    }
  };
}
/* Use projected faces with the same puzzle state on devices without WebGL. */
function softwareRenderer(canvas){
  const c=canvas.getContext('2d');
  function rounded(quad,k){
    const interp=(a,b)=>[a[0]*(1-k)+b[0]*k,a[1]*(1-k)+b[1]*k];
    c.beginPath();c.moveTo(...interp(quad[0],quad[3]));
    for(let j=0;j<4;j++){
      const a=quad[j],b=quad[(j+1)%4];
      c.quadraticCurveTo(...a,...interp(a,b));
      c.lineTo(...interp(b,a));
    }
    c.closePath();
  }
  const rgb=(col,s,o=0)=>'rgb('+col.map(x=>Math.round(Math.min(1,x*s+o)*255)).join(',')+')';
  return shapes=>{
    const size=canvas.width;
    c.setTransform(size,0,0,size,0,0);c.clearRect(0,0,1,1);
    shapes.sort((a,b)=>a.at[2]-b.at[2]);
    for(const p of shapes){
      for(let j=0;j<6;j++){
        const dim=j>>1,sign=j%2?-1:1;
        const n=apply(p.basis,scale(xyz[dim],sign));
        const center=plus(p.at,scale(n,.498));
        if(dot(n,center)>n[2]*distance)continue;
        const u=apply(p.basis,xyz[(dim+1)%3]),v=apply(p.basis,xyz[(dim+2)%3]);
        const q=half=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>projectPoint(plus(center,plus(scale(u,a*half),scale(v,b*half)))));
        const quad=q(.5);
        const top=Math.min(...quad.map(v=>v[1])),bottom=Math.max(...quad.map(v=>v[1]));
        const gradient=c.createLinearGradient(0,top,0,bottom+.00001);
        gradient.addColorStop(0,'#323236');gradient.addColorStop(.2,'#141416');gradient.addColorStop(1,'#06070a');
        rounded(quad,.088);c.fillStyle=gradient;c.fill();
        c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=.0013;c.stroke();
        if(p.original[dim]!==sign)continue;
        const factor=.77+Math.max(0,dot(n,[-.4,.8,.45]))*.32+.06*center[1]+.16*Math.max(0,n[0]);
        const color=colors[j];
        const paint=c.createLinearGradient(0,top,0,bottom);
        paint.addColorStop(0,rgb(color,factor,.24));paint.addColorStop(.16,rgb(color,factor,.07));paint.addColorStop(.7,rgb(color,factor,.005));paint.addColorStop(1,rgb(color,factor*.84));
        rounded(q(.426),.116);c.fillStyle=paint;c.fill();c.strokeStyle='rgba(255,255,255,.23)';c.lineWidth=.0015;c.stroke();
      }
    }
  };
}
function renderer(canvas){
  let gl,draw;
  try{
    gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(gl)draw=gpuRenderer(gl);
  }catch(e){draw=null}
  if(!draw&&gl){
    const fresh=canvas.cloneNode(false);
    canvas.replaceWith(fresh);canvas=fresh;
  }
  if(!draw)draw=softwareRenderer(canvas);
  else{
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>{draw=gpuRenderer(gl);window.dispatchEvent(new Event('cube-refresh'))});
  }
  return {canvas,draw:data=>draw(data)};
}
const moveLabel=n=>n+(n===1?' move':' moves');
function build(canvas,hero=false){
  const api=renderer(canvas);canvas=api.canvas;
  const state=newCube(),queue=[];
  let active=null,dragger=null,visible=false,paused=document.documentElement.classList.contains('still');
  let orientation=view(-.62,.48,0),stillPose=orientation;
  let yaw=-.655,pitch=.501,manual=false,elapsed=0,frame=0,previous=0,paintTime=-1;
  let task=null,idx=0,next=2.6;
  const preset=hero?['R','U',"L'","F'",'D','R',"B'"]:['R',"U'",'F','R','D',"L'","B'","R'"];
  for(const step of preset)turn(state,step);
  // Keep one entry per completed action. The starting position can be solved
  // but is never itself an Undo target.
  const history=[{kind:'start',steps:preset,count:0,solved:complete(state)}];
  const lastAction=()=>history[history.length-1];
  const labels={turn:'Turning',mix:'Scrambling',solve:'Solving',undo:'Undoing'};
  const undoHints={start:'Turn a face, scramble or solve first',turn:'Undo last face turn',mix:'Undo Scramble',solve:'Undo Solve'};
  const demo=['U',"R'",'F',"U'","F'",'R',"F'","L'",'B','U'];
  let info,buttons,undo,solve,ctrl,moveNum,readout;
  if(!hero){
    ctrl=document.querySelector('.puzzle');
    readout=ctrl.querySelector('.readout');
    info=ctrl.querySelector('[data-state]');
    buttons=ctrl.querySelectorAll('button[data-command]');
    moveNum=ctrl.querySelector('[data-count]');
    undo=ctrl.querySelector('[data-command=undo]');
    solve=ctrl.querySelector('[data-command=solve]');
    buttons.forEach(btn=>btn.addEventListener('click',()=>action(btn.dataset.command)));
    update();
  }
  function showCount(){
    // The active turn is still pending until its final frame is applied.
    const pending=queue.length+(active?1:0);
    const total=task&&task.kind!=='turn'?task.steps.length:0;
    moveNum.textContent=total
      ? (total-pending)+'/'+moveLabel(total)
      : moveLabel(lastAction().count);
  }
  function update(){
    const last=lastAction();
    if(task)readout.setAttribute('aria-busy','true');
    info.textContent=task?labels[task.kind]:last.solved?'Solved':last.kind==='mix'?'Scrambled':'Mixed';
    showCount();
    if(!task)readout.setAttribute('aria-busy','false');
    ctrl.classList.toggle('solved',last.solved&&!task);
    buttons.forEach(btn=>{btn.disabled=!!task});
    undo.disabled=!!task||history.length===1;
    undo.title=undoHints[last.kind];
    solve.disabled=!!task||last.solved;
  }
  function setSize(){
    const size=Math.min(hero?490:888,Math.round((canvas.offsetWidth||360)*Math.min(2.6,window.devicePixelRatio||1)*1.14));
    if(size>0&&canvas.width!==size)canvas.width=canvas.height=size;
    request(true);
  }
  function finish(){
    turn(state,active.step);
    active=null;
    if(hero)return;
    if(queue.length){
      showCount();
    }else{
      if(task.kind==='undo')history.pop();
      else history.push({...task,solved:complete(state)});
      task=null;
      update();
    }
  }
  function nextAction(){
    active=queue.shift();
    if(active)active.time=elapsed;
  }
  function action(which,move){
    if(task||active||queue.length)return;
    const last=lastAction(),steps=[];
    let seconds=.26;
    if(which==='mix'){
      let face='';
      for(let i=0;i<12;i++){
        let a;do{a=names[Math.floor(Math.random()*6)]}while(a===face);
        face=a;
        steps.push(a+(Math.random()>.5?"'":""));
      }
      seconds=.135;
    }else if(which==='solve'){
      // Only retrace turns since the most recent solved position. Older
      // actions remain available if the player undoes the solution.
      for(let i=history.length-1;i>=0&&!history[i].solved;i--){
        const turns=history[i].steps;
        for(let j=turns.length-1;j>=0;j--)steps.push(invert(turns[j]));
      }
      if(!steps.length)return;
      seconds=Math.min(.163,4.9/steps.length);
    }else if(which==='undo'){
      if(history.length===1)return;
      for(let i=last.steps.length-1;i>=0;i--)steps.push(invert(last.steps[i]));
      seconds=steps.length===1 ? .25 : Math.min(.085,1.4/steps.length);
    }else if(which==='turn'){
      steps.push(move);
    }else return;
    manual=true;
    const previousTurns=last.kind==='turn'&&!last.solved?last.count:0;
    task={kind:which,steps,count:which==='turn'?previousTurns+1:steps.length};
    for(const step of steps)queue.push({step,seconds});
    update();request(true);
  }
  function position(t){
    if(hero)return view(-.77+sin(t*.48)*.29,.51+.094*sin(t*.72),.225+.088*sin(.59*t));
    if(manual)return view(yaw,pitch,0);
    return view(-.65+.29*sin(t*.535),.52+.08*sin(t*.742),.021*sin(.65*t));
  }
  function render(now){
    frame=0;
    if(!visible||document.hidden){previous=0;return}
    const delta=previous?Math.max(0,(now-previous)/1000):0;previous=now;
    if(!paused||!hero&&task)elapsed+=delta;
    if(!paused&&hero&&!active&&elapsed>next){
      queue.push({step:demo[idx++%demo.length],seconds:1.05});
      next=elapsed+3.65;
    }
    if(!active&&queue.length)nextAction();
    if(!hero&&paused){
      while(active){finish();if(queue.length)nextAction()}
    }
    let u=0;
    while(active){
      u=(elapsed-active.time)/active.seconds;
      if(u<1)break;
      const after=active.time+active.seconds;
      finish();u=0;
      if(queue.length){nextAction();active.time=after}
    }
    if(active||manual||paintTime<0||now-paintTime>(hero?32:26)||task){
      if(!paused||manual||paintTime<0)orientation=position(elapsed);
      if(!hero&&!manual){yaw=-.65+.29*sin(elapsed*.535);pitch=.52+.08*sin(elapsed*.742)}
      const f=u*u*(3-2*u);
      api.draw(projected(state,orientation,active?.step,Math.min(1,f)));
      paintTime=now;stillPose=orientation;
    }
    if(!paused&&(hero||!manual||active||queue.length))request();
    else previous=0;
  }
  function request(force=false){
    if(force)paintTime=-1;
    if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render);
  }
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;previous=0;request(true)}).observe(hero?canvas:ctrl);
  new ResizeObserver(setSize).observe(canvas);
  setSize();
  document.addEventListener('visibilitychange',()=>{previous=0;request(true)});
  window.addEventListener('cube-refresh',()=>request(true));
  window.addEventListener('motion-change',e=>{
    paused=e.detail;
    previous=0;request(true);
  });
  if(hero)return;
  function down(e){
    if(dragger||e.button!==0)return;
    manual=true;
    dragger={id:e.pointerId,x:e.clientX,y:e.clientY,angle:yaw,tilt:pitch,moved:false};
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('grabbing');
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',e=>{
    if(!dragger||dragger.id!==e.pointerId)return;
    const dx=e.clientX-dragger.x,dy=e.clientY-dragger.y;
    if(Math.hypot(dx,dy)>5)dragger.moved=true;
    if(!dragger.moved)return;
    const factor=4.5/canvas.offsetWidth;
    yaw=dragger.angle+dx*factor;
    pitch=Math.min(1.57,Math.max(-1.57,dragger.tilt+dy*factor));
    request(true);
  });
  function up(e){
    if(!dragger||dragger.id!==e.pointerId)return;
    if(!dragger.moved&&e.type==='pointerup'){
      const b=canvas.getBoundingClientRect();
      const side=pick((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,stillPose);
      if(side)action('turn',side+(e.shiftKey?"'":''));
    }
    dragger=null;
    canvas.classList.remove('grabbing');
    request(true);
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,up);
  canvas.addEventListener('keydown',ev=>{
    if(ev.altKey||ev.metaKey||ev.ctrlKey)return;
    const k=ev.key.toUpperCase();
    if(names.includes(k)){action('turn',k+(ev.shiftKey?"'":''))}
    else if(k==='ARROWRIGHT')yaw+=.25;
    else if(k==='ARROWLEFT')yaw-=.25;
    else if(k==='ARROWUP')pitch=Math.max(-1.57,pitch-.25);
    else if(k==='ARROWDOWN')pitch=Math.min(1.57,pitch+.25);
    else if(k==='HOME'){yaw=-.65;pitch=.5}
    else return;
    ev.preventDefault();manual=true;request(true);
  });
}
if(typeof document==='undefined'){
  module.exports={newCube,turn,complete,invert,view,pick,projectPoint,apply,scale,xyz,names,axes,makeMesh,rot,mul,projected};return;
}
build(document.querySelector('#mini-cube'),true);
build(document.querySelector('#play-cube'));
})();
