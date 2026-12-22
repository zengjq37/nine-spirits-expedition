const stonePrices=[4,8,14,22,32]
const natural=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const stones=()=>profile.stones??={balance:0,best:0,levels:types.map(()=>0)}
const stoneLevel=t=>profile.stones?.levels[t]??0
function validStones(data){
  const s=data.stones,f=data.fortune
  if(s!==undefined&&(!s||!natural(s.balance)||!natural(s.best)||(s.converted!=null&&!natural(s.converted))||!Array.isArray(s.levels)||
    ![19,types.length].includes(s.levels.length)||!s.levels.every(n=>natural(n,stonePrices.length))))return false
  return f===undefined||!!(f&&natural(f.points)&&natural(f.dust)&&Array.isArray(f.faces)&&
    f.faces.length===6&&f.faces.every(n=>natural(n,4))&&natural(f.points+f.dust+f.faces.reduce((a,v)=>a+v*2,0)))
}
function migrateStones(data){
  const f=data.fortune
  if(f&&!data.stones){
    const balance=f.points+f.dust+f.faces.reduce((a,v)=>a+v*2,0)
    data.stones={balance,best:0,levels:types.map(()=>0),converted:balance}
  }
  delete data.fortune
  for(const c of [data.checkpoint,data.mineRun])if(c?.quest){
    const q=c.quest
    if(f&&natural(q.drops,4)&&natural(q.bounty,1)&&natural(c.mine?.paid??0,q.drops)){
      const extra=q.drops+q.bounty-(c.mine?.paid??0)
      data.stones.balance+=extra
      data.stones.converted=data.stones.balance
    }
    delete c.quest
    if(c.mine)delete c.mine.paid
  }
}
function showStones(){
  $('#stoneBtn small').textContent=stones().balance+' 灵石'
  $('#islandBtn small').textContent=profile.islandRun?'继续第 '+profile.islandRun.mine.floor+' 层':'常驻 · 无尽'
}
function stoneHall(t=0,raised=false){
  const s=stones(),n=stoneLevel(t),price=stonePrices[n],r=petRank(t)
  const items=types.slice(0,available()).map(([name],i)=>
    '<button aria-pressed="'+(t===i)+'" style="--aura:'+gleam[affinity[i]]+'">'+imageTag(avatar(i))+'<span>'+name+'</span><small>增幅 '+stoneLevel(i)+' / 5</small></button>').join('')
  const detail=price?'<div class="after">下一级　'+growthStats(t,r,n+1)+'</div>'+
    '<button class="action" id="infuseStone" '+(s.balance<price?'disabled':'')+'>'+ (s.balance<price?'需要 '+price+' 灵石 · 还差 '+(price-s.balance):'消耗 '+price+' 灵石增幅')+'</button>':'<strong>已达最高增幅</strong>'
  panel('<div id="nursery" class="stones" style="--aura:'+gleam[affinity[t]]+'"><header><h2>灵石增幅</h2><span>持有 '+s.balance+' 灵石</span>'+
    '<button class="brown" id="goIsland">去东瀛岛赚灵石</button><button class="brown" id="stoneBack">返回地图</button></header>'+
    '<main><div id="specimens" class="petList">'+items+'</div><section><h2>'+types[t][0]+' · '+n+' / 5</h2>'+
    '<div class="stoneHero">'+imageTag(avatar(t))+'</div><p>每级生命 +4%　'+(t===3?'每份饼干 +1':'普攻 +3%')+'</p>'+
    '<b>当前　'+growthStats(t,r)+'</b>'+detail+'</section></main><small role="status">'+
    (raised?'增幅成功！'+types[t][0]+' 已提升至 '+n+' 级。':s.converted?'旧星骰已折算 '+s.converted+' 灵石。每点、每砂各 1 颗，每个骰面按品质折算 2、4、6、8 颗。':'选择左侧宠物，确认数值后增幅。永久生效，可与灵草升阶、战斗升星叠加。')+'</small></div>')
  $('#stoneBack').onclick=closePanel
  $('#goIsland').onclick=islandMenu
  Array.from($('#specimens').children).forEach((b,i)=>b.onclick=()=>stoneHall(i))
  if(price)$('#infuseStone').onclick=()=>{
    if(s.balance<price||stoneLevel(t)!==n)return
    s.balance-=price;s.levels[t]++
    delete s.converted
    save();showStones();stoneHall(t,true)
    ping(530,.4,1060);ping(800,.6,1440)
    if(!calm)$('#nursery .stoneHero').animate([{transform:'scale(.65)',filter:'brightness(3)'},{transform:'scale(1.15)',offset:.6},{transform:'scale(1)'}],650)
  }
}
$('#stoneBtn').onclick=()=>stoneHall()
