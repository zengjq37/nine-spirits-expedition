const PIRATE=22,CAPTAIN=23,MAJOR=24,GENERAL=25
const islandKinds=[18,PIRATE,CAPTAIN,MAJOR,GENERAL]
foes.push(['倭寇僵尸','明代海寇亡魂，持武士刀快速逼近，贴身横斩。'],
  ['中队长','第 3 层登场。军刀快斩，半血狂暴后加速。'],
  ['大队长','第 6 层登场。重甲护身，劈中后压制宠物 1.2 秒。'],
  ['师团长','第 9 层登场。瞄准同路前排 0.6 秒后开枪，造成 '+bossDamage(126,true)+' 伤害。冰冻或眩晕可打断。'])
// Base HP, armor, speed and melee damage, before island and floor scaling.
const islandStats={
  [PIRATE]:[178,24,52,76],
  [CAPTAIN]:[2200,320,32,115],
  [MAJOR]:[3800,1600,25,150],
  [GENERAL]:[7200,1300,27,198]
}
const islandCoins=n=>Math.min(24,n+3*Math.floor(n/5))
const islandStones=n=>n+2*Math.floor(n/3)+Math.floor(n/9)
function islandMenu(){
  const s=stones(),run=profile.islandRun
  panel('<div id="cavern" class="isle" style="background-image:linear-gradient(90deg,#10182ff7 15%,#151d37e8 48%,#3b15245c),url('+art.mistisle+')">'+
    imageTag('foe25')+'<section><h2>东瀛岛</h2><strong>常驻无尽　·　最高守住 '+s.best+' 层　·　免门票</strong>'+
    '<p>雾哨兵结阵，倭寇持刀登岸。每层补给 35 饼干。<br>每三层出现首领，首领突破防线即告失败。<br>师团长举枪时，冰冻或眩晕可以打断瞄准。<br>13 层起空降。16 层起每 '+patrolInterval+' 秒 4 只，每层最多 '+patrolLimit+' 批。<br>第 21 层起每架投弹 1 枚，中心 85 点，周围八格各 35 点。</p>'+
    '<div>每层 1 灵石，首领层另加 2，师团长层再加 1。</div>'+
    '<small>每层 1 星币，每五层另加 3，每次最多 24 星币。<br>逐层入账，失败保留收益。暂停后可保存并返回。</small>'+
    '<button id="isleBack" class="brown">返回</button> <button id="isleGuide" class="brown">敌情图鉴</button> '+
    '<button id="land" class="action">'+(run?'继续第 '+run.mine.floor+' 层':'选择阵容')+'</button></section></div>')
  $('#isleBack').onclick=closePanel
  $('#isleGuide').onclick=()=>islandBook(islandMenu)
  $('#land').onclick=()=>run?init(run,true):edit('island')
}
$('#islandBtn').onclick=islandMenu
function islandBook(back){
  panel('<div id="isleBookPage"><h2>东瀛岛 · 敌情图鉴</h2><p>每 9 层轮换一轮首领。数值按首次登场计算，后续逐层成长。</p><div>'+
    islandKinds.map((k,i)=>{
      const floor=[1,1,3,6,9][i],boss=i>1
      const {hp:life,armor:guard}=enemyStats(k,0,1,boss,{floor,island:true})
      return '<article>'+imageTag(enemyArt(k))+'<b>'+foes[k][0]+'</b><small>生命 '+life+'　护甲 '+guard+'<br>近战伤害 '+biteDamage(k,boss)+'</small><p>'+
        (k===18?'靠近结雾减伤 35%。第 13 层起数量 +80%，移速、生命、攻击 +30%，可空降第 5 至 8 列。':foes[k][1])+'</p></article>'
    }).join('')+'</div><button id="returnIsle" class="action">返回</button></div>')
  $('#returnIsle').onclick=back
}
function islandWaves(floor,start){
  const count=Math.min(78,6+2*floor),events=[]
  for(let i=0;i<count;i++){
    const pair=i%6===3&&i+1<count
    const time=start+3+17*i/count,r=([1,3,0,4,4,2][i%6]+Math.floor(i/6)+floor-1)%5
    if(pair){
      for(const x of [1330,1490])events.push({time,w:1,r,x,kind:18})
      i++
    }else events.push({time,w:1,r,kind:PIRATE})
  }
  if(floor>=4){
    const pairs=Math.min(5,1+Math.floor((floor-4)/5))
    for(let i=0;i<pairs;i++)for(const x of [1330,1490]){
      events.push({time:start+6+i*2.8,w:1,r:(floor+i*2)%5,x,kind:18})
    }
    events.sort((a,b)=>a.time-b.time)
  }
  if(floor%3===0){
    const escort=events[Math.floor(count*.55)]
    events.push({time:escort.time+.6,w:1,r:escort.r,x:1510,kind:CAPTAIN+(floor/3-1)%3,boss:true})
    events.sort((a,b)=>a.time-b.time)
  }
  if(floor>=13)addAirlift(events,start)
  return events
}
const airRaid=()=>mine?.island&&mine.floor>=13
const patrol=()=>mine?.island&&mine.floor>=16
const flyovers=[3,13],patrolInterval=12,patrolLimit=3,flightX=t=>1750-500*t
let incoming=[]
function pickSites(){
  const lanes=[0,1,2,3,4],cols=[0,1,2,3]
  const pick=a=>a.splice(Math.floor(Math.random()*a.length),1)[0]
  return Array.from({length:4},()=>pick(lanes)*4+pick(cols))
}
function sentryDrop(site,fly){
  const r=Math.floor(site/4),c=4+site%4,x=X(c)
  const release=fly+(flightX(0)-x)/500
  return {air:true,fly,release,time:release+1.6+.26*r,w:1,kind:18,r,c,x}
}
function addAirlift(events,start){
  // Preserve the ground reinforcements even when flights repeat.
  const extra=Math.round(events.filter(e=>e.kind===18).length*.8)-4
  for(let i=0;i<extra;i++){
    const pair=Math.floor(i/2)
    events.push({time:start+4+15*pair/Math.ceil(extra/2),w:1,kind:18,
      r:(mine.floor+2*pair)%5,x:i%2?1490:1330})
  }
  mine.sites??=pickSites()
  if(patrol()){
    mine.pass??=0
    incoming=mine.pass?flightPayload().filter(e=>e.time>elapsed):[]
  }else mine.sites.forEach((site,i)=>events.push(sentryDrop(site,start+flyovers[Math.floor(i/2)])))
  events.sort((a,b)=>a.time-b.time)
}
function flightPayload(){
  const fly=mine.start+mine.pass
  const payload=mine.sites.map(site=>sentryDrop(site,fly))
  if(mine.bomb!=null){
    const r=Math.floor(mine.bomb/8),c=mine.bomb%8,x=X(c)
    const release=fly+(flightX(0)-x)/500
    payload.push({bomb:true,kind:18,r,c,x,release,time:release+1.45+.16*r})
  }
  return payload.sort((a,b)=>a.time-b.time)
}
function landSentry(z){
  z.stun=z.landing=.42
  burst(z.x,Y(z.r)-12,'#baf9ff',10)
  thump(240,.22,.15)
}
function updateFlights(last){
  const interval=patrol()?patrolInterval:flyovers[1]-flyovers[0]
  const batch=Math.floor((elapsed-mine.start-flyovers[0]+1e-8)/interval)
  const pass=flyovers[0]+interval*batch
  if(batch>=0&&batch<(patrol()?patrolLimit:flyovers.length)&&last+1e-8<mine.start+pass){
    ping(95,2.9/speed,52,.13);ping(192,2.8/speed,103,.055)
    thump(420,2.5/speed,.22)
    if(patrol()){
      mine.pass=pass
      if(pass>3)mine.sites=pickSites()
      if(mine.floor>=21){
        const targets=pets.filter(p=>p.hp>0)
        const p=targets[Math.floor(Math.random()*targets.length)]
        mine.bomb=p?p.r*8+p.c:Math.floor(Math.random()*40)
        ping(720,.5,340,.07)
      }
      incoming=flightPayload()
    }
  }
  // Only an airborne payload can delay a clear. Future flights never keep a floor open.
  if(!patrol())return
  while(incoming.length&&incoming[0].time<=elapsed){
    const e=incoming.shift()
    if(e.bomb)detonate(e)
    else{
      zombie(e.r,e.x,18)
      landSentry(enemies.at(-1))
    }
  }
}
function detonate({r,c,x}){
  const y=Y(r)-15
  for(const p of pets){
    const distance=Math.max(Math.abs(p.r-r),Math.abs(p.c-c))
    if(distance<=1)hurt(p,distance===0?85:35,true)
  }
  compact(pets,p=>p.hp>0)
  fx('crater',x,y,1.65);fx('airburst',x,y,.62)
  impact(x,y-34,120,'#ff9837');thump(240,.72,.5);shake=Math.max(shake,9)
}
function drawBomb({r,c,x,time,release}){
  const y=Y(r)-15,left=time-elapsed
  ctx.save()
  for(let i=Math.max(0,r-1);i<=Math.min(4,r+1);i++){
    for(let j=Math.max(0,c-1);j<=Math.min(7,c+1);j++){
      const center=i===r&&j===c
      ctx.fillStyle=center?'#ea182866':'#ff81252b'
      ctx.strokeStyle=center?'#ff3131':'#ffb745';ctx.lineWidth=center?5:2
      ctx.beginPath();ctx.roundRect(X(j)-65,Y(i)-128,130,135,18);ctx.fill();ctx.stroke()
    }
  }
  ring(x,y-44,44,44,'#fff9c4',3)
  ring(x,y-44,18+22*left,18+22*left,'#ff3421',5)
  label('轰炸 '+Math.ceil(left),x,y+12,'#fff095',25)
  if(elapsed>=release){
    const t=unit((elapsed-release)/(time-release))
    ctx.translate(x+Math.sin(t*Math.PI)*-35,211+(y-211)*t*t)
    ctx.rotate(.65*(1-t))
    ctx.fillStyle='#384146';ctx.strokeStyle='#221923';ctx.lineWidth=3
    ctx.beginPath();ctx.moveTo(-14,-38);ctx.lineTo(14,-38);ctx.lineTo(6,-9);ctx.lineTo(-6,-9);ctx.closePath();ctx.fill();ctx.stroke()
    ellipse(0,0,16,26,'#292939');ctx.stroke()
    ellipse(-6,-3,4,15,'#8590a3')
    ctx.fillStyle='#ffb51a';ctx.fillRect(-15,6,30,6)
    glint(0,-38,10,beat*9,'#ffab4c')
  }
  ctx.restore()
}
function drawAirlift(){
  ctx.save()
  const events=patrol()?incoming:schedule
  for(let i=patrol()?0:spawned;i<events.length;i++){
    const {air,fly,release,r,x,time}=events[i]
    if(time-elapsed>5)break
    if(!air||elapsed<fly)continue
    const y=Y(r),left=Math.max(0,time-elapsed)
    const pulse=calm?0:Math.sin(elapsed*9)
    ellipse(x,y-14,61,23,'#ff582c4d')
    ring(x,y-14,62+pulse*4,24,'#ff643c',5)
    ring(x,y-14,24+8*left,10+3*left,'#ffed83',3)
    label('空降 '+Math.ceil(left),x,y+25,'#ffe49b',23)
    if(elapsed<release)continue
    const f=unit((elapsed-release)/(time-release))
    const drift=calm?0:Math.sin(f*Math.PI*2)*24
    const scale=.45+.55*f,open=unit(f*6)*unit(left*4)*(r===0?.6:1)
    ctx.save()
    ctx.translate(x+drift,213+(y-213)*f)
    ctx.rotate(-drift*.004);ctx.scale(scale,scale)
    if(open>0){
      ctx.strokeStyle='#fff8db';ctx.lineWidth=2
      for(const dx of [-80,-44,44,80]){
        ctx.beginPath();ctx.moveTo(dx*open,-104-73*open)
        ctx.lineTo(Math.sign(dx)*29,-86);ctx.stroke()
      }
      ctx.drawImage(images.airlift,1004,335,518,306,-88*open,-104-164*open,176*open,104*open)
    }
    sprite('foe18',0,0,143,-.08)
    ctx.restore()
  }
  const bomb=patrol()&&incoming.find(e=>e.bomb)
  if(bomb)drawBomb(bomb)
  for(const at of patrol()?(mine.pass?[mine.pass]:[]):flyovers){
    const t=elapsed-mine.start-at
    if(t<0||t>3.94)continue
    const x=flightX(t),y=211+(calm?0:7*Math.sin(2*t))
    ctx.save();ctx.translate(x,y)
    if(!calm){
      ctx.rotate(.035*Math.cos(2*t))
      for(const h of [-78,82]){
        const tail=ctx.createLinearGradient(0,0,210,0)
        tail.addColorStop(0,'#ecffffb0');tail.addColorStop(1,'#ecffff00')
        ctx.fillStyle=tail;ctx.fillRect(0,h,210,3)
      }
    }
    ctx.drawImage(images.airlift,16,180,968,707,-148,-101,296,216)
    ellipse(-134,2,11,67,'#d7f5ff4d')
    if(!calm){
      for(let i=0;i<3;i++){
        const a=t*44+i*Math.PI*2/3
        ctx.beginPath();ctx.moveTo(-134,2);ctx.lineTo(-134+10*Math.sin(a),2+66*Math.cos(a))
        ctx.strokeStyle='#ffefba99';ctx.lineWidth=4;ctx.stroke()
      }
    }
    ctx.restore()
  }
  ctx.restore()
}
function aimPistol(z,dt,melee){
  if(z.aim){
    z.aim.left-=dt
    if(z.aim.left>1e-8)return true
    const x=X(z.aim.c),y=Y(z.r)
    const p=pets.find(p=>p.hp>0&&p.r===z.r&&p.c===z.aim.c)
    z.aim=null;z.spell=z.raging?2:3;z.ritual=.22;z.shotX=x
    if(p)hurt(p,bossDamage(126,z.boss))
    impact(x,y-55,50,'#ffb142');thump(185,.28,.3);ping(890,.11,135,.08)
    return true
  }
  if(z.spell>1e-8||melee||z.bite>0)return false
  let p
  for(const a of pets)if(a.hp>0&&a.r===z.r&&a.x<z.x&&(!p||a.x>p.x))p=a
  if(!p)return false
  z.aim={c:p.c,left:.6};z.wind=0
  ping(470,.25,920);float(p.x,Y(p.r)-112,'锁定！','#ff9163')
  return true
}
// Measured atlas bounds and foot anchors. The lunge occupies a wider last column.
const islandCells=[
  [[40,11,241,294],[354,11,219,294],[645,11,231,294],[895,28,343,271]],
  [[56,314,229,284],[370,314,190,284],[645,314,222,284],[869,340,376,258]],
  [[23,619,281,292],[341,619,247,292],[627,619,259,292],[887,633,367,267]],
  [[28,918,275,318],[329,918,253,318],[609,918,275,318],[887,932,367,296]]
]
function islandPose(z,pulse){
  const k=z.kind,g=z.gait??z.step,y=Y(z.r),shot=k===GENERAL&&z.ritual>0
  const recovery=k===CAPTAIN?.47:.62
  const swing=z.bite>recovery-.23,aim=z.aim
  const pose=shot||swing?3:aim||z.wind||z.stun?1:[0,1,2,1][Math.floor(g*2/Math.PI)%4]
  const rect=islandCells[k-PIRATE][pose],w=rect[2],h=rect[3]
  const s=(z.boss?190:148)/islandCells[k-PIRATE][0][3]
  const x=z.x+5*pulse+(shot?8*z.ritual/.22:0),lift=pose===1&&!aim&&!z.stun?3:0
  const anchor=pose===3?.59:.55
  ctx.save();ctx.translate(x,y-lift)
  ctx.rotate(z.wind?.085*Math.sin(z.wind/.29*Math.PI):shot?.045:0)
  jointPainter(images.islandWalk,'islandWalk',pulse)([...rect,-anchor*w*s,-h*s,w*s,h*s])
  ctx.restore()
  if(aim||shot){
    const tx=aim?X(aim.c):z.shotX,ty=y-55,mx=x-anchor*w*s+5,my=y-h*s*.67
    ctx.save()
    ctx.strokeStyle=aim?'#ff553d':'#ffef9d';ctx.lineWidth=aim?3:6
    if(aim)ctx.setLineDash([10,7])
    ctx.globalAlpha=aim?.9:z.ritual/.22
    ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(tx,ty);ctx.stroke()
    ctx.setLineDash([])
    if(aim)ring(tx,ty,28+aim.left*20,28+aim.left*20,'#ff5436',4)
    else glint(mx,my,38*z.ritual/.22,beat*6,'#fff597')
    ctx.restore()
  }else if(swing&&k!==GENERAL){
    const t=(recovery-z.bite)/.23
    ctx.save();ctx.globalAlpha=1-t
    ctx.lineWidth=8;ctx.strokeStyle=k===PIRATE?'#adffff':'#ffe19c'
    ctx.beginPath();ctx.arc(x-24,y-95,z.boss?109:75,2.4-t,3.9-t);ctx.stroke();ctx.restore()
  }
}
