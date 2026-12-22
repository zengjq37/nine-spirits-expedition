const elements='金木水火土雷风暗光',affinity=[8,1,0,4,3,2,0,1,4,5,6,7,8,2,4,1,0,6,7]
const herbNames=['鎏金剑兰','长春藤','凝露莲','焰心花','琥珀晶芽','雷鸣兰','流风蕨','幽夜蔷薇','星辉莲']
const gleam=['#ffca3c','#9aed53','#4cf5ff','#ff7132','#ffab4c','#cd8fff','#69ffce','#fd76ff','#fff59b']
const herbPrice=[60,120,200],herbStage=[3,12,24],boost=[0,12,26,45],biscuitPlus=[0,3,6,10],tierName=['未升阶','一阶','二阶','三阶']
function localDay(){
  const now=new Date()
  return new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function growth(){
  return profile.growth??={herbs:Array(27).fill(0),ranks:types.map(()=>0),tickets:1,date:localDay(),stamps:[],best:0}
}
function validGrowth(g){
  const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
  return g&&Array.isArray(g.ranks)&&[19,types.length].includes(g.ranks.length)&&g.ranks.every(n=>integer(n,3))&&
    Array.isArray(g.herbs)&&g.herbs.length===27&&g.herbs.every(n=>integer(n,types.length))&&
    integer(g.tickets,3)&&typeof g.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(g.date)&&integer(g.best,Number.MAX_SAFE_INTEGER)&&
    Array.isArray(g.stamps)&&g.stamps.length<3&&new Set(g.stamps).size===g.stamps.length&&g.stamps.every(n=>integer(n,missions.length-1))
}
const petRank=t=>profile.growth?.ranks[t]??0
const petHP=(t,r=petRank(t),s=stoneLevel(t))=>Math.round(types[t][4]*(100+boost[r])/100)*((t===4&&profile.sunFox)?1.03:1)*(1+.04*s)
const petAttack=(t,r=petRank(t),s=stoneLevel(t))=>Math.round(attackDamage[t]*(100+boost[r])/100)*((t===4&&profile.sunFox)?1.05:1)*(1+.03*s)
const rankGate=()=>[11,23,35].includes(level)?(level+1)/12:0
const requiredRank=()=>difficulty()===modes[2]?rankGate():0
const hasRank=(roster,r=requiredRank())=>!r||roster.some(t=>petRank(t)>=r)
function buyReason(e,r){
  const stock=growth().herbs[e*3+r]
  if(unlocked()<herbStage[r])return '通关第 '+herbStage[r]+' 关开放'
  if(!affinity.slice(0,available()).includes(e))return '尚无适用宠物'
  const users=affinity.slice(0,available()).filter((a,t)=>a===e&&petRank(t)<=r).length
  if(stock>=users)return users?'库存已足':'全部已升阶'
  if(profile.coins<herbPrice[r])return '还差 '+(herbPrice[r]-profile.coins)+' 星币'
  return ''
}
function buyHerb(e,r){
  if(!Number.isInteger(e)||!elements[e]||![0,1,2].includes(r)||buyReason(e,r))return false
  profile.coins-=herbPrice[r]
  growth().herbs[e*3+r]++
  save();showBalance();ping(650,.25,1220)
  return true
}
function ascend(t){
  if(!Number.isInteger(t)||t<0||t>=available())return false
  const g=growth(),r=petRank(t),id=affinity[t]*3+r
  if(r>=3||!g.herbs[id]||unlocked()<herbStage[r])return false
  g.herbs[id]--;g.ranks[t]++
  save();pick(level)
  return true
}
function growthStats(t,r,s=stoneLevel(t)){
  return '生命 '+Math.round(petHP(t,r,s))+'　·　'+(t===3?'每份 '+(25+biscuitPlus[r]+s)+' 饼干':'普攻 '+Math.round(petAttack(t,r,s)))
}
// Prefer the cheapest complete path, breaking ties in favour of the current squad.
function lessonPet(draft){
  const cost=t=>herbPrice.slice(petRank(t),requiredRank()).reduce((sum,price,i)=>
    sum+(growth().herbs[affinity[t]*3+petRank(t)+i]?0:price),0)
  const pets=[...new Set([...draft,...affinity.slice(0,available()).keys()])]
  return pets.sort((a,b)=>cost(a)-cost(b)||petRank(b)-petRank(a))[0]
}
function highlightStep(button){
  button.classList.add('lessonGlow')
  if(calm)button.classList.add('still')
}
function rankLesson(t,back){
  const e=affinity[t],r=petRank(t),name=types[t][0],herb=tierName[r+1]+herbNames[e]
  const goal=requiredRank()
  const owned=()=>growth().herbs[e*3+r]>0
  function next(){
    if(petRank(t)>=goal)return back(t)
    rankLesson(t,back)
  }
  function step(bag=false,selected=false){
    const note=bag?selected?'点击「确认升阶」，消耗 1 株'+herb+'，永久强化'+name+'。':
        '点击左侧的'+name+'。它属于'+elements[e]+'系，可以使用'+herb+'。':
      owned()?herb+'已放入背包。点击「背包升阶」。':
        '为'+name+'购买一株'+herb+'，花费 '+herbPrice[r]+' 星币。'
    herbPanel(bag,t,e,note,{back,step,next,selected,owned:owned(),goal})
  }
  if(owned())return step(true)
  openShop('点击下方「九系灵草」，为'+name+'挑选'+elements[e]+'系灵草。')
  $('#shopBack').textContent='返回阵容'
  $('#shopBack').onclick=()=>back()
  $('#herbs').onclick=()=>step()
  $('#shopWindow .rates').innerHTML=imageTag(avatar(t))+'<span>'+name+' · '+tierName[r]+'　需要 '+herb+' × 1</span>'
  $('#shopWindow .rates').classList.add('lessonTarget')
  document.querySelectorAll('.seatOffer button').forEach(b=>b.disabled=true)
  highlightStep($('#herbs'))
}
function celebrate(t,lesson){
  const r=petRank(t),e=affinity[t]
  panel('<div id="altar" class="'+(calm?'quiet':'')+'" style="--aura:'+gleam[e]+'">'+
    '<div class="ritual"><i></i><i></i>'+Array.from({length:24},(_,j)=>'<b style="--angle:'+j*15+'deg;--d:'+(180+j%5*38)+'px">✦</b>').join('')+
    imageTag('herb'+e)+imageTag(avatar(t))+'</div><div class="awaken"><h2>'+types[t][0]+'　'+tierName[r]+'觉醒</h2>'+
    '<p>原来　'+growthStats(t,r-1)+'</p><strong>现在　'+growthStats(t,r)+'</strong></div>'+
    '<button id="finishRise" class="action">返回背包</button></div>')
  ;[392,494,587,784,988,1175].forEach((f,i)=>setTimeout(()=>{if($('#altar'))ping(f,.5,f*1.02,.08)},[0,150,300,780,860,940][i]))
  if(lesson){
    $('#finishRise').textContent=r>=lesson.goal?'返回出战阵容':'继续升至'+tierName[r+1]
    $('#finishRise').onclick=lesson.next
  }else $('#finishRise').onclick=()=>herbPanel(true,t)
}
function herbPanel(bag=false,t=0,e=affinity[t],message='',lesson=null){
  const g=growth(),r=petRank(t),stock=g.herbs.slice(e*3,e*3+3)
  const items=bag?types.slice(0,available()).map(([name],i)=>
    '<button class="'+(petRank(i)<3&&g.herbs[affinity[i]*3+petRank(i)]?'ready':'')+'" aria-pressed="'+(t===i)+'">'+imageTag(avatar(i))+'<span>'+name+'</span><small>'+elements[affinity[i]]+' · '+tierName[petRank(i)]+'</small></button>'):
    herbNames.map((name,i)=>'<button aria-pressed="'+(e===i)+'" style="--aura:'+gleam[i]+'">'+imageTag('herb'+i)+
      '<span>'+elements[i]+' · '+name+'</span><small>库存　'+g.herbs.slice(i*3,i*3+3).join(' / ')+'</small></button>')
  const detail=bag?'<h2>'+types[t][0]+' · '+tierName[r]+'</h2><p>'+growthStats(t,r)+'</p>'+
    (r===3?'<div class="maxed">'+imageTag(avatar(t))+'三阶圆满</div>':
    '<div class="infuse">'+imageTag('herb'+e)+'<div>消耗 '+tierName[r+1]+herbNames[e]+' × 1<small>'+elements[e]+'系灵草　·　持有 '+stock[r]+' 株</small></div></div>'+
    '<div class="after">'+tierName[r+1]+'　'+growthStats(t,r+1)+'</div><button class="action" id="rise">'+(stock[r]?'确认升阶':'前往购买')+'</button>')+
    '<div>背包 · '+herbNames[e]+'　'+stock.map((n,i)=>tierName[i+1]+' × '+n).join('　')+'</div>':
    '<h2>'+elements[e]+'系 · '+herbNames[e]+'</h2><p>适用宠物　'+types.flatMap(([name],i)=>affinity[i]===e?[name+(i>=available()?'（未解锁）':'')]:[]).join('、')+'</p>'+
    herbPrice.map((price,i)=>{
      const reason=buyReason(e,i)
      return '<div class="herbRow"><div>'+tierName[i+1]+'　'+starCoin+price+'<small>累计 +'+boost[i+1]+'%　·　持有 '+stock[i]+'</small></div>'+
        '<button class="brown" '+(reason?'disabled':'')+'>'+(reason||'购买 1 株')+'</button></div>'
    }).join('')
  panel('<div id="nursery" style="--aura:'+gleam[e]+'"><header><button class="brown" id="seats">出战席位</button>'+
    '<button class="brown" id="herbTab" aria-pressed="'+!bag+'">九系灵草</button><button class="brown" id="bagTab" aria-pressed="'+bag+'">背包升阶</button>'+
    '<span>'+starCoin+profile.coins+' 星币</span><button class="brown" id="leaveBag">返回地图</button></header>'+
    '<main><div id="specimens" class="'+(bag?'petList':'')+'">'+items.join('')+'</div><section>'+detail+'</section></main>'+
    '<div id="herbNote" role="status">'+(message||'升阶永久提升该宠物的生命与普攻，仓鼠改为增产。每只按一至三阶依次使用。')+'</div>'+
    '<small>困难第 12 / 24 / 36 关，队伍须至少有一只达到一 / 二 / 三阶的宠物。</small></div>')
  $('#seats').onclick=()=>openShop()
  $('#leaveBag').onclick=closePanel
  $('#herbTab').onclick=()=>herbPanel(false,t,e)
  $('#bagTab').onclick=()=>herbPanel(true,t)
  Array.from($('#specimens').children).forEach((b,i)=>b.onclick=()=>{
    if(bag)return herbPanel(true,i)
    const target=affinity.findIndex((a,j)=>a===i&&j<available()&&petRank(j)<3)
    herbPanel(false,target<0?t:target,i)
  })
  if($('#rise'))$('#rise').onclick=()=>{
    if(!stock[r])return herbPanel(false,t,e)
    if(ascend(t))celebrate(t,lesson)
  }
  document.querySelectorAll('.herbRow button').forEach((b,i)=>b.onclick=()=>{
    if(buyReason(e,i))return
    panel('<h2>购买'+tierName[i+1]+herbNames[e]+'？</h2><p>花费 '+herbPrice[i]+' 星币，购买后剩余 '+(profile.coins-herbPrice[i])+' 星币。<br>灵草放入背包，使用后只强化选中的宠物。</p><button id="no" class="brown">取消</button> <button id="yes" class="action">确认购买</button>')
    $('#no').onclick=()=>lesson?lesson.step():herbPanel(false,t,e)
    $('#yes').onclick=()=>{
      if(!buyHerb(e,i))return
      if(lesson)return lesson.step()
      herbPanel(false,t,e,tierName[i+1]+herbNames[e]+'已放入背包。点击「背包升阶」选择宠物使用。')
    }
    if(lesson)highlightStep($('#yes'))
  })
  if(!lesson)return
  const {back,step,owned,selected,goal}=lesson
  $('#leaveBag').textContent='返回阵容'
  $('#leaveBag').onclick=()=>back()
  const number=bag?selected?4:3:owned?2:1
  $('#herbNote').insertAdjacentHTML('afterbegin','<b>升阶教学　'+number+' / 4</b>')
  $('#nursery>small').textContent='本关需要一只'+tierName[goal]+'或以上伙伴。战斗中升星只在当局有效，背包升阶永久生效。'
  const buy=document.querySelectorAll('.herbRow button')[r],pet=$('#specimens').children[t]
  const target=bag?selected?$('#rise'):pet:owned?$('#bagTab'):buy
  if(target.disabled){
    $('#herbNote').textContent=buyReason(e,r)+'。重玩主线可得 30 至 70 星币，也能去金矿副本赚取。'
    $('#nursery>small').innerHTML='<button id="earnCoins" class="brown">返回地图赚星币</button>'
    $('#earnCoins').onclick=closePanel
  }else highlightStep(target)
  for(const b of document.querySelectorAll('#nursery button')){
    if(b!==target&&b.id!=='leaveBag'&&b.id!=='earnCoins')b.disabled=true
  }
  if(bag){
    pet.setAttribute('aria-pressed',selected)
    pet.onclick=()=>step(true,true)
  }else if(owned)$('#bagTab').onclick=()=>step(true)
  else if(!buy.disabled)buy.textContent='购买一株'
}
$('#bag').onclick=()=>{
  const t=types.findIndex((_,i)=>i<available()&&petRank(i)<3&&growth().herbs[affinity[i]*3+petRank(i)])
  herbPanel(true,Math.max(0,t))
}

