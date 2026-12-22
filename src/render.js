function paintField(){
  if(!calm){
    const zone=Math.floor(level/4)
    for(let j=1;j<=29;j++){
      const x=(j*577+beat*(zone===1?22:38))%1510
      const y=111+(j*319+beat*(zone===2?-49:47)+9000)%819
      ellipse(x+Math.sin(beat+j)*25,y,zone===1?4:3,zone===1?4:6,['#fff5867a','#ffffffbd','#ffb246be','#e5fffda8','#f4cf80b8','#bdfff4dd','#ffbf57b4','#ffddef','#dfe5ffae','#ffc6eac9','#88feeec9','#ffbc5ed6','#f8ddffcc'][zone])
    }
  }
  const next=schedule[spawned]
  if(next&&!next.air&&phase==='play'&&next.time-elapsed<2.5&&next.r!==fieldEvent?.r){
    const x=1418+Math.sin(beat*7)*7,y=Y(next.r)-61
    ctx.save();ctx.fillStyle=next.boss?'#e83b24':'#ffcc44'
    ctx.strokeStyle='#5a2914';ctx.lineWidth=6;ctx.lineJoin='round'
    for(let i=0;i<2;i++){
      const a=x+i*29
      ctx.beginPath();ctx.moveTo(a,y);ctx.lineTo(a+25,y-28);ctx.lineTo(a+25,y+28);ctx.closePath();ctx.stroke();ctx.fill()
    }
    ctx.restore()
  }
  if(phase==='play'&&fieldEvent){
    const {r,type,left}=fieldEvent,x=type>=4?eventX():1370,y=Y(r)-54
    halo(x,y,75,'#ffcd3b')
    if(type>=4)drawRelic(x,y,type)
    else draw(features[type][0],x,y,100,100,Math.sin(beat*4)*.09)
    ctx.beginPath();ctx.arc(x,y,58,-Math.PI/2,Math.PI*(left/4-.5))
    ctx.strokeStyle=left<3?'#fb5441':'#fff5a6';ctx.lineWidth=6;ctx.stroke()
  }
}
function hud(){
  const shown=phase==='play'
  if(shown&&level>=12){
    const msg=swapping?(swapFrom?'再点一个目标格':'点选要移动的宠物'):fieldEvent?features[fieldEvent.type][2]:frenzy?'狂热 · 攻速翻倍':''
    if(msg){write(ui.guide,msg);setHidden(ui.guide,chosen!==null||charging||recall||swapping)}
    else if(!frenzy){setHidden(ui.guide,true)}
  }
  setHidden(ui.riftAlert,!shown||!rift||rift.age>=3)
  if(!ui.riftAlert.hidden)ui.riftAlert.style.opacity=Math.min(1,rift.age*6,(3-rift.age)*2)
  setHidden(sigilButton,!shown)
  if(shown){
    write(sigilText,sigilCooldown>0?'冷却 '+(Math.ceil(sigilCooldown*10)/10).toFixed(1)+' 秒':charging?'点场上宠物':energy===100?'释放灵印 Q':'灵印 '+energy+'%')
    sigilFill.style.transform='scaleX('+(energy/100)+')'
    sigilButton.classList.toggle('ready',energy===100)
    sigilButton.classList.toggle('on',charging)
  }
  const boss=enemies.find(z=>z.boss&&z.hp>0)
  setHidden(bossGauge,!boss)
  setHidden($('#logo'),!!boss)
  if(boss){
    const key=enemyArt(boss.kind)
    if(bossIcon.dataset.icon!==key){bossIcon.src=art[key];bossIcon.dataset.icon=key}
    write(bossText,foes[boss.kind][0]+' · '+(boss.ward&&boss.armor?'星蚀盾 '+Math.ceil(boss.armor)+' · ':boss.raging?'狂暴 ': '首领 ')+Math.ceil(100*boss.hp/boss.max)+'%')
    bossHP.style.transform='scaleX('+Math.max(0,boss.hp/boss.max)+')'
  }
  let next=schedule[spawned]
  if(patrol()&&incoming.length)next=incoming.find(e=>e.bomb)||incoming[0]
  else if(airRaid()){
    for(let i=spawned;i<schedule.length&&schedule[i].time<=elapsed+5;i++){
      const e=schedule[i]
      if(e.air&&e.fly<=elapsed){next=e;break}
    }
  }
  setHidden(forecast,!shown||!next&&!raid.targets.length||!ui.guide.hidden||!ui.cancelPick.hidden)
  if(!forecast.hidden){
    const landing=raid.targets.length
    const key=enemyArt(landing?METEOR:next.kind)
    if(foeImage.dataset.icon!==key){foeImage.src=art[key];foeImage.dataset.icon=key}
    write(foeLabel,landing?'陨星重尸 × '+landing+' · 空降预警':next.bomb?'炸弹 · '+(next.r+1)+' 路 '+(next.c+1)+' 列':next.air?'雾哨兵空降 · '+(next.r+1)+' 路 '+(next.c+1)+' 列':'第 '+(next.r+1)+' 路 · '+foes[next.kind][0]+(next.boss?'  首领':next.escort?'  护卫':''))
    write(countdown,Math.max(1,Math.ceil((landing?nextLanding():next.time)-elapsed))+' 秒后')
  }
}

function charge(p){
  const x=p.x+42,y=Y(p.r)-67,c=colors[p.t]
  if(p.t>=19){
    const u=unit(1-p.wind/.27)
    const h=p.t===20?Y(p.r)-42-u*73:p.t===19?y+17:y-16
    glint(x,h,9+19*u,beat*4,c);glint(x,h,5+11*u,beat*4,'white')
    return
  }
  ctx.save();ctx.translate(x,y)
  const strength=1-Math.min(1,p.wind/.34)
  ctx.globalAlpha=.45+strength*.5
  ctx.rotate(beat*3+p.r)
  const size=17+strength*19
  ring(0,0,size,size,c,4)
  ring(0,0,size*.78,size*.78,'#fffcd8',2)
  for(let j=0;j<6;j++){
    ctx.rotate(Math.PI/3)
    glint(size,0,j%2?6:12,0,j%2?c:'#ffffe8')
  }
  ctx.restore()
}
function comet(s,x,y,angle){
  const c=colors[s.t],length=Math.min(126,(x-s.start)*1.45+18)
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  const tail=ctx.createLinearGradient(-length,0,0,0)
  tail.addColorStop(0,c+'00');tail.addColorStop(.67,c+'ba');tail.addColorStop(1,'#fffde5')
  ctx.fillStyle=tail;ctx.beginPath();ctx.moveTo(-length,0)
  ctx.lineTo(0,-20);ctx.lineTo(0,20);ctx.closePath();ctx.fill()
  for(let i=0;i<2;i++){
    ctx.beginPath()
    for(let j=0;j<=12;j++){
      const k=j/12
      ctx.lineTo(-k*length,Math.cos(k*7+beat*20+i*Math.PI)*16*(1-k*.65))
    }
    ctx.strokeStyle=i?'#ffffd5':c;ctx.lineWidth=i?2:4;ctx.stroke()
  }
  for(let j=0;j<4;j++){
    const f=(beat*2.9+j*.25)%1
    glint(-length*f,Math.sin(j*8+beat*4)*24,8*(1-f),beat*5,'#fffddd')
  }
  ctx.restore()
}
function orb(s){
  const y=Y(s.r)-68,x=s.x,t=s.t,col=colors[t]
  if(t>=19)return tideOrb(s)
  if(t>=13)return voyageOrb(s,x,y)
  if(t===4||t===5||t===7||t===9)return elementalShot(s,x,y)
  comet(s,x,y,0)
  ctx.save()
  for(let i=5;i>=0;i--){
    ctx.globalAlpha=1-i*.145
    ellipse(x-i*12,y+Math.sin(i+beat*25)*6,20-i*2,16-i*2,col)
  }
  halo(x,y,36,col)
  if(t===8)gem(x,y,21,'#a86935')
  if(t===4)ellipse(x,y,13,11,'#fff6ae')
  if(t===10)ring(x,y,24,23,'white',3)
  ctx.restore()
}

function pet(p){
  if(p.t===0)return catPose(p)
  if(p.t>=4)return spirit(p)
  const {t,x,r,action,land,wind,hit}=p,y=Y(r)
  const wave=Math.sin(beat*3.4+x*.052+r*6)
  const f=action/[.29,.4,.38,.64][t]
  const leap=Math.sin(Math.min(1,(1-f)*1.46)*Math.PI)
  const blink=(beat+x*.003+r*2)%6<.135
  const n=hit>0&&t!==3?3:wind>0?1:f>(t===3?0:.29)?2:(action>0||blink)&&t!==3?3:0
  let [w,h]=petSizes[t][n]
  const rise=land>0?Math.sin(land/.32*Math.PI)*38:0
  const dx=n===1?-7:n===2?(t===2?43:t===3?0:24)*leap:0
  shadow(x,y,w*.94)
  if(n===1&&t<3){
    for(let i=0;i<4;i++){
      const a=beat*5+i*1.57
      ellipse(x+Math.cos(a)*58,y-57+Math.sin(a)*47,4,4,'#fff69c')
    }
  }
  if(n===2&&t<3){
    ctx.save();ctx.globalAlpha=.24
    cel(t,n,x+dx-24,y-leap*16,w,h)
    ctx.restore()
  }
  h*=1+.023*wave
  cel(t,n,x+dx-(hit>0?8:0),y-rise-leap*(t===1?35:18),w,h,n===1?-.08:wave*.023,hit>.14)
  health(p,86)
}
function ghoul(z){
  if(z.kind===0)return walkerPose(z)
  if(z.kind<=5)return commonEnemy(z)
  return drawEnemy(z)
}
function shot(s){
  if(s.t>=4)return orb(s)
  const {x,t,r}=s,f=Math.min(1,s.age/s.duration),height=Math.min(132,(s.end-s.start)*.27)
  const y=Y(r)-67-(t?Math.sin(f*Math.PI)*height:Math.sin(s.age*18)*4)
  ellipse(x,Y(r)-6,19,6,'#49501642')
  const angle=t?Math.atan2(-Math.cos(f*Math.PI)*height*Math.PI,Math.max(10,s.end-s.start)):0
  comet(s,x,y,angle)
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  for(let i=0;i<5;i++)ellipse(-18-i*10,0,23-i*3,9-i*1.7,t?'#ffef8d99':'#fffbd399')
  draw(t?'carrot':'yarn',0,0,t?72:56,t?46:44,t?-.36:beat*12)
  ctx.restore()
}
function effect(f){
  const {x,y,life,color,size,dead}=f
  ctx.save()
  if(f.halfAt)halfEffectAt(f.halfAt)
  ctx.globalAlpha=Math.min(1,life*5)
  if(f.metal){
    ctx.translate(x,y);ctx.rotate(life*13+x*.03)
    ctx.fillStyle='#475875';ctx.fillRect(-12,-8,24,17)
    ctx.fillStyle='#cfe8fa';ctx.fillRect(-10,-6,20,9)
    ctx.fillStyle='#fff';ctx.fillRect(-9,-5,15,3)
  }else if(dead){
    const age=.53-life
    const scale=(dead.boss?1.45:1)*(1-age*.48)
    if(dead.kind>0&&dead.kind<=5)commonCel(dead.kind,6,x,y,commonArt[dead.kind].size*scale,age*4,0)
    else if(dead.kind===14)eliteCel(14,11,dead.x,Y(dead.r),scale,0,0)
    else if(dead.kind===IRON&&!dead.armor)sprite(enemyFrame(dead,2),x,y,155*scale,age*4)
    else if(dead.kind>=6&&dead.kind<CROW)eliteCel(dead.kind,6,x,y,scale,age*4,0)
    else if(dead.kind>=CROW)sprite(enemyFrame(dead,2),x,y,155*scale,age*4)
    else cel(dead.kind+4,3,x,y,143*scale,146*scale,age*4)
  }else if(size){
    const k=1-life/.24,R=size*(.45+.67*k)
    ctx.translate(x,y);ctx.rotate(k*.46)
    ctx.strokeStyle='#fffad1';ctx.lineWidth=7*(1-k)
    ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.stroke()
    for(let i=0;i<2;i++){
      ctx.beginPath()
      for(let j=0;j<=24;j++){
        const a=j*Math.PI/12,radius=R*(j%2?.4:j%4===0?1.26:.88)*(i?.67:1)
        ctx.lineTo(radius*Math.sin(a),radius*Math.cos(a))
      }
      ctx.fillStyle=i?'#fffde1':color;ctx.fill()
    }
  }else if(f.text)label(f.text,x,y,color)
  else{
    ctx.translate(x,y);ctx.rotate(life*11)
    ellipse(0,0,5,9,color)
  }
  ctx.restore()
}
function paintEnemy(z,offsets){
  if(offsets.has(z)){ctx.save();ctx.translate(offsets.get(z),0)}
  if(z.burn>0)burning(z,true)
  ghoul(z);drawStatuses(z)
  if(offsets.has(z))ctx.restore()
}
function render(){
  ctx.clearRect(0,0,1536,1024)
  ctx.save()
  if(!calm&&shake>.12)ctx.translate(Math.sin(beat*151)*shake,Math.cos(beat*120)*shake*.71)
  if(level>=12)drawVoyage()
  if(hover&&(chosen!==null||recall||charging)&&!paused&&phase!=='end'){
    const {c,r}=hover,x=X(c),y=Y(r)
    const unit=pets.find(p=>p.c===c&&p.r===r)
    const same=unit?.t===chosen
    const free=recall||charging?!!unit:money>=types[chosen][2]&&!recharge[chosen]&&(same?unit.rank<3:!occupied(c,r))
    if(free&&!recall&&!charging&&chosen!==3){
      const last=chosen===2||chosen===6?Math.min(1350,x+208):1350
      ctx.fillStyle='#fffba33d';ctx.fillRect(x-62,y-129,last-x+62,137)
    }
    ctx.fillStyle=free?'#ffffbc70':'#ff613e65';ctx.strokeStyle=free?'#fffba7':'#ff8168';ctx.lineWidth=4
    ctx.beginPath();ctx.roundRect(x-68,y-132,136,149,17);ctx.fill();ctx.stroke()
    if(free&&!unit){
      ctx.globalAlpha=.58
      if(chosen===4&&profile.sunFox)sunFox(ctx,x,y,beat,0,0,0)
      else if(chosen>=4)sprite(avatar(chosen),x,y,130)
      else cel(chosen,0,x,y,...petSizes[chosen][0])
      ctx.globalAlpha=1
    }
  }
  for(const f of spellEffects){
    if(f.t==='crater')crater(f)
    if(f.t==='pool'||f.t==='vines'||f.t==='forest')spell(f)
  }
  // Separate sprites and health bars inside a shared cell without pushing either unit.
  const offsets=new Map()
  for(const z of enemies){
    if(z.leap)continue
    const p=pets.find(p=>p.r===z.r&&z.x<columnEdges[p.c+1]&&inFront(p,z))
    if(p){
      offsets.set(p,-46)
      offsets.set(z,Math.max(0,p.x+60-z.x))
    }
  }
  for(let r=0;r<5;r++){
    const car=cars[r],y=Y(r)
    for(const p of pets)if(p.r===r){
      if(offsets.has(p)){ctx.save();ctx.translate(offsets.get(p),0)}
      pet(p)
      if(p.poison>0)drawPoison(p)
      if(p.wind>0&&p.t!==3)charge(p)
      if(p.stopped>0)clockFace(p.x,y-95,30,p.stopped/1.5)
      if(p.rank>1)label('★'.repeat(p.rank),p.x,y+5,'#ffeb52',19)
      if(p.shield>0)ring(p.x,y-59,69,73,'#ffdb86',4)
      if(offsets.has(p))ctx.restore()
    }
    let chief
    for(const z of enemies)if(z.r===r){
      if(z.boss&&z.kind>=26)chief=z
      else paintEnemy(z,offsets)
    }
    if(chief)paintEnemy(chief,offsets)
    if(car.x<1690){
      const size=car.active?133:81
      if(car.active)for(let i=0;i<5;i++)ellipse(car.x-47-i*25,y-22-i*3,44-i*5,21-i*3,'#fff3ca80')
      shadow(car.x,y,size)
      draw('car',car.x,y-size*.49+Math.sin(beat*15)*1.5,size,size*.97,car.active?-.15:0)
    }
  }
  shots.forEach(shot)
  for(const d of drops){
    const scale=d.fly?Math.min(1,d.fly*4):1
    const glow=ctx.createRadialGradient(d.x,d.y,2,d.x,d.y,55)
    glow.addColorStop(0,'#fff');glow.addColorStop(.52,'#fff57ac0');glow.addColorStop(1,'#ffee5400')
    ellipse(d.x,d.y,55,55,glow)
    draw('bone',d.x,d.y,68*scale,59*scale,Math.sin(beat*4)*.16)
  }
  for(const f of spellEffects)if(f.t!=='crater'&&f.t!=='pool'&&f.t!=='vines'&&f.t!=='forest')spell(f)
  if(raid.targets.length)drawRaid()
  if(airRaid())drawAirlift()
  for(const m of marks){
    if(m.caster>=26&&Number.isFinite(m.origin)){tideMark(m);continue}
    ring(m.x,Y(m.r)-20,75,54,'#ff3030',8)
    ring(m.x,Y(m.r)-20,39*m.time,23*m.time,'#fff186',6)
    halo(m.x,Y(m.r)-20-310*m.time,52,'#ff4c11')
  }
  if(rift)paintRift()
  effects.forEach(effect)
  paintField()
  if(charging)for(const p of pets){
    ring(p.x,Y(p.r)-59,66,68,'#61ffee',5)
    label(ultimates[p.t][0],p.x,Y(p.r)+9,'#fffbab',21)
  }
  if(charging&&hover){
    const unit=pets.find(p=>p.r===hover.r&&p.c===hover.c)
    if(unit)label('灵印效果 · '+ultimates[unit.t][1],810,970,'#adfff5',29)
  }
  if(hover&&chosen!==null&&!paused){
    const {c,r}=hover
    const same=pets.find(p=>p.t===chosen&&p.r===r&&p.c===c)
    if(same)label(same.rank===3?'满星':'升至 '+(same.rank+1)+' 星',X(c),Y(r)-122,'#ffff8c',24)
  }
  if(smash>0){
    const k=Math.min(1,(1.08-smash)/.45),hit=smash<=.63
    const y=hit?600-Math.max(0,.4-smash)*1180:-350+950*k*k*k
    ctx.globalAlpha=Math.min(1,smash*4)
    if(hit){
      ctx.save();ctx.translate(780,536)
      for(let j=0;j<36;j++){
        ctx.rotate(Math.PI/18)
        const d=220+(.63-smash)*1200+(j%3)*55
        ctx.beginPath();ctx.moveTo(d,0);ctx.lineTo(d+145,7);ctx.lineTo(d+121,-7)
        ctx.fillStyle=j%2?'#ffba22d4':'#ffffc7e8';ctx.fill()
        glint(d+133,0,24,smash*4,'#fff7bd')
      }
      ctx.restore()
      ctx.strokeStyle='#fffbc4';ctx.lineWidth=48*smash
      ctx.beginPath();ctx.ellipse(785,566,185+(.63-smash)*1510,115+(.63-smash)*970,0,0,2*Math.PI);ctx.stroke()
    }else ellipse(785,539,100+k*190,55+k*110,'#44280f55')
    ctx.save()
    ctx.translate(780,y);ctx.rotate(Math.PI-.15)
    const paw=images.strike
    if(paw.naturalWidth){
      ctx.drawImage(paw,0,paw.height-23,paw.width,20,-269,276,538,447)
      ctx.drawImage(paw,-269,-283,538,566)
    }
    ctx.restore()
    if(hit)label(combo>1?combo+' 连击！':'巨爪出击！',798,773,'#fff39d',72)
  }else if(warning>0){
    ctx.globalAlpha=Math.min(1,warning*3,(2-warning)*4)
    label(ann,789,444,'#ffec7a',61)
  }
  ctx.restore()
  hud()
  const part=(elapsed-waveTimes[wave-1])/(waveTimes[wave]-waveTimes[wave-1])
  const percent=mine?Math.floor(spawned*100/schedule.length):phase==='end'&&lives?100:Math.min(99,Math.floor((wave-1+part)*250)/10)
  if(ui.progress.style.width!==percent+'%')ui.progress.style.width=percent+'%'
  ui.skill.classList.toggle('cool',cooldown>0)
  write(skillText,cooldown>0?Math.ceil(cooldown)+' 秒':'巨爪出击')
  write(ui.streak,chain>0&&combo>1?combo+' 连击！':'')
  for(const i of team){
    const el=cardTimers[i],time=recharge[i]
    const height=Math.ceil(100*time/rest[i])+'%'
    if(el.style.height!==height)el.style.height=height
    write(el,time>0?Math.ceil(time)+'s':'')
  }
}
