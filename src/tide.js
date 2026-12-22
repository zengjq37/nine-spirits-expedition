// Keep campaign and endless IDs stable across old saves.
zones.push('沉钟湾','赤铜铸城','极夜星台')
arenas.push('reef','foundry','zenith')
unlockAt.push(40,44,48)
affinity.push(2,3,8)
types.push(['珠珠','水 · 珠盾',125,'#52fff2',172],['炭团','火 · 熔甲',150,'#ff7929',218],['宵羽','光 · 追星',175,'#ffe483',175])
attackDamage.push(64,77,86)
notes.push('每三击为本路最前排叠加 55 点护盾，最多 165 点。','对护甲额外造成 95 点伤害，每三击点燃目标。','光羽追击相邻路血量最低的敌人，造成 52 点伤害。')
const tideUltimates=[
  ['沧海珠帘','全队获得至少 130 点护盾，并使所有地面敌人潮湿 5 秒。'],
  ['千锤流火','点燃全场，带甲目标受 520 伤害，其余受 160 伤害。'],
  ['长夜破晓','驱散镜像和陨火，为每路最靠前的敌人降下 600 伤害的星光。']
]
foes.push(
  ['沉锚潜尸','抵达第六列时潜行换路一次，潮湿可阻止换路。'],
  ['投炭炉工','向同路前排抛炭，红圈落下前用冷却阀熄灭。'],
  ['镜面术士','首次施法在邻路复制一个低血量的镜像。'],
  ['蟹钳提督','钳击同路前排，打碎护盾。潮湿时无法挥钳。'],
  ['熔炉巨像','轰击前排阵地，每次落锤都会重铸护甲。'],
  ['蚀日君王','召唤两侧镜像，半血后降下陨火。点亮双星可破阵。'])
const tideStats=[
  [670,155,48,71],[610,105,43,68],[710,80,45,62],
  [30700,1550,24,155],[35000,2400,22,165],[42000,2100,24,175]
]
features.push(['ally19','潮汐闸','点潮闸，冲退三路敌人，潮湿可阻止潜行。'],
  ['ally20','冷却阀','点阀门扑灭所有陨火，冲碎全场护甲。'],
  ['ally21','破晓双星','依次点亮两颗星，驱散镜像和陨火，震晕全场。'])
missions.push(
  ['海底来信','天守阁下漂来一枚珍珠。留意蓝色箭头，潜尸会从第六列钻向邻路。',19,[26,1,3],26],
  ['鲸骨栈桥','星泉从巨鲸骨缝涌出。让珠珠站上金星格，护住浪尖的同伴。',19,[26,12,2,3],12],
  ['深蓝回廊','双锚封锁上下两路。破闸让海水导电，再用雷霆击落毒鸦。',9,[26,12,6,7],26],
  ['失声的船钟','提督的巨钳能撕碎护盾。等他高举巨钳，再点潮闸打断。',19,[26,7,12,3,29],29],
  ['炉心快递','钟腹藏着一封求援信。炉工在运送火种，看到红圈就点冷却阀。',20,[27,1,0,27],27],
  ['逆流铁轨','把炭团放上星泉，趁敌人来不及修补盔甲，熔穿前排。',20,[15,27,26,7],15],
  ['烟囱上空','炉灰里藏着毒鸦。火锤既能对空，也能击碎上下两路的重甲。',20,[27,6,15,5],27],
  ['万锤归一','巨像落锤后重铸护甲，留好阀门反击。困难建议主力升至三阶。',20,[27,7,15,26,30],30],
  ['倒映的天空','熔炉铸出一面星镜。术士在邻路投下虚影，依次点亮双星破解镜阵。',21,[28,16,27,26],28],
  ['日出之前','君王要吞掉最后的晨光。半血后用宵羽驱散镜阵，留一位对空伙伴守末波。',21,[28,27,26,7,31],31])


function tideHit(s,z){
  const {t,pow}=s,y=Y(z.r)-62
  if(t===20&&!z.armor)fx('anvil',z.x,y,.25)
  if(t===19&&s.gale){
    const p=frontPet(z.r)
    if(p){
      p.shield=Math.max(p.shield,Math.min(165,p.shield+55))
      fx('pearl',p.x,Y(p.r)-60,.65)
    }
  }
  if(t===20){
    if(z.armor>0){damage(z,95*pow,0,t);fx('anvil',z.x,y,.33)}
    if(s.gale)ignite(z,4,pow)
  }
  if(t===21){
    let target
    for(const a of enemies)if(Math.abs(a.r-z.r)===1&&a.hp>0&&(!target||a.hp<target.hp))target=a
    if(target){
      fx('starlance',z.x,y,.36,target.x,Y(target.r)-60)
      damage(target,52*pow)
    }
  }
}
function clearMirrors(){
  marks=[]
  for(const z of enemies)if(z.echo){z.hp=0;fx('nova',z.x,Y(z.r)-55,.45)}
}
function tideUlt(t){
  if(t===19){
    for(const p of pets){
      p.shield=Math.max(p.shield,130)
      fx('pearl',p.x,Y(p.r)-60,.76)
    }
    for(const z of enemies)z.wet=Math.max(z.wet,5)
    ping(560,.45,1280)
  }
  if(t===20){
    for(const y of rows)fx('anvil',800,y-62,.58)
    for(const z of elementalTargets(t).slice()){
      ignite(z,6,1);damage(z,z.armor?520:160,0,t)
    }
    thump(160,.54,.27)
  }
  if(t===21){
    clearMirrors()
    for(let r=0;r<5;r++){
      let lead
      for(const z of enemies)if(z.r===r&&z.hp>0&&(!lead||z.x<lead.x))lead=z
      if(!lead)continue
      fx('starlance',lead.x+95,32,.68,lead.x,Y(r)-50)
      damage(lead,600,62)
    }
    ping(1120,.5,450)
  }
}
function tideRelic(type,r){
  if(type===11){
    for(let i=Math.max(0,r-1);i<=Math.min(4,r+1);i++)fx('surf',1410,Y(i)-31,.88)
    for(const z of enemies.slice())if(Math.abs(z.r-r)<=1){
      z.wet=Math.max(z.wet,5);damage(z,112,186)
    }
    tip('开闸！受潮的潜尸无法换路')
  }else if(type===12){
    marks=[]
    for(const z of enemies.slice())if(z.armor>0){
      fx('anvil',z.x,Y(z.r)-65,.43);damage(z,Math.min(420,z.armor))
    }
    tip('紧急冷却！陨火熄灭，敌方护甲受损')
  }else{
    clearMirrors()
    for(const z of enemies)z.stun=Math.max(z.stun,z.boss?1:2.5)
    for(const y of rows)fx('starlance',1460,y-60,.48,175,y-60)
    tip('破晓！镜像消散，全场眩晕')
  }
  thump(280,.36,.16)
}
function frontPet(r){
  let p
  for(const a of pets)if(a.hp>0&&a.r===r&&(!p||p.x<a.x))p=a
  return p
}
const diveLane=z=>z.r===4?3:z.r===0?1:z.r+(z.r%2?1:-1)
function tideEnemy(z){
  if(z.echo||z.stun>0||z.spent)return
  const k=z.kind
  if(k===26){
    if(z.x>X(5))return
    z.spent=true
    if(z.wet>0){float(z.x,Y(z.r)-130,'潜行受阻');return}
    fx('pool',z.x,Y(z.r),.7)
    z.r=diveLane(z);z.stun=.65;z.wind=0
    fx('pool',z.x,Y(z.r),.9)
    return
  }
  if(z.spell>0)return
  z.ritual=.56
  z.spell=z.raging?6:k===27?13:9
  if(k===27||k===30||k===31&&z.raging){
    const targets=k===27?[frontPet(z.r)]:pets.filter(p=>p.hp>0).sort((a,b)=>b.x-a.x).slice(0,3)
    for(const p of targets)if(p&&!marks.some(m=>m.x===p.x&&m.r===p.r)){
      marks.push({x:p.x,r:p.r,time:2.5,caster:k,origin:z.x-58,coal:k===27,boss:z.boss})
    }
    if(k===30){
      fx('forge',z.x,Y(z.r)-65,.78)
      z.armor+=640;z.guard=Math.max(z.guard,z.armor)
      fx('anvil',z.x,Y(z.r)-80,.64)
    }
  }
  if(k===31)fx('eclipse',z.x-85,Y(z.r)-133,.84)
  if(k===28||k===31){
    if(k===28)z.spent=true
    for(const r of k===28?[diveLane(z)]:[1,3]){
      if(enemies.some(a=>a.echo&&a.r===r&&a.hp>0))continue
      const a=makeEnemy(r,Math.max(670,z.x),28)
      a.hp=a.max=k===28?175:460;a.armor=a.guard=0;a.echo=true
      enemies.push(a)
      fx('mirrorGate',a.x,Y(r)-62,.65)
      fx('starlance',z.x,Y(z.r)-80,.48,a.x,Y(r)-65)
    }
  }
  if(k===29){
    if(z.wet>0){float(z.x,Y(z.r)-125,'钳击中断');return}
    const p=frontPet(z.r)
    if(p){fx('crabSnap',p.x,Y(p.r)-50,.4);p.shield=0;hurt(p,bossDamage(95,z.boss));fx('arc',z.x,Y(z.r)-60,.4,p.x,Y(p.r)-65)}
  }
}

// Three columns per sheet. Every six poses form one clip, anchored to the same ground line.
const tideSheets={}
function tideCel(id,frame,x,y,size,pulse){
  const key='tide'+id,im=images[key]
  if(!im?.naturalWidth)return
  const side=im.naturalWidth/3
  const cells=tideSheets[id]??=Array.from({length:im.naturalHeight/side*3},(_,i)=>{
    const left=i%3*side,top=Math.floor(i/3)*side
    return [left,top,side,side,left+side*.5,top+side*.92]
  })
  paintFrame(cells[frame],x,y,size/side,pulse,key)
}
function tidePet(p,ghost){
  const {x,t,r,action,wind,land,hit}=p,y=Y(r)
  const owl=t===21,clock=beat+x*.003+r*.37
  const cycle=clock%(owl?1.08:2.8)
  const idle=owl?Math.floor(cycle/.18):cycle<.88?0:cycle<1.32?1:cycle<1.41?2:cycle<1.52?3:cycle<2.06?4:5
  const frame=wind>0?wind>.18?6:wind>.09?7:8:action>0?action>.27?9:action>.13?10:11:idle
  const rise=(land>0?Math.sin(land/.32*Math.PI)*36:0)+(owl?19:0)
  const bob=calm?0:owl?5*Math.sin(cycle*5.82):1.6*Math.sin(clock*4.49)
  if(!ghost){
    shadow(x,y,116)
    if(wind>0||frenzy>0)halo(x,y-46,65,colors[t])
  }
  const thrust=frame===9?12:frame===10?6:0
  tideCel(t,frame,x+thrust,y-rise-bob,owl?171:155,hitPulse(hit))
  if(!ghost)health(p,87)
}
function tidePose(z,pulse){
  const {kind:k,x,r,boss,wind,bite,spell,ritual}=z,y=Y(r)
  const charging=k!==26&&!z.spent&&!z.echo&&spell<=1.7
  const walk=Math.floor((z.gait??z.step)*3/Math.PI)%6
  let frame=walk
  // Attack clocks already stop on freeze. Frame 9 lands on the bite tick, frame 15 on the spell tick.
  const cast=k>=29?12:6
  if(ritual>0)frame=cast+(ritual>.40?3:ritual>.2?4:5)
  else if(charging&&spell<=.54)frame=cast+(spell>.36?0:spell>.18?1:2)
  else if(wind>0)frame=wind>.19?6:wind>.09?7:8
  else if(bite>0)frame=bite>.51?9:bite>.36?10:11
  if(k===26&&!z.spent&&x<X(6)+55){
    const direction=Math.sign(diveLane(z)-r)
    label(z.wet?'封':direction>0?'↓':'↑',x-57,y-77,'#73ffff',37)
  }
  const ink=k===29?'#65faff':k===28||k===31?'#df88ff':'#ff8829'
  if(charging){
    ring(x,y-15,58+(calm?0:8*Math.sin(beat*9)),19,ink,4)
    glint(x-50,y-86,18+7*Math.sin(beat*9),beat,ink)
  }
  const drive=frame===9?16:frame===10?8:0
  const step=frame<6&&frame%3===2&&!calm?3:0
  tideCel(k,frame,x-drive+pulse*5,y-step,boss?(k===30?244:225):171,pulse)
  if(charging&&boss)label(['抛炭','映照','碎盾','重铸','蚀日'][k-27],x,y-166,ink,24)
}
// Cosmetic trajectories use the live combat timers, including after checkpoint restore.
function tideOrb(s){
  const {t,x,age}=s,launch=1-unit(age/.14)
  const y=Y(s.r)-68+(t===20?46:t===19?19:-8)*launch*launch
  const ink=colors[t]
  ctx.save();ctx.translate(x-18*launch*launch,y)
  if(!calm)for(let i=1;i<=5;i++){
    const d=i*Math.min(12,age*120),h=Math.sin(beat*17-i*.6)*i*1.6
    ctx.globalAlpha=(6-i)*.14
    if(t===19)ring(-d,h,9-i,9-i,ink,2)
    else if(t===20)ellipse(-d,h,17-i*2,9-i,i%2?'#ffc231':'#ff591d')
    else glint(-d,h,14-2*i,i+beat,ink)
  }
  ctx.globalAlpha=1;ctx.rotate(beat*6)
  halo(0,0,30,ink)
  if(t===19){
    ellipse(0,0,16,16,'#4ac4ed');ring(0,0,16,16,'#dfffff',3)
    glint(6,-8,8,0,'white')
  }else if(t===20){
    cog(0,0,16,beat);gem(0,0,13,'#ff4a17')
  }else{
    glint(0,0,27,0,'#9957ff');glint(0,0,19,.7,'#fff29b');glint(0,0,11,0,'white')
  }
  ctx.restore()
}
function tideMark(m){
  const u=unit(1-m.time/2.5),y=Y(m.r)-22
  const purple=m.caster===31,ink=purple?'#cf79ff':'#ff5624'
  ring(m.x,y,61,24,ink,5)
  ring(m.x,y,61*(1-u),24*(1-u),'#ffed9c',3)
  const x=m.coal?m.origin+(m.x-m.origin)*u:m.x
  const h=m.coal?y-53*(1-u)-Math.sin(Math.PI*u)*Math.min(138,y-94):y-410*(1-u*u)
  if(h<90)return
  halo(x,h,33,ink)
  if(purple){
    ellipse(x,h,15,15,'#30103b');ring(x,h,15,15,'#ffe5ad',3)
  }else{
    if(!calm)for(let i=1;i<=4;i++)ellipse(x+(m.coal?i*5:0),h-i*6,9-i,11-i,ink+'74')
    gem(x,h,17,'#892c21');gem(x,h,11,'#ffb325')
  }
}
function tideEffect(f,u,q){
  const {t,x,y,endX,endY}=f
  if(t==='hookCut'||t==='crabSnap'){
    const snap=t==='crabSnap'
    ctx.translate(x,y)
    for(let i=0;i<(snap?2:1);i++){
      ctx.save()
      if(i)ctx.scale(1,-1)
      ctx.rotate(snap?-.5*q:-.9+u*1.6)
      ctx.beginPath();ctx.moveTo(-50,-22)
      ctx.quadraticCurveTo(14,22,55,-32)
      ctx.quadraticCurveTo(12,22+32*q,-50,-22)
      ctx.fillStyle=snap?'#ff8859':'#69eaf5';ctx.fill()
      ctx.strokeStyle='#fffae1';ctx.lineWidth=2;ctx.stroke()
      ctx.restore()
    }
    glint(0,0,19*q,beat,'#ffffbc')
  }else if(t==='mirrorGate'||t==='eclipse'){
    const moon=t==='eclipse',r=moon?24:40
    const w=moon?r:r*(.18+.82*Math.sin(Math.PI*u))
    if(moon)ellipse(x,y,w,r,'#240c49a0')
    ring(x,y,w,r,moon?'#ffd771':'#c284ff',5)
    ring(x,y,w+8,r+8,'#fce9ff',2)
    if(!calm)for(let i=0;i<6;i++){
      const a=u*2+i*Math.PI/3
      glint(x+Math.cos(a)*(w+12),y+Math.sin(a)*(r+12),8,a,'#fff1ae')
    }
  }else if(t==='forge'){
    const r=61+12*q
    for(let j=-1;j<=1;j++){
      ctx.save();ctx.translate(x+j*r*.72,y+Math.abs(j)*10-20*u)
      ctx.rotate(.24*j)
      ctx.beginPath();ctx.moveTo(-18,-17);ctx.lineTo(0,-26);ctx.lineTo(18,-17)
      ctx.lineTo(15,7);ctx.lineTo(0,21);ctx.lineTo(-15,7);ctx.closePath()
      ctx.fillStyle='#7c291bca';ctx.fill()
      ctx.lineWidth=3;ctx.strokeStyle='#ffbc45';ctx.stroke()
      glint(0,-4,12,0,'#fff3af');ctx.restore()
    }
  }else if(t==='pearl'){
    const r=36+28*Math.sin(u*2.1)
    ellipse(x,y,r,r,'#68feff25');ring(x,y,r,r,'#7effff',4*q)
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2+u*2
      glint(x+r*Math.cos(a),y+r*Math.sin(a),13*q,a,'#ffffff')
    }
  }else if(t==='anvil'){
    ring(x,y+24,92*u,34*u,'#ffb437',9*q)
    for(let j=0;j<7;j++){
      const a=Math.PI*(j+1)/8
      glint(x+90*u*Math.cos(a),y+24-89*u*Math.sin(a),14*q,a,'#ffde70')
    }
  }else if(t==='starlance'){
    const v=Math.min(1,u*3),dx=x+(endX-x)*v,dy=y+(endY-y)*v
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(dx,dy)
    ctx.strokeStyle='#8b53f9';ctx.lineWidth=13*q;ctx.stroke()
    ctx.strokeStyle='#fff7ac';ctx.lineWidth=5*q;ctx.stroke()
    glint(dx,dy,34*q,u*3,'#fff8be')
    if(v===1)ring(dx,dy,65*(1-q),65*(1-q),'#e5c4ff',7*q)
  }else return false
  return true
}
