// The body poses and nine articulated tails share the same feet and hip anchors in both views.
function sunFox(g,x,y,time,pose,charge,leap,hit=false){
  const wave=calm?0:Math.sin(time*3.2)
  const body=images['sun'+pose]
  if(!body.naturalWidth)return
  g.save()
  g.translate(x+16+leap*27-(pose===1?7:0),y-leap*29)
  const h=[111,90,95][pose]+wave*1.7,w=h*body.naturalWidth/body.naturalHeight
  const hip=[[-28,-33],[-35,-31],[-36,-26]][pose]
  const power=pose===2?1:pose===1?charge:0
  for(let i=0;i<9;i++){
    const spread=(i-4)/4
    const sway=calm?0:Math.sin(time*3.6+i*.65)
    const length=(78+15*(1-Math.abs(spread))+sway*4)*(1+.13*power)
    const angle=-.94+spread*(1.03+.06*power)+sway*.056-leap*.03
    const flameTail=power*9>i
    const tail=images[flameTail?'sunBlaze':'sunTail']
    g.save()
    g.translate(...hip);g.rotate(angle)
    g.scale(.45,1)
    g.drawImage(tail,-length*.35,-length,length*.81,length)
    g.restore()
  }
  g.rotate(.018*wave)
  g.drawImage(hit?hitSprite('sun'+pose,body):body,-w/2,-h,w,h)
  g.restore()
}
function solarCast(f){
  const u=1-f.life/f.total,power=Math.sin(u*Math.PI)
  const x=Math.max(310,Math.min(f.x,1130)),y=Math.max(325,Math.min(f.y,759))
  ctx.save()
  ctx.globalAlpha*=power*(calm?.35:.8)
  halo(x+75,y-80,241,'#ff9626')
  ring(x+75,y-80,152+power*35,152+power*35,'#ffe787',6)
  for(let j=0;j<18;j++){
    const a=j*Math.PI/9+(calm?0:u*.5),r=146+power*35
    glint(x+75+Math.cos(a)*r,y-80+Math.sin(a)*r,12+4*Math.sin(j),a,'#fff3aa')
  }
  sprite('sunSpirit',x+u*32,y+124,370+power*90)
  ctx.restore()
}
function sunOrb(){
  ctx.save()
  halo(0,0,47,'#ff540e')
  for(let i=0;i<3;i++){
    ctx.rotate(Math.PI*2/3)
    const a=beat*13
    ellipse(Math.cos(a)*19,Math.sin(a)*19,6,6,'#fff986')
  }
  ring(0,0,22,22,'#ffcc39',3)
  ellipse(0,0,13,13,'#fffbd7')
  ctx.restore()
}
function setFoxArt(){
  cards[4].querySelector('img').src=art[avatar(4)]
  cards[4].querySelector('small').textContent=profile.sunFox?'天照神焰':types[4][1]
  notes[4]=profile.sunFox?'神焰持续 5 秒，同格传火，每半秒 18.2 点。':'灼烧 5 秒，每半秒 14 点，同格传火。'
  cards[4].title=notes[4]
}
function skinButton(t,label='换肤'){
  return t===4?'<button class="changeSkin" aria-label="炎狐换肤" title="'+(profile.sunFox?'九尾 · 天照神焰':'炎狐 · 初焰')+'">'+label+'</button>':''
}
function foxCloset(back,origin,sun=true){
  const wearing=sun===!!profile.sunFox
  panel('<div id="closet"><section id="shrine"><canvas id="foxStage" width="900" height="730"></canvas>'+
    '<div class="skinBrand">炎狐　 /　 '+(sun?'限定外观':'经典外观')+'</div>'+
    '<button id="tryFlare">▶　预览出招</button></section><section id="silk">'+
    '<div class="collection">九灵衣橱　 /　 炎狐</div><h2>'+(sun?'九尾 · 天照神焰':'炎狐 · 初焰')+'</h2>'+
    '<div id="looks">'+[false,true].map(v=>'<button aria-pressed="'+(sun===v)+'">'+imageTag(v?'sun0':'s0_0')+'<small>'+(v?'天照神焰':'原始外观')+'</small></button>').join('')+'</div>'+
    '<div id="skinStats">'+(sun?'<b>攻击 +5%</b><b>生命 +3%</b><b>灼烧 +30%</b>':'原始属性')+'</div>'+
    '<p>火焰会点燃同格敌人。传火只继承剩余时间，雨衣怪免疫灼烧。</p>'+
    '<small>'+(available()>4?'换装后所有炎狐生效，可随时换回。':'可提前试穿，通关第 1 关解锁炎狐。')+'</small>'+
    '<div><button id="leaveCloset" class="brown">返回'+origin+'</button><button id="wearFox" class="action" '+(wearing?'disabled':'')+'>'+(wearing?'已穿戴':sun?'免费穿戴':'换回原版')+'</button></div></section></div>')
  $('#shrine').style.backgroundImage='url('+art.sunShrine+')'
  $('#leaveCloset').onclick=back
  $('#wearFox').onclick=()=>{
    profile.sunFox=sun;save();setFoxArt()
    if(mode==='map')pick(level)
    ping(523,.48,1046);back()
  }
  ;[...$('#looks').children].forEach((b,i)=>b.onclick=()=>foxCloset(back,origin,i===1))
  const view=$('#foxStage'),g=view.getContext('2d')
  let cast=-10,frameId
  $('#tryFlare').onclick=()=>{
    cast=performance.now()/1000;ping(320,.45,930);thump(600,.35,.12)
    cancelAnimationFrame(frameId);frameId=requestAnimationFrame(preview)
  }
  function preview(ms){
    if(!view.isConnected||$('#panel').hidden)return
    const t=ms/1000,age=t-cast,pose=age<.6?1:age<1.26?2:0,leap=pose===2?Math.sin((age-.6)*Math.PI/.66):0
    g.clearRect(0,0,900,730)
    g.save()
    g.translate(486,578)
    g.scale(3.35,3.35)
    g.fillStyle='#3c0c1c88';g.beginPath();g.ellipse(4,1,57,9,0,0,Math.PI*2);g.fill()
    if(sun)sunFox(g,0,0,t,pose,pose===1?age/.6:0,leap)
    else{
      const im=images['s0_'+pose],w=134
      if(im.naturalWidth){
        const h=im.naturalHeight*w/im.naturalWidth
        g.drawImage(im,-w/2+leap*25,-h-leap*24,w,h)
      }
    }
    g.restore()
    if(age>.72&&age<1.42){
      g.save();g.translate(746+(age-.72)*450,342);g.rotate(-Math.PI/2)
      g.drawImage(images.embers,Math.floor(t*32)%8*144,Math.floor(t*8)%4*176,144,176,-49,-12,98,189)
      g.restore()
    }
    if(!calm||age<1.5)frameId=requestAnimationFrame(preview)
  }
  frameId=requestAnimationFrame(preview)
}


