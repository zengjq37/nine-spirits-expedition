// Cache tinted sprites on first hit. Per-frame canvas filters stall on dense waves.
const flashes=new Map()
function hitSprite(key,im){
  if(flashes.has(key))return flashes.get(key)
  const surface=document.createElement('canvas')
  surface.width=im.naturalWidth||im.width;surface.height=im.naturalHeight||im.height
  const paint=battleContext(surface)
  if(!paint)return im
  surface.addEventListener('contextlost',()=>flashes.delete(key),{once:true})
  paint.filter='brightness(1.72) saturate(.68)'
  paint.drawImage(im,0,0)
  flashes.set(key,surface)
  return surface
}
function draw(key,x,y,w,h,angle=0,flash=false){
  const im=images[key]
  if(!im.naturalWidth)return
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle)
  if(flash!==true)ctx.drawImage(im,-w/2,-h/2,w,h)
  if(flash){
    if(flash!==true)ctx.globalAlpha*=flash
    ctx.drawImage(hitSprite(key,im),-w/2,-h/2,w,h)
  }
  ctx.restore()
}
function ellipse(x,y,w,h,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
}
function label(text,x,y,color,size=31){
  ctx.font='900 '+size+'px "Microsoft YaHei",sans-serif'
  ctx.textAlign='center';ctx.lineWidth=7;ctx.lineJoin='round';ctx.strokeStyle='#502715'
  ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y)
}

function shadow(x,y,w){
  ellipse(x,y-1,w*.53,15,'#2a400b48')
  ellipse(x,y-4,w*.35,10,'#31420961')
}
function health(a,w){
  if(a.hp===a.max&&(!a.guard||a.guard===a.armor)&&!a.boss&&a.kind!==IRON&&a.kind!==METEOR)return
  const x=a.x-w/2,y=Y(a.r)+4
  ctx.fillStyle='#402918';ctx.beginPath();ctx.roundRect(x,y,w,13,6);ctx.fill()
  ctx.fillStyle=a.t!==undefined?'#86f448':'#ff5852'
  ctx.fillRect(x+3,y+3,(w-6)*Math.max(0,a.hp/a.max),7)
  if(a.kind===IRON&&a.armor){
    ctx.fillStyle='#25273c';ctx.fillRect(x,y-14,w,15)
    ctx.fillStyle='#bdeaff'
    for(let i=0;i<10;i++){
      const fraction=Math.min(1,a.armor/a.max-i)
      if(fraction>0)ctx.fillRect(x+2+i*(w-4)/10,y-12,(w-14)/10*fraction,11)
    }
  }else if(a.armor){
    ctx.fillStyle='#83eaff'
    ctx.fillRect(x+3,y-3,(w-6)*a.armor/a.guard,5)
  }
}
function cel(t,n,x,y,w,h,angle=0,flash=false){
  draw('act'+t+n,x,y-h/2,w,h,angle,flash)
}
const petSizes=[
  [[119,123],[137,106],[152,118],[128,93]],
  [[113,144],[122,135],[150,135],[124,117]],
  [[121,130],[140,96],[153,116],[133,84]],
  [[103,114],[112,121],[113,131]]
]
function sprite(key,x,y,box,angle=0,flash=false){
  const im=images[key]
  if(!im?.naturalWidth)return
  const scale=box/Math.max(im.naturalWidth,im.naturalHeight)
  const h=im.naturalHeight*scale
  draw(key,x,y-h*.5,im.naturalWidth*scale,h,angle,flash)
}
function gem(x,y,r,color){
  ctx.save();ctx.translate(x,y)
  ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.62,0);ctx.lineTo(0,r);ctx.lineTo(-r*.62,0);ctx.closePath()
  ctx.fillStyle=color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fffbd3';ctx.stroke()
  ctx.restore()
}
function halo(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#fffbdd');g.addColorStop(.34,color);g.addColorStop(1,color+'00')
  ellipse(x,y,r,r,g)
}
function spirit(p,ghost=false){
  if(p.t>=19)return tidePet(p,ghost)
  const {r,x,t}=p,y=Y(r)
  const f=p.action/.37
  const n=p.wind>0?1:f>.12?2:0
  const bounce=Math.sin(beat*3.2+x*.02)
  const jump=Math.sin(Math.PI*f)
  const raise=jump*29+(p.land?Math.sin(p.land/.32*Math.PI)*36:0)+([10,11,12].includes(t)?18+bounce*6:2+bounce*2)
  if(!ghost){
    shadow(x,y,118)
    if(n===1||frenzy>0)halo(x,y-51,87,colors[t])
  }
  if(t>=13&&n===2&&!calm){
    ctx.save();ctx.globalAlpha=.23*jump
    sprite(avatar(t),x-12,y-raise*.72,134,-.13)
    ctx.restore()
    for(let j=-1;j<=1;j++)glint(x-59-j*7,y-69+j*22,12*jump,beat*4,colors[t])
  }
  if(t===4&&profile.sunFox){
    sunFox(ctx,x,y-raise+jump*29,beat,n,unit(1-p.wind/.27),jump,p.hit>.135)
  }else sprite(t>=13?avatar(t):'s'+(t-4)+'_'+n,x+jump*27-(n===1?7:0),y-raise,n===2?154:130,bounce*.04,p.hit>.135)
  if(!ghost)health(p,87)
}
function hitPulse(hit){
  return .6*Math.min(1,hit/.14)**2
}
function drawEnemy(z){
  const {kind:k,x,r,boss,hit}=z,y=Y(r)
  const s=eliteScale(z)
  const pulse=hitPulse(hit)
  shadow(x,y,136*s)
  if(k===7&&z.hp<z.max/2)halo(x,y-65,102,'#ff491c')
  if(k===8)halo(x,y-86,148,'#ad142c')
  if(inMist(z)){
    for(let j=0;j<5;j++)ellipse(x+56*Math.sin(beat*2+j*1.7),y-15-j*10,48,17,'#d1f3ff75')
    ring(x,y-56,72,69,'#a8ffffac',4)
  }
  if(k===19){
    halo(x+24,y-71,79,'#19b8ff')
    for(let j=0;j<3;j++){
      const a=beat*3+j*2.1
      glint(x+Math.cos(a)*64,y-68+Math.sin(a)*53,12,a,'#79ffff')
    }
  }
  if(k===20){
    halo(x,y-105,158,'#ed3167')
    ring(x,y-105,96,96,'#ffcb57',5)
    for(let j=0;j<10;j++){
      const a=j*.628+beat*(z.raging?2.4:.65)
      glint(x+96*Math.cos(a),y-105+96*Math.sin(a),j%2?8:17,a,'#ffef92')
    }
  }
  if(k===17){
    halo(x,y-95,165,'#6c25bf')
    for(let j=0;j<8;j++){
      const a=beat*1.7+j*.7854
      glint(x+112*Math.cos(a),y-100+82*Math.sin(a),j%2?11:19,a,'#ffeb8f')
    }
  }
  if(k===16||k===17)for(let j=0;j<4;j++){
    const f=(beat+j*.25)%1
    ellipse(x+44+f*49,y-27-f*82,19*(1-f),10*(1-f),k===17?'#ae67fa80':'#ffe9c2ab')
  }
  if(z.echo){ctx.save();ctx.globalAlpha*=.48}
  if(k>=26)tidePose(z,pulse)
  else if(k>=PIRATE)islandPose(z,pulse)
  else elitePose(z,s,pulse)
  if(z.echo){ctx.restore();label("影",x,y-127,"#93fbff",19)}
  if(k===CLOCK&&z.spell<=1.5&&!z.ice)clockFace(x+22*s,y-131*s,19*s,z.spell/1.5)
  if(boss)label(foes[k][0],x,y-212,'#ffe461',26)
  health(z,boss?145:92)
}
function drawStatuses(z){
  const x=z.x,y=Y(z.r)-60
  if(z.wet>0)ellipse(x,y+59,67,13,'#19b4ed90')
  if(z.root>0)entangle(x,y+47,z.root)
  if(z.curse>0){
    ring(x,y,68,63,'#a63bff',4)
    for(let j=0;j<3;j++)gem(x+65*Math.cos(beat*4+j*2.1),y+60*Math.sin(beat*4+j*2.1),11,'#6e1fc7')
  }
  if(z.burn>0)burning(z,false)
  if(z.ice>0)frost(z)
}
function ring(x,y,w,h,color,width){
  ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2)
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function clockFace(x,y,r,time){
  ctx.save();ctx.translate(x,y)
  ellipse(0,0,r,r,'#163243')
  ring(0,0,r,r,'#ffcd65',4);ring(0,0,r-5,r-5,'#59ffed',3)
  ctx.rotate(-time*Math.PI*2)
  ctx.beginPath();ctx.moveTo(-r*.46,0);ctx.lineTo(0,0);ctx.lineTo(0,-r*.65)
  ctx.lineWidth=4;ctx.strokeStyle='#e7ffff';ctx.stroke();ctx.restore()
}
function drawRaid(){
  const left=Math.max(0,nextLanding()-elapsed),fall=Math.max(0,1-left/.87)
  for(const {r,c} of raid.targets){
    const x=X(c),y=Y(r)-35
    ctx.save();ctx.translate(x,y)
    ellipse(0,0,77,53,'#c20d196b')
    ring(0,0,77,53,'#75110b',9);ring(0,0,76,52,'#ff6429',5)
    ring(0,0,32+left*15,22+left*10,'#ffe36e',4)
    for(let side of [-1,1]){
      ctx.beginPath();ctx.moveTo(side*93,-12);ctx.lineTo(side*70,0);ctx.lineTo(side*93,12)
      ctx.fillStyle='#ffed8b';ctx.fill();ctx.strokeStyle='#9d1c0c';ctx.lineWidth=3;ctx.stroke()
    }
    label(Math.ceil(left),0,11,'#fffbe4',36)
    if(fall>0){
      const h=(y+190)*(1-fall*fall)
      ctx.translate(48*(1-fall),-h)
      const g=ctx.createLinearGradient(0,-342,0,-18)
      g.addColorStop(0,'#ff532700');g.addColorStop(.68,'#ff5816d9');g.addColorStop(1,'#fff08e')
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-72,-44);ctx.lineTo(32,-365);ctx.lineTo(72,-44);ctx.fill()
      halo(0,-67,112,'#ff5715')
      eliteCel(METEOR,6,0,35,1.16,-.62*(1-fall),0)
    }
    ctx.restore()
  }
}
function crater(f){
  const age=f.total-f.life,u=Math.min(1,age*5)
  ctx.save();ctx.translate(f.x,f.y);ctx.scale(.2+.8*u,.14+.56*u)
  ctx.globalAlpha=Math.min(1,f.life*2)
  ellipse(0,0,86,79,'#402017ab')
  for(let j=0;j<11;j++){
    ctx.rotate(Math.PI*2/11)
    const d=115+(j*43%52)
    ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(62,12);ctx.lineTo(76,-7)
    ctx.lineTo(96,4);ctx.lineTo(d,-14);ctx.moveTo(76,-7);ctx.lineTo(d*.71,-31)
    ctx.strokeStyle='#4b211a';ctx.lineWidth=10;ctx.stroke()
    ctx.strokeStyle='#ffaf3b';ctx.lineWidth=3*f.life;ctx.stroke()
    if(age<.62){
      const t=age/.62
      gem(47+d*t,-Math.sin(Math.PI*t)*64,18*(1-t),'#894128')
    }
  }
  if(age<.44)ring(0,0,50+330*age,50+330*age,'#ffe890',16*(1-age/.44))
  ctx.restore()
}
// Scale about the original impact point, including moving particles.
function halfEffectAt({x,y}){
  ctx.transform(.5,0,0,.5,x*.5,y*.5)
}
function spell(f){
  const {x,y,t,endX,endY}=f
  const q=f.life/f.total,u=1-q
  ctx.save();ctx.globalAlpha=Math.min(1,q*3.6)
  if(f.halfAt)halfEffectAt(f.halfAt)
  if(t==='solar'){solarCast(f);ctx.restore();return}
  if(tideEffect(f,u,q)||voyageEffect(f,u,q)){ctx.restore();return}
  if(t==='airburst'){
    ring(x,y,215*u,138*u,'#ff9335',14*q)
    ring(x,y,198*u,122*u,'#fff7d1',5*q)
    for(let i=0;i<10;i++){
      const a=i*2.4,dx=Math.cos(a)*108*u,dy=Math.sin(a)*76*u-140*u
      const size=(40+i%3*12)*Math.sin(Math.PI*Math.sqrt(u))
      ellipse(x+dx,y+dy,size,size*1.15,'#442c30ac')
      if(u<.64)halo(x+dx,y+dy+10,size*1.45,'#ff6115')
      if(!calm)glint(x+dx*2,y+dy*1.5,22*q,a,'#ffda59')
    }
    halo(x,y-45,160*q,'#ff9e17')
  }else if(t==='summon'){
    if(!calm){
      const w=52*Math.sin(Math.PI*u)
      ellipse(x,y,w,10,'#431766c2')
      ring(x,y,w,11,'#ce93ff',3)
      for(let i=0;i<5;i++)glint(x+w*Math.cos(i*2.5),y-120*u,9*q,beat*4+i,'#f6d6ff')
    }
  }else if(t==='clock'){
    ring(x,y,28+u*210,28+u*110,'#50fff2',8*q)
    clockFace(x,y,50,u)
  }else if(t==='sigil'){
    ctx.translate(x,y);ctx.rotate(u*.85)
    const radius=59+47*Math.sqrt(u)
    ring(0,0,radius,radius,f.color,8*q)
    ring(0,0,radius+7,radius+7,'#fff6d4',2)
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4)
      gem(radius,0,16*q+4,f.color)
      glint(radius+38*u,24,15*q,0,'#ffffff')
    }
  }else if(t==='spark'){
    const radius=f.size*(.65+u*.99)
    ctx.translate(x,y);ctx.rotate(u*.36)
    ring(0,0,radius,radius*.66,f.color,5*q)
    for(let i=0;i<9;i++){
      ctx.rotate(Math.PI*2/9)
      const d=radius*(i%2?.88:1.24)
      ctx.beginPath();ctx.moveTo(d*.72,0);ctx.lineTo(d,0)
      ctx.lineWidth=q*6;ctx.strokeStyle=f.color;ctx.stroke()
      glint(d,0,(i%2?11:19)*q,u*3,'#ffffd5')
    }
  }else if(t==='arc'||t==='bolt'){
    lightning(x,y,endX,endY,q,t==='bolt')
  }else if(t==='ignite'||t==='shards'){
    splinters(x,y,u,t==='shards')
    if(t==='ignite'&&u<.75){
      flame(x,y+61,118*q+45,174*q+40,Math.abs(x)%32)
      ring(x,y+50,105*u+23,28*u+7,'#ffc449',6*q)
    }
  }else if(t==='ray'){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(endX,endY)
    ctx.lineWidth=35*q;ctx.strokeStyle='#ffdc59';ctx.stroke()
    ctx.lineWidth=15*q;ctx.strokeStyle='#fffaef';ctx.stroke()
  }else if(t==='gold'||t==='shade'){
    const col=t==='gold'?'#ffba1b':'#a93aff'
    halo(x,y,170*q+30,col)
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6+u*.4
      gem(x+Math.sin(a)*190*u,y+Math.cos(a)*140*u,23*q,col)
    }
    ring(x,y,212*u,158*u,col,20*q);ring(x,y,194*u,141*u,'#fffcd7',7*q)
  }else if(t==='pool'){
    ellipse(x,y-3,112,27,'#108be674')
    for(let j=0;j<2;j++){
      const size=(u*3+j*.5)%1
      ring(x,y-4,108*size,26*size,'#a9fcffab',3*(1-size))
    }
  }else if(t==='vines'||t==='forest')briars(f)
  else if(t==='quake'){
    ring(x,y,235*u,149*u,'#ffc761',11*q)
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
      if(Math.abs(i)+Math.abs(j)>2)continue
      const a=x+i*82,b=y+j*135
      const h=Math.max(0,Math.sin(Math.PI*Math.min(1,u*1.36-Math.abs(i)*.12)))*115
      if(b>=220&&b<=966)gem(a,b-h*.34,25*q,'#b87c34')
    }
  }else if(t==='wind'){
    for(let i=0;i<7;i++){
      const w=26+i*11
      ring(x+65*u+Math.sin(beat*19+i)*13,y+61-i*22,w,w*.27,i%2?'#d8fffc':'#3cf4cd',8)
    }
  }else if(t==='heal')label('+',x,y-u*67,'#98ff68',47)
  ctx.restore()
}
function glint(x,y,r,angle,color){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  ctx.fillStyle=color
  ctx.beginPath()
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,d=i%2?r*.19:r
    ctx.lineTo(d*Math.cos(a),d*Math.sin(a))
  }
  ctx.closePath();ctx.fill();ctx.restore()
}
