<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { mountWinterTree } from './winterTree'
const snowfall=ref(null), treeFrame=ref(null), treeStage=ref(null), docked=ref(false), ready=ref(false)
let entranceAnimation, disposeTree
const rand=(a,b)=>a+Math.random()*(b-a)
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
const flakes=Array.from({length:175},()=>({x:Math.random(),y:Math.random(),r:rand(.65,2.4),speed:rand(.045,.16),sway:rand(4,20),phase:rand(0,7),alpha:rand(.38,.9)}))
const snowTargets='.product-card,.brand-card,.directory-brand,.category-tiles>button,.profile-card,.contact-info-card,.contact-form-card'
let snowFrame=0,last=0,resizeObserver,cardObserver,scrollFrame=0
const caps=new Map()
function fit(canvas){const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);if(canvas.width!==Math.round(rect.width*dpr)||canvas.height!==Math.round(rect.height*dpr)){canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr)}const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);return {ctx,w:rect.width,h:rect.height}}
function snowDraw(ms){const canvas=snowfall.value;if(!canvas)return;const {ctx,w,h}=fit(canvas);ctx.clearRect(0,0,w,h);const dt=Math.min((ms-last)||16,40)/1000;last=ms;for(const flake of flakes){if(!reduced.matches){flake.y+=flake.speed*dt;if(flake.y>1.03){flake.y=-.03;flake.x=Math.random()}}const x=flake.x*w+Math.sin(ms*.00045+flake.phase)*flake.sway;ctx.fillStyle=`rgba(255,255,255,${flake.alpha})`;ctx.beginPath();ctx.arc(x,flake.y*h,flake.r,0,Math.PI*2);ctx.fill()}if(!reduced.matches)snowFrame=requestAnimationFrame(snowDraw)}
function makeCap(layer,card){const cap=document.createElement('span');cap.className='snow-cap';cap.setAttribute('aria-hidden','true');cap.innerHTML='<svg viewBox="0 0 400 32" preserveAspectRatio="none"><path d="M2 13 Q16 5 32 9 Q46 1 60 8 Q82 4 98 9 Q116 1 133 8 Q149 6 165 9 Q181 2 202 9 Q225 4 242 9 Q261 3 281 9 Q301 5 318 9 Q338 1 355 8 Q377 4 398 12 L398 17 Q385 21 374 15 Q360 18 351 16 Q341 27 333 19 Q323 13 309 17 Q298 22 286 15 Q273 17 261 15 Q254 27 247 20 Q237 14 226 17 Q209 21 196 15 Q179 18 168 15 Q158 27 149 19 Q137 14 123 17 Q106 21 92 15 Q80 18 68 16 Q61 25 53 19 Q38 13 28 17 Q12 20 2 16 Z"/></svg>';layer.appendChild(cap);caps.set(card,cap);return cap}
function syncCaps(){scrollFrame=0;const layer=document.querySelector('.snow-caps-layer');if(!layer)return;const seen=new Set();document.querySelectorAll(snowTargets).forEach(card=>{const r=card.getBoundingClientRect();if(r.width<80)return;seen.add(card);let cap=caps.get(card);if(!cap&&r.bottom>=0&&r.top<=innerHeight)cap=makeCap(layer,card);if(!cap)return;cap.style.visibility=r.bottom<0||r.top>innerHeight?'hidden':'visible';cap.style.left=`${r.left+Math.min(8,r.width*.02)}px`;cap.style.top=`${r.top-13}px`;cap.style.width=`${r.width-Math.min(16,r.width*.04)}px`});for(const [card,cap] of caps){if(!seen.has(card)){cap.remove();caps.delete(card)}}}
function scheduleCaps(){if(!scrollFrame)scrollFrame=requestAnimationFrame(syncCaps)}
function cardClick(event){
  const card=event.target.closest(snowTargets),cap=caps.get(card)
  if(!card||!cap||cap.classList.contains('snow-cap-empty')||reduced.matches)return
  const rect=card.getBoundingClientRect(),ground=innerHeight+18
  cap.classList.add('snow-cap-empty')
  const count=Math.min(76,Math.max(30,Math.round(rect.width/5)))
  for(let i=0;i<count;i++){
    const bit=document.createElement('span')
    bit.className='snow-fall-bit'
    const size=rand(2.5,8),x=rect.left+rand(8,Math.max(9,rect.width-8)),y=rect.top+rand(-12,2)
    const distance=Math.max(100,ground-y),side=rand(-85,85),rotation=rand(-160,160)
    bit.style.cssText=`left:${x}px;top:${y}px;width:${size}px;height:${size*.75}px`
    document.body.appendChild(bit)
    const animation=bit.animate([
      {transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1},
      {transform:`translate(${side*.5}px,${distance*.2}px) rotate(${rotation*.3}deg) scale(.9)`,opacity:.96,offset:.3},
      {transform:`translate(${side}px,${distance*.72}px) rotate(${rotation*.75}deg) scale(.68)`,opacity:.8,offset:.78},
      {transform:`translate(${side*1.2}px,${distance}px) rotate(${rotation}deg) scale(.45)`,opacity:0}
    ],{duration:rand(1150,1900),delay:rand(0,230),easing:'cubic-bezier(.27,.07,.72,.88)',fill:'forwards'})
    animation.onfinish=()=>bit.remove()
  }
  setTimeout(()=>{if(cap.isConnected){cap.classList.remove('snow-cap-empty');cap.classList.add('snow-cap-regrow');setTimeout(()=>cap.classList.remove('snow-cap-regrow'),10000)}},2300)
}
function dockTree(){
  if(docked.value)return
  docked.value=true
  entranceAnimation?.cancel()
  entranceAnimation=treeStage.value?.animate([
    {transform:getComputedStyle(treeStage.value).transform},
    {transform:'translate(0, 0) scale(1)'}
  ],{duration:reduced.matches?0:1500,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'})
}
function positionTree(){
  if(!treeStage.value||docked.value)return
  const el=treeStage.value, rect=el.getBoundingClientRect()
  const width=el.offsetWidth,height=el.offsetHeight
  const right=parseFloat(getComputedStyle(el).right),bottom=parseFloat(getComputedStyle(el).bottom)
  const scale=Math.min(innerWidth*.9/width,innerHeight*.82/height,1.65)
  el.style.transform=`translate(${innerWidth/2-(innerWidth-right-width/2)}px, ${innerHeight/2-(innerHeight-bottom-height/2)}px) scale(${scale})`
}
function treeMessage(e){
  if(e.origin!==location.origin||e.source!==treeFrame.value?.contentWindow)return
  if(e.data?.type==='winter-tree-ready'){
    ready.value=true
    positionTree()
    if(reduced.matches)dockTree()
  }
  if(e.data?.type==='winter-tree-intro-end'||e.data?.type==='winter-tree-close')dockTree()
}
function keydown(e){if(e.key==='Escape')dockTree()}
onMounted(()=>{disposeTree=mountWinterTree(treeFrame.value,{onReady:()=>{ready.value=true;positionTree();if(reduced.matches)dockTree()},onComplete:dockTree});positionTree();addEventListener('resize',positionTree);addEventListener('message',treeMessage);resizeObserver=new ResizeObserver(scheduleCaps);resizeObserver.observe(document.querySelector('.storefront'));cardObserver=new MutationObserver(scheduleCaps);cardObserver.observe(document.querySelector('.storefront'),{childList:true,subtree:true});addEventListener('scroll',scheduleCaps,{passive:true});addEventListener('resize',scheduleCaps);addEventListener('keydown',keydown);document.addEventListener('click',cardClick,true);scheduleCaps();snowFrame=requestAnimationFrame(snowDraw)})
onUnmounted(()=>{disposeTree?.();entranceAnimation?.cancel();removeEventListener('resize',positionTree);removeEventListener('message',treeMessage);cancelAnimationFrame(snowFrame);cancelAnimationFrame(scrollFrame);resizeObserver?.disconnect();cardObserver?.disconnect();removeEventListener('scroll',scheduleCaps);removeEventListener('resize',scheduleCaps);removeEventListener('keydown',keydown);document.removeEventListener('click',cardClick,true);for(const cap of caps.values())cap.remove();caps.clear()})
</script>
<template>
  <canvas ref="snowfall" class="season-snow" aria-hidden="true"></canvas><div class="snow-caps-layer" aria-hidden="true"></div>
  <div ref="treeStage" class="winter-tree-stage" :class="{'is-ready':ready,'is-docked':docked}">
    <canvas ref="treeFrame" tabindex="0" aria-label="3D ağac — sürükləyərək fırlat və yaxınlaşdır"></canvas>
  </div>
</template>
