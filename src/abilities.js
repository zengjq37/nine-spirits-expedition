const ultimates=[
  ['毛球暴雨','五路各发射三颗毛线球'],['萝卜齐射','向五路投掷爆炸萝卜'],
  ['守家冲锋','撞退本路敌人并获得护盾'],['丰收时刻','立即获得 150 饼干'],
  ['焚风','点燃本路与相邻两路敌人，持续 8 秒'],['极寒潮','冻结全场敌人'],
  ['金刚壁垒','全队获得护盾并反震近敌'],['森罗万象','三路地刺缠住敌人'],
  ['大地脉冲','全场震晕并强化护盾'],['雷霆奔流','全场落雷，对潮湿敌人伤害翻倍'],
  ['风暴之眼','卷退全场敌人'],['月蚀','全场敌人承受暗印并受伤'],
  ['晨曦','治疗全队并清除陨火标记'],...routes.map(row=>row.slice(7,9)),...tideUltimates
]
function chargeEnergy(n){
  if(sigilCooldown>0||energy===100)return
  energy=Math.min(100,energy+n)
  if(energy===100){ping(731,.35,1462);tip('灵印已满！按 Q 或点灵印，再点场上的宠物')}
}
sigilButton.onclick=()=>{
  if(phase!=='play'||paused)return
  if(sigilCooldown>0)return tip('灵印冷却中，结束后可继续充能')
  if(energy<100)return tip('击退敌人或手动拾取饼干充能，满后按 Q 或点灵印')
  if(charging)return cancelSelection()
  cancelSelection();charging=true;sync()
  tip('点击场上的宠物释放专属技能')
}
function unleash(p){
  const {t,r,x}=p,y=Y(r)-60
  if(sigilCooldown>0||energy<100||p.hp<=0)return
  energy=0;sigilCooldown=1;record.casts++
  cancelSelection();p.action=.35
  ping(340,.35,1270,.15);thump(610,.42,.22)
  if(t===4&&profile.sunFox)fx('solar',x,y,1.35)
  if(t===4||t===5||t===7||t===9){
    fx('sigil',x,y,.62)
    spellEffects.at(-1).color=colors[t]
  }else fx('gold',x,y)
  float(x,y-72,ultimates[t][0]);shake=6
  if(t===3){money+=150;float(x,y,'+150');sync();return}
  if(t>=13)return voyageUlt(t)
  if(t===12)marks=[]
  if(t===0||t===1){
    for(let lane=0;lane<5;lane++){
      const target=enemies.filter(z=>z.r===lane).sort((a,b)=>a.x-b.x)[0]
      for(let i=0;i<(t===0?3:1);i++){
        const start=201-i*94
        shots.push({t,r:lane,pow:t===0?3.2:3.6,x:start,start,end:target?target.x-30:1320,age:0,duration:.5})
      }
    }
  }
  if(t===2)p.shield+=450
  if(t===7)for(const lane of rows.keys())if(Math.abs(lane-r)<2)fx('forest',820,Y(lane),.93)
  if(t===12||t===6||t===8)for(const ally of pets){
    if(t===12){ally.hp=ally.max;fx('heal',ally.x,Y(ally.r)-50)}
    else ally.shield+=t===6?145:85
  }
  for(const z of elementalTargets(t)){
    const d=Math.abs(z.r-r)
    if(t===2&&d===0)damage(z,385,380)
    if(t===4&&d<=1){ignite(z,8,2);damage(z,(d?150:310)*(profile.sunFox?1.05:1),0,t)}
    if(t===5){freezeEnemy(z,z.boss?1.3:4);z.wet=6}
    if(t===6&&near(p,z,400))damage(z,380,74)
    if(t===7&&d<=1){z.root=z.boss?.8:3;damage(z,225)}
    if(t===8){z.stun=z.boss?.7:2;damage(z,125);fx('quake',z.x,Y(z.r))}
    if(t===9){fx('bolt',z.x+46,Y(z.r)-305,.48,z.x,Y(z.r)-55);damage(z,z.wet>0?350:175,0,t)}
    if(t===10){fx('wind',z.x,Y(z.r)-66);damage(z,120,320,t)}
    if(t===11){z.curse=7;damage(z,110)}
    if(t===12)damage(z,98)
  }
}
function fieldHit(e){
  if(!fieldEvent)return false
  const [x,y]=pointer(e)
  if(fieldEvent.type>=4)return Math.hypot(x-eventX(),y-Y(fieldEvent.r)+54)<55
  return Math.hypot(x-1370,y-Y(fieldEvent.r)+54)<61
}
function triggerField(){
  if(fieldEvent.type>=4)return useRelic()
  const {r,type}=fieldEvent
  fieldEvent=null
  chargeEnergy(10);ping(500,.25,940)
  if(type===0){money+=50;sync();float(1290,Y(r)-78,'+50');return}
  for(const z of enemies)if(z.r===r){
    if(type===1){z.curse=6;z.root=2.6}
    if(type===2){freezeEnemy(z,z.boss?1:4);z.wet=6}
    if(type===3)damage(z,160,180)
  }
  fx('ray',170,Y(r)-51,.32,1380,Y(r)-51)
}
function updateField(dt,last){
  if(level>=12)return advanceRelic(dt,last)
  if(elapsed>=10&&Math.floor((last-10)/22)!==Math.floor((elapsed-10)/22)){
    const type=fieldType(level)
    const lead=enemies.reduce((a,z)=>!a||a.x>z.x?z:a,null)
    fieldEvent={r:lead?.r??wave%5,type,left:8}
    if(last<10)tip(features[type][2])
  }
  if(fieldEvent){
    fieldEvent.left-=dt
    if(fieldEvent.left<=0){
      if(fieldEvent.type===3){zombie(fieldEvent.r,1320,6);growl(163)}
      fieldEvent=null
    }
  }
}
