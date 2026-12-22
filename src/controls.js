const columnEdges=[205,355,497,639,780,920,1061,1203,1356]
function cell(e){
  const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*1536/b.width,y=(e.clientY-b.top)*1024/b.height
  if(x<columnEdges[0]||x>1355||y<134||y>934)return null
  return {c:columnEdges.findIndex(v=>x<v)-1,r:[297,452,607,762,935].findIndex(v=>y<v)}
}

function pointer(e){
  const b=canvas.getBoundingClientRect()
  return [(e.clientX-b.left)*1536/b.width,(e.clientY-b.top)*1024/b.height]
}
function pickup(e){
  const [x,y]=pointer(e)
  return drops.find(d=>!d.fly&&Math.hypot(d.x-x,d.y-y)<49)
}
function cancelSelection(){
  swapping=false;swapFrom=null;chosen=null;charging=recall=false;hover=null;$('#tip').hidden=true;sync()
}
$('#cancelPick').onclick=cancelSelection
game.addEventListener('contextmenu',e=>{
  if(mode==='battle'&&(chosen!==null||recall||charging||swapping)){e.preventDefault();cancelSelection()}
})
document.addEventListener('keydown',e=>{
  if(mode!=='battle'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||!$('#panel').hidden||phase==='end')return
  if(e.key==='Escape'&&(chosen!==null||recall||charging||swapping)){cancelSelection();return}
  if(e.code==='KeyP'){pause();return}
  if(paused)return
  if(e.code==='Space'){e.preventDefault();$('#skill').click()}
  if(e.code==='KeyQ')sigilButton.click()
  if(/^[1-8]$/.test(e.key)&&team[e.key-1]!==undefined)cards[team[e.key-1]].click()
})
canvas.onpointermove=e=>{
  const d=pickup(e)
  const item=d||fieldHit(e)
  hover=item?null:cell(e)
  canvas.style.cursor=item?'pointer':'crosshair'
}
canvas.onpointerleave=()=>hover=null
$('#take').onclick=()=>{
  swapping=false;swapFrom=null;chosen=null;charging=false;recall=!recall;sync();ping(380)
  tip(recall?'点宠物撤回，返还一半饼干':'已取消撤回')
}
function occupied(c,r){
  return pets.some(p=>p.c===c&&p.r===r)
}
canvas.onclick=e=>{
  if(paused||phase==='end')return
  if(fieldHit(e)){triggerField();return}
  const d=pickup(e)
  if(d){collect(d);chargeEnergy(4);return}
  const h=cell(e)
  if(!h)return
  const {r,c}=h
  if(swapping)return relocate(c,r)
  if(charging){
    const p=pets.find(p=>p.r===r&&p.c===c)
    if(!p)return tip('选择一只场上的宠物')
    unleash(p);return
  }
  if(recall){
    const p=pets.find(p=>p.c===c&&p.r===r)
    if(!p)return tip('点击要撤回的宠物')
    const refund=Math.floor(types[p.t][2]/2)
    money+=refund;float(p.x,Y(r)-55,'+'+refund)
    pets.splice(pets.indexOf(p),1);recall=false;sync();ping(350,.22,610)
    $('#tip').hidden=true
    return
  }
  if(chosen===null)return
  const cost=types[chosen][2]
  const same=pets.find(p=>p.c===c&&p.r===r&&p.t===chosen)
  if(same){
    if(same.rank===3)return tip('已升至三星')
    if(money<cost)return tip('升星需要 '+cost+' 饼干')
    if(recharge[chosen]>0)return tip('宠物休息中')
    money-=cost;promote(same);same.land=.32
    if(phase==='play')recharge[chosen]=rest[chosen]
    float(same.x,Y(r)-77,'升星！');ping(550,.3,1150);cancelSelection();return
  }
  if(occupied(c,r))return tip('这里被占了，换块空地吧')
  if(recharge[chosen]>0)return tip('宠物休息中，换一只试试')
  if(money<cost)return tip('饼干不足，点击飘落的饼干补给')
  addPet(chosen,c,r)
  pets.at(-1).land=.32
  if(springCell(c,r)){
    const p=pets.at(-1)
    promote(p)
    fx('gold',p.x,Y(r)-50);float(p.x,Y(r)-98,'星泉 · 二星')
  }
  if(phase==='play')recharge[chosen]=rest[chosen]
  burst(X(c),Y(r)-20,'#fff8a6',12)
  money-=cost;cancelSelection();ping(330,.2,880)
}
function supply(x,y,target,sky=false){
  drops.push({x,y,origin:y,target,age:0,sky,fly:0})
}
function updateDrops(dt){
  for(const d of drops){
    d.age+=dt
    if(d.fly>0){
      d.x+=(58-d.x)*Math.min(1,dt/d.fly)
      d.y+=(69-d.y)*Math.min(1,dt/d.fly)
      d.fly-=dt
      if(d.fly<=0)d.gone=true
    }else{
      const f=Math.min(1,d.age/(d.sky?autoPickupSeconds:.74))
      d.y=d.origin+(d.target-d.origin)*f-(d.sky?0:90*Math.sin(Math.PI*f))+5*Math.sin(d.age*5)
      if(d.age+1e-9>=autoPickupSeconds)collect(d)
    }
  }
  compact(drops,d=>!d.gone)
}
function collect(d){
  if(d.fly||d.gone)return
  const gain=(bonuses.includes(2)?35:25)+(d.sky?0:biscuitPlus[petRank(3)]+stoneLevel(3));d.fly=.38;money+=gain;sync()
  ping(760,.22,1450);float(d.x,d.y-15,'+'+gain)
}
