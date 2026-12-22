// Visual variation is deterministic. Rendering must not consume combat's random rolls.
const unit=v=>Math.min(1,Math.max(0,v))
function scatter(n){
  const a=Math.sin(n*13.497+41.31)*31823.21
  return a-Math.floor(a)
}
function facet(color,...points){
  ctx.beginPath();ctx.moveTo(points[0],points[1])
  for(let j=2;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1])
  ctx.closePath();ctx.fillStyle=color;ctx.fill()
}
function flame(x,base,w,h,offset){
  const n=Math.floor(beat*35+offset)%32
  if(images.embers.naturalWidth)ctx.drawImage(images.embers,n%8*144,(n>>3)*176,144,176,x-w/2,base-h,w,h)
}
function burning(z,back){
  const x=z.x,y=Y(z.r),phase=z.r*3.4+z.kind+z.max*.01
  const power=unit(z.burn*3)
  ctx.save();ctx.translate(x,y-4);ctx.globalAlpha=power*(calm?.76:1)
  if(back){
    halo(0,-58,123,'#ff6516')
    flame(-27,4,120,177,phase)
    flame(37,5,110,150,phase+15)
  }else{
    ctx.globalAlpha*=.78
    flame(0,10,128,58+7*Math.sin(beat*8+phase),phase+9)
    if(!calm)for(let j=0;j<10;j++){
      const u=(beat*.97+phase+j*.319)%1
      const px=Math.sin(j*7+phase)*67+13*Math.sin(u*8+j)
      ellipse(px,-17-143*u,2.8*(1-u),6*(1-u),j%2?'#fff894':'#ff8419')
    }
  }
  ctx.restore()
}
function crystal(x,y,h,w,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(w,h)
  facet('#1678d4',-1,-.08,-.74,-.7,.04,-1,.92,-.73,.86,-.13,0,0)
  facet('#76eaff',-1,-.08,-.74,-.7,-.11,-.56,0,0)
  facet('#edffff',.04,-1,-.74,-.7,-.11,-.56,.92,-.73)
  facet('#9ef4ff',.04,-1,-.11,-.56,.92,-.73)
  facet('#239bff',-.11,-.56,.92,-.73,0,0)
  facet('#d9ffff',-1,-.08,-.74,-.7,-.48,-.64,-.85,-.25)
  ctx.restore()
}
function frost(z){
  const x=z.x,y=Y(z.r)-8
  const h=z.boss?1.21:z.kind===METEOR?1.04:.94
  const grow=calm?1:unit((beat-(frozenAt.get(z)??beat-1))*5+.12)
  ctx.save();ctx.translate(x,y);ctx.scale(h,h*(1-(1-grow)**3))
  const c=ctx.createLinearGradient(0,-168,0,0)
  c.addColorStop(0,'#e6ffffad');c.addColorStop(.36,'#48c9ff4d');c.addColorStop(.7,'#0081ecc4');c.addColorStop(1,'#5052f9ee')
  facet(c,-72,-24,-67,-117,-31,-155,12,-172,68,-135,77,-47,51,0,-39,0)
  ctx.lineJoin='round';ctx.strokeStyle='#aeffff';ctx.lineWidth=4;ctx.stroke()
  facet('#d9ffffbd',-67,-117,-31,-155,12,-172,68,-135,10,-126)
  facet('#469bf0ac',12,-172,10,-126,68,-135)
  facet('#b4ffff98',-67,-117,-37,-121,-51,-30,-72,-24)
  facet('#2476cf9f',68,-135,77,-47,36,-12,50,-132)
  facet('#e5ffff9a',-53,-68,26,-128,43,-130,-55,-50)
  facet('#ffffffad',-56,-41,52,-126,-53,-35)
  facet('#e7ffff',-67,-117,11,-127,68,-135,12,-121,-67,-113)
  if(z.ice<.45){
    ctx.beginPath();ctx.moveTo(58,-130);ctx.lineTo(6,-84);ctx.lineTo(18,-78);ctx.lineTo(-32,-23)
    ctx.moveTo(6,-84);ctx.lineTo(-19,-99);ctx.lineTo(-37,-94);ctx.lineTo(-64,-118)
    ctx.strokeStyle='#f6ffff';ctx.lineWidth=3;ctx.stroke()
  }
  for(let i=-2;i<=2;i++)crystal(i*27,2,42+((i+3)*29)%49,17,i*.34)
  glint(-55,-117,12+6*Math.cos(beat*6+x),beat*.7,'#ffffff')
  glint(40,-54,10,beat,'#eeffff')
  ctx.restore()
}
const frozenAt=new WeakMap()
function freezeEnemy(z,duration){
  if(z.ice<=0)frozenAt.set(z,beat)
  z.ice=duration
}
function breakIce(z){
  if(z.ice>0&&!calm)fx('shards',z.x,Y(z.r)-68,.47)
}
function splinters(x,y,u,ice){
  for(let i=0;i<(ice?9:15);i++){
    const a=i*2.4+x,v=66+scatter(i+y)*82
    const px=x+Math.cos(a)*v*u,py=y+Math.sin(a)*v*u-255*u+356*u*u
    if(ice)crystal(px,py,(19+v*.09)*(1-u),8*(1-u),a+u*6)
    else{
      const l=1-u
      facet(i%2?'#ff9b12':'#ffefa1',px-5*l,py,px+5*l,py+4*l,px+21*l*Math.cos(a),py-22*l)
    }
  }
}
function lightning(x,y,ex,ey,q,sky=false){
  const dx=ex-x,dy=ey-y,len=Math.hypot(dx,dy)||1,steps=Math.min(42,Math.max(5,Math.ceil(len/14)))
  const seed=ex*.19+ey+(calm?0:Math.floor(beat*14))
  const amp=Math.min(26,len*.09)*(calm?.5:1)
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx))
  ctx.lineCap='round';ctx.lineJoin='round'
  const forks=new Path2D()
  ctx.beginPath();ctx.moveTo(0,0)
  let bend=0
  for(let j=1;j<=steps;j++){
    bend=bend*.61+amp*(scatter(j+seed)*2-1)
    const a=j===steps?len:len*(j+scatter(j-seed)*.9-.45)/steps
    const b=j===steps?0:bend*Math.min(1,(steps-j)*.52)
    ctx.lineTo(a,b)
    if(!calm&&j%5===2&&j<steps-2){
      const d=(j%2?1:-1)*amp*(.5+scatter(j+seed))
      forks.moveTo(a,b)
      for(let k=1;k<=5;k++)forks.lineTo(a+k*9+scatter(k-j)*13,b+d*(k*.42+scatter(k+seed+j)*.69))
    }
  }
  const power=(sky?1.35:1)*(.32+.68*q)*(.85+.25*scatter(seed))
  for(const [w,c] of [[46,'#8a36ff27'],[23,'#9515ff55'],[11,'#6924e8ea'],[7,'#adbaff'],[3.7,'#ffffff']]){
    ctx.lineWidth=w*power;ctx.strokeStyle=c;ctx.stroke()
    if(w<23){ctx.lineWidth=w*.34*power;ctx.stroke(forks)}
  }
  ctx.restore()
  halo(ex,ey,42*q+11,'#9454ff')
  glint(ex,ey,47*q,seed,'white')
}
function entangle(x,y,left){
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=unit(left*6)
  ctx.lineCap='round'
  for(let i=0;i<2;i++){
    ctx.scale(-1,1)
    const rise=33+i*14+4*Math.sin(beat*5+x)
    ctx.beginPath();ctx.moveTo(-58,7)
    ctx.bezierCurveTo(-42,-31,46,1,52,-rise)
    ctx.strokeStyle='#15361b';ctx.lineWidth=12;ctx.stroke()
    ctx.strokeStyle='#65a921';ctx.lineWidth=7;ctx.stroke()
    ctx.strokeStyle='#d3f357';ctx.lineWidth=2;ctx.stroke()
    facet('#78c812',50,-rise+6,43,-rise-9,48,-rise-26,56,-rise-12)
    facet('#d8ff54',50,-rise+6,63,-rise-8,79,-rise-10,64,-rise+3)
    facet('#cdff61',-28,-8,-29,-23,-17,-10)
  }
  ctx.restore()
}
function thorn(x,y,age,seed){
  if(age<=0||age>=.57)return
  const u=age/.57,up=1-(1-unit(age*8))**3
  const size=(.46+.64*scatter(seed))*up*unit((1-u)*3.5)
  ctx.save();ctx.translate(x,y)
  ctx.globalAlpha*=unit((1-u)*4)
  ellipse(0,0,41*up,11*up,'#442114ba')
  facet('#52321b',-34,4,-31,-5,-28,-2,-15,-13,13,-9,31,-3,23,5)
  ctx.save();ctx.rotate(.52*(scatter(seed+23)-.5));ctx.scale((scatter(seed+5)>.5?1:-1)*size*.85,size)
  const g=ctx.createLinearGradient(0,-125,0,0)
  g.addColorStop(0,'#faff6a');g.addColorStop(.27,'#b0ef22');g.addColorStop(.66,'#35831d');g.addColorStop(1,'#17462d')
  ctx.beginPath();ctx.moveTo(-28,0);ctx.bezierCurveTo(-28,-64,-9,-95,30,-132)
  ctx.quadraticCurveTo(3,-70,21,-49);ctx.lineTo(42,-65);ctx.lineTo(24,-24);ctx.lineTo(28,0)
  ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#153c26';ctx.lineJoin='round';ctx.lineWidth=4;ctx.stroke()
  facet('#dfff70',-23,-16,-16,-65,24,-123,0,-67)
  facet('#143d25',4,-22,12,-65,16,-42,35,-55,16,-17)
  facet('#ffffd1',-12,-69,28,-128,3,-77)
  facet('#61ac1c',-13,-9,-42,-25,-54,-47,-24,-39)
  facet('#c9ff44',-13,-9,-54,-47,-26,-34)
  glint(27,-124,14*(1-u),age*6,'#ffffc1')
  ctx.restore()
  if(!calm)for(let i=0;i<4;i++){
    const px=(i%2?-1:1)*(18+u*(45+scatter(seed+i)*47))
    const py=-4-4*u*(1-u)*(33+scatter(i+seed*4)*76)
    const r=(1-u)*10
    if(i===1)facet('#ddff56',px-r,py,px,py-r,px+r*1.6,py-1,px+1,py+r)
    else facet('#77411e',px-r,py,px,py-r*1.2,px+r,py,px,py+r*.6)
  }
  ctx.restore()
}
function briars(f){
  const age=f.total-f.life,wide=f.t==='forest'
  const x=f.x,y=f.y
  if(!wide&&age<.39)ring(x,y,18+age*592,12+age*390,'#d9ff7b93',5)
  for(let r=wide?0:-1;r<=(wide?0:1);r++){
    const b=y+156*r
    if(b<245||b>923)continue
    const n=wide?8:r?2:3
    for(let j=-n;j<=n;j++){
      const a=x+j*71
      if(a<180||a>1505)continue
      const id=j+9+3*r+y*.19
      thorn(a+scatter(id)*28-14,b-12+17*Math.sin(id),age-.032*Math.abs(j)-.056*Math.abs(r)-.084*scatter(id+4),id)
    }
  }
}
function elementalShot(s,x,y){
  const t=s.t
  ctx.save();ctx.translate(x,y)
  if(t===4){
    ctx.rotate(-Math.PI/2);flame(0,21,69,156,s.r*5)
    halo(0,-1,32,'#ff7b12');ellipse(0,0,13,18,'#fff6a4')
    if(profile.sunFox)sunOrb()
  }else if(t===5){
    halo(0,0,36,'#09c8ff')
    for(let j=-1;j<=1;j++)crystal(-23,j*7,50-Math.abs(j)*13,12,Math.PI/2+j*.36)
  }else if(t===7){
    ctx.rotate(beat*11);halo(0,0,28,'#86e414')
    for(let j=0;j<3;j++){
      ctx.rotate(Math.PI*2/3)
      facet('#328519',0,0,13,-15,34,-9,20,4)
      facet('#dfff72',0,0,13,-15,34,-9)
    }
  }else lightning(-67,0,0,0,.69)
  ctx.restore()
}
