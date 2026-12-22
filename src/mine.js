let mine=null
function refreshTicket(){
  const g=growth(),day=localDay()
  if(g.date>=day)return
  g.date=day
  g.tickets=Math.min(3,g.tickets+1)
}
function stampWin(){
  refreshTicket()
  const g=growth()
  if(g.tickets===3||g.stamps.includes(level))return
  g.stamps.push(level)
  if(g.stamps.length===3){g.tickets++;g.stamps=[]}
}
function validMine(c,island=false){
  const m=c?.mine
  if(m?.sites!=null&&(!island||m.floor<13||!Array.isArray(m.sites)||m.sites.length!==4||!m.sites.every(i=>natural(i,19))))return false
  if(m?.pass!=null&&(!island||m.floor<16||!m.sites||!natural(m.pass)||m.pass>c.elapsed-m.start+1e-6||m.pass&&(m.pass-3)%patrolInterval!==0))return false
  if(m?.bomb!=null&&(!m.pass||m.floor<21||!natural(m.bomb,39)))return false
  return c?.level===0&&c.wave===1&&m&&Number.isSafeInteger(m.floor)&&m.floor>=1&&
    Number.isInteger(m.back)&&!!missions[m.back]&&Number.isFinite(m.start)&&m.start>=0&&m.start<=c.elapsed&&
    !!m.island===island&&(island?m.earned===islandCoins(m.floor-1)&&m.stones===islandStones(m.floor-1)&&
      Array.isArray(c.enemies)&&c.enemies.every(z=>z&&islandKinds.includes(z.kind)&&(!z.aim||natural(z.aim.c,7)&&Number.isFinite(z.aim.left))):
      m.earned===Math.min(300,20*(m.floor-1)+40*Math.floor((m.floor-1)/5)))
}
function refreshMineEntry(){
  refreshTicket()
  const button=$('#mineBtn'),tickets=growth().tickets
  const locked=unlocked()<3,resume=profile.mineRun
  const ready=!locked&&(!!resume||tickets>0)
  button.classList.toggle('ready',ready)
  button.title=locked?'通关第 3 关开放':resume?'可继续第 '+resume.mine.floor+' 层，不消耗矿票':tickets?'剩余 '+tickets+' 张矿票，快来赚星币！':'矿票不足，通关不同主线关卡可集印换票'
  return ready
}
function mineMenu(){
  const ready=refreshMineEntry()
  save()
  const g=growth(),resume=profile.mineRun,locked=unlocked()<3
  panel('<div id="cavern" style="background-image:linear-gradient(90deg,#140e31ef 30%,#261644bb 60%,#38225422),url('+art.mine+')">'+
    imageTag('merchant')+'<section><h2>金矿副本</h2><strong>无尽守卫　·　最高守住 '+g.best+' 层</strong>'+
    '<p>保留阵地，每层补给 50 饼干。<br>每层得 20 星币，每逢第 5 层击败守卫得 60。<br>每次最多 300 星币，失败保留已结算收益。<br>第 15 层起，雾哨兵成对来袭，陨星重尸空降！</p>'+
    '<div>矿票　'+g.tickets+' / 3　　主线印记　'+g.stamps.length+' / 3</div>'+
    '<small>每天首次登录补 1 张，最多存 3 张。<br>通关 3 个不同主线关卡再得 1 张，满票暂停集印。<br>独立存档，继续挑战不消耗矿票。</small>'+
    '<button id="leaveMine" class="brown">返回地图</button> <button id="dig" class="action" '+(!ready?'disabled':'')+'>'+
    (locked?'通关第 3 关开放':resume?'继续第 '+resume.mine.floor+' 层':g.tickets?'选队 · 1 张矿票':'矿票不足')+'</button></section></div>')
  $('#leaveMine').onclick=closePanel
  $('#dig').onclick=()=>resume?init(resume,true):edit(true)
}
$('#mineBtn').onclick=mineMenu
function startMine(draft,edited=false,island=false){
  const g=growth()
  if(!validTeam(draft,available())||(island?profile.islandRun:profile.mineRun||!g.tickets||unlocked()<3))return
  if(edited)profile.lastTeam=draft.slice()
  if(!island)g.tickets--
  mine={back:level,start:0,floor:1,earned:0}
  if(island){mine.island=true;mine.stones=0}
  level=0;team=draft
  init(null,true);start();checkpoint()
}
function floorHealth(hp,armor,floor,boss,island,kind){
  const scale=boss?1+.13*(floor-1):1+.15*(floor-1)**1.55
  hp=Math.round(hp*scale);armor=Math.round(armor*scale)
  if(island){
    const pressure=1+Math.min(.5,Math.max(0,floor-3)*.05)
    hp=Math.round(hp*1.25*pressure)
    if(floor>=13&&kind===18)hp=Math.round(hp*1.3)
    return [hp,Math.round(armor*1.15*pressure)]
  }
  if(kind===18)hp=Math.round(hp*1.35)
  return [hp,armor]
}
function mineWaves(){
  const {floor,start}=mine
  waveTimes=[start,start+20]
  const count=Math.min(75,6+2*floor),pool=[0,0,1,2,3,5,6,7,12,14,16]
  schedule=mine.island?islandWaves(floor,start):Array.from({length:count},(_,i)=>{
    const boss=floor%5===0&&i===Math.floor(count*.7)
    const kind=boss?(floor%10===0?8:7):floor>=4&&i%13===6?IRON:pool[(i*7+floor)%Math.min(pool.length,floor+1)]
    return {time:start+3+i*17/count,w:1,kind,r:boss?2:([1,3,0,4,2][i%5]+floor-1)%5,boss}
  })
  if(!mine.island&&floor>=15){
    for(const x of [1330,1490])schedule.push({time:start+7,w:1,kind:18,r:floor%5,x})
    schedule.sort((a,b)=>a.time-b.time)
  }
  spawned=schedule.findIndex(e=>e.time>elapsed)
  if(spawned<0)spawned=schedule.length
}
function clearFloor(){
  const n=mine.floor,g=mine.island?stones():growth()
  const gain=mine.island?islandCoins(n)-mine.earned:Math.min(300-mine.earned,n%5?20:60)
  const supply=mine.island?35:50
  g.best=Math.max(n,g.best);mine.earned+=gain;profile.coins+=gain
  delete mine.sites;delete mine.pass;delete mine.bomb
  mine.floor++;mine.start=elapsed;money+=supply
  warning=2;ann='第 '+n+' 层守住！'+(gain?' 星币 +'+gain:'')+' · 饼干 +'+supply
  if(mine.island){
    const amount=islandStones(n)-mine.stones
    mine.stones+=amount;g.balance+=amount
    ann+=' · 灵石 +'+amount
  }
  ping(520,.46,1240);fx('nova',760,500,.8)
  mineWaves();sync();checkpoint()
}
function mineOver(){
  phase='end';profile[mine.island?'islandRun':'mineRun']=null;save()
  if(mine.island)dialog('东瀛岛 · 防线失守','守住 '+(mine.floor-1)+' 层　·　最高 '+stones().best+' 层<br>本次已入账 '+mine.earned+' 星币　·　'+mine.stones+' 灵石',3)
  else dialog('金矿副本挑战结束','守住 '+(mine.floor-1)+' 层　·　最高 '+growth().best+' 层<br>本次已入账 '+mine.earned+' 星币',3)
  $('#resume').hidden=$('#settings').hidden=$('#pauseDiff').hidden=true
  if(mine.island){
    const button=$('#resume')
    button.hidden=false;button.textContent='灵石增幅'
    button.onclick=()=>{home(mine.back);stoneHall()}
  }
}
function leaveMine(){
  if(phase==='end')return home(mine.back)
  if(mine.island)panel('<h2>暂离东瀛岛？</h2><p>已获得 '+mine.earned+' 星币、'+mine.stones+' 灵石。<br>暂离可继续本层，结束挑战则从第一层重新开始。</p><button class="brown" id="no">取消</button> <button class="brown" id="retire">结束挑战</button> <button class="action" id="yes">保存并返回</button>')
  else panel('<h2>结束本次金矿副本挑战？</h2><p>保留已入账的 '+mine.earned+' 星币，当前层未结算，矿票不退还。<br>返回后不能续打，主线战斗进度不受影响。</p><button class="brown" id="no">取消</button> <button class="action" id="yes">结束挑战</button>')
  $('#no').onclick=closePanel
  if(mine.island){
    $('#yes').onclick=()=>{checkpoint();home(mine.back)}
    $('#retire').onclick=()=>{profile.islandRun=null;home(mine.back)}
  }else $('#yes').onclick=()=>{profile.mineRun=null;home(mine.back)}
}
