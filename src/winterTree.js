export function mountWinterTree(canvas,{onReady,onComplete}){

// Standalone 3D renderer: world-space geometry, perspective camera and depth sorting.
// Works offline without libraries, textures, fonts or a server.
const ctx=canvas.getContext('2d',{alpha:true});
const controls=new Map();
const control=id=>{if(!controls.has(id))controls.set(id,{setAttribute(){},style:{}});return controls.get(id)};
let animationFrame=0;const listeners=[];
const listen=(target,event,handler,options)=>{target.addEventListener(event,handler,options);listeners.push(()=>target.removeEventListener(event,handler,options))};
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>1-(1-clamp(x))**3;
let seed=2027;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}const rand=(a,b)=>a+random()*(b-a);
const themes={classic:{light:'#ffda84',ribbon:'#ae173b',balls:['#bf2341','#dbad53','#c4d9c7']},ice:{light:'#a2e9ff',ribbon:'#658baa',balls:['#78c3e6','#d6e8ee','#9299cd']},rose:{light:'#ffc0dc',ribbon:'#bc5280',balls:['#d17ba5','#edc894','#ceabc9']}};
let theme=themes.classic,w,h,dpr,scale,cx,cy,elapsed=0,last=0,paused=false,snowOn=false,auto=true;

let yaw=.28,pitch=.12,zoom=1,velocity=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduced){elapsed=12;paused=true;auto=false;}
const meshes=[],lines=[],balls=[],lights=[],gifts=[],stars=[],flakes=[];
const V=(x,y,z)=>({x,y,z}),polar=(r,a,y)=>V(Math.cos(a)*r,y,Math.sin(a)*r);
function mesh(points,color,minY=0,kind='solid'){meshes.push({points,color,minY,kind});}
function line(a,b,color,width=1,minY=0,kind='solid'){lines.push({a,b,color,width,minY,kind});}
const treeR=y=>Math.max(2,160*(1-(y-53)/415));
// Dense overlapping branch tiers, with individual three-dimensional evergreen needles.
for(let tier=0;tier<15;tier++){
 let y=54+tier*27,r=treeR(y),height=72*(1-tier/23),count=48;
 for(let j=0;j<count;j++){
  let a=j/count*TAU,b=(j+1)/count*TAU,rr=r*(.96+.04*Math.sin(j*2.3+tier));
  mesh([polar(rr,a,y),polar(r,b,y),V(0,y+height,0)],`hsl(${151+tier%4*3} 48% ${13+(Math.sin(a)*.5+.5)*9}%)`,y);
  mesh([polar(rr,a,y),V(0,y-8,0),polar(r,b,y)],'#092e24',y);
 }
 const branches=24-tier;
 for(let j=0;j<branches;j++){
  let a=j/branches*TAU+tier*2.4;
  let tip=polar(r*rand(.94,1.06),a,y+rand(-7,4));
  let start=polar(r*.08,a,y+height*.94);
  line(start,tip,'#305a35',1.8,y);
  for(let n=0;n<8;n++){
   let f=n/8,px=start.x+(tip.x-start.x)*f,py=start.y+(tip.y-start.y)*f,pz=start.z+(tip.z-start.z)*f;
   for(let side of [-1,1]){
    let l=rand(6,15)*(1-f*.55),aa=a+side*rand(.35,1.1);
    line(V(px,py,pz),V(px+Math.cos(aa)*l,py-rand(3,9),pz+Math.sin(aa)*l),`hsl(${rand(145,170)} ${rand(28,54)}% ${rand(20,38)}%)`,rand(.65,1.15),y);
   }
  }
 }
}
// Trunk cylinder.
for(let i=0;i<16;i++){let a=i/16*TAU,b=(i+1)/16*TAU;mesh([polar(10,a,0),polar(10,b,0),polar(9,b,90),polar(9,a,90)],`hsl(29 35% ${20+Math.sin(a)*8}%)`);}
// Ribbon is a continuous 3D strip, not a screen-space overlay.
for(let i=0;i<560;i++){
 const y=59+i/560*402,ny=59+(i+1)/560*402,a=i/560*TAU*4.5,b=(i+1)/560*TAU*4.5,r=treeR(y)+7,nr=treeR(ny)+7;
 const p=polar(r,a,y),q=polar(nr,b,ny),width=9*(1-i/700);
 mesh([p,q,V(q.x,q.y+width,q.z),V(p.x,p.y+width,p.z)],null,y,'ribbon');
 line(V(p.x,p.y+width,p.z),V(q.x,q.y+width,q.z),'#f3cd82',.8,y,'ribbon');
}
for(let i=0;i<125;i++){let y=rand(65,445),a=i*2.39996,r=treeR(y)+7;balls.push({p:polar(r,a,y),r:rand(3.4,6.5),color:i%3});}
// Six wrapping strands of warm fairy lights, plus scattered pin lights.
for(let i=0;i<430;i++){let f=i/429,y=59+f*404,a=f*TAU*6.5+1.3,p=polar(treeR(y)+10,a,y);lights.push({p,r:i%3===0?2.1:1.3,phase:rand(0,TAU)});if(i)line(lights[i-1].p,p,'#8c814b',.55,y,'light');}
for(let i=0;i<150;i++){let y=rand(65,452);lights.push({p:polar(treeR(y)+8,rand(0,TAU),y),r:rand(.9,1.7),phase:rand(0,TAU)});}
// Faceted, extruded star: visible from front, back and side.
const starPoints=[];for(let i=0;i<10;i++){let a=Math.PI/2+i/10*TAU,r=i%2?9:21;starPoints.push(V(Math.cos(a)*r,490+Math.sin(a)*r,0));}
for(let i=0;i<10;i++){let a=starPoints[i],b=starPoints[(i+1)%10];mesh([V(0,490,8),a,b],i%2?'#ffe6a0':'#d5a94d',470,'star');mesh([V(0,490,-8),b,a],i%2?'#e5be65':'#fff0bb',470,'star');}
line(V(0,460,0),V(0,478,0),'#d4b26a',2,450);
// Wrapped boxes with real faces, cross ribbons, lids and curved bow loops.
function addBox(x,z,bw,bh,bd,a,color){
 const transform=p=>V(x+p.x*Math.cos(a)-p.z*Math.sin(a),p.y,z+p.x*Math.sin(a)+p.z*Math.cos(a));
 function face(points,c){mesh(points.map(transform),c,0,'gift');}
 function cuboid(x0,y0,z0,dx,dy,dz,c){let p=[V(x0,y0,z0),V(x0+dx,y0,z0),V(x0+dx,y0+dy,z0),V(x0,y0+dy,z0),V(x0,y0,z0+dz),V(x0+dx,y0,z0+dz),V(x0+dx,y0+dy,z0+dz),V(x0,y0+dy,z0+dz)];for(let ids of [[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7]])face(ids.map(i=>p[i]),c);}
 cuboid(-bw/2,0,-bd/2,bw,bh,bd,color);cuboid(-bw/2-1,bh-4,-bd/2-1,bw+2,5,bd+2,color);
 const ribbon='#e8c78a',off=.3;
 face([V(-3,0,-bd/2-off),V(3,0,-bd/2-off),V(3,bh+1,-bd/2-off),V(-3,bh+1,-bd/2-off)],ribbon);
 face([V(-3,0,bd/2+off),V(3,0,bd/2+off),V(3,bh+1,bd/2+off),V(-3,bh+1,bd/2+off)],ribbon);
 face([V(-bw/2-off,0,-3),V(-bw/2-off,0,3),V(-bw/2-off,bh+1,3),V(-bw/2-off,bh+1,-3)],ribbon);
 face([V(bw/2+off,0,-3),V(bw/2+off,0,3),V(bw/2+off,bh+1,3),V(bw/2+off,bh+1,-3)],ribbon);
 face([V(-3,bh+1.3,-bd/2),V(3,bh+1.3,-bd/2),V(3,bh+1.3,bd/2),V(-3,bh+1.3,bd/2)],ribbon);
 face([V(-bw/2,bh+1.4,-3),V(bw/2,bh+1.4,-3),V(bw/2,bh+1.4,3),V(-bw/2,bh+1.4,3)],ribbon);
 for(let side of [-1,1])for(let j=0;j<30;j++){let t=j/30*TAU,nt=(j+1)/30*TAU;const bow=t=>transform(V(side*(1-Math.cos(t))*8,bh+2+Math.sin(t/2)*10,Math.sin(t)*6));line(bow(t),bow(nt),'#f2d59c',2.2,0,'gift');}
 gifts.push({x,z,bw,bh,bd});
}
const giftColors=['#983249','#d3b477','#376f69','#555d8c','#a54c36','#266356'];
for(let i=0;i<12;i++){let a=i/12*TAU+.2,r=rand(174,222);addBox(Math.cos(a)*r,Math.sin(a)*r,rand(28,49),rand(24,55),rand(28,42),a+rand(-.4,.4),giftColors[i%6]);}
for(let i=0;i<95;i++)stars.push({x:random(),y:random(),r:rand(.4,1.2),phase:rand(0,TAU)});
for(let i=0;i<120;i++)flakes.push({x:random(),y:random(),r:rand(.6,2),speed:rand(.02,.06),phase:rand(0,TAU)});
function resize(){w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=w*dpr;canvas.height=h*dpr;scale=Math.max(.05,Math.min((h-20)/570,w/530,1.45));cx=w*.5;cy=h*.49;}
const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
let sy,cyaw,sp,cp;function project(p){let x=p.x*cyaw+p.z*sy,z=-p.x*sy+p.z*cyaw,y=p.y-240,yy=y*cp-z*sp,zz=y*sp+z*cp;let k=1000/(1000-zz)*scale*zoom;return{x:cx+x*k,y:cy-yy*k,z:zz,k};}
const sprites=new Map();function sprite(color){if(sprites.has(color))return sprites.get(color);let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fffbed');r.addColorStop(.07,color);r.addColorStop(.22,color+'95');r.addColorStop(.55,color+'25');r.addColorStop(1,color+'00');g.fillStyle=r;g.fillRect(0,0,64,64);sprites.set(color,c);return c;}
function glow(p,r,color,alpha=1){ctx.globalAlpha=alpha;ctx.drawImage(sprite(color),p.x-r,p.y-r,2*r,2*r);ctx.globalAlpha=1;}
function polygon(points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);ctx.closePath();ctx.fill();}
function visible(kind,y,grow){if(kind==='gift')return elapsed>1;if(kind==='star')return elapsed>5.6;if(kind==='ribbon')return elapsed>3&&y<60+ease((elapsed-3)/4)*410;return y<grow;}
let introEnded=false,frameTime=0;
function render(now){animationFrame=requestAnimationFrame(render);if(document.hidden){last=0;return}if(now-frameTime<32)return;frameTime=now;if(!introEnded&&elapsed>=7.2){introEnded=true;onComplete()}let dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!paused&&!document.hidden){elapsed+=dt;if(auto&&!pointers.size)yaw+=dt*.12;if(!pointers.size){yaw+=velocity;velocity*=Math.exp(-dt*5);}}
 sy=Math.sin(yaw);cyaw=Math.cos(yaw);sp=Math.sin(pitch);cp=Math.cos(pitch);
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;
 ctx.clearRect(0,0,w,h);
 let grow=53+ease(elapsed/6)*425,queue=[];
 for(const m of meshes){if(!visible(m.kind,m.minY,grow))continue;let ps=m.points.map(project),z=ps.reduce((v,p)=>v+p.z,0)/ps.length;queue.push({type:0,ps,z,m});}
 for(const l of lines){if(!visible(l.kind,l.minY,grow))continue;let a=project(l.a),b=project(l.b);queue.push({type:1,a,b,z:(a.z+b.z)/2,l});}
 for(const b of balls){if(b.p.y>grow||elapsed<1.4)continue;let p=project(b.p);queue.push({type:2,p,z:p.z,b});}
 for(const l of lights){if(l.p.y>grow)continue;let p=project(l.p);queue.push({type:3,p,z:p.z,l});}
 if(elapsed>5.6){let p=project(V(0,490,0));queue.push({type:4,p,z:p.z+10});}
 queue.sort((a,b)=>a.z-b.z);
 ctx.lineCap='round';
 for(const item of queue){
  if(item.type===0){let {m,ps}=item;polygon(ps,m.kind==='ribbon'?theme.ribbon:m.color);if(m.kind==='gift'){ctx.strokeStyle='#00000016';ctx.lineWidth=.65;ctx.stroke();}}
  else if(item.type===1){const {a,b,l}=item;ctx.strokeStyle=l.color;ctx.lineWidth=Math.max(.35,l.width*(a.k+b.k)/2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  else if(item.type===2){const {p,b}=item,r=b.r*p.k;let grad=ctx.createRadialGradient(p.x-r*.35,p.y-r*.4,.1,p.x,p.y,r);grad.addColorStop(0,'#fff5dd');grad.addColorStop(.18,theme.balls[b.color]);grad.addColorStop(.65,theme.balls[b.color]);grad.addColorStop(1,'#312831');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);ctx.fill();ctx.fillStyle='#e4ca87';ctx.fillRect(p.x-r*.2,p.y-r-2*p.k,r*.4,2*p.k);}
  else if(item.type===3){const {p,l}=item,pulse=.7+.3*Math.sin(elapsed*1.8+l.phase)**2;glow(p,l.r*p.k*4.7,theme.light,pulse*.85);ctx.fillStyle='#fff4ca';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.55,l.r*p.k*.5),0,TAU);ctx.fill();}
  else{glow(item.p,52*item.p.k,theme.light,.45+.12*Math.sin(elapsed*2));}
 }
 if(snowOn){for(const f of flakes){if(!paused&&!document.hidden){f.y+=dt*f.speed;if(f.y>1.02)f.y=-.02;}ctx.globalAlpha=.2+f.r*.23;ctx.fillStyle='#e6f7fa';ctx.beginPath();ctx.arc(f.x*w+Math.sin(elapsed*.6+f.phase)*14,f.y*h,f.r,0,TAU);ctx.fill();}ctx.globalAlpha=1;}
}
listen(window,'keydown',e=>{if(e.key==='Escape')onComplete()});
const pointers=new Map();let pinch=0;
function stopAuto(){auto=false;control('auto').setAttribute('aria-pressed','false');}
listen(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});velocity=0;stopAuto();pinch=0;});
listen(canvas,'pointermove',e=>{if(!pointers.has(e.pointerId))return;let old=pointers.get(e.pointerId);const dx=e.clientX-old.x,dy=e.clientY-old.y;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){yaw+=dx*.009;pitch=clamp(pitch+dy*.007,-1.4,1.4);velocity=dx*.0015;}else{const [a,b]=[...pointers.values()];let d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoom=clamp(zoom*d/pinch,.55,1.8);pinch=d;}});
function endPointer(e){pointers.delete(e.pointerId);pinch=0;}
listen(canvas,'pointerup',endPointer);listen(canvas,'pointercancel',endPointer);listen(canvas,'lostpointercapture',endPointer);
listen(canvas,'wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.55,1.8);},{passive:false});
listen(canvas,'keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key))return;e.preventDefault();stopAuto();if(e.key==='ArrowLeft')yaw-=.15;if(e.key==='ArrowRight')yaw+=.15;if(e.key==='ArrowUp')pitch=clamp(pitch-.12,-1.4,1.4);if(e.key==='ArrowDown')pitch=clamp(pitch+.12,-1.4,1.4);if(e.key==='+'||e.key==='=')zoom=clamp(zoom+.1,.55,1.8);if(e.key==='-')zoom=clamp(zoom-.1,.55,1.8);if(e.key==='Home')reset();});
function reset(){yaw=.28;pitch=.12;zoom=1;velocity=0;}
control('reset').onclick=reset;
[].forEach(b=>b.onclick=()=>{theme=themes[b.dataset.theme];[].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
control('snow').onclick=e=>{snowOn=!snowOn;e.currentTarget.setAttribute('aria-pressed',String(snowOn));e.currentTarget.style.opacity=snowOn?'1':'.45';};
const pause=control('pause');function setPaused(v){paused=v;pause.setAttribute('aria-pressed',String(v));pause.innerHTML=v?'<span class="icon">▷</span>Davam et':'<span class="icon">Ⅱ</span>Dayandır';}
pause.onclick=()=>setPaused(!paused);control('auto').onclick=e=>{auto=!auto;e.currentTarget.setAttribute('aria-pressed',String(auto));};
control('replay').onclick=()=>{elapsed=0;setPaused(false);};
setPaused(paused);control('auto').setAttribute('aria-pressed',String(auto));animationFrame=requestAnimationFrame(render);onReady();

return ()=>{cancelAnimationFrame(animationFrame);observer.disconnect();listeners.forEach(remove=>remove())};
}
