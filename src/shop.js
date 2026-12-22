// Prices and gates are sequential. A purchased seat belongs to the save, not to a stage.
const payouts=[0,30,50,70]
const seatOffers=[{after:9,cost:450},{after:19,cost:850}]
const capacity=()=>6+(profile.extraSeats??0)
const teamSize=()=>Math.min(available(),capacity())
const starCoin='<span class="starCoin" aria-hidden="true">★</span>'
function canBuySeat(i){
  const offer=seatOffers[i]
  return !!offer&&i===(profile.extraSeats??0)&&unlocked()>=offer.after&&profile.coins>=offer.cost
}
function showBalance(){
  $('#balance').textContent=(profile.coins??0)+' 星币'
  $('#market').classList.toggle('ready',canBuySeat(profile.extraSeats??0))
}
function openShop(message=''){
  const owned=profile.extraSeats??0
  const items=seatOffers.map(({after,cost},i)=>{
    const hint=i<owned?'已购入':unlocked()<after?'通关第 '+after+' 关开放':i>owned?'先购买第 7 席':
      profile.coins<cost?'还差 '+(cost-profile.coins)+' 星币':'购买'
    return '<div class="seatOffer '+(i<owned?'owned':'')+'"><span class="seatNumber">'+(7+i)+'</span>'+
      '<div>第 '+(7+i)+' 席<small>'+starCoin+cost+' 星币</small></div>'+
      '<button class="brown" '+(canBuySeat(i)?'':'disabled')+'>'+hint+'</button></div>'
  }).join('')
  panel('<div id="shopWindow">'+imageTag('merchant')+'<section><header><h2>仓鼠商店</h2><span>'+starCoin+profile.coins+' 星币</span></header>'+
    '<div class="shopRule">出战上限 '+capacity()+' / 8 只　·　永久扩充，全地图通用</div>'+items+
    '<div id="shopNote" role="status">'+(message||'每次通关都能赚取星币，重玩也有奖励。')+'</div>'+
    '<div class="rates">'+[1,2,3].map(n=>'<span><b>'+'★'.repeat(n)+'</b> '+payouts[n]+' 星币</span>').join('')+'</div>'+
    '<div class="storeNav"><button class="brown" id="shopBack">返回地图</button><button class="action" id="herbs">九系灵草</button></div></section></div>')
  $('#shopBack').onclick=closePanel
  $('#herbs').onclick=()=>herbPanel()
  document.querySelectorAll('.seatOffer button').forEach((btn,i)=>btn.onclick=()=>{
    if(!canBuySeat(i))return
    const {cost}=seatOffers[i]
    panel('<h2>购买第 '+(7+i)+' 个出战席位？</h2><p>花费 '+cost+' 星币，购买后剩余 '+(profile.coins-cost)+' 星币。<br>从下次选队开始生效，已保存的战斗阵容不变。</p>'+
      '<button id="no" class="brown">取消</button> <button id="yes" class="action">确认购买</button>')
    $('#no').onclick=()=>openShop()
    $('#yes').onclick=()=>{
      if(!canBuySeat(i))return
      profile.coins-=cost
      profile.extraSeats=i+1
      save();pick(level);ping(523,.42,1046)
      openShop('第 '+capacity()+' 席已解锁！下次出战可携带 '+capacity()+' 只宠物。')
    }
  })
}
$('#market').onclick=()=>openShop()
