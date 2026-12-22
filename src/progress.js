const storeKey='pets.nine.spirits.1'
let offers=null
let level=0,team=[],profile={version:1,stars:Array(missions.length).fill(0),teams:{},coins:0,extraSeats:0,checkpoint:null},canSave=true,mode='map',pending=null
let frenzy,bonuses,marks,ann,spellEffects,waveTimes,raid
const unlocked=()=>{const n=profile.stars.indexOf(0);return n<0?missions.length-1:n}
const available=()=>unlockAt.filter(n=>n<=unlocked()).length
const validTeam=(a,n)=>Array.isArray(a)&&a.length>0&&a.length<=(n===undefined?8:Math.min(n,capacity()))&&new Set(a).size===a.length&&a.every(t=>Number.isInteger(t)&&t>=0&&t<(n??types.length))
function validFile(data){
  if(data?.sunFox!==undefined&&typeof data.sunFox!=='boolean')return false
  if(data?.difficulty!==undefined&&![0,1,2].includes(data.difficulty))return false
  if(data?.version!==1||!Array.isArray(data.stars)||![12,36,40,missions.length].includes(data.stars.length)||!data.stars.every(n=>Number.isInteger(n)&&n>=0&&n<=3)||!data.teams||typeof data.teams!=='object')return false
  if(data.coins!==undefined&&(!Number.isSafeInteger(data.coins)||data.coins<0))return false
  if(data.extraSeats!==undefined&&![0,1,2].includes(data.extraSeats))return false
  if(data.extraSeats&&(data.coins===undefined||data.stars.length<seatOffers[data.extraSeats-1].after||data.stars.slice(0,seatOffers[data.extraSeats-1].after).includes(0)))return false
  if(data.lastTeam!==undefined&&(!validTeam(data.lastTeam)||data.lastTeam.length>6+(data.extraSeats??0)))return false
  if(!validStones(data))return false
  if(data.islandRun!=null&&(!validMine(data.islandRun,true)||!validCheckpoint(data,data.islandRun)))return false
  if(data.growth!==undefined&&!validGrowth(data.growth))return false
  if(data.mineRun!=null&&(!data.growth||!validMine(data.mineRun)||!validCheckpoint(data,data.mineRun)))return false
  return !data.checkpoint||validCheckpoint(data,data.checkpoint)
}
function validCheckpoint(data,c){
  if(c.litUntil!=null&&(!Number.isFinite(c.litUntil)||c.litUntil>c.elapsed+9))return false
  if(c.raid!=null){
    const {last,ended,targets}=c.raid
    if(!Number.isFinite(last)||last<0||typeof ended!=='boolean'||!Array.isArray(targets)||targets.length>5||
      !targets.every(t=>t&&Number.isInteger(t.c)&&t.c>=4&&t.c<8&&Number.isInteger(t.r)&&Y(t.r)))return false
  }
  if(c.offers!=null&&(!Array.isArray(c.offers)||c.offers.length!==3||new Set(c.offers).size!==3||!c.offers.every(i=>Number.isInteger(i)&&rewards[i])))return false
  if(c.sigilCooldown!=null&&(!Number.isFinite(c.sigilCooldown)||c.sigilCooldown<0||c.sigilCooldown>1||(c.sigilCooldown>0&&c.energy!==0)))return false
  if(c.energy!=null&&(!Number.isFinite(c.energy)||c.energy<0||c.energy>100))return false
  if(c.record!=null&&!['peak','casts','rescues'].every(k=>Number.isInteger(c.record[k])&&c.record[k]>=0))return false
  if(c.fieldEvent?.type>=4&&(c.fieldEvent.type!==fieldType(c.level)||![0,1,2].includes(c.fieldEvent.step)))return false
  if(c.fieldEvent!=null&&(!Number.isInteger(c.fieldEvent.r)||!Y(c.fieldEvent.r)||!Number.isFinite(c.fieldEvent.left)||!Number.isInteger(c.fieldEvent.type)||!features[c.fieldEvent.type]))return false
  if(!['kills','smash','cooldown','frenzy','chain','combo'].every(k=>Number.isFinite(c[k])))return false
  const groups={pets:['x','r','hp','max','t','rank','wait','wind','action','hit','land','shield','casts'],enemies:['x','r','kind','hp','max','v','hit','step','bite','wind','stun','slide','armor','burn','ice','wet','curse','root','spell','tick'],cars:['x','r'],shots:['x','r','t','pow','age','start','end','duration'],marks:['r','x','time'],drops:['x','y','age','origin','target','fly']}
  for(const [k,keys] of Object.entries(groups)){
    if(!Array.isArray(c[k])||!c[k].every(o=>o&&keys.every(field=>Number.isFinite(o[field]))))return false
  }
  if(c.rift!=null){
    const {age,count,birds}=c.rift
    if(c.level<9||c.wave!==4||!Number.isFinite(age)||age<0||![1,3,5].includes(count)||!Array.isArray(birds)||birds.length>(age<crowExit?0:count))return false
    if(!birds.every(z=>z&&z.kind===CROW&&Y(z.r)&&groups.enemies.every(k=>Number.isFinite(z[k]))&&Number.isFinite(z.height)&&z.max>0))return false
  }
  if(!c.pets.every(p=>p.poison==null||Number.isFinite(p.poison)&&p.poison>=0&&p.poison<=5&&Number.isFinite(p.venomTick)))return false
  if(!c.pets.every(p=>[1,2,3].includes(p.rank))||!Array.isArray(c.recharge)||!c.recharge.every(Number.isFinite))return false
  return Number.isInteger(c.level)&&missions[c.level]&&validTeam(c.team)&&c.team.length<=6+(data.extraSeats??0)&&Number.isFinite(c.money)&&Number.isFinite(c.elapsed)&&c.elapsed>=0&&Number.isInteger(c.spawned)&&c.spawned>=0&&[1,2,3].includes(c.lives)&&[1,2,3,4].includes(c.wave)&&
    Array.isArray(c.pets)&&c.pets.length<=40&&c.pets.every(p=>(c.team.includes(p.t)||p.t===3)&&Number.isInteger(p.c)&&p.c>=0&&p.c<8&&Y(p.r)&&Number.isFinite(p.hp))&&
    Array.isArray(c.enemies)&&c.enemies.length<300&&c.enemies.every(z=>Number.isInteger(z.kind)&&z.kind!==CROW&&foes[z.kind]&&Y(z.r)&&Number.isFinite(z.hp))&&
    Array.isArray(c.cars)&&c.cars.length===5&&c.cars.every((a,i)=>a.r===i)&&Array.isArray(c.recharge)&&([19,types.length].includes(c.recharge.length)||c.level<12&&c.recharge.length===13)&&Array.isArray(c.bonuses)&&c.bonuses.every(n=>Number.isInteger(n)&&n>=0&&n<8)&&
    Array.isArray(c.shots)&&c.shots.every(s=>types[s.t]&&Y(s.r))&&Array.isArray(c.drops)&&Array.isArray(c.marks)
}
function save(){
  try{localStorage.setItem(storeKey,JSON.stringify(profile));canSave=true}catch{canSave=false}
  $('#saveState').textContent=canSave?'已自动保存':'本地存档不可用，请导出'
}
function checkpoint(){
  if(mode!=='battle'||phase!=='play'||finishing>0||!lives)return
  profile[mine?.island?'islandRun':mine?'mineRun':'checkpoint']=structuredClone({mine,paced:true,bossBalance:1,level,team,offers,energy,sigilCooldown,record,fieldEvent,swapping,litUntil,rift,pets,enemies,shots,money,lives,wave,elapsed,cooldown,smash,kills,spawned,cars,drops,recharge,bonuses,marks,frenzy,combo,chain,raid})
  save()
}
function recommend(){
  if(available()<=capacity())return Array.from({length:available()},(_,i)=>i)
  const main=missions[level][2]
  const picks=level>=40?[main,0,3,9,5,level>=44?20:4,19,11,12]:level>=12?[main,0,3,5,9,level>=20?15:7,4,12,1,2]:[main,level<10?level+3:0,0,3,5,level>=6?9:1,6,4,1,2]
  const roster=[...new Set([...picks,...types.keys()])].filter(t=>t<available()).slice(0,teamSize())
  if(!hasRank(roster)){
    const t=types.findIndex((_,i)=>i<available()&&petRank(i)>=requiredRank())
    if(t>=0)roster[roster.findLastIndex(i=>i!==0&&i!==3&&!huntsCrows(i))]=t
  }
  return roster
}
// The tutorial walker and iron guards also appear outside the mission pool.
const missionEnemies=()=>[...new Set([0,...missions[level][3],...(level>=12&&level%4===2?[twinKind()]:[]),1,IRON,METEOR,...(crowCount()?[CROW]:[]),...(difficulty()===modes[2]?[CLOCK]:[])])]
const canResume=()=>profile.checkpoint?.level===level&&canDeploy(profile.checkpoint.team)
function pick(n){
  const locked=n>unlocked()
  level=n
  const [name,intro,t,,focus]=missions[n]
  const last=profile.teams[n]
  team=recommend()
  if(validTeam(profile.lastTeam,available()))team=profile.lastTeam.slice()
  else if(validTeam(last,available())){
    team=[...new Set([...last,...team])].slice(0,teamSize())
  }
  showBalance()
  document.querySelectorAll('.stage').forEach(el=>{const i=+el.dataset.level;el.className='stage '+(n===i?'pick ': '')+(i>unlocked()?'lock':profile.stars[i]?'done':'')})
  $('#zone').innerHTML=zones[Math.floor(n/4)]+' · 第 '+(n+1)+' 关<span>开局 '+startingMoney(n)+' 饼干</span><span>★ '+profile.stars.reduce((a,b)=>a+b,0)+' / '+missions.length*3+'</span>'
  const [icon,feature]=features[fieldType(n)]
  $('#mission').innerHTML=name+'<span id="fieldInfo">'+imageTag(icon)+feature+'</span>'
  $('#intro').textContent=intro
  const special=n%4===1?'星泉试炼 · 金星格召唤直接升二星。':n%4===2?'双生卫队 · 第三波上下路守卫同在时减伤 32%。':''
  $('#rule').textContent=requiredRank()?'困难试炼 · 至少携带一只'+tierName[requiredRank()]+'或更高阶宠物，部署后可击碎首领星蚀盾。':n<12?'':special||features[fieldType(n)][2]
  difficultyMenu($('#mapDiff'))
  $('#spot').innerHTML=imageTag(avatar(t))+'<span><b>'+(t>=available()?'通关解锁 · ':'')+types[t][0]+' · '+types[t][1]+'</b>'+notes[t]+'</span>'
  function scout(k){$('#trait').textContent=foes[k][0]+' · '+foes[k][1]}
  $('#foes').replaceChildren(...missionEnemies().map(k=>{
    const b=document.createElement('button');b.innerHTML=imageTag(enemyArt(k));b.onclick=()=>scout(k);b.title=foes[k][0];return b
  }))
  if(crowCount()){
    $('#trait').textContent='末波毒鸦 × '+crowCount()+' · 雷、火、冰、风均可对空。请从'+hunterNames()+'中至少选一只。'
  }else scout(n===0?IRON:focus)
  $('#lineup').innerHTML=team.map(i=>'<button title="'+notes[i]+'" style="background:'+types[i][3]+'">'+imageTag(avatar(i))+'</button>').join('')
  $('#enter').disabled=locked
  $('#enter').textContent=locked?'通关第 '+n+' 关解锁':canResume()?'继续战斗':profile.checkpoint?.level===n?'重新选队':'选择阵容'
  $('#fresh').hidden=!canResume()
}
function home(n=level){
  mine=null;setFoxArt();refreshMineEntry();showStones()
  mode='map';paused=true;hover=null
  $('#panel').hidden=$('#overlay').hidden=$('#tip').hidden=true
  $('#map').hidden=false
  const starts=[0,12,24,36,40,missions.length],page=starts.findLastIndex(i=>i<=n)
  $('#scene').style.backgroundImage='url('+art[['overworld','tides','skies','mistisle','eclipseMap'][page]]+')'
  $('#chapter').replaceChildren(...['九灵远征','潮海奇航','天穹之约','雾樱岛','星潮远征'].map((title,j)=>{
    const b=document.createElement('button')
    b.textContent=title;b.className=j===page?'current':''
    b.onclick=()=>home(Math.max(starts[j],Math.min(starts[j+1]-1,unlocked())))
    return b
  }))
  const path=[coords,[[166,584],[224,508],[298,469],[374,456],[414,389],[311,362],[255,298],[359,242],[493,353],[606,323],[680,265],[748,142]],
    [[80,602],[159,544],[248,521],[348,536],[432,493],[393,395],[456,340],[541,308],[583,245],[675,264],[763,231],[761,133]],
    [[213,595],[505,405],[613,297],[674,135]],
    [[209,625],[461,607],[602,561],[715,522],[747,427],[557,380],[290,303],[467,253],[616,190],[741,95]]][page]
  $('#route').replaceChildren(...path.map(([x,y],j)=>{
    const i=starts[page]+j
    const b=document.createElement('button')
    b.className='stage';b.dataset.level=i;b.style.left=x/8.7+'%'
    b.style.top=y/7.68+'%';b.title=missions[i][0];b.innerHTML=(i+1)+(profile.stars[i]?'<small>'+'★'.repeat(profile.stars[i])+'</small>':'')
    b.onclick=()=>pick(i);return b
  }))
  pick(n);save()
}
function panel(html){
  $('#paper').innerHTML=html;$('#panel').hidden=false
}
function closePanel(){$('#panel').hidden=true}
function stats(hp,damage){
  return '<div class="statsPair"><strong>血量 '+hp+'</strong><em>伤害 '+damage+'</em></div>'
}
function guide(enemy,back=closePanel,roster=team,extra=level>=12,tide=enemy&&level>=40){
  const [name,,,,boss]=missions[level],list=missionEnemies()
  const intro=enemy?'伤害按标准难度显示 · '+difficulty().name+'模式第 90 秒起每 '+difficulty().period+' 秒空降'+(difficulty()===modes[0]?' 1 只':difficulty()===modes[1]?' 2 至 3 只':' 5 只，每路 1 只')+'，击败首领后停止。':'一星血量和普攻伤害含升阶、皮肤及灵石增幅。悬停查看灵印效果。<br><span class="sigilHelp">击退敌人或手动拾取饼干充能。充满后按 Q 或点灵印，再点场上的宠物。释放后冷却 1 秒。</span>'
  panel('<div class="bookTabs"><button id="petsTab">宠物图鉴</button><button id="foesTab">僵尸图鉴</button></div><p>'+intro+'</p><div id="sheet"></div><button class="brown" id="moreBook">'+(extra?'查看九灵远征':enemy?'新大陆与毒鸦':'查看新大陆')+'</button> <button id="cancel" class="action">返回</button>')
  if(enemy){
    $('#moreBook').insertAdjacentHTML('afterend',' <button class="brown" id="isleBook">东瀛岛图鉴</button> <button class="brown" id="tideBook">星潮图鉴</button>')
    $('#tideBook').onclick=()=>guide(true,back,roster,true,true)
    $('#isleBook').onclick=()=>islandBook(()=>guide(true,back,roster,extra))
  }
  $('#moreBook').onclick=()=>guide(enemy,back,roster,!extra,false)
  $('#petsTab').setAttribute('aria-pressed',!enemy)
  $('#foesTab').setAttribute('aria-pressed',enemy)
  $('#petsTab').onclick=()=>guide(false,back,roster,extra)
  $('#foesTab').onclick=()=>guide(true,back,roster,extra)
  $('#cancel').onclick=back
  if(!enemy){
    $('#sheet').innerHTML=types.map(([name,role,price,,hp],t)=>{
      if((t>=13)!==extra)return ''
      const locked=t>=available()
      return '<div class="unit '+(locked?'locked':roster.includes(t)?'in':'')+'" tabindex="0" title="灵印效果 · '+ultimates[t].join(' · ')+'">'+
        imageTag(avatar(t))+'<b>'+name+skinButton(t)+'<small>'+role+'<br>'+(locked?'通关第 '+unlockAt[t]+' 关':price+' 饼干')+'</small></b>'+
        stats(Math.round(petHP(t)),Math.round(petAttack(t)))+'<span class="sigilName">灵印 · '+ultimates[t][0]+'</span><span class="basicNote">'+notes[t]+'</span><span class="sigilNote">灵印效果：'+ultimates[t][1]+'</span></div>'
    }).join('')
    if(extra)$('#paper .bookTabs').insertAdjacentHTML('beforeend',skinButton(4,'炎狐换肤'))
    $('#paper .changeSkin').onclick=()=>foxCloset(()=>guide(false,back,roster,extra),'图鉴')
    return
  }
  const final=11
  $('#sheet').innerHTML=foes.map(([title,note],k)=>{
    if(tide?k<26:k>=PIRATE||(k>=12)!==extra)return ''
    const king=k===8||k===17||k===20||k>=29,here=list.includes(k)
    const {hp,armor}=king?enemyStats(k,k===20?39:k===17?35:final,4,true):enemyStats(k,0,1,false)
    const bite=k===7?biteDamage(k,false,false)+' / '+biteDamage(k,false,true):biteDamage(k,king,false)
    return '<div class="unit foe '+(here?'present':'')+'">'+imageTag(enemyArt(k))+
      '<b>'+title+'<small>护甲 '+armor+'<br>'+(king?'大陆首领':k===CROW?(here?'末波 × '+crowCount():'部分关卡末波'):k===CLOCK?'困难专属':k===METEOR?'每 '+difficulty().period+' 秒':here?'本关出没':'第 '+(1+missions.findIndex(m=>m[3].includes(k)))+' 关现身')+'</small></b>'+
      stats(hp,bite)+'<span>'+note+'</span></div>'
  }).join('')
  const {hp,armor}=enemyStats(boss,level,4,true)
  $('#sheet').insertAdjacentHTML('beforeend','<div id="chief">'+imageTag(enemyArt(boss))+
    '<div><small>第 '+(level+1)+' 关 · '+name+' · 末波首领</small>'+foes[boss][0]+'</div>'+
    '<b>血量 '+hp+'</b><b>护甲 '+armor+'</b><b>伤害 '+biteDamage(boss,true)+'</b></div>')
}
$('#petBook').onclick=()=>guide(false)
$('#enemyBook').onclick=()=>guide(true)
function edit(mining=false){
  const island=mining==='island'
  mining=island||mining===true
  if(!mining&&level>unlocked())return tip('先完成上一关')
  let draft=validTeam(team,available())?team.slice():recommend()
  let slot=-1,candidate=-1,edited=false
  const count=available(),name=missions[level][0]
  const warning=!mining&&crowCount()?'<div id="crowBrief">'+imageTag('foe21')+
    '<strong>末波毒鸦 × '+crowCount()+'</strong><div>首领现身 4 秒后裂缝开启。毒鸦飞出后无敌 0.5 秒，分路啄击前排。中毒 5 秒，每秒扣 5 血，攻速降低 10%。'+
    '<br><b>雷、火、冰、风至少带一只</b>　'+hunterNames()+'　·　巨爪也可对空。</div></div>':''
  function show(){
    panel('<div id="prep"><header><h2>'+(island?'东瀛岛 · 无尽防线':mining?'金矿副本 · 无尽守卫':'第 '+(level+1)+' 关 · '+name)+'</h2><b>'+(island?'强袭 · 150 饼干':mining?'标准 · 150 饼干':difficulty().name+' · 开局 '+startingMoney(level)+' 饼干'+(requiredRank()?' · 需'+tierName[requiredRank()]+'伙伴':''))+'</b>'+
      '<button class="brown" id="viewPets">宠物图鉴</button><button class="brown" id="viewFoes">僵尸图鉴</button></header>'+warning+
      '<div id="formation"><section><h3>我的宠物 <small>已解锁 '+count+' / '+types.length+'</small><small class="dragHint">双击上阵 · 拖到右侧指定位置</small></h3><div id="pool"></div>'+
      '<div id="scouts">本关敌人 '+(island?islandKinds:mining?[0,1,2,3,5,6,7,8,IRON,12,14,16]:missionEnemies()).map(k=>'<img alt="'+foes[k][0]+'" title="'+foes[k][0]+'" src="'+art[enemyArt(k)]+'">').join('')+'</div></section>'+
      '<section><h3>出战阵容 <small id="teamCount"></small><button id="auto" class="brown">推荐阵容</button></h3><div id="squad"></div></section></div>'+
      '<div id="prepBottom"><button class="brown" id="cancel">取消</button><div id="instructions" role="status"></div><button class="action" id="learnRank" hidden></button><button class="action" id="ok">确认出战</button></div></div>')
    $('#viewPets').onclick=()=>guide(false,show,draft)
    $('#viewFoes').hidden=mining&&!island
    $('#viewFoes').onclick=()=>island?islandBook(show):guide(true,show,draft)
    $('#cancel').onclick=closePanel
    $('#auto').onclick=()=>{edited=true;draft=recommend();slot=candidate=-1;paint()}
    $('#ok').onclick=()=>{
      if(!draft.length)return
      if(mining)return startMine(draft,edited,island)
      if(!canDeploy(draft))return
      if(!profile.checkpoint)return launch()
      panel('<h2>重新开战？</h2><p>将清除第 '+(profile.checkpoint.level+1)+' 关的战斗进度，保留通关星级和已解锁宠物。</p><button id="no" class="brown">返回选队</button> <button id="yes" class="action">确认出战</button>')
      $('#no').onclick=show
      $('#yes').onclick=launch
    }
    const pool=$('#pool')
    pool.style.setProperty('--cols',count<=6?2:count<=9?3:count<=16?4:count<=20?5:6)
    pool.classList.toggle('compact',count>9)
    types.slice(0,count).forEach(([name,role,price,,hp],t)=>{
      const b=document.createElement('button')
      b.title=tierName[petRank(t)]+' · '+notes[t]
      if(!mining&&crowCount()&&huntsCrows(t))b.classList.add('antiAir')
      b.innerHTML=imageTag(avatar(t))+'<div><b>'+name+'</b><small>'+role+'</small><small>'+price+' 饼干</small></div>'+stats(Math.round(petHP(t)),Math.round(petAttack(t)))+'<i></i>'
      b.dataset.pet=t
      b.onclick=e=>{
        if(slot>=0)return assign(slot,t)
        if(e.detail===2){
          if(draft.includes(t)){
            candidate=-1;paint()
            $('#instructions').textContent=name+'已在第 '+(draft.indexOf(t)+1)+' 位，拖到右侧其他位置可换序。'
            return
          }
          if(draft.length<teamSize())return assign(draft.length,t)
          candidate=t;paint()
          $('#instructions').textContent='阵容已满，点右侧要替换的宠物，或先双击下阵。'
          return
        }
        candidate=candidate===t?-1:t
        paint()
      }
      pool.append(b)
    })
    for(let i=0;i<teamSize();i++){
      const b=document.createElement('button')
      let before
      b.onclick=e=>{
        if(e.detail===2&&before?.[i]!==undefined){
          draft=before
          return remove(i)
        }
        before=draft.slice()
        if(candidate>=0)return assign(i,candidate)
        if(slot>=0&&slot!==i&&draft[slot]!==undefined)return assign(i,draft[slot])
        if(slot>=0&&draft[slot]===undefined&&draft[i]!==undefined)return assign(slot,draft[i])
        slot=slot===i?-1:i
        paint()
      }
      const row=document.createElement('div')
      b.className='slotPet'
      b.dataset.slot=i
      row.append(b)
      $('#squad').append(row)
    }
    const formation=$('#formation')
    let drag,ghost,target,skipClick=false
    formation.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      skipClick=false
      const b=e.target.closest('#pool button,.slotPet:not(.empty)')
      if(!b)return
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,b,t:b.dataset.pet===undefined?draft[b.dataset.slot]:+b.dataset.pet}
      b.setPointerCapture(e.pointerId)
    }
    formation.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return
      if(!ghost){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
        ghost=drag.b.querySelector('img').cloneNode()
        ghost.id='dragPet'
        document.body.append(ghost)
        skipClick=true
        drag.hint=$('#instructions').textContent
      }
      ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'
      const over=document.elementFromPoint(e.clientX,e.clientY)
      const next=over?.closest('.slotPet')||(drag.b.dataset.slot!==undefined?over?.closest('#pool'):null)
      if(next===target)return
      target?.classList.remove('dropHere')
      target=next
      target?.classList.add('dropHere')
      const pet=types[drag.t][0],other=draft[target?.dataset.slot]
      $('#instructions').textContent=!target||drag.t===other?'松开取消拖动':
        target===pool?'松开让'+pet+'下阵':other===undefined?'松开将'+pet+'放到队尾':
        '松开让'+pet+(draft.includes(drag.t)?'与'+types[other][0]+'换位':'替换'+types[other][0])
    }
    formation.onpointerup=formation.onlostpointercapture=formation.onpointercancel=e=>{
      if(e.pointerId!==drag?.id)return
      if(e.type==='pointerup'&&ghost)formation.onpointermove(e)
      const {b,t}=drag,drop=e.type==='pointerup'&&target
      if(ghost)$('#instructions').textContent=drag.hint
      ghost?.remove();target?.classList.remove('dropHere')
      drag=ghost=target=null
      if(!drop||drop===b)return
      if(drop===pool)return remove(+b.dataset.slot)
      assign(+drop.dataset.slot,t)
    }
    formation.addEventListener('click',e=>{
      if(skipClick&&e.detail){e.stopPropagation();skipClick=false}
    },true)
    paint()
  }
  function remove(i){
    draft.splice(i,1)
    edited=true;slot=candidate=-1
    paint()
  }
  function assign(i,t){
    const old=draft.indexOf(t)
    if(i>=draft.length){
      if(old>=0)draft.splice(old,1)
      draft.push(t)
    }else{
      if(old>=0)draft[old]=draft[i]
      draft[i]=t
    }
    edited=true
    slot=candidate=-1
    paint()
  }
  function paint(){
    const pool=$('#pool').children,squad=$('#squad').children
    for(let t=0;t<count;t++){
      const n=draft.indexOf(t)
      pool[t].classList.toggle('assigned',n>=0)
      pool[t].setAttribute('aria-pressed',candidate===t)
      pool[t].querySelector('i').textContent=n<0?'':n+1
    }
    $('#teamCount').textContent=draft.length+' / '+teamSize()
    for(let i=0;i<squad.length;i++){
      const t=draft[i],row=squad[i],button=row.firstElementChild
      row.querySelector('.changeSkin')?.remove()
      button.setAttribute('aria-pressed',i===slot)
      button.classList.toggle('empty',t===undefined)
      if(t===undefined){
        button.title='点击空位，再从左侧选择宠物'
        button.innerHTML='<i>'+(i+1)+'</i><span>＋　添加宠物（可选）</span>'
        continue
      }
      const [name,role,price]=types[t]
      button.title='双击下阵'+name+'，单击后选择另一只宠物换位'
      button.innerHTML='<i>'+(i+1)+'</i>'+imageTag(avatar(t))+'<div>'+name+'<small>'+(petRank(t)?tierName[petRank(t)]+' · ':'')+(t===4&&profile.sunFox?'天照神焰':role)+'</small></div><b>'+price+' 饼干</b>'
      const skin=skinButton(t)
      if(skin){
        row.insertAdjacentHTML('beforeend',skin)
        row.lastElementChild.onclick=()=>foxCloset(show,'阵容')
      }
    }
    const blocked=!draft.length||(!mining&&!canDeploy(draft))
    $('#ok').disabled=blocked
    const learn=$('#learnRank'),missing=draft.length>0&&!mining&&!hasRank(draft)
    $('#ok').hidden=missing
    learn.hidden=!missing
    if(missing){
      const t=lessonPet(draft),ready=petRank(t)>=requiredRank()
      const inBag=growth().herbs[affinity[t]*3+petRank(t)]>0
      const name=types[t][0],goal=tierName[requiredRank()]
      learn.textContent=ready?'选择'+name:inBag?'去背包升阶':'去商店学升阶'
      const hint=ready?name+'已达到'+tierName[petRank(t)]+'，换入队伍即可满足升阶要求。':
        '需要一只'+goal+'伙伴。'+(inBag?'背包已有灵草，可直接强化':'在商店买灵草，再到背包永久强化')+name+'。'
      learn.onclick=()=>{
        slot=candidate=-1
        if(ready){candidate=t;paint();return}
        rankLesson(t,upgraded=>{
          if(upgraded!==undefined&&!draft.includes(upgraded))candidate=upgraded
          show()
        })
      }
      if(slot<0&&candidate<0){
        $('#instructions').textContent=hint
        highlightStep(learn)
        return
      }
      learn.classList.remove('lessonGlow')
    }
    $('#ok').textContent=!draft.length?'请先上阵宠物':island?'登岛出战':mining?'消耗 1 票出战':blocked?'缺少对空宠物':'确认出战'
    const hint=island?'每三层迎战首领':mining?'每五层迎战守卫':requiredRank()?'部署'+tierName[requiredRank()]+'或更高阶伙伴可破盾':crowCount()?'已准备迎击毒鸦':'确认出战后记住阵容'
    $('#instructions').textContent=slot>=0?(draft[slot]===undefined?'点击左侧宠物上阵，空位会自动排到最后':'点另一只宠物交换顺序，或双击下阵'):
      candidate>=0?'已选'+types[candidate][0]+'，点击右侧位置'+(draft.includes(candidate)?'换序':draft.length<teamSize()?'上阵或替换':'替换队员'):
      !draft.length?'至少上阵一只宠物。双击左侧宠物，或拖到右侧空位。':
      blocked?'请从'+hunterNames()+'中至少选一只上阵':hint+' · 点两只或拖动换位，双击右侧宠物或拖回左侧下阵。'
  }
  function launch(){
    if(!canDeploy(draft))return
    if(edited)profile.lastTeam=draft.slice()
    profile.teams[level]=draft
    profile.checkpoint=null
    pick(level);save();init()
  }
  show()
}
$('#lineup').onclick=edit
$('#export').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(profile)],{type:'application/json'}))
  a.download='九灵远征存档.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('#import').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  try{
    if(f.size>1000000)throw Error()
    const data=JSON.parse(await f.text())
    if(!validFile(data))throw Error()
    panel('<h2>载入存档？</h2><p>已通关 '+data.stars.filter(Boolean).length+' 关。载入会替换当前进度。</p><button id="no" class="brown">取消</button> <button id="yes" class="action">确认载入</button>')
    $('#no').onclick=()=>$('#panel').hidden=true
    $('#yes').onclick=()=>{profile=migrate(data);home(profile.checkpoint?.level??unlocked())}
  }catch{tip('存档格式不正确，未替换当前进度')}
}
