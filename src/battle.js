let tipTimer
function tip(text){
  $('#tip').textContent=text
  $('#tip').hidden=false
  clearTimeout(tipTimer)
  tipTimer=setTimeout(()=>$('#tip').hidden=true,1650)
}
const cards=types.map(([name,role,cost,color],i)=>{
  const el=document.createElement('button')
  el.className='card';el.title=notes[i]
  el.style.setProperty('--tint',color)
  el.innerHTML='<img src="'+art[avatar(i)]+'"><strong>'+name+'</strong><small>'+role+'</small><div class="cost"><img src="'+art.bone+'">'+cost+'</div>'
  el.onclick=()=>{
    if(chosen===i)return cancelSelection()
    swapping=false;swapFrom=null;charging=recall=false;chosen=i;sync();ping(510)
    tip(cost>money?'饼干不足，稍等补给':notes[i])
  }
  el.append(document.createElement('i'))
  return el
})
const columns=[280,426,569,710,850,991,1133,1281],rows=[273,429,585,741,899]
const X=c=>columns[c],Y=r=>rows[r]
const attackIntervals=[.72,1.45,1.09,8,.94,1.07,1,1.19,1.33,1.22,.96,1.07,1.26,1.15,1.24,1.36,1.29,1.22,1.61,1.24,1.48,1.56]
const hamsterWind=.65
const starPower=rank=>1+.21*(rank-1)
const hamsterWait=rank=>attackIntervals[3]-(rank-1)-hamsterWind
function promote(p){
  p.rank++
  p.max=petHP(p.t)*(bonuses.includes(4)?stoneHealth:1)*starPower(p.rank)
  p.hp=p.max
  if(p.t===3)p.wait=Math.max(0,p.wait-1)
}
const attackRate=.8
const lanes=rows.map(()=>[])
function indexLanes(){
  for(const lane of lanes)lane.length=0
  for(const z of enemies)if(z.hp>0)lanes[z.r].push(z)
}
function compact(list,keep){
  let i=0
  for(const item of list)if(keep(item))list[i++]=item
  list.length=i
}
let energy,sigilCooldown,record,fieldEvent,charging
const ui=Object.fromEntries(['riftAlert','progress','money','life','wave','speed','guide','skill','streak','levelTitle','cancelPick','take'].map(id=>[id,$('#'+id)]))
const skillText=$('#skill span')
const cardTimers=cards.map(c=>c.querySelector('i'))
function write(el,value){
  const text=String(value)
  if(el.textContent!==text)el.textContent=text
}
let shownLives=-1
let pets,enemies,shots,effects,chosen,money,lives,wave,elapsed,cooldown,smash,phase,paused,speed,hover,kills,schedule,spawned
let recall,cars,drops,recharge,combo,chain,shake,hitstop,warning,finishing,beat=0
function sync(){
  const title='全屏重击并击退，额外造成（最大生命值＋剩余护甲）× 9% 的伤害，可被护甲抵扣。冷却 '+pawCooldown+' 秒（战斗时间）'
  if(ui.skill.title!==title)ui.skill.title=title
  write(ui.levelTitle,mine?.island?'东瀛岛 · '+mine.stones+' 灵石':mine?'金矿副本 · '+mine.earned+' 星币':(level+1)+' · '+missions[level][0]+' · '+difficulty().name)
  ui.take.classList.toggle('active',recall)
  write(ui.money,money)
  for(const i of team){
    const card=cards[i]
    card.classList.toggle('current',!recall&&chosen===i)
    card.classList.toggle('poor',money<types[i][2])
    const on=String(!recall&&chosen===i)
    if(card.getAttribute('aria-pressed')!==on)card.setAttribute('aria-pressed',on)
  }
  write(ui.wave,mine?'第 '+mine.floor+' 层':'第 '+wave+' / 4 波')
  if(lives!==shownLives)ui.life.innerHTML=[0,1,2].map(i=>'<svg viewBox="0 0 48 48" style="opacity:'+(i<lives?1:.26)+'"><path fill="#fa3946" d="M24 43C14 36 1 26 2 15Q4 1 18 6L24 11Q37 -2 45 12C50 25 32 39 24 43Z"/><path d="M8 16Q9 10 15 11" stroke="#ffdaca" stroke-width="5" fill="none" stroke-linecap="round"/></svg>').join('')
  shownLives=lives
  write(ui.speed,speed+'×')
  setHidden($('#start'),phase!=='ready')
  write(ui.guide,phase==='ready'?'首敌走中路':frenzy>0?'狂热 · 攻速翻倍':'')
  setHidden(ui.guide,!ui.guide.textContent||chosen!==null||recall||charging||swapping)
  write(ui.cancelPick,swapping?(swapFrom?'选择目标格 · 取消':'选择宠物 · 取消'):'取消选择')
  setHidden(ui.cancelPick,chosen===null&&!recall&&!charging&&!swapping)
}
function setHidden(el,value){
  if(el.hidden!==value)el.hidden=value
}

const rest=[2.6,4.5,6,5,4,4,6,5,6,5,5,5,5,4,5,5,6,5,7,5,6,7].map(seconds=>seconds*1.5)
const pawCooldown=85
const stoneHealth=1.2
function addPet(t,c,r){
  const hp=petHP(t)*(bonuses.includes(4)?stoneHealth:1)
  pets.push({t,c,r,x:X(c),hp,max:hp,wait:t===3?hamsterWait(1):.25+Math.random()*.5,wind:0,action:0,hit:0,land:0,shield:0,casts:0,rank:1})
}
function baseEnemyStats(kind,n,w,boss){
  if(kind>=26){
    const [base,plate]=tideStats[kind-26]
    const scale=kind>=29?1:(1+.135*(w-1))*(boss?13.2:1)
    return {hp:Math.round(base*scale),armor:Math.round(plate*(kind>=29?1:1+.135*(w-1)))}
  }
  if(kind>=PIRATE)return {hp:islandStats[kind][0],armor:islandStats[kind][1]}
  if(kind===CROW)return {hp:660,armor:0}
  if(kind===METEOR)return {hp:1000,armor:1200}
  if(kind===CLOCK)return {hp:540,armor:200}
  n=tier(n)
  const factor=(1+n*.094)*(1+.155*(w-1))*(n>=9&&w<4?.89:1)
  const baseHP=Math.round([137,276,112,166,217,185,138,390,830,137,0,0,248,214,186,275,234,885,215,176,800][kind]*factor*(boss?(kind===8||kind===17?2.55:2.2):1))
  const hp=boss?baseHP*6:baseHP
  const armor=kind===IRON?hp*10:Math.round([0,120,0,82,0,0,0,140,250,0,0,0,85,35,0,130,48,310,60,15,890][kind]*factor)
  return {hp,armor}
}
// Apply boss modifiers after floor growth. Armor and hard-mode wards keep their original values.
const bossHealth=hp=>Math.round(hp*.64)
function bossDamage(damage,boss){return boss?damage*1.5:damage}
const bossSpeed=1.2
function enemyStats(kind,n,w,boss,run){
  let {hp,armor}=baseEnemyStats(kind,n,w,boss)
  if(run)[hp,armor]=floorHealth(hp,armor,run.floor,boss,run.island,kind)
  return {hp:boss?bossHealth(hp):hp,armor}
}
function biteDamage(kind,boss,angry){
  return bossDamage(baseBiteDamage(kind,boss,angry),boss)
}
function baseBiteDamage(kind,boss,angry){
  if(kind>=26)return boss&&kind<29?150:tideStats[kind-26][3]
  if(kind>=PIRATE)return islandStats[kind][3]
  if(kind===CROW)return 8
  if(kind===METEOR)return 390
  if(kind>=12)return boss?150:[68,53,46,74,65,152,66,51,155][kind-12]
  return boss?143:kind===7?angry?130:83:kind===1?69:39
}
function zombie(r,x,kind=0,boss=false){
  enemies.push(makeEnemy(r,x,kind,boss))
}
function makeEnemy(r,x,kind,boss=false){
  const {hp,armor}=enemyStats(kind,level,wave,boss,mine)
  const v=kind>=26?boss&&kind<29?24:tideStats[kind-26][2]:kind>=PIRATE?islandStats[kind][2]:kind===CROW?590:boss?24:kind===METEOR?26:kind===CLOCK?43:kind===IRON?(47+tier(level)*.9)*.60:[47,44,71,51,42,38,73,38,24,0,0,0,37,30,45,32,46,23,40,59,25][kind]+tier(level)*.9
  const speedScale=mine?Math.min(2.5,1+.04*(mine.floor-1))*(mine.island?1.17*(airRaid()&&kind===18?1.3:1):kind===18?1.35:1):1
  return {r,x,kind,boss,hp,max:hp,armor,guard:armor,v:v*speedScale*(boss?bossSpeed:1),hit:0,bite:0,step:Math.random()*6,wind:0,stun:0,slide:0,burn:0,wet:0,ice:0,curse:0,root:0,spell:kind===GENERAL?2.25:kind===27?8:4.5,tick:0}
}
// Stretch only the opening. The delay levels off without compressing later spawns.
function pacedTime(seconds){
  const u=Math.min(seconds/70,1)
  return seconds+(5+.8*tier(level))*u*(2-u)
}
function buildWaves(){
  if(mine)return mineWaves()
  schedule=[]
  const pool=missions[level][3].filter(k=>k!==8&&k!==17&&k!==20&&k<29)
  const density=difficulty().density
  const roundTime=level<2?32:level>=9?41:38
  waveTimes=[0,1,2,3,4].map(i=>pacedTime(i*roundTime))
  for(let w=1;w<=4;w++){
    const base=w===1?9+Math.floor(tier(level)*.55):16+Math.floor(tier(level)*1.5)+w*4
    const count=Math.ceil(base*density)
    const armored=w===1?0:1+Math.floor(tier(level)/5)+(density>1.5&&w>2?1:0)
    for(let i=0;i<count;i++){
      const boss=w===4&&i===0
      const iron=armored>0&&i%Math.floor(count/armored)===4
      const kind=boss?missions[level][4]:iron?IRON:w===1&&i<4?0:pool[(i*7+w+Math.floor(i/4)+level)%pool.length]
      const time=(w-1)*roundTime+(w===1?4:0)+(roundTime-(w===1?7:3))*(i/count)**.94
      const r=boss?2:w===1&&i<4?[1,3,0,4][i]:(i*3+level+w+Math.floor(i/10))%5
      schedule.push({w,time:pacedTime(time),r,kind,boss})
    }
  }
  if(level>=36&&level<40){
    for(const w of [2,3,4]){
      const r=(level+2*w)%5
      for(const x of [1330,1490])schedule.push({w,time:waveTimes[w-1]+13,r,kind:18,x})
    }
  }
  if(level>=12&&level%4===2){
    for(const r of [0,4])schedule.push({w:3,time:waveTimes[2]+5,r,kind:twinKind(),twin:true})
  }
  // Protect the centre lane before the boss steps onto the board.
  schedule.push({w:3,time:waveTimes[3]-3,r:2,kind:IRON,x:1370,escort:true},
    {w:3,time:waveTimes[3]-1.2,r:2,kind:1,x:1410,escort:true})
  if(difficulty()===modes[2])for(const w of [2,3,4]){
    schedule.push({w,time:waveTimes[w-1]+10,r:(level+2*w)%5,kind:CLOCK})
  }
  schedule.sort((a,b)=>a.time-b.time)
  // Time, not the old event count, identifies the next spawn after a difficulty change.
  spawned=schedule.findIndex(e=>e.time>elapsed||e.w>wave)
  if(spawned<0)spawned=schedule.length
}
function init(c=null,mining=false){
  mine=mining?(c?{...c.mine}:mine):null
  $('#reset').hidden=!!mine
  litUntil=c?.litUntil??0
  mode='battle';swapFrom=null;swapping=c?.swapping===true&&fieldType(c.level)===8
  if(c){level=c.level;team=c.team.slice()}
  rift=c?.rift&&crowCount()?structuredClone(c.rift):null
  $('#map').hidden=$('#panel').hidden=true
  $('#garden').src=mine?.island?art.courtyard:mine?art.mine:art[arenas[Math.floor(level/4)]]
  $('#cards').replaceChildren(...team.map((i,k)=>{cards[i].dataset.key=k+1;return cards[i]}))
  pets=[];enemies=[];shots=[];effects=[];schedule=[];drops=[];marks=[];spellEffects=[];bonuses=[]
  frenzy=0;pending=offers=null;ann=''
  sigilCooldown=c?.sigilCooldown??0
  energy=c?.energy??0;record=c?.record?{...c.record}:{peak:0,casts:0,rescues:0};fieldEvent=c?.fieldEvent?{...c.fieldEvent}:null;charging=false
  cars=Array.from({length:5},(_,r)=>({x:151,r,active:false}))
  recharge=types.map(()=>0)
  chosen=null;money=mine?150:startingMoney(level);lives=3;wave=1;speed=1
  kills=elapsed=spawned=cooldown=smash=combo=chain=shake=hitstop=warning=finishing=beat=0
  phase='ready';paused=recall=false;hover=null
  $('#overlay').hidden=$('#tip').hidden=true
  if(c){
    ;({pets,enemies,shots,money,lives,wave,elapsed,cooldown,smash,kills,spawned,cars,drops,recharge,bonuses,marks,frenzy,combo,chain}=structuredClone(c))
    if(!c.paced)elapsed=pacedTime(elapsed)
    if(!c.bossBalance)for(const z of enemies)if(z.boss&&z.max>0){
      const max=bossHealth(z.max)
      z.hp*=max/z.max;z.max=max;z.v*=bossSpeed
    }
    phase='play'
    // Preserve the health fraction across base health and stone bonus changes.
    const stone=bonuses.includes(4)
    for(const p of pets){
      const cap=petHP(p.t)*(stone?stoneHealth:1)*starPower(p.rank)
      if(p.max>0&&p.max!==cap){p.hp*=cap/p.max;p.max=cap}
    }
  }else{
    addPet(3,0,2)
    if(!mine?.island)zombie(2,1390,0)
  }
  if(c&&airRaid()&&!mine.sites){
    // Upgrade sentries already on the field in 2.9.0 saves once, preserving HP fraction.
    for(const z of enemies)if(z.kind===18){
      const max=Math.round(z.max*1.3)
      z.hp*=max/z.max;z.max=max;z.v*=1.3
    }
  }
  buildWaves()
  if(c?.mine?.sites&&airRaid()&&(mine.floor<16||c.mine.pass!=null))spawned=Math.min(c.spawned,schedule.length)
  raid=c?.raid?structuredClone(c.raid):{last:0,targets:[],ended:wave===4&&!enemies.some(z=>z.boss&&z.hp>0)}
  if(!c?.raid&&elapsed>=90)raid.last=elapsed
  sync();render()
  if(c?.offers)chooseReward(c.offers)
}
$('#enter').onclick=()=>canResume()?init(profile.checkpoint):edit()
const rewards=[
 ['灵能增幅','全体伤害提高 12.8%',4],
 ['迅雷节拍','攻击间隔缩短 10%',9],
 ['加量补给','每份饼干从 25 增至 35，立即获得 60 饼干',3],
 ['共鸣','冰封与地刺触发率从 35% 提至 47%，全员伤害提高 4.8%',7],
 ['岩心守护','全体生命上限提高 20%，现有宠物恢复已损生命的 40%',8],
 ['巨爪觉醒','巨爪基础伤害提高 25%，冷却固定 85 秒',0],
 ['凌空暴击','10% 概率造成双倍伤害',10],
 ['圣光再临','全体获得 72 护盾，家园有 40% 概率恢复 1 颗心',12]
]
function chooseReward(saved){
  paused=true;pending='reward';hover=null
  const ids=rewards.map((_,i)=>i).filter(i=>!bonuses.includes(i))
  offers=saved??Array.from({length:3},()=>ids.splice(Math.floor(Math.random()*ids.length),1)[0])
  if(!saved)checkpoint()
  panel('<h2>灵印觉醒 · 三选一</h2><p>强化持续到本关结束，战场已暂停。</p><div id="perk"></div>')
  for(const i of offers){
    const [name,desc,t]=rewards[i]
    const el=document.createElement('button')
    el.className='unit';el.innerHTML=imageTag(avatar(t))+name+'<span>'+desc+'</span>'
    el.onclick=()=>reward(i)
    $('#perk').append(el)
  }
}
function reward(i){
  if(!offers?.includes(i))return
  offers=null
  bonuses.push(i)
  if(i===2)money+=60
  if(i===4)for(const p of pets){
    const missing=p.max-p.hp
    p.max*=stoneHealth;p.hp=p.max-missing*.6
  }
  if(i===7){
    if(lives<3&&Math.random()<.4)lives++
    for(const p of pets)p.shield+=72
  }
  pending=null;paused=false;$('#panel').hidden=true;ping(510,.33,1390);sync();checkpoint()
}
function result(){
  if(phase==='end')return
  if(mine)return mineOver()
  phase='end';profile.checkpoint=null
  const gift=unlockAt.indexOf(level+1)
  const firstWin=lives&&!profile.stars[level]&&gift>=0
  if(lives){
    stampWin()
    profile.coins=(profile.coins??0)+payouts[lives]
    profile.stars[level]=Math.max(lives,profile.stars[level])
  }
  save()
  const end=level===missions.length-1
  const story=end?'双星划开长夜，沉钟湾再度响起晨钟。二十二位伙伴，返航！':level===35?'六片王冠化为星河。海面浮起一盏灯，指向雾樱岛。':firstWin?'新伙伴加入 · '+types[gift][0]:'下一站 · '+missions[Math.min(missions.length-1,level+1)][0]
  dialog(lives?end?'九灵凯旋！':'守住啦！':'防线失守','',lives?0:4)
  if(lives)$('#hero').src=art[firstWin?avatar(gift):'trophy']
  $('#box p').innerHTML=(lives?'<span class="stars">'+ '★'.repeat(lives)+'☆'.repeat(3-lives)+'</span><br>'+story:'试试让柯基在前排拦截，在敌人聚集时使用巨爪。')+
    (lives?'<span id="earn">'+starCoin+' +'+payouts[lives]+' 星币　余额 '+profile.coins+
      (canBuySeat(profile.extraSeats??0)?'　·　可购买第 '+(capacity()+1)+' 席':'　·　矿票 '+growth().tickets+'/3　印记 '+growth().stamps.length+'/3')+'</span>':'')+
    '<span class="stats"><b>击退 '+kills+'</b><b>最高连击 '+record.peak+'</b><b>灵印 '+record.casts+' 次</b><b>救场 '+record.rescues+' 次</b></span>'
  $('#pauseDiff').hidden=$('#settings').hidden=true
  $('#resume').hidden=!lives||end
  $('#resume').textContent='下一关'
  $('#resume').onclick=()=>home(level+1)
  ping(lives?390:220,.65,lives?1270:60,.16)
}
function pause(){
  if(phase==='end'||pending||mode!=='battle')return
  paused=!paused;hover=null
  if(paused){
    checkpoint()
    $('#settings').hidden=false
    settings()
    if(mine)$('#pauseDiff').hidden=true
    else difficultyMenu($('#pauseDiff'))
    $('#resume').textContent='继续游戏';$('#resume').onclick=pause
    dialog('休息一下','同格升星，每星加一星生命和普攻的 21%，最高三星。<br>每路可救场一次，连击 10 次触发狂热。<br>手点饼干立即到账并充能，'+autoPickupSeconds+' 秒后自动拾取。<br>当前强化 · '+(bonuses.map(i=>rewards[i][0]).join(' / ')||'暂无')+
      (mine?.island?'<br>师团长瞄准时可用冰冻或眩晕打断。'+(mine.floor>=21?'<br>红色靶心受 85 点伤害，相邻八格各受 35 点。':''):''),2)
  }else $('#overlay').hidden=true
}
$('#pause').onclick=pause
$('#fresh').onclick=$('#reset').onclick=edit
$('#mapBack').onclick=()=>{
  if(mine)return leaveMine()
  if(phase==='end')return home()
  panel('<h2>放弃本局，返回地图？</h2><p>返回后不保留本局进度，再次进入将从第 1 波开始。<br>已获得的星级、已解锁的宠物和队伍配置都会保留。</p><button class="brown" id="no">取消</button> <button class="action" id="yes">确认返回</button>')
  $('#no').onclick=()=>$('#panel').hidden=true
  $('#yes').onclick=()=>{profile.checkpoint=null;home()}
}
$('#start').onclick=()=>{start();checkpoint()}
function start(){
  if(phase!=='ready')return
  phase='play';ping(320,.29,950);growl(83)
  shots=[];effects=[]
  for(const p of pets){
    p.wait=p.t===3?hamsterWait(p.rank):.1+Math.random()*.36
    p.action=p.wind=0
  }
  $('#tip').hidden=true
  sync()
}
function dialog(title,message,face){
  $('#hero').src=art['p'+face]
  $('h1').textContent=title
  $('#box p').innerHTML=message
  $('#resume').hidden=!paused
  $('#overlay').hidden=false
}
$('#speed').onclick=()=>{speed=3-speed;sync();ping(500)}
$('#sound').onclick=()=>{
  audible=!audible
  $('#volume').setAttribute('d',audible?'M32 16Q39 24 32 32M38 10Q50 24 38 38':'M32 17L44 31M44 17L32 31')
  ping(500)
}
