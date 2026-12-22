const types=[
  ['橘猫','毛球连射',50,'#ffa531',105],
  ['白兔','萝卜溅射',100,'#66e6c9',90],
  ['柯基','冲撞击退',50,'#7cbffc',950],
  ['仓鼠','生产饼干',50,'#dda0fa',75],
  ['炎狐','火 · 灼烧',100,'#ff8b50',145],
  ['冰团','水 · 凝冰',100,'#73dcff',140],
  ['金熊','金 · 反震',100,'#ffd546',1200],
  ['芽鹿','木 · 棘林',125,'#91dc53',145],
  ['岩龟','土 · 震地',125,'#eca25c',800],
  ['闪尾','雷 · 连锁',150,'#bf9bfc',110],
  ['岚羽','风 · 龙卷',125,'#60e6c6',135],
  ['夜瞳','暗 · 蚀魂',150,'#be8bea',132],
  ['曦羊','光 · 治愈',125,'#ffec9d',168]
]
const attackDamage=[32,84,28,0,54,48,64,51,56,57,55,58,52]
const notes=[
'快速发射毛线球，适合守住长直道。',
'萝卜爆炸，外围溅射造成 44 伤害。',
'扑击前方近敌并撞退，守在前排。',
'一至三星每 8 / 7 / 6 秒产一份饼干。',
'灼烧 5 秒，每半秒 14 点，同格传火。',
'水弹留下一片减速水洼，35% 概率将目标原地冰封 2 秒。',
'近战重拳。受击时反震周围敌人，造成 95 伤害。',
'35% 概率唤出三路地刺，额外造成 83 伤害并缠绕。',
'地震额外造成 34 伤害，震晕近敌并为队友加盾。',
'连锁伤害 36，潮湿时增至 60 并附带麻痹。',
'每第三击卷起龙卷风，额外造成 38 伤害并击退。',
'暗印使目标多受 30% 伤害，倒下时爆炸造成 92 伤害。',
'圣光穿透伤害 39，并为附近队友恢复 26 生命。'
]
const foes=[
['紫发游尸','成群压进，用白兔的爆炸萝卜清场。'],
['重甲队员','蓝色护甲能抵抗击退。破甲后会短暂眩晕。'],
['卷发婆婆','会突然加速。用水洼和前排拦住她。'],
['雨衣怪','湿滑雨衣让灼烧失效，带有额外护甲。'],
['甜点大厨','每隔 7 秒治疗周围亡灵，优先集火。'],
['招魂师','每隔 9 秒召来游尸。利用大范围攻击清场。'],
['赤翼魔','会越过遇到的第一只宠物。给后排留一道防线。'],
['晶角巨魔','半血后狂暴，移动更快、伤害更高。'],
['恶魔王·烬冕','召唤魔军，并标记宠物降下陨火。首领抵抗控制，不会被赛车秒杀。'],
['铁甲行尸','铁甲值为本体生命的 10 倍。破甲后仍缓慢推进，提前集火。'],
['陨星重尸','第 90 秒起空降第 5 至 8 列，落地对周围九格造成 50 伤害。'],
['偷秒钟尸','每 8 秒让同路攻宠停手 1.5 秒。冰冻打断读秒。']
]
const IRON=9,METEOR=10,CLOCK=11,CROW=21
const enemyFrame=(z,n)=>z.kind>=12?'foe'+z.kind:'s'+(z.kind===IRON&&!z.armor?16:z.kind>=METEOR?z.kind+7:z.kind+6)+'_'+n
const missions=[
['花园警报','仓鼠带来 50 饼干。先在中路放一只橘猫，再靠仓鼠攒饼干，逐路布防。',4,[0,2],0],
['雨中的脚印','雨衣怪不怕火。用橘猫守住水渠，让炎狐对付卷发婆婆。',5,[0,2,3],2],
['金铃街口','重甲队伍撞开街门。让冰团减速，趁机集火破甲。',6,[0,1,2],1],
['古树的根须','失控的甜点大厨正在喂养尸群。金熊的反震能挡住整群敌人。',7,[0,1,2,4],4],
['冰湖裂痕','循着灵印踏上冰湖。让芽鹿召唤地刺，缠住迎面而来的重甲队。',8,[1,2,3,4],3],
['风暴前夜','招魂师藏在暴雪中唤醒亡灵。让岩龟为前排套上岩盾。',9,[0,3,4,5],5],
['失重栈桥','赤翼魔越过前排直扑后方。冰团铺水，闪尾落雷，拦住赤翼魔。',10,[1,2,5,6],6],
['月蚀之门','晶角巨魔守住冰宫大门。用岚羽的龙卷风把狂暴的巨魔推回去。',11,[1,4,5,7],7],
['熔岩边境','用夜瞳的暗印击溃魔军，救出曦羊，集齐九灵。',12,[1,2,6,7],6],
['不熄的宴会','恶魔偷走了大厨的配方。优先处理治疗者，别让巨魔恢复生命。',7,[1,4,5,6,7],4],
['黑曜王庭','最后一批亡灵从王庭涌出。连续击退 10 个敌人，让全队进入狂热。',9,[2,3,5,6,7],7],
['烬冕决战','恶魔王亲临战场。守过四波进攻，击败烬冕，九枚灵印就能永久封住裂缝。',12,[1,4,5,6,7,8],8]
]
const coords=[[188,644],[344,586],[469,545],[595,531],[606,436],[541,376],[630,312],[547,248],[544,191],[635,207],[708,168],[747,87]]
const zones=['铃兰镇','霜镜冰湖','烬火王城']
const avatar=t=>t===4&&profile.sunFox?'sun0':t>=13?'ally'+t:t<4?'p'+t:'s'+(t-4)+'_0'
const enemyArt=k=>k<3?'act'+(4+k)+'0':enemyFrame({kind:k,armor:1},0)
const imageTag=key=>'<img alt="" src="'+art[key]+'">'
const startingMoney=n=>Math.min(100,50+25*n)
const pace=.56
const autoPickupSeconds=2.3
const modes=[
  {name:'轻松',speed:.83*pace,power:1.35,bite:.72,density:1.2,period:45},
  {name:'标准',speed:pace,power:1,bite:1,density:1.35,period:36},
  {name:'困难',speed:1.12*pace,power:.83,bite:1.2,density:1.55,period:24}
]
const difficulty=()=>mine?modes[1]:modes[profile.difficulty]??modes[1]
function difficultyMenu(el){
  el.hidden=false
  el.replaceChildren('难度',...modes.map((m,i)=>{
    const b=document.createElement('button')
    b.textContent=m.name;b.setAttribute('aria-pressed',m===difficulty())
    b.title='尸潮规模 '+Math.round(m.density*100)+'% · 敌人移速 '+Math.round(m.speed*100)+'% · 敌人伤害 '+Math.round(m.bite*100)+'% · 我方伤害 '+Math.round(m.power*100)+'%'
    b.onclick=()=>{
      if(mode==='battle'&&i===2&&!hasRank(team,rankGate()))return tip('困难模式需要'+tierName[rankGate()]+'宠物，请返回地图升阶或更换队伍')
      profile.difficulty=i;save();difficultyMenu(el)
      if(mode==='battle'){
        raid.targets=[]
        if(raid.last&&nextLanding()<elapsed+3)raid.last=elapsed+3-m.period
        buildWaves();sync();checkpoint()
      }
      else pick(level)
      ping(460+i*100)
    }
    return b
  }))
}
const features=[
  ['satchel','庭院补给','点补给袋获得 50 饼干，错过就会消失。'],
  ['spore','孢子陷阱','点紫菇释放孢子，困住该路敌人并使其易伤。'],
  ['glacier','冰晶共鸣','点冰晶冻结整路。趁敌人聚在一起时用溅射攻击。'],
  ['gate','裂隙入侵','点传送门将敌人震退。若未及时封印，会有赤翼魔闯入。']
]
extendWorld()
foes.push(['裂隙毒鸦','出裂缝无敌 0.5 秒。雷、火、冰、风和巨爪可命中。啄击中毒 5 秒，每秒扣 5 血，攻速降低 10%。'])
const fieldType=n=>n<2?0:n<4?1:n<8?2:n<12?3:1+Math.floor(n/4)
const sigilButton=$('#sigil'),sigilFill=$('#sigil i'),sigilText=$('#sigil b')
const forecast=$('#incoming'),foeImage=$('#incoming img'),foeLabel=$('#incoming span'),countdown=$('#countdown')
const bossGauge=$('#bossGauge'),bossText=$('#bossGauge b'),bossHP=$('#bossGauge i'),bossIcon=$('#bossGauge img')
let calm=matchMedia('(prefers-reduced-motion: reduce)').matches
$('#help').onclick=()=>{
  const info=[['sigil','灵印 · 宠物专属技能',sigilButton.title],...(level>=40?[features[fieldType(level)],...tideUltimates.map(([name,desc],i)=>[avatar(i+19),types[i+19][0]+' · '+name,desc])]:features.slice(0,4))]
  panel('<h2>作战手册</h2><p>星币可在地图商店扩充出战席位。按数字键 1 至 8 或点击卡牌，再点空格部署。重复放在同一格可升星，最高三星。</p>'+info.map(([key,title,body])=>'<div class="legend">'+imageTag(key)+'<span><strong>'+title+'</strong><br>'+body+'</span></div>').join('')+'<p>数字 1 至 8 选宠物　Q 灵印　空格 巨爪　P 暂停　Esc 取消</p><button id="closeHelp" class="action">明白了</button>')
  $('#closeHelp').onclick=()=>$('#panel').hidden=true
}
