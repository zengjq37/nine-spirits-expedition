// Flying enemies never enter the ground collision, area damage or rescue-car lists.
let rift=null
// Mission numbers here match the map labels.
const crowStages=new Set([10,11,12,15,18,22,24,27,30,32,35,38,40,43,47,50])
const wingFrames=['foe21','crowLift','crowGlide','crowPress','crowDive','crowFold']
const crowCount=()=>!crowStages.has(level+1)?0:difficulty()===modes[0]?1:difficulty()===modes[1]?3:5
const crowHunters=[9,4,5,10,17,20]
const huntsCrows=t=>crowHunters.includes(t)
const hunterNames=()=>crowHunters.filter(t=>t<available()).map(t=>types[t][0]).join('、')
const canDeploy=roster=>roster.length>0&&hasRank(roster)&&(!crowCount()||roster.some(huntsCrows))
const riftDelay=4,riftDuration=5,crowExit=1.4,crowProtection=.5
const flockProtected=()=>rift&&rift.age+1e-9<crowExit+crowProtection
const elementalTargets=t=>rift?.birds.length&&huntsCrows(t)&&!flockProtected()?rift.birds.concat(enemies):enemies

function updateRift(dt){
  if(wave!==4||!crowCount())return
  if(!rift){
    if(elapsed+1e-9<waveTimes[3]+riftDelay)return
    rift={age:0,count:crowCount(),birds:[]}
    ping(750,.86,70,.12);crowCall()
  }
  const last=rift.age
  rift.age+=dt
  if(last<crowExit&&rift.age+1e-9>=crowExit){
    rift.age=Math.max(crowExit,rift.age)
    const order=[2,0,4,1,3]
    const occupied=order.filter(r=>pets.some(p=>p.r===r&&p.hp>0))
    for(let i=0;i<rift.count;i++){
      const r=occupied.length?occupied[i%occupied.length]:order[i]
      const z=makeEnemy(r,1190,CROW)
      z.height=Y(2)-Y(r);z.step=i*1.7;z.bite=.65+i*.06
      rift.birds.push(z)
    }
    tip('裂隙毒鸦 × '+rift.count+'　雷、火、冰、风或巨爪迎击！')
    shake=8;thump(180,.4,.33);ping(1240,.51,310,.12)
  }
  for(const z of rift.birds){
    if(z.hp<=0)continue
    z.hit=Math.max(0,z.hit-dt)
    status(z,dt)
    if(z.ice>0||z.hp<=0)continue
    z.stun=Math.max(0,z.stun-dt)
    if(z.slide>2){
      const push=z.slide*(1-Math.exp(-dt*13))
      z.slide-=push;z.x=Math.min(1510,z.x+push)
    }
    if(z.stun>0)continue
    z.bite=Math.max(0,z.bite-dt)
    let target
    for(const p of pets)if(p.r===z.r&&p.hp>0&&(!target||p.c>target.c))target=p
    if(!target){
      target=pets.find(p=>p.hp>0)
      if(!target)continue
      z.height+=Y(z.r)-Y(target.r);z.r=target.r
    }
    const dx=target.x+89-z.x,dist=Math.hypot(dx,z.height)
    z.hover=unit(1-dist/96)
    const speed=z.v*(z.wet>0?.66:1)
    const move=Math.min(1,dt*speed/Math.max(92,dist))
    z.step+=dt*(17+8*Math.min(1,dist/180))
    z.x+=dx*move;z.height*=Math.max(0,1-move*1.65)
    // Bank on the way out of the rift, then brake and hover before pecking.
    z.bank=Math.max(-1,Math.min(1,z.height/165))
    z.swoop=Math.sin(Math.min(1,(rift.age-crowExit)/1.08)*Math.PI)
    if(dist>8||z.bite>0)continue
    z.bite=2.4
    hurt(target,biteDamage(CROW))
    if(!target.poison){
      target.venomTick=1
      float(target.x,Y(z.r)-119,'中毒 · 攻速 -10%','#bbff64')
    }
    target.poison=5
    impact(target.x+19,Y(z.r)-58,39,'#b1ff32')
    ping(660,.16,100,.06)
  }
  compact(rift.birds,z=>z.hp>0)
}
function poisonStep(p,dt){
  p.venomTick-=Math.min(dt,p.poison)
  p.poison=Math.max(0,p.poison-dt)
  if(p.poison<1e-8)p.poison=0
  if(p.venomTick<1e-8){
    p.venomTick+=1
    hurt(p,5,true,true)
    float(p.x,Y(p.r)-83,'-5','#bcff4a')
  }
}
function drawPoison(p){
  const x=p.x,y=Y(p.r)-10
  ellipse(x,y,51,15,'#61bf1377')
  ring(x,y,51,15,'#b7ff3f',3)
  for(let j=0;j<7;j++){
    const u=(beat*.84+j/7)%1,r=3+6*Math.sin(Math.PI*u)
    const a=x+48*Math.cos(j*4+u),b=y-105*u
    ellipse(a,b,r,r,'#5a148c');ellipse(a,b,r*.78,r*.78,'#aaff26')
    ellipse(a-2,b-2,1.8,1.8,'white')
  }
  label('毒 '+Math.ceil(p.poison),x-39,y-96,'#bdff36',19)
}
function paintRift(){
  const t=rift.age
  if(t<riftDuration){
    const size=Math.max(.01,Math.min(1,t*2.3,(riftDuration-t)*1.45))
    ctx.save();ctx.translate(1190,Y(2)-75);ctx.rotate(.19);ctx.scale(size,size)
    halo(0,0,212,'#a422ff')
    for(let j=0;j<12;j++){
      ctx.save();ctx.rotate(j*Math.PI/6)
      const start=j%6===0?155:76
      ctx.beginPath();ctx.moveTo(0,start-8)
      for(let k=1;k<6;k++)ctx.lineTo(15*Math.sin(8*k+j+t*3),start+k*(12+4*Math.sin(j)))
      ctx.strokeStyle='#aa32ed';ctx.lineWidth=7;ctx.stroke()
      ctx.strokeStyle='#fbcfff';ctx.lineWidth=2;ctx.stroke();ctx.restore()
    }
    ellipse(0,0,78,168,'#16072e')
    for(let j=0;j<6;j++){
      const f=(t*.84+j/6)%1
      ring(0,0,67*f,131*f,'#8042df',3*f)
    }
    for(let i=0;i<4;i++){
      ctx.beginPath()
      for(let j=0;j<=48;j++){
        const a=j*Math.PI/24,k=1+.06*Math.sin(11*a+t*15+i)+.035*Math.sin(23*a-t*23)
        ctx.lineTo((78-6*i)*k*Math.cos(a),(168-9*i)*k*Math.sin(a))
      }
      ctx.strokeStyle=['#ec86ff','#ffffff','#943bff','#3d1969'][i];ctx.lineWidth=i===0?13:5;ctx.stroke()
    }
    for(let j=0;j<24;j++){
      const a=j*2.4+t*2,u=(j*.27+t*1.1)%1
      glint((78+100*u)*Math.cos(a),(155+86*u)*Math.sin(a),14*(1-u),a,j%3?'#deaeff':'#adff54')
    }
    ctx.restore()
  }
  for(const z of rift.birds){
    if(z.hp<=0)continue
    const hover=z.hover||0
    const lunge=unit((z.bite-2.11)/.29)**2
    const coil=hover*unit(1-z.bite/.24)
    const cycle=z.step*Math.PI/3,bank=z.bank||0
    const frame=wingFrames[lunge>.64?4:Math.floor(z.step)%6]
    const x=z.x+10*coil-16*lunge+3*Math.cos(cycle)
    const y=Y(z.r)-97+6*Math.cos(cycle-.6)+lunge*32-7*coil
    const lift=z.height-34*(z.swoop||0)
    ellipse(z.x,Y(z.r)-8,36,8,'#260d4d40')
    ctx.save();ctx.translate(0,lift)
    if(z.burn>0)burning(z,true)
    if(flockProtected()){
      ellipse(x,y,68,60,'#b278ff55')
      ring(x,y,68,60,'#f6dfff',4)
      ring(x,y,73,65,'#b773ff',3)
    }
    draw(frame,x,y,132,132,bank*.34+.16*coil-lunge*.32-.06*Math.sin(cycle),hitPulse(z.hit))
    if(!calm&&lunge>0)for(let i=0;i<3;i++){
      const v=1-lunge
      ellipse(z.x-69+(i-1)*23*v,Y(z.r)-58-26*Math.sin(v*Math.PI)+i*v*11,4*lunge,6*lunge,'#b7ff45')
    }
    ctx.translate(0,-35);drawStatuses(z);ctx.translate(0,-93);health(z,76)
    ctx.restore()
  }
}
