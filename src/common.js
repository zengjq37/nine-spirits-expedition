// Six strides followed by the attack poses. The last cell on the chef and
// summoner sheets is reserved for their special. Anchors are in atlas pixels.
const commonArt=[
  null,
  {size:.475,x:[205,574,931,205,573,922,196,546,911,195,549,915],
    y:[335,335,335,696,696,697,1048,1048,1049,1411,1411,1411],heel:73,lead:.151},
  {size:.46,x:[218,561,937,213,563,921,206,569,931,206,570,932],
    y:[327,327,328,694,690,692,1055,1055,1055,1426,1425,1426],heel:60,lead:.132},
  {size:.452,x:[203,565,925,191,560,922,191,555,917,198,559,921],
    y:[345,348,348,708,710,711,1071,1071,1072,1433,1433,1433],heel:52,lead:.15},
  {size:.45,x:[213,544,902,211,548,911,196,546,895,205,540,877],
    y:[354,354,355,705,707,709,1066,1065,1066,1433,1433,1432],heel:53,lead:.18},
  {size:.46,x:[198,547,904,186,546,908,183,546,908,185,546,899],
    y:[340,338,340,703,703,704,1066,1065,1065,1428,1428,1428],heel:53,lead:.085}
]
const commonSheets=new Map()
function commonSheet(kind){
  if(commonSheets.has(kind))return commonSheets.get(kind)
  // Downsample only once. At boss scale the cells still cover the display size.
  const sheet=document.createElement('canvas')
  sheet.width=750;sheet.height=1000
  const g=battleContext(sheet)
  const src=images['common'+kind]
  const art=commonArt[kind]
  const frames=[]
  for(let i=0;i<12;i++){
    const col=i%3,row=Math.floor(i/3),x=[0,379,717][col],y=row*362
    const w=[379,338,369][col],u=col*250+1,v=row*250+1
    const scale=.65
    const height=Math.min(362,art.y[i]+5-y)
    g.drawImage(src,x,y,w,height,u,v,w*scale,height*scale)
    frames.push([u,v,Math.floor(w*scale),Math.floor(height*scale),x-art.x[i],y-art.y[i],Math.floor(w*scale)/scale,Math.floor(height*scale)/scale])
  }
  sheet.addEventListener('contextlost',()=>{commonSheets.delete(kind);flashes.delete('common'+kind)},{once:true})
  const data={sheet,frames}
  commonSheets.set(kind,data)
  return data
}
// Local coordinates within the contact cell. These masks follow the helmet,
// collar, brim, chef's jaw and cuff, leaving the feet in the planted layer.
const commonJoints=[
 null,
 [9,124,154,-1,1,-.035,'M0 0H202L158 100Q133 126 136 179L102 201L81 198L71 185L50 167L45 151L19 146Z'],
 [9,154,125,-2,1,-.045,'M0 0H262V117L204 123L177 115L166 132L150 130L123 170L90 170L84 133L31 106Z'],
 [9,165,147,1,1,-.012,'M0 0H260V114L220 122L198 126L173 135L158 133L153 170L119 192L87 193L101 165L57 143L55 125L31 105Z'],
 [8,157,149,2,2,.012,'M0 0H210L157 112L170 129L151 201L143 219L124 222L116 209L97 198L68 199L27 192Z'],
 [8,104,148,-1,4,-.225,'M0 119L91 134L101 149L105 168L0 162Z']
]
function commonRig(kind){
  const [n,px,py,dx,dy,angle,edge]=commonJoints[kind]
  const key='joint'+kind
  const {sheet,part}=jointSheet(images['common'+kind],736,366,()=>{
    commonSheets.delete(kind);flashes.delete(key)
  })
  const x=n%3*362,y=Math.floor(n/3)*362
  const body=part(0,0,362,362,'M0 0V362H362V0Z '+edge,x,y)
  const mobile=part(0,0,362,362,edge,x,y)
  return {sheet,key,body,mobile,px,py,dx,dy,angle,x,y}
}
function contactPose(kind,data,index,strength,pulse){
  const art=commonArt[kind],a=data.rig||(data.rig=commonRig(kind))
  const draw=jointPainter(a.sheet,a.key,pulse)
  ctx.translate(a.x-art.x[index],a.y-art.y[index])
  const dx=a.dx*strength,dy=a.dy*strength
  ctx.lineCap='round'
  if(kind<5){
    const [x,y,w,ink,fill]=[
      null,[124,154,41,'#311312','#722024'],[154,128,21,'#20151f','#76926d'],
      [181,151,25,'#1c201f','#698578'],[155,151,24,'#251820','#97ac67']
    ][kind]
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a.px+dx-2,a.py+dy)
    ctx.strokeStyle=ink;ctx.lineWidth=w+6;ctx.stroke()
    ctx.strokeStyle=fill;ctx.lineWidth=w;ctx.stroke()
  }
  draw(a.body)
  ctx.translate(a.px+dx,a.py+dy);ctx.rotate(a.angle*strength);ctx.translate(-a.px,-a.py)
  draw(a.mobile)
}
function commonCel(kind,index,x,y,scale,angle,pulse,plant=0,force=0){
  const data=commonSheet(kind),{sheet,frames}=data
  ctx.save()
  ctx.translate(x,y);ctx.scale(scale,scale)
  // Rotate about the supporting foot. The other heel lifts as weight transfers.
  ctx.translate(plant,0);ctx.rotate(angle);ctx.translate(-plant,0)
  if(force>0)contactPose(kind,data,index,force,pulse)
  else jointPainter(sheet,'common'+kind,pulse)(frames[index])
  ctx.restore()
}
function commonEnemy(z){
  const {kind:k,r,x,boss,wind,bite,hit,step,stun}=z,y=Y(r),art=commonArt[k]
  if(!images['common'+k].naturalWidth)return
  const size=boss?(k<3?1.43:1.35):1,pulse=hitPulse(hit)
  const a=wind>0 ? .29-wind : bite>0 ? .91-bite : -1
  const cast=(k===4||k===5)&&z.ritual>0
  let frame,turn=0
  if(stun>0){
    frame=k<=3?11:6
    turn=.085*unit(stun/.28)
  }else if(cast&&(a<.06||a>.49)){
    frame=11
    turn=-.045*Math.sin(Math.PI*unit(z.ritual/.52))
  }else if(a>=0){
    // Pose changes on impact; the follow-through and return continue for .62 s.
    if(k<4)frame=wind>0?(a<.075?6:a<.19?7:8):a<.42?9:a<.57?10:a<.76?11:6
    else frame=wind>0?(a<.1?6:7):a<.43?8:a<.57?9:a<.74?10:6
    const coil=unit(a/.16),strike=unit((a-.16)/.13),recover=unit((a-.33)/.37)
    turn=.048*Math.sin(coil*Math.PI)-art.lead*Math.sin(strike*Math.PI/2)*(1-recover*recover*(3-2*recover))
  }else{
    // Wet and rooted movement use a separate visual clock, never the combat speed.
    const phase=z.gait??step
    frame=Math.floor(phase*3/Math.PI)%6
    turn=.018*Math.sin(phase-.4)
    if(k===4&&hit>.08){frame=6;turn=.045}
  }
  turn+=pulse*.068
  const plant=turn<0?-art.heel:art.heel
  shadow(x,y,132*size)
  const force=frame===commonJoints[k][0] ? 1-.82*unit((a-.295)/(k<4?.125:.135))**2 : 0
  commonCel(k,frame,x,y,art.size*size,turn,pulse,plant,force)
  if(!calm){
    ctx.save();ctx.translate(x,y);ctx.scale(size,size)
    if(z.rush&&a<0&&!stun&&!z.ice)for(let i=0;i<3;i++)ellipse(66+i*15,-6-i*5,13-i*3,3,'#ffebc385')
    if(k===5&&a>.12&&a<.44&&!z.ice&&!stun){
      const strike=a>=.29
      const u=strike?unit((.44-a)/.15):unit((a-.12)/.17)
      const sx=strike?-82:-46,sy=strike?-94:-91
      glint(sx,sy,16*u,beat*4,'#f4c7ff')
      ring(sx,sy,15-7*u,15-7*u,'#b261ff',2)
    }
    if(k===1&&z.plateBreak>0){
      const t=unit(1-z.plateBreak/.52)
      ctx.save();ctx.globalAlpha*=1-t
      for(let i=0;i<4;i++){
        const side=i%2?1:-1
        ctx.save();ctx.translate(side*(24+t*(50+i*8)),-99-(32+i*8)*Math.sin(t*Math.PI)+98*t*t)
        ctx.rotate(side*(t*4+i));ctx.fillStyle='#a01f21';ctx.fillRect(-7,-5,14,10)
        ctx.fillStyle='#f9e6cc';ctx.fillRect(-7,-3,14,3);ctx.restore()
      }
      ctx.restore()
    }
    if(k===3&&z.sizzle>0){
      const t=1-z.sizzle/.4
      ctx.globalAlpha*=1-t
      for(let i=0;i<4;i++)ellipse(-28+i*12+t*22,-111+i*9+92*t*t,3,6,i%2?'#ffc75c':'#fff8d9')
    }
    if(cast&&!z.ice){
      const t=unit(1-z.ritual/.52),chef=k===4
      ctx.globalAlpha*=Math.sin(t*Math.PI)
      const cx=chef?-37:0,cy=chef?-112:-132
      if(chef){ctx.save();ctx.globalAlpha*=.35;halo(cx,cy,30,'#ffb746');ctx.restore()}
      for(let j=0;j<5;j++){
        const d=t*2+j*Math.PI*.4
        glint(cx+Math.cos(d)*(chef?26:57),cy+Math.sin(d)*17-t*13,6,t*2,chef?'#fff9bd':'#d487ff')
      }
    }
    ctx.restore()
  }
  const top=y-size*(k<3?149:157)
  if(stun>.14)for(let i=0;i<3;i++){
    const h=beat*9+i*2.09
    label('✦',x+29*Math.sin(h),top+6+Math.cos(h)*7,'#fff271',18)
  }
  if(boss)label(foes[k][0],x,top-7,'#ffdb49',26)
  health(z,boss?155:91)
}
