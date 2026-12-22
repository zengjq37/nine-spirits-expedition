// Two archipelagos beyond the original rift. Keep all original unit IDs stable.
const routes=[
 ['潮汐港','沫沫','水 · 回潮',100,145,52,'水珠冲退近敌，溅湿周围并减速。','浪涌','潮水席卷五路，击退并浸湿敌人。',
  '锚钩船长','每 8 秒抛锚，震伤本路最前方宠物并使其停手。','引潮灯','点亮灯塔，浪潮推退该路敌人。'],
 ['流金沙海','砂糖','土 · 碎甲',125,158,64,'对带甲目标追加 115 点碎甲伤害。','流沙葬','沙暴重创全场护甲，定身无甲敌人。',
  '不朽法老','首次濒死时碎棺复苏，回复三成生命。','挖宝','点两次宝匣领饼干，超时会惊醒木乃伊。'],
 ['萤梦森','菇宝','木 · 孢子',125,128,56,'孢子传给附近两个敌人，缠绕并造成 42 伤害。','千蕈丛生','全场爆发毒菇，缠绕敌人并施加暗印。',
  '菌伞行尸','倒下时释放催眠孢子，使周围宠物短暂停手。','净化','点击紫菇净化菌雾，错过则整路昏睡。'],
 ['发条城','铜豆','金 · 齿轮',150,182,72,'飞轮贯穿，向目标身后再弹射两次。','超频','全体攻击宠物立刻再出招，进入狂热。',
  '发条督工','定时修补身边三个敌人的护甲，冰冻能拖延维修。','超载轨','金色齿轮格攻速提高，点开关刷新召唤冷却。'],
 ['落樱云庭','绯绯','风 · 花雨',125,150,53,'花瓣追击邻路最靠前的敌人并治疗本路。','花信风','治愈队伍，击退越过中线的敌人。',
  '云行赤鬼','越过第六列时化烟换路，留意上下两路。','移形','点樱花，再选一只宠物与目标格，免费换位。'],
 ['星蚀神殿','星烁','暗 · 星坠',175,186,83,'每第三击召唤小型星陨，造成 140 范围伤害。','星河倾泻','全场落星，对半血以下敌人追加伤害。',
  '星蚀魔皇','呼唤暗星，轰击三处阵地。狂暴后召唤禁卫。','星链','按发光顺序点三颗星，连成星链轰击全场。']
]
const voyage=[
 [['漂流来信','烬冕的王冠碎成六片。跟着海豹的求救信，点灯把船队推离码头。', [0,1,12],1],
 ['礁石暗哨','浓雾里传来锚链声。前排留个空位，别让船长钩住主力。',[2,3,12],12],
 ['逆潮航道','雨衣挡得住火，却挡不住连锁闪电。引潮灯会浸湿整路。',[3,6,12,1],6],
 ['沉船王座','船长把王冠碎片藏在锚里。等重甲队靠近，一起推回海里。',[1,3,4,12],12]],
 [['沙中的门','第一枚碎片照出古城。双击宝匣，抢在木乃伊醒来前取走饼干。',[0,13,1],13],
 ['黄金面具','法老能复活一次。让砂糖先拆掉前排护甲。',[13,1,12],1],
 ['千棺长廊','棺阵后跟着治疗师。用贯穿和范围攻击一起击破。',[4,13,7],4],
 ['日轮陵寝','夺下第二枚碎片。复活后的法老仍会推进，留好巨爪。',[13,5,7,12],13]],
 [['萤灯小径','沙漏里长出会唱歌的蘑菇。点亮紫菇，保护整路伙伴。',[14,0,2],14],
 ['眠孢花园','菌伞在近处倒下会催眠宠物，试试把敌人推远。',[14,4,6],6],
 ['梦游车站','赤翼魔掠过前排。用菇宝缠住追兵，给后排留空间。',[6,14,5,13],5],
 ['巨蕈心室','第三枚碎片寄生在菌伞上。用净化驱散睡意，夺回森林。',[14,5,7,1],14]],
 [['停摆的钟','森林下方藏着一座机械城。把主力部署在金色齿轮格上。',[15,1,0],15],
 ['锈红熔炉','督工在修补盔甲。按下开关，连续召唤破甲宠物。',[15,13,12],12],
 ['逆转车间','一旦维修队合流，前线就会变成铁墙。冻结它们。',[15,7,4,1],7],
 ['永动机芯','第四枚碎片在高温中跳动。用铜豆的超频抢在维修前爆发。',[15,5,13,7],15]],
 [['云上渡口','机芯托起一座空岛。点樱花后选宠物和目的格，支援薄弱的一路。',[16,0,2],16],
 ['折返鸟居','赤鬼穿过鸟居会换路。看准它落地的方向再调换位置。',[16,6,12],6],
 ['万丈春风','天上的花雨也能救人。用绯绯照看最前线的伙伴。',[16,14,4,7],14],
 ['绯云大社','第五枚碎片引来赤鬼之王。守住中路，也要准备临时换防。',[16,15,6,7],16]],
 [['失落星盘','最后一枚碎片正在吞噬星光。依次点击三颗亮星发动星链。',[5,14,16],5],
 ['双月凌空','星盘缩短了破咒时间。优先完成星链，再处理复生的亡灵。',[13,15,7,16],15],
 ['诸王回响','五位守卫重返星门。星烁的陨星能扫清聚集的敌人。',[12,13,14,15,16],7],
 ['群星归途','魔皇现身。连起最后的星链，带着六枚碎片和伙伴们回家。',[16,7,15,5,17],17]]
]
const unlockAt=[0,0,0,0,1,2,3,4,5,6,7,8,9,12,16,20,24,28,32]
const arenas=['garden','frost','rift','harbor','dunes','grove','engine','clouds','stars','courtyard']
const chapter=()=>Math.floor(level/4)-3
const tier=n=>n<12?n:8+(n-12)*.24

const twinKind=()=>level>=40?26+Math.floor((level-40)/4):level>=36?18:12+Math.min(chapter(),4)
function extendWorld(){
  routes.forEach(([zone,name,role,price,hp,dmg,note,ultimate,description,foe,trait,title,help],i)=>{
    const id=13+i
    zones.push(zone)
    types.push([name,role,price,['#22dce9','#ffbc39','#bc83ff','#ff8b1d','#ff91bc','#9085ff'][i],hp])
    attackDamage.push(dmg);notes.push(note)
    foes.push([foe,trait])
    features.push([avatar(id),title,help])
    for(const [mission,story,pool,boss] of voyage[i])missions.push([mission,story,id,pool,boss])
  })
  zones.push('雾樱岛')
  foes.push(['雾哨兵','两只靠近时结雾，双方减伤 35%。点灯可驱散。'],
    ['狐火斥候','走到第六列时向邻路投出青色分身。点灯可破幻。'],
    ['赤铠鬼将','召来夜行队，半血后加速。亮灯期间无法召援。'])
  features.push(['foe19','破雾灯','点亮石灯，驱散分身、破雾并封印召援 9 秒。'])
  missions.push(
    ['月下渡船','归途上漂来一盏灯。雾哨兵成群登岸，点灯让他们现形。',13,[18,0,1,18],18],
    ['狐火参道','红桥下映出两道影子。等斥候抵达第六列，再点灯破除幻影。',5,[19,18,2,1],19],
    ['百鬼过桥','岛上的鼓声越来越急。上下两队雾哨同时逼近，集中守住一路。',9,[18,19,16,7],18],
    ['樱月天守','最后一声钟响，赤铠鬼将唤醒夜行队。趁灯火亮起，截断援军。',18,[18,19,7,16,20],20])
}
function migrate(data){
  if(data.stars.length<missions.length)data.stars.push(...Array(missions.length-data.stars.length).fill(0))
  data.coins??=data.stars.reduce((sum,stars)=>sum+payouts[stars],0)
  data.extraSeats??=0
  for(const list of [data.growth?.ranks,data.stones?.levels,data.checkpoint?.recharge,data.mineRun?.recharge,data.islandRun?.recharge])
    if(list&&list.length<types.length)list.push(...Array(types.length-list.length).fill(0))
  migrateStones(data)
  return data
}

let swapping=false,swapFrom=null,litUntil=0
const inMist=z=>z.kind===18&&elapsed>=litUntil&&enemies.some(a=>a!==z&&a.kind===18&&a.hp>0&&near(a,z,238))
const springCell=(c,r)=>level>=12&&level%4===1&&(r+chapter())%2===0&&c===2+(chapter()+r)%3
const onGear=(c,r)=>c===1+(r*3+level)%4||c===5+(level+r)%2
const eventX=()=>fieldEvent.type===9?X([3,6,4][fieldEvent.step]):fieldEvent.type===5?X(3+fieldEvent.r%4):1370
function advanceRelic(dt,last){
  const period=21-level%4*1.5
  if(elapsed>=12&&Math.floor((elapsed-12)/period)!==Math.floor((last-12)/period)){
    const type=fieldType(level)
    const front=enemies.reduce((a,b)=>!a||b.x<a.x?b:a,null)
    fieldEvent={type,r:front?.r??2,left:8,step:0}
    ping(920,.23,1360)
    if(type===9&&level%4>0)fieldEvent.left=6
  }
  if(!fieldEvent)return
  fieldEvent.left-=dt
  if(fieldEvent.left<=0){
    const {type,r}=fieldEvent
    if(type===5)zombie(r,1390,13)
    if(type===6){
      for(const p of pets)if(p.r===r){p.stopped=2.2;fx('bloom',p.x,Y(r)-50)}
    }
    if(type===9)zombie(r,1420,16)
    fieldEvent=null
  }
}
function useRelic(){
  const e=fieldEvent,{type,r}=e
  const x=eventX(),y=Y(r)-54
  ping(670+e.step*170,.31,1390);fx('gold',x,y,.32)
  if(type===13&&++e.step===1){
    e.r=(r+2)%5
    fx('starlance',x,y,.7,eventX(),Y(e.r)-54);return
  }
  if(type===5&&++e.step===1){float(x,y,'再点一次');return}
  if(type===9&&++e.step<3){
    e.r=(r+2)%5
    fx('arc',x,y,.51,eventX(),Y(e.r)-54);return
  }
  fieldEvent=null;chargeEnergy(12)
  if(type>=11)return tideRelic(type,r)
  if(type===10){
    litUntil=elapsed+9
    for(const z of enemies){
      if(z.echo){z.hp=0;fx('petals',z.x,Y(z.r)-56,.7)}
      else if(z.kind>=18){z.stun=1.4;fx('gold',z.x,Y(z.r)-65,.55)}
    }
    for(const y of rows)fx('ray',150,y-60,.44,1470,y-60)
    ping(1175,.66,1760,.09);tip('雾散了！夜行队被封印 9 秒')
  }
  if(type===4){
    fx('surf',1410,Y(r)-31,.88)
    for(const z of enemies.slice())if(z.r===r){z.wet=5;damage(z,152,274)}
  }
  if(type===5){money+=75;float(x,y,'+75');sync()}
  if(type===6){
    for(const p of pets)if(p.r===r){p.stopped=0;p.hp=Math.min(p.max,p.hp+125);fx('heal',p.x,Y(r)-70)}
    for(const z of enemies)if(z.r===r)z.root=3
    fx('forest',820,Y(r),.94)
  }
  if(type===7){recharge.fill(0);float(x,y,'冷却刷新')}
  if(type===8){
    cancelSelection();swapping=true;sync()
    tip('选择要移动的宠物，再点目标格')
  }
  if(type===9){
    for(const z of enemies.slice()){damage(z,490,64);fx('nova',z.x,Y(z.r)-55,.63)}
    shake=8;thump(320,.45,.25)
  }
}
function relocate(c,r){
  const p=pets.find(a=>a.c===c&&a.r===r)
  if(!swapFrom||!pets.includes(swapFrom)){
    if(!p)return tip('先选一只宠物')
    swapFrom=p;sync();tip('点空格移动，点另一只宠物交换');return
  }
  const move=(pet,col,row)=>{
    pet.c=col;pet.x=X(col);pet.r=row;pet.land=.32
    fx('petals',pet.x,Y(row)-66,.74)
  }
  if(p)move(p,swapFrom.c,swapFrom.r)
  move(swapFrom,c,r);cancelSelection();ping(392,.4,987);checkpoint()
}
function voyageHit(s,z){
  const {t,pow}=s,x=z.x,y=Y(z.r)-62
  if(t>=19)return tideHit(s,z)
  if(t===13){
    for(const a of enemies)if(near(a,z,175))a.wet=3
    fx('pool',x,Y(z.r),1.4);fx('surf',x,y,.4,x+100,y)
    z.slide=Math.max(z.slide,z.boss?4:42)
  }
  if(t===14&&z.armor){fx('sand',x,y);damage(z,115*pow)}
  if(t===15){
    fx('bloom',x,y,.55)
    for(const a of enemies.filter(a=>a!==z&&a.hp>0&&near(a,z,230)).slice(0,2)){
      a.root=a.boss?.15:.86;damage(a,42*pow);fx('bloom',a.x,Y(a.r)-55)
    }
  }
  if(t===16){
    const targets=enemies.filter(a=>a.r===z.r&&a.x>x&&a.hp>0).sort((a,b)=>a.x-b.x).slice(0,2)
    for(const a of targets){damage(a,58*pow);fx('gear',a.x,y,.45)}
    fx('gear',x,y,.48)
  }
  if(t===17){
    const a=elementalTargets(t).filter(a=>Math.abs(a.r-z.r)===1&&a.hp>0).sort((a,b)=>a.x-b.x)[0]
    if(a){fx('petals',a.x,Y(a.r)-54,.56);damage(a,45*pow,0,t)}
    for(const p of pets)if(p.r===z.r)p.hp=Math.min(p.max,p.hp+19*pow)
  }
  if(t===18&&s.gale){
    fx('nova',x,y,.6)
    for(const a of enemies.slice())if(near(a,z,189))damage(a,140*pow)
    shake=4;thump(370,.24,.16)
  }
}
function voyageUlt(t){
  if(t>=19)return tideUlt(t)
  if(t===13)for(const y of rows)fx('surf',1430,y-33,.94)
  if(t===16){frenzy=7;for(const p of pets)if(p.t!==3){p.wait=0;fx('gear',p.x,Y(p.r)-58)}sync();return}
  if(t===17)for(const p of pets){p.hp=Math.min(p.max,p.hp+.5*p.max);fx('petals',p.x,Y(p.r)-66,.81)}
  for(const z of elementalTargets(t).slice()){
    const x=z.x,y=Y(z.r)-52
    if(t===13){z.wet=7;damage(z,175,310)}
    if(t===14){fx('sand',x,y,.68);if(!z.armor)z.root=z.boss?.5:3;damage(z,z.armor?640:136)}
    if(t===15){fx('bloom',x,y,.63);z.root=z.boss?.6:2.5;z.curse=5;damage(z,97)}
    if(t===17&&x<820){damage(z,220,440,t);fx('wind',x,y)}
    if(t===18){fx('nova',x,y,.7);damage(z,z.hp<z.max*.5?425:221)}
  }
}
function voyageEnemy(z){
  if(z.kind===16&&!z.crossed&&z.x<1010&&!z.boss){
    z.crossed=true;fx('wind',z.x,Y(z.r)-56)
    z.r+=z.r===4?-1:z.r===0?1:level%2?1:-1
    z.wind=0;fx('wind',z.x,Y(z.r)-56);z.stun=z.landing=.42
  }
  if(z.kind===19&&!z.echo&&!z.crossed&&z.x<1061){
    z.crossed=true
    if(elapsed>=litUntil){
      const r=z.r===4?3:z.r===0?1:z.r+(level%2?1:-1)
      zombie(r,z.x,19)
      const echo=enemies.at(-1)
      echo.landing=.38
      echo.echo=true;echo.hp=echo.max=Math.ceil(echo.hp*.25);echo.armor=echo.guard=0
      fx('arc',z.x,Y(z.r)-65,.43,z.x,Y(r)-65);fx('wind',z.x,Y(r)-55)
    }
  }
  if(z.kind===20&&elapsed<litUntil)return
  if(z.spell>0)return
  z.spell=z.raging?5:8
  if(z.kind===20){
    z.ritual=.52
    for(const r of z.raging?[1,2,3]:[1,3]){
      zombie(r,1430,r===2?19:18)
      fx('petals',1430,Y(r)-65,.73)
    }
    thump(213,.45,.22)
  }
  if(z.kind===12){
    const p=pets.filter(p=>p.r===z.r&&p.hp>0&&p.x<z.x).sort((a,b)=>b.x-a.x)[0]
    if(p){
      z.ritual=.52
      fx('chain',z.x-39*eliteScale(z),Y(z.r)-60*eliteScale(z),.52,p.x+23,Y(z.r)-51)
      hurt(p,bossDamage(23,z.boss));p.stopped=1.1
    }
  }
  if(z.kind===15)for(const a of enemies.filter(a=>near(a,z,255)&&a.hp>0&&a.armor<210&&a.kind!==IRON&&a.kind!==METEOR).slice(0,3)){
    z.ritual=.52
    a.armor+=64;a.guard=Math.max(a.guard,a.armor);fx('gear',a.x,Y(a.r)-47)
  }
  if(z.kind===17&&pets.length){
    z.ritual=.52
    for(const p of pets.slice().sort((a,b)=>b.x-a.x).slice(0,3))marks.push({x:p.x,r:p.r,time:2.3,boss:z.boss})
  }
}

function cog(x,y,r,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  for(let i=0;i<10;i++){
    ctx.rotate(Math.PI/5)
    ctx.fillStyle='#8a420d';ctx.fillRect(-r*.18,-r*1.25,r*.36,r*.51)
    ctx.fillStyle='#ffdb4f';ctx.fillRect(-r*.13,-r*1.19,r*.26,r*.38)
  }
  ring(0,0,r*.8,r*.8,'#713314',r*.53)
  ring(0,0,r*.8,r*.8,'#ffb915',r*.37)
  ring(0,0,r*.91,r*.91,'#fff79b',r*.1)
  ctx.restore()
}
function drawVoyage(){
  ctx.save()
  for(let r=0;r<5;r++)for(let c=0;c<8;c++){
    const x=X(c),y=Y(r)-61
    ctx.fillStyle=(r+c)%2?'#ffffed17':'#31133212'
    ctx.fillRect(columnEdges[c],135+r*156,columnEdges[c+1]-columnEdges[c],156)
    if(springCell(c,r)&&!occupied(c,r)){
      ring(x,y,46,22,'#8d511b',9);ring(x,y,46,22,'#ffec77',5)
      label('★',x,y+6*Math.sin(beat*3+r),'#fff466',43)
    }
    if(chapter()===3&&onGear(c,r)){
      ctx.globalAlpha=.74;cog(x,y,49,beat*.47);ctx.globalAlpha=1
    }
    if(swapping&&(pets.some(p=>p.r===r&&p.c===c)||swapFrom))ring(x,y,64,60,swapFrom?.r===r&&swapFrom.c===c?'#ffad21':'#fff5ab',4)
  }
  if(level%4===2){
    const guards=enemies.filter(a=>a.hp>0&&a.twin)
    if(guards.length===2){
      const [a,b]=guards
      for(let j=0;j<=21;j++){
        const v=(j+beat*3)%22/22
        glint(a.x+(b.x-a.x)*v+17*Math.sin(v*13+beat),Y(a.r)-67+(Y(b.r)-Y(a.r))*v,9,beat,'#ffc2fa')
      }
      for(const z of guards)ring(z.x,Y(z.r)-70,78,80,'#ff83eca8',5)
    }
  }
  if((chapter()===4||chapter()===6)&&!calm){
    for(let j=0;j<26;j++){
      const x=(j*329+beat*65)%1536,y=(j*177+beat*86)%940
      ctx.save();ctx.translate(x+38*Math.sin(beat+j),y);ctx.rotate(beat+j)
      ellipse(0,0,4,10,'#fff7f3d9');ellipse(-2,0,3,9,'#ff86aecc');ctx.restore()
    }
  }
  if(chapter()===6&&litUntil>elapsed){
    for(const r of rows)halo(1411,r-59,82,'#ffd75f')
    label('破雾 '+Math.ceil(litUntil-elapsed)+'s',1362,141,'#ffef9c',23)
  }
  if(chapter()===5&&!calm)for(let j=0;j<24;j++){
    glint((j*331)%1480,150+j*263%715,5+4*Math.cos(j+beat*3),beat*.21,'#fff5abc7')
  }
  ctx.restore()
}
function voyageOrb(s,x,y){
  const k=s.t-13
  ctx.save();ctx.translate(x,y);ctx.rotate(beat*7)
  halo(0,0,34,colors[s.t])
  if(k===0){ring(0,0,19,19,'#dbffff',4);glint(-9,-8,9,0,'white')}
  if(k===1)for(let j=0;j<3;j++){ctx.rotate(2.1);crystal(0,19,28,9,0);gem(0,14,11,'#ffa909')}
  if(k===2){ellipse(0,0,19,19,'#953bed');for(let j=0;j<4;j++){ctx.rotate(1.57);ellipse(10,8,4,4,'#fff2d5')}}
  if(k===3)cog(0,0,19,beat)
  if(k===4)for(let j=0;j<5;j++){ctx.rotate(1.257);ellipse(0,11,7,14,'#ff9fc6');ellipse(0,8,3,11,'#fffbfa')}
  if(k===5){glint(0,0,33,0,'#42195a');glint(0,0,25,0,'#fff26c');glint(0,0,14,.8,'white')}
  ctx.restore()
}
function voyageEffect(f,u,q){
  const {t,x,y}=f
  if(t==='chain'){
    const reach=1-unit((u-.32)/.68)**2
    const count=Math.max(1,Math.ceil((x-f.endX)*reach/13))
    for(let i=0;i<count;i++){
      const t=i/count
      const px=x+t*(f.endX-x)*reach,py=y+t*(f.endY-y)*reach+21*u*Math.sin(t*Math.PI)
      ring(px,py,9,i%2?3:7,'#411432',7);ring(px,py,9,i%2?3:7,'#ffbc52',3)
    }
    ctx.save();ctx.translate(x+(f.endX-x)*reach,y+(f.endY-y)*reach)
    ctx.rotate(-1.25+u*1.4)
    ring(0,-15,5,5,'#ffe4a9',4)
    ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(0,16);ctx.moveTo(-15,3);ctx.quadraticCurveTo(0,29,15,3)
    ctx.strokeStyle='#33273c';ctx.lineWidth=10;ctx.stroke()
    ctx.strokeStyle='#f3c172';ctx.lineWidth=5;ctx.stroke();ctx.restore()
  }else if(t==='surf'){
    const px=x+(f.endX===x?-(x-144)*u:(f.endX-x)*u)
    for(let j=0;j<6;j++){
      const w=86-j*9
      ctx.beginPath();ctx.arc(px+51-j*14,y-30,w,1.12,4.94)
      ctx.lineWidth=19;ctx.strokeStyle=j===5?'#f4ffff':['#1059cee3','#21d1fbe8','#82ffffcb'][j%3];ctx.stroke()
      ellipse(px-54+13*j,y-100-21*Math.sin(beat*21+j),5,9,'#f3ffff')
    }
  }else if(t==='gear'){cog(x,y,31+51*u,beat*6);glint(x,y,48*q,beat,'#fffcb2')}
  else if(t==='nova'){
    const d=Math.max(0,1-u*5)
    halo(x+82*d,y-415*d,92*q+15,'#ac40ff')
    glint(x+82*d,y-415*d,90*q,beat,'#ffed91')
    if(!d){
      ring(x,y,121*u,55*u,'#fcddff',11*q)
      for(let i=0;i<8;i++)glint(x+118*u*Math.sin(i*.785),y+118*u*Math.cos(i*.785),23*q,u,'#ffd04b')
    }
  }else if(t==='bloom'||t==='petals'||t==='sand'){
    const color=t==='sand'?'#ffb73c':t==='bloom'?'#bc79ff':'#ff98bd'
    ring(x,y+25,100*u,43*u,color,9*q)
    for(let j=0;j<12;j++){
      const a=j*2.4+u*3,d=u*(82+32*scatter(j))
      ctx.save();ctx.translate(x+Math.cos(a)*d,y+Math.sin(a)*d-58*u);ctx.rotate(a)
      if(t==='sand')gem(0,0,22*q,color)
      else{ellipse(0,0,10*q,18*q,color);ellipse(-2,1,5*q,10*q,'#fff3c8')}
      ctx.restore()
    }
  }else return false
  return true
}

function drawRelic(x,y,type){
  const step=fieldEvent.step
  ctx.save()
  ellipse(x,y,53,53,'#1f1b40');ring(x,y,48,48,'#ffc542',4)
  if(type===10){
    const h=y-3*Math.sin(beat*4)
    halo(x,h,60,'#ff6600')
    ellipse(x,h,27,30,'#e63822');ellipse(x,h,17,29,'#ff9c30');ellipse(x,h,9,26,'#ffec86')
    ctx.fillStyle='#552131';ctx.fillRect(x-19,h-32,38,7);ctx.fillRect(x-19,h+23,38,6)
    glint(x,h,16,beat,'#fff')
  }else if(type>=11)draw(features[type][0],x,y,78,72,.1*Math.sin(beat*4))
  else if(type===7)cog(x,y,29,beat)
  else if(type===9){glint(x,y,42,beat*.5,'#f9b116');glint(x,y,29,beat*.5,'#fff89b')}
  else draw(['ally13','satchel','spore','','ally17'][type-4],x,y,76,76,.1*Math.sin(beat*4))
  const s=['引潮',step?'再点':'挖宝','净化','刷新','换位','连星 '+(step+1)+'/3','破雾','开闸','冷却',step?'破晓':'点星'][type-4]
  label(s,x,y+44,'#fff9b8',22)
  ctx.restore()
}
