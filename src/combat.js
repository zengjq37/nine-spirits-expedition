function burst(x,y,color,n=6,halfAt){
  for(let i=0;i<n;i++){
    const a=i*6.28/n,v=70+Math.random()*180
    effects.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-64,color,life:.45,halfAt})
  }
}
function float(x,y,text,color='#fff8a9'){
  effects.push({x,y,vx:0,vy:-69,text,color,life:.85})
}

function impact(x,y,size,color,halfAt){
  const spark=size>=44
  if(spark)size*=.6
  if(spark)spellEffects.push({t:"spark",x,y,size,color,life:.36,total:.36,halfAt})
  effects.push({x,y,size,color,vx:0,vy:0,life:.24,halfAt})
  burst(x,y,color,Math.round(size/7),halfAt)
}
const colors=['#ff3b68','#ff9e16','#4cdfff','#ffcc44','#ff6118','#55e5ff','#ffcc24','#71e12f','#de843b','#af6bff','#62fff4','#8f35dd','#fff49c',...types.slice(13).map(t=>t[3])]
const near=(a,b,radius)=>Math.hypot(a.x-b.x,(a.r-b.r)*156)<radius
function fx(t,x,y,life=.48,endX=x,endY=y){
  spellEffects.push({t,x,y,life,total:life,endX,endY})
}
function cast(s,z){
  const {t,r,pow,x}=s,y=Y(r)-62
  if(z.kind===CROW&&(flockProtected()||!huntsCrows(t)))return
  const amp=bonuses.includes(3)?.47:.35
  const cx=z.x
  if(phase==='ready'){z.hit=.12;impact(x,y,45,colors[t]);return}
  const targets=elementalTargets(t)
  const area=(radius,hit)=>{for(const a of targets)if(a.hp>0&&near(a,z,radius))hit(a)}
  if(t===4)ignite(z,5,pow)
  if(t===5){
    fx('pool',cx,Y(r),2.4)
    area(128,a=>a.wet=2.4)
    if(Math.random()<amp){freezeEnemy(z,z.boss?.55:2);ping(1280,.18,1920,.028)}
  }
  if(t===7&&Math.random()<amp){
    fx('vines',cx,Y(r),.77)
    area(252,a=>{a.root=a.boss?.28:1.1;damage(a,83*pow)})
    shake=Math.max(3,shake);thump(700,.23,.23)
  }
  if(t===8){
    fx('quake',cx,Y(r),.52)
    area(172,a=>{a.stun=a.boss?.16:.41;damage(a,34*pow)})
    for(const p of pets)if(near(p,z,290))p.shield=Math.min(165,p.shield+35*pow)
    shake=Math.max(shake,5)
  }
  if(t===9){
    let source=z,seen=[z]
    if(z.wet>0)z.stun=z.boss?.18:.52
    fx('arc',s.start-30,y,.25,cx,y)
    for(let i=0;i<3;i++){
      const a=targets.find(e=>e.hp>0&&!seen.includes(e)&&near(e,source,325))
      if(!a)break
      fx('arc',source.x,Y(source.r)-70,.26,a.x,Y(a.r)-70)
      if(a.wet>0)a.stun=a.boss?.18:.52
      damage(a,(a.wet>0?60:36)*pow,0,t)
      source=a;seen.push(a)
    }
    thump(4900,.13,.09)
  }
  if(t===10&&s.gale){
    fx('wind',cx,y,.73)
    area(204,a=>damage(a,38*pow,125,t))
  }
  if(t===11)z.curse=4
  if(t===12){
    fx('ray',s.start-46,y,.26,1536,y)
    for(const a of enemies)if(a!==z&&a.r===r&&a.x>cx)damage(a,39*pow)
    for(const p of pets)if(p.hp<p.max&&near(p,{x:s.start-70,r},275)){
      p.hp=Math.min(p.max,p.hp+26*pow);fx('heal',p.x,Y(p.r)-77)
    }
  }
  if(t>=13)voyageHit(s,z)
  damage(z,petAttack(t)*pow,0,t)
  impact(x,y,44,colors[t])
  thump(t===4?510:1550,.14,.11)
}
function hurt(p,hp,fixed=false,poison=false){
  if(p.hp<=0)return
  if(!fixed)hp*=difficulty().bite
  p.hit=.22
  const shield=Math.min(hp,p.shield)
  p.shield-=shield;p.hp-=hp-shield
  if(p.t===6&&!poison){
    fx('gold',p.x,Y(p.r)-57,.59)
    spellEffects.at(-1).halfAt={x:p.x,y:Y(p.r)-57}
    for(const z of enemies)if(near(z,p,226))damage(z,95*starPower(p.rank),40)
    shake=Math.max(5,shake);ping(970,.21,420,.11)
  }
}
function ignite(z,duration,power){
  if(z.hp<=0)return
  if(z.kind===3){z.sizzle=.4;return}
  if(z.burn<=0){z.tick=0;z.heat=power}
  z.burn=Math.max(z.burn,duration)
  z.heat=Math.max(z.heat??0,power)
  fx('ignite',z.x,Y(z.r)-56,.4)
  spreadFire(z)
}
function spreadFire(z){
  const c=columnEdges.findIndex(edge=>z.x<edge)
  if(c<=0)return
  for(const a of elementalTargets(4)){
    if(a.r!==z.r||a.hp<=0||a.burn>0||a.kind===3||a.x<columnEdges[c-1]||a.x>=columnEdges[c])continue
    // A transferred flame inherits the remaining lifetime. Never refresh a burning neighbour.
    a.burn=z.burn;a.heat=z.heat;a.tick=0
    fx('ignite',a.x,Y(a.r)-56,.4)
  }
}
function status(z,dt){
  if(z.ice<=dt)breakIce(z)
  for(const k of ['burn','ice','wet','curse','root'])z[k]=Math.max(0,z[k]-dt)
  if(z.burn>0){
    z.tick-=dt
    if(z.tick<=0){
      z.tick=.5
      spreadFire(z)
      damage(z,14*(z.heat??1)*(profile.sunFox?1.30:1),0,4)
    }
  }
  if(z.kind===CLOCK&&z.ice>0&&z.spell<=1.5)z.spell=8
  if(z.kind===GENERAL&&(z.ice>0||z.stun>0)&&z.aim){z.aim=null;z.spell=1.5}
  if(z.ice>0||z.hp<=0)return
  if(z.sizzle>0)z.sizzle=Math.max(0,z.sizzle-dt)
  if(z.plateBreak>0)z.plateBreak=Math.max(0,z.plateBreak-dt)
  if(z.ritual>0)z.ritual=Math.max(0,z.ritual-dt)
  if(z.landing>0)z.landing=Math.max(0,z.landing-dt)
  z.spell-=dt
  if(z.kind>=26)tideEnemy(z)
  if(z.kind>=12&&z.kind<CROW)voyageEnemy(z)
  if(z.kind===CLOCK&&z.spell<=0){
    z.spell=8
    for(const p of pets)if(p.r===z.r&&p.t!==3)p.stopped=1.5
    fx('clock',z.x,Y(z.r)-68,.68)
    ping(1100,.26,430,.08)
  }
  if(z.spell<=0&&[4,5,8].includes(z.kind)){
    z.ritual=.52
    z.spell=z.raging?4.5:z.kind===5?9:7
    if(z.kind===4){
      for(const a of enemies)if(a.hp>0&&near(a,z,284)){
        a.hp=Math.min(a.max,a.hp+75);fx('heal',a.x,Y(a.r)-75)
      }
    }else{
      zombie((z.r+1+Math.floor(Math.random()*4))%5,Math.min(1470,z.x+130),z.kind===8?6:0)
      if(z.kind===5){
        const ally=enemies.at(-1)
        fx('summon',ally.x,Y(ally.r),.58)
      }else fx('shade',z.x,Y(z.r)-55)
      if(z.kind===8){
        const targets=pets.slice().sort((a,b)=>b.rank-a.rank||b.x-a.x)
        for(const p of targets.slice(0,z.hp<z.max/2?4:2))marks.push({x:p.x,r:p.r,time:1.7,boss:z.boss})
        tip('陨火将落下！');growl(73)
      }
    }
  }
}
function magicFrame(dt){
  if(frenzy>0&&frenzy<=dt){frenzy=0;sync()}
  frenzy=Math.max(0,frenzy-dt)
  for(const f of spellEffects)f.life-=dt
  compact(spellEffects,f=>f.life>0)
  for(const m of marks){
    m.time-=dt
    if(m.time<=0){
      for(const p of pets)if(near(p,m,108))hurt(p,bossDamage(m.coal?36:105,m.boss))
      impact(m.x,Y(m.r)-44,109,'#ff5715');shake=10;thump(620,.26,.4)
    }
  }
  compact(marks,m=>m.time>0)
}
function damage(z,amount,force=0,source=null){
  if(z.kind===CROW&&(flockProtected()||source!=='paw'&&!huntsCrows(source)))return
  if(z.hp<=0||phase!=='play')return
  if(inMist(z))amount*=.65
  if(z.twin&&enemies.some(e=>e!==z&&e.twin&&e.hp>0))amount*=.68
  amount*=difficulty().power*(bonuses.includes(0)?1.128:1)*(z.curse?1.3:1)*(bonuses.includes(3)?1.048:1)*(bonuses.includes(6)&&Math.random()<.1?2:1)
  if(source==='paw')amount+=(z.max+z.armor)*.09
  if(z.armor>0){
    const absorbed=Math.min(amount,z.armor)
    z.armor-=absorbed;amount-=absorbed
    ping(990,.09,470,.026)
    if(!z.armor){
      if(z.kind===IRON){
        amount=0
        for(let i=0;i<8;i++)effects.push({metal:true,x:z.x+(i-3.5)*12,y:Y(z.r)-105+i%3*20,vx:(i-3.5)*69,vy:-160-(i%3)*78,life:.64})
        ping(280,.29,68,.14)
      }
      float(z.x,Y(z.r)-141,'破甲！','#86ebff')
      if(z.kind===1)z.plateBreak=.52
      z.stun=.52;thump(3000,.23,.18)
      burst(z.x,Y(z.r)-90,'#70edff',16)
    }
  }
  z.hp-=amount
  z.hit=.14
  z.slide=Math.max(z.slide,(force||2)*(z.boss?.12:z.armor?.22:1))
  if(force>=55&&!z.boss&&!z.armor){
    z.stun=Math.max(.32,z.stun);z.wind=0
  }
  if(z.boss&&z.hp>0&&!z.raging&&z.hp<z.max*.5){
    z.raging=true;z.spell=z.kind===GENERAL?.35:.7;z.v*=1.32
    breakIce(z);z.stun=z.root=z.ice=0
    fx('shade',z.x,Y(z.r)-60);growl(64)
    tip(level>=36&&elapsed<litUntil?'首领狂暴！灯火挡住了援军':'首领狂暴！控制解除，援军入场')
    if(level<36||elapsed>=litUntil)for(const r of [1,3])zombie(r,1465,mine?.island?PIRATE:level<4?0:level<8?2:level>=40?26+Math.floor((level-40)/4):level>=36?19:level===35?16:6)
  }
  if(z.hp>0)return
  if(z.kind===13&&!z.revived){
    z.revived=true;z.hp=Math.ceil(z.max*.3);z.stun=z.landing=1
    fx('sand',z.x,Y(z.r)-60,.68);float(z.x,Y(z.r)-110,'复苏！');return
  }
  if(z.kind===14){
    fx('bloom',z.x,Y(z.r)-55,.66)
    for(const p of pets)if(near(p,z,225))p.stopped=1.8
  }
  breakIce(z)
  if(z.boss)endRaids()
  chargeEnergy(z.boss?30:5)
  kills++;combo=chain>0?combo+1:1;chain=2.6;record.peak=Math.max(record.peak,combo)
  if(combo%10===0){frenzy=6;tip('狂热！全队攻速翻倍');sync()}
  if(kills%4===0){money+=15;sync()}
  if(z.curse>0){
    fx('shade',z.x,Y(z.r)-65)
    for(const a of enemies)if(a.hp>0&&near(a,z,199))damage(a,92)
  }
  effects.push({dead:z,x:z.x,y:Y(z.r)+(z.height||0),vx:155+Math.random()*100,vy:-345,life:.53})
  burst(z.x,Y(z.r)-77,'#efffbe',11)
  if(combo===3||combo%5===0)ping(380+combo*28,.2,1050,.065)
}
$('#skill').onclick=()=>{
  if(cooldown>0||paused||phase==='end')return
  if(!enemies.length&&!rift?.birds.length)return tip('等敌人靠近再出击')
  start();cooldown=pawCooldown;smash=1.08
  ping(620,.48,40,.17);thump(1600,.55,.16)
}
function strike(){
  shake=23;hitstop=.11
  ping(124,.75,25,.44);thump(490,.7,.8);thump(3600,.33,.26)
  for(const z of rift&&!flockProtected()?enemies.concat(rift.birds):enemies){
    impact(z.x,Y(z.r)-64+(z.height||0),100,'#ffcc33')
    damage(z,(300+tier(level)*15)*(bonuses.includes(5)?1.25:1),165,'paw')
  }
}
// A defender can be placed over a walker, but cannot catch a demon that vaulted it.
function inFront(p,z){
  return z.x>p.x||z.x>=columnEdges[p.c]&&z.skipped!==p.c
}
function targetOf(p){
  let first
  if(rift&&huntsCrows(p.t)&&!flockProtected()){
    const bird=rift.birds.find(z=>z.r===p.r&&z.hp>0&&inFront(p,z))
    if(bird)return bird
  }
  for(const z of lanes[p.r]){
    if(z.hp<=0||!inFront(p,z)||(p.t===2||p.t===6)&&z.x-p.x>153)continue
    if(!first||z.x<first.x)first=z
  }
  return first
}
function act(p){
  const z=targetOf(p)
  const y=Y(p.r)
  p.action=[.29,.4,.38,.64][p.t]??.37
  p.casts++
  const pow=starPower(p.rank)
  if(p.t===3){
    if(phase==='play')supply(p.x+55,y-85,y-46)
    return
  }
  if(!z)return
  if(p.t===2||p.t===6){
    if(phase==='play'){
      damage(z,petAttack(p.t)*pow,p.t===2?67:5);shake=Math.max(shake,5)
      ping(265,.18,76,.16);thump(820,.2,.17)
    }
    const hitX=z.x-52,hitY=y-65
    impact(hitX,hitY,65,colors[p.t],p.t===6?{x:hitX,y:hitY}:undefined)
    return
  }
  const carrot=p.t===1
  const x=Math.min(p.x+79,z.x)
  const end=Math.max(x+20,z.x-39)
  const duration=carrot?.42+(end-x)/1900:(end-x)/840
  shots.push({t:p.t,r:p.r,pow,gale:p.casts%3===0,x,start:x,end:carrot?Math.max(x+10,end-duration*z.v*difficulty().speed*.65):end,age:0,duration:Math.max(.08,duration)})
  if(phase==='play'){
    ping(carrot?320:625,.1,carrot?730:230,.03)
    thump(2400,.12,.045)
  }
}
function updatePets(dt){
  indexLanes()
  for(const p of pets){
    p.land=Math.max(0,p.land-dt);p.hit=Math.max(0,p.hit-dt)
    p.action=Math.max(0,p.action-dt)
    const tempo=p.poison>0&&p.t!==3?.9:1
    if(p.poison>0)poisonStep(p,dt)
    if(p.hp<=0)continue
    if(p.stopped>0){p.stopped=Math.max(0,p.stopped-dt);continue}
    if(p.wind>0){
      p.wind-=dt*tempo
      if(p.wind<1e-9){p.wind=0;act(p)}
      continue
    }
    p.wait-=dt*tempo*(chapter()===3&&onGear(p.c,p.r)?1.62:1)
    if(p.wait>1e-9||p.t!==3&&!targetOf(p))continue
    p.wind=[.21,.36,.23,hamsterWind][p.t]??.27
    if(p.t===3)p.wait=hamsterWait(p.rank)
    else{
      const interval=(attackIntervals[p.t]+p.wind)/attackRate
      p.wait=interval*(frenzy>0?.5:1)*(bonuses.includes(1)?.9:1)-p.wind
    }
  }
}
function updateShots(dt){
  for(const s of shots){
    s.age+=dt
    const f=Math.min(1,s.age/s.duration)
    s.x=s.t===1?s.start+(s.end-s.start)*f:s.start+840*s.age
    const y=Y(s.r)-67
    if(s.t===1){
      if(f<1)continue
      s.gone=true
      impact(s.x,y,97,'#ffb62e')
      if(phase==='play'){
        for(const z of enemies){
          const dist=Math.hypot(z.x-s.x,(z.r-s.r)*150)
          if(dist<202)damage(z,(dist<139?petAttack(1):44)*s.pow,7)
        }
        thump(600,.35,.36);ping(142,.25,37,.14)
        shake=Math.max(shake,4.1)
      }else{
        for(const z of enemies)if(z.r===s.r&&Math.abs(z.x-s.x)<160)z.hit=.135
      }
    }else{
      const hits=a=>a.hp>0&&a.x-s.x<53&&a.x-s.x>-42
      const bird=rift&&huntsCrows(s.t)&&!flockProtected()&&rift.birds.find(a=>a.r===s.r&&Math.abs(a.height)<55&&hits(a))
      const z=bird||lanes[s.r].find(hits)
      if(!z)continue
      s.gone=true
      if(s.t>=4){cast(s,z);continue}
      impact(s.x,y,46,colors[0])
      if(phase==='play'){
        damage(z,petAttack(0)*s.pow);thump(1260,.11,.14);ping(163,.1,72,.064)
      }else z.hit=.135
    }
  }
  compact(shots,s=>s.x<1570&&!s.gone)
}
function moveZombies(dt){
  for(const z of enemies){
    if(z.hp<=0)continue
    z.hit=Math.max(0,z.hit-dt)
    status(z,dt)
    if(z.hp<=0||z.ice>0)continue
    z.stun=Math.max(0,z.stun-dt)
    const push=z.slide*(1-Math.exp(-dt*13))
    z.slide-=push
    z.x=Math.min(1510,z.x+push)
    if(z.stun>0)continue
    const attackStep=z.kind===GENERAL?dt*2:dt
    z.bite=Math.max(0,z.bite-attackStep)
    const target=pets.find(p=>p.hp>0&&p.r===z.r&&inFront(p,z)&&z.x-p.x<(z.boss?150:z.kind===1?120:105))
    if(z.kind===GENERAL&&aimPistol(z,dt,target))continue
    if(z.leap>0){
      const step=Math.min(z.leap,dt*pace)
      z.leap-=step;z.x-=296*step;continue
    }
    if(target&&z.kind===6&&!z.jumped&&z.x>354){z.jumped=true;z.skipped=target.c;z.leap=.52;continue}
    if(target){
      if(z.kind>=6)z.reach=z.x<columnEdges[target.c+1]?Math.max(60,z.x-target.x)+46:z.x-target.x
      if(z.bite===0){
        if(!z.wind)z.wind=.29
        z.wind-=attackStep
        if(z.wind<=0){
          z.wind=0;z.bite=z.kind===CAPTAIN?.47:.62
          if(z.kind===0||z.kind===IRON&&!z.armor)z.nextNear=!z.nextNear
          const bite=biteDamage(z.kind,z.boss,z.hp<z.max/2)
          hurt(target,mine&&(!mine.island||airRaid())&&z.kind===18?bite*1.3:bite,z.kind===METEOR)
          if(z.kind>=1&&z.kind<=5){
            const x=target.x+(z.x<columnEdges[target.c+1]?-46:0)
            impact(x+31,Y(z.r)-[0,71,79,78,66,90][z.kind],40,
              ['','#ffcf79','#ffa781','#ffb544','#ffde9e','#bf89ff'][z.kind])
          }else if(z.kind>=PIRATE){
            if(z.kind>=26){
              const x=target.x+(z.x<columnEdges[target.c+1]?-16:31)
              fx(['hookCut','anvil','mirrorGate','crabSnap','anvil','eclipse'][z.kind-26],x,Y(z.r)-(z.kind===30?28:59),.29)
            }
            impact(target.x+28,Y(z.r)-66,50,'#ffca74')
            if(z.kind===MAJOR)target.stopped=1.2
          }else if(z.kind>=6){
            const px=target.x+(z.x<columnEdges[target.c+1]?-46:0)
            const art=eliteArt[z.kind]
            const size=eliteScale(z)
            impact(px+32,Y(z.r)-(z.kind===IRON&&!z.armor?61:art.height)*size,40,art.ink)
          }else impact(target.x+28,Y(z.r)-61,40,'#ffa780')
          ping(142,.16,58,.12);thump(1850,.17,.18)
          if(target.hp<=0){
            float(target.x,Y(z.r)-75,'撤退','#ffe4c4')
            burst(target.x,Y(z.r)-55,'white',14)
          }
        }
      }
    }else{
      z.wind=0
      const rush=z.kind===2&&Math.sin(elapsed*1.7+z.r)>.42
      z.rush=rush
      const stride=dt*pace*(rush?16:z.kind===2?10:6.6)
      if(z.kind>0)z.gait=(z.gait??z.step)+stride*(z.root>0?0:z.wet>0?.56:1)
      z.step+=stride
      z.x-=difficulty().speed*z.v*(z.root>0?0:z.wet>0?.56:1)*(rush?1.95:z.kind===7&&z.hp<z.max/2?1.65:1)*(1+.51*Math.cos(z.step))*dt
    }
    const car=cars[z.r]
    if(z.x<230&&!car.active){
      car.active=true;record.rescues++
      ping(120,.72,780,.16);thump(550,.72,.28)
      float(238,Y(z.r)-82,'救场！')
    }
    if(z.x<134&&car.x>z.x+85){
      if(z.boss)endRaids()
      z.hp=0;lives=mine?.island&&z.boss||z.kind===8||z.kind===17||z.kind===20||z.kind>=29?0:lives-1;sync();ping(250,.4,54,.18)
      shake=11
      if(lives===0)break
    }
  }
  for(const car of cars){
    if(!car.active||car.x>1690)continue
    car.x+=dt*918
    for(const z of enemies)if(z.hp>0&&z.r===car.r&&Math.abs(z.x-car.x)<93){
      if(z.rammed)continue
      z.rammed=true
      damage(z,z.boss?z.max*.32:9999,170);impact(z.x,Y(z.r)-61,81,'#ffd477')
      shake=7;thump(580,.18,.26)
    }
  }
  compact(enemies,z=>z.hp>0)
  compact(pets,p=>p.hp>0)
}
function endRaids(){
  raid.ended=true
  raid.targets=[]
}
const nextLanding=()=>mine?mine.start+12:raid.last?raid.last+difficulty().period:90
function updateRaids(last){
  if(mine?mine.island||mine.floor<15:raid.ended)return
  const due=nextLanding()
  if(elapsed+1e-8<due-3)return
  if(!raid.targets.length){
    // Only arm a mine drop when crossing its warning time, including after a boss floor.
    if(mine&&last+1e-8>=due-3)return
    const lanes=[0,1,2,3,4],mode=difficulty()
    const count=mine||mode===modes[0]?1:mode===modes[1]?2+Math.floor(Math.random()*2):5
    for(let i=0;i<count;i++)raid.targets.push({
      r:lanes.splice(Math.floor(Math.random()*lanes.length),1)[0],c:4+Math.floor(Math.random()*4)
    })
    ping(350,.4,880)
  }
  if(elapsed+1e-8<due)return
  for(const {r,c} of raid.targets){
    const x=X(c),y=Y(r)
    zombie(r,x,METEOR)
    enemies.at(-1).stun=enemies.at(-1).landing=.7
    fx('crater',x,y-12,1.65)
    burst(x,y-20,'#ffb42c',16)
    for(const p of pets)if(Math.abs(p.r-r)<=1&&Math.abs(p.c-c)<=1)hurt(p,50,true)
  }
  compact(pets,p=>p.hp>0)
  raid.last=due
  raid.targets=[]
  shake=Math.max(shake,8);thump(330,.55,.45)
}
function update(dt){
  if(finishing>0){
    finishing-=dt
    if(finishing<=0){
      result()
    }
    return
  }
  if(phase==='ready'){
    for(const z of enemies){
      z.step+=dt*3.6
      z.hit=Math.max(0,z.hit-dt)
    }
    updatePets(dt);updateShots(dt)
    return
  }
  const last=elapsed
  elapsed+=dt
  cooldown=cooldown<=dt+1e-9?0:cooldown-dt
  sigilCooldown=sigilCooldown<=dt+1e-9?0:sigilCooldown-dt
  updateRaids(last)
  if(airRaid())updateFlights(last)
  if(!mine)updateField(dt,last)
  score(last)
  if(Math.floor(last/5)!==Math.floor(elapsed/5))checkpoint()
  chain=Math.max(0,chain-dt)
  warning=Math.max(0,warning-dt)
  for(let i=0;i<types.length;i++)recharge[i]=Math.max(0,recharge[i]-dt)
  if(Math.floor((elapsed+4)/5)>Math.floor((last+4)/5))
    supply(350+Math.random()*870,85,280+Math.random()*535,true)
  while(spawned<schedule.length&&schedule[spawned].time<=elapsed){
    const event=schedule[spawned++]
    if(wave!==event.w){
      wave=event.w;sync();warning=2;ann=wave===4?'首领来袭 · '+foes[event.kind][0]:'第 '+wave+' 波来袭'
      growl(66);ping(190,.5,520)
    }else if(spawned%6===0)growl(event.kind===2?164:86)
    if(mine?.island&&event.boss){warning=2;ann=foes[event.kind][0]+'登岸！';growl(68)}
    zombie(event.r,event.x??1490,event.kind,event.boss)
    if(event.air)landSentry(enemies.at(-1))
    if(event.boss&&requiredRank()){
      const boss=enemies.at(-1)
      const base=baseEnemyStats(boss.kind,level,wave,true).hp
      boss.ward=Math.round(base*.5)
      boss.armor+=boss.ward+Math.round(base*[0,.15,.20,.10][requiredRank()])
      boss.guard=boss.armor
    }
    if(event.twin){
      const guard=enemies.at(-1)
      guard.hp=guard.max=guard.max*2
      guard.twin=true;guard.v*=.78
      fx('nova',guard.x,Y(guard.r)-54,.8)
      tip('双生卫队！先集中火力击破一路')
    }
    if(wave>bonuses.length+1){chooseReward();return}
  }
  if(smash>0){
    smash-=dt
    if(smash<=.63&&smash+dt>.63)strike()
  }
  if(wave===4&&requiredRank()){
    const boss=enemies.find(z=>z.boss&&z.ward&&z.hp>0)
    if(boss){
      const hero=pets.find(p=>p.hp>0&&petRank(p.t)>=requiredRank()&&team.includes(p.t))
      if(hero){
        const broken=Math.min(boss.armor,boss.ward)
        boss.armor-=broken;boss.ward=0
        fx('arc',hero.x,Y(hero.r)-60,.45,boss.x,Y(boss.r)-60)
        fx('nova',boss.x,Y(boss.r)-60,.75)
        float(boss.x-130,Y(boss.r)-120,types[hero.t][0]+' 破盾 −'+Math.round(broken))
        ping(940,.4,290)
      }
    }
  }
  updateRift(dt)
  updatePets(dt);updateShots(dt);moveZombies(dt)
  if(!lives||spawned===schedule.length&&!enemies.length&&!(patrol()&&incoming.length)){
    if(mine&&lives)return clearFloor()
    if(rift)for(const z of rift.birds)fx('shade',z.x,Y(z.r)-80)
    rift=null;finishing=.68
  }
}
