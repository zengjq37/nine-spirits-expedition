function advance(dt){
  if(paused||phase==='end')return
  // Keep the manual pickup window the same at both combat speeds.
  if(drops.length&&!finishing)updateDrops(dt/speed)
  if(hitstop>0){hitstop-=dt;return}
  beat+=dt
  magicFrame(dt)
  shake*=Math.exp(-dt*8)
  update(dt)
  for(const f of effects){
    f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt
    if(!f.text&&!f.size)f.vy+=dt*(f.dead?1440:420)
  }
  compact(effects,f=>f.life>0)
}
// Keep combat time independent of display refresh, including double speed.
const tick=1/60
let prev=performance.now(),accumulator=0
function frame(now){
  requestAnimationFrame(frame)
  const dt=Math.max(0,Math.min((now-prev)/1000,.15))
  prev=now
  if(ctx.isContextLost())return
  if(!paused&&phase!=='end'){
    accumulator+=dt*speed
    while(accumulator>=tick&&!paused&&phase!=='end'){
      advance(tick)
      accumulator-=tick
    }
    render()
  }else accumulator=0
}
function watchCanvas(){
  canvas.addEventListener('contextlost',recoverCanvas)
  canvas.addEventListener('contextrestored',()=>{if(mode==='battle')render()})
}
function recoverCanvas(){
  if(this!==canvas)return
  flashes.clear()
  if(mode==='battle'&&phase==='play'&&!paused)pause()
  const next=canvas.cloneNode(false)
  const fallback=battleContext(next)
  if(!fallback)return
  next.onclick=canvas.onclick
  next.onpointermove=canvas.onpointermove
  next.onpointerleave=canvas.onpointerleave
  ctx=fallback
  if(mode==='battle')render()
  canvas.replaceWith(next)
  canvas=next
  watchCanvas()
  accumulator=0
  prev=performance.now()
}
watchCanvas()
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='battle'&&phase==='play'&&!paused)pause()})
window.addEventListener('pagehide',checkpoint)
try{
  const saved=JSON.parse(localStorage.getItem(storeKey))
  if(validFile(saved)){profile=migrate(saved);calm=saved.calm??calm}
}catch{}
home(profile.checkpoint?.level??unlocked())
const artworkReady=Promise.allSettled(Object.values(images).map(im=>im.decode()))
artworkReady.then(()=>requestAnimationFrame(frame))
