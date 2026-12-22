// Source rectangles and ground anchors in the painted sheet.
const catFrames=[
  [40,5,310,311,203,313],[391,26,296,290,550,312],[756,54,325,264,917,312],
  [0,355,373,233,180,584],[396,338,323,290,553,625],[754,348,299,279,908,623]
]
const walkerFrames=[
  [0,642,390,379,202,1018],[372,640,340,382,557,1016],[735,637,284,386,916,1020],
  [9,1026,373,405,207,1424],[378,1025,340,404,564,1423],[733,1025,283,405,913,1424]
]
function paintFrame(frame,x,y,k,pulse,key='six'){
  const [sx,sy,w,h,ax,ay]=frame, im=images[key]
  const left=x+(sx-ax)*k,top=y+(sy-ay)*k
  // In the first two columns the fingers and trailing shoe share a narrow strip.
  const first=frame===walkerFrames[0]||frame===walkerFrames[3]
  const second=frame===walkerFrames[1]||frame===walkerFrames[4]
  if(first||second){
    ctx.save()
    ctx.beginPath()
    const mid=255
    ctx.rect(left,top,(w-(first?26:0))*k,mid*k)
    ctx.rect(left+(second?26:0)*k,top+mid*k,(w-(second?26:0))*k,(h-mid)*k)
    ctx.clip()
  }
  ctx.drawImage(im,sx,sy,w,h,left,top,w*k,h*k)
  if(pulse>0){
    ctx.save()
    ctx.globalAlpha*=pulse
    ctx.drawImage(hitSprite(key,im),sx,sy,w,h,left,top,w*k,h*k)
    ctx.restore()
  }
  if(first||second)ctx.restore()
}
// Rig coordinates follow the seated cat on the idle sheet. The body stays planted.
let kittenParts
function jointSheet(src,width,height,reset){
  // Cut once, in source pixels, with overlap at each rotating joint.
  const sheet=document.createElement('canvas')
  sheet.width=width;sheet.height=height
  const g=sheet.getContext('2d')
  sheet.addEventListener('contextlost',reset,{once:true})
  let left=1,top=1,bottom=1
  function part(x,y,w,h,path,dx=0,dy=0){
    if(left+w>=sheet.width){left=1;top=bottom}
    const box=[left,top,w,h,x,y,w,h]
    g.save()
    g.beginPath();g.rect(left,top,w,h);g.clip()
    g.translate(left-x,top-y)
    g.clip(new Path2D(path))
    g.drawImage(src,x+dx,y+dy,w,h,x,y,w,h)
    g.restore()
    left+=w+2;bottom=Math.max(bottom,top+h+2)
    return box
  }
  return {sheet,part}
}
function jointPainter(sheet,key,pulse){
  const flash=pulse>0&&hitSprite(key,sheet)
  return box=>{
    ctx.drawImage(sheet,...box)
    if(flash){
      const alpha=ctx.globalAlpha
      ctx.globalAlpha=alpha*pulse
      ctx.drawImage(flash,...box)
      ctx.globalAlpha=alpha
    }
  }
}
function kittenLayers(){
  const {sheet,part}=jointSheet(images.idleBite,768,336,()=>{kittenParts=null;flashes.delete('kitten')})
  const face='M127 140 Q137 129 140 121 Q147 106 155 99 L151 98 L158 89 L156 84 Q166 78 179 77 L196 53 Q245 37 284 70 L344 83 L345 157 L309 160 Q281 199 212 197 Q160 196 149 182 L124 154 L121 147 Z'
  return {
    sheet,
    root:part(53,201,82,93,'M53 213 L107 207 Q105 229 125 244 L113 269 L115 290 H53Z',702),
    mid:part(54,141,76,83,'M54 156 L128 151 Q130 181 110 213 L108 217 L54 223Z',702),
    tip:part(28,85,103,78,'M28 85 H92 L125 127 L128 163 L28 167Z',702),
    body:part(99,160,247,158,'M100 163 L145 180 Q192 205 273 184 L301 166 L345 160 V317 H126 L119 296 Q101 263 125 235 L116 208Z'),
    far:part(204,2,86,77,'M204 3 H290 L282 68 Q250 49 204 52Z'),
    near:part(100,18,108,125,'M100 18 H194 L198 51 L210 68 L188 90 L161 97 L134 143 H100Z'),
    faces:[part(105,40,242,161,face),part(105,40,242,161,face,3,355),part(105,40,242,161,face,343,355)]
  }
}
function idleKitten(x,y,r,pulse){
  const a=kittenParts||(kittenParts=kittenLayers())
  const t=beat+x*.013+r*.57
  const pivot=(cx,cy,angle)=>{
    ctx.translate(cx,cy);ctx.rotate(angle);ctx.translate(-cx,-cy)
  }
  const layer=jointPainter(a.sheet,'kitten',pulse)
  const flick=(time,center,width)=>Math.exp(-Math.pow((time-center)/width,2))
  const phase=t%6.7
  ctx.save()
  ctx.translate(x-9*pulse,y)
  ctx.scale(.4,.4)
  ctx.translate(-203,-312)
  ctx.save()
  pivot(122,265,-.052+.052*Math.sin(t*2.1))
  layer(a.root)
  pivot(86,217,-.19+.19*Math.sin(t*2.1-.48)+.033*Math.sin(t*3.5))
  layer(a.mid)
  pivot(101,154,-.15+.14*Math.sin(t*2.1-1)+.095*Math.sin(t*4.2-.8))
  layer(a.tip)
  ctx.restore()
  // The scarf continues under the chin when the head turns.
  ctx.fillStyle='#971218'
  ctx.fillRect(159,171,114,29)
  layer(a.body)
  ctx.translate(0,-1.6+1.6*Math.cos(t*2.8))
  pivot(214,186,.028*Math.sin(2.8*t-.5)+.042*Math.sin(1.29*t))
  ctx.save()
  pivot(248,57,.022*Math.sin(2.8*t)+.14*flick(phase,1.85,.09)-.04*flick(phase,2,.12))
  layer(a.far)
  ctx.restore()
  ctx.save()
  pivot(161,106,.026*Math.sin(2.8*t-.5)-.17*flick(phase,1.64,.085)+.04*flick(phase,1.8,.1)-.12*flick(phase,5.06,.11))
  layer(a.near)
  ctx.restore()
  const blink=Math.abs((t+.4)%4.1-2)
  layer(a.faces[blink<.052?2:blink<.104?1:0])
  ctx.restore()
}
function catPose(p){
  const {x,r,wind,action,land,hit}=p,y=Y(r)
  const n=wind>0?(wind>.105?1:2):action>.18?3:action>.09?4:action>0?5:0
  const rise=land>0?Math.sin(land/.32*Math.PI)*38:0
  shadow(x,y,113)
  if(!n)idleKitten(x,y-rise,r,hitPulse(hit))
  else if(wind>.17)paintFrame(catFrames[0],x,y-rise,.4,hitPulse(hit))
  else paintFrame(catFrames[n],x+[0,-5,-6,19,9,2][n]-hitPulse(hit)*9,y-rise-(n===3?19:0),.4,hitPulse(hit))
  health(p,86)
}
let grabParts
function grabLayers(){
  const {sheet,part}=jointSheet(images.snatch,1024,662,()=>{
    grabParts=null;flashes.delete('grab')
  })
  // The nearer hand shows the knuckles. Pack both sets into the same hit-flash atlas.
  function backHand(index,sx,sy,w,h,px,py){
    const x=2+index*115,y=576,bw=Math.round(w*.17),bh=Math.round(h*.17)
    const g=sheet.getContext('2d')
    g.save()
    g.imageSmoothingQuality='high'
    // Match the ink weight on the sleeve and leave the wrist seam open.
    g.beginPath();g.rect(x,y,Math.floor(px*.17)+1,bh);g.clip()
    g.filter='brightness(0)'
    for(const [ox,oy] of [[-1,0],[1,0],[0,1],[0,-1]]){
      g.drawImage(images.backHand,sx,sy,w,h,x+ox,y+oy,bw,bh)
    }
    g.filter='none'
    g.drawImage(images.backHand,sx,sy,w,h,x,y,bw,bh)
    const edge=x+Math.floor(px*.17)+1
    const fade=g.createLinearGradient(edge-5,0,edge,0)
    fade.addColorStop(0,'transparent');fade.addColorStop(1,'black')
    g.globalCompositeOperation='destination-out'
    g.fillStyle=fade;g.fillRect(edge-5,y,5,bh)
    g.restore()
    return [x,y,bw,bh,-px*.17,-py*.17,bw,bh]
  }
  return {
    sheet,
    reach:backHand(0,94,76,613,426,521,230),
    curl:backHand(1,874,75,567,409,476,233),
    grip:backHand(2,200,601,487,350,400,192),
    offer:backHand(3,868,605,586,333,490,188),
    body:part(155,128,310,332,'M289 134 L394 129 L460 262 V459 H155 V363 H222 L222 304 L272 292 L281 254 L245 238 L232 196 L270 181Z',512),
    ready:part(106,7,248,222,'M106 7 H355 V131 L303 139 Q300 175 265 181 L237 207 Q208 222 185 209 L181 195 L159 186 L106 151Z',512),
    open:part(100,10,252,238,'M100 10 H352 V133 L299 147 Q294 179 256 194 L230 237 Q206 250 186 241 L166 238 L158 218 L153 179 L100 150Z',0,520),
    full:part(110,10,252,228,'M110 10 H362 V132 L319 146 Q311 187 276 192 L240 237 L139 221 L110 157Z',1024,520),
    sleeve:part(147,190,121,62,'M148 198 L176 200 L183 213 L221 218 L245 200 L268 204 L268 245 H148 L148 238 Q187 234 169 208 L148 205Z',512),
    front:part(235,186,114,117,'M240 264 Q244 251 257 249 L283 223 Q300 179 331 201 Q349 218 329 235 L278 289 Q262 303 250 287 Q284 274 240 264Z',512),
    cup:part(140,171,78,88,'M143 222 L144 201 Q146 188 157 192 L157 199 L169 181 Q176 173 185 184 L190 181 Q200 178 202 195 Q218 194 208 216 L190 238 L177 239 Q169 246 152 239 L150 239Z',512,520),
    claw:part(59,168,101,97,'M59 168 H159 V261 H59Z'),
    spread:part(6,150,102,117,'M6 150 H108 V267 H6Z',512),
    fist:part(17,190,94,78,'M17 190 H111 V268 H17Z',1024)
  }
}
// One continuous score for the two arms. Each row holds shoulder, forearm
// and wrist angles, first for the arm eating, then for the arm reaching.
const grabKeys=[
  // time   far feeding     near feeding      far reaching     near reaching    neck
  [0,     -.39,.02,-.02,  -.46,-.17,-.10, -1.24, .55, .81, -1.27, .25, .54, .06],
  [.14,   -.19,.04,-.04,  -.37,-.13,-.11, -1.44, .05,-.12, -1.39,-.20,-.34, .01],
  [.27,   -.06,.07,-.06,  -.30,-.10,-.16, -1.43,-.21,-.44, -1.36,-.38,-.52,-.07],
  [.33,   -.09,.09,-.01,  -.34,-.14,-.09, -1.39,-.22,-.50, -1.28,-.39,-.58,-.08],
  [.45,   -.59,.65, .55,  -.88, .10, .44, -1.12,-.09,-.40, -1.00,-.36,-.47,-.04],
  [.57,   -.87,.98,1.36, -1.08, .56,1.14,  -.78, .16,-.21,  -.75,-.31,-.30, .03],
  [.67,   -.88,1.04,1.97,-1.04, .69,1.87,  -.56, .26,-.07,  -.60,-.24,-.18, .08],
  [.74,   -.88,1.04,1.99,-1.04, .69,1.92,  -.49, .22,-.04,  -.54,-.22,-.16, .10],
  [.82,  -1.04,.91,1.39, -1.20, .55,1.29,  -.43, .10,-.03,  -.49,-.19,-.13, .12]
]
// The hand is open at its wrist. Only the two outer edges carry ink.
function drawForearm(x,y,lower,bend,near,pulse){
  const len=near?94:69
  const w=near?9.45:12.5
  const s=Math.sin(bend),c=Math.cos(bend)
  ctx.save()
  ctx.translate(x,y);ctx.rotate(lower)
  ctx.beginPath()
  ctx.moveTo(-6*c+w*s,-6*s-w*c)
  ctx.bezierCurveTo(12*c+w*s,12*s-w*c,29,-13,len,-13)
  ctx.quadraticCurveTo(len+13,-1,len,13)
  ctx.bezierCurveTo(29,13,12*c-w*s,12*s+w*c,-6*c-w*s,-6*s+w*c)
  const skin=ctx.createLinearGradient(0,-13,0,13)
  skin.addColorStop(0,'#edf1bf')
  skin.addColorStop(.20,'#cdd391')
  skin.addColorStop(.64,'#c3ca89')
  skin.addColorStop(.76,'#939952')
  skin.addColorStop(1,'#71773f')
  ctx.fillStyle=skin;ctx.fill()
  if(pulse>0){
    ctx.save();ctx.globalAlpha*=pulse
    ctx.fillStyle='#fffed0';ctx.fill()
    ctx.restore()
  }
  ctx.lineWidth=near?3.8:4.5;ctx.strokeStyle='#100c0a';ctx.stroke()
  ctx.restore()
}
function grabPose(z,x,y,k,pulse){
  const a=grabParts||(grabParts=grabLayers())
  const t=z.wind>0 ? .29-z.wind : .91-z.bite
  const nearTurn=z.wind>0 ? !!z.nextNear : !z.nextNear
  // At the boundary each arm continues from its partner track's first pose.
  let n=0
  while(n+1<grabKeys.length&&t>=grabKeys[n+1][0])n++
  const prev=grabKeys[n],next=grabKeys[n+1]
  const u=Math.max(0,Math.min(1,(t-prev[0])/((next?next[0]:.91)-prev[0])))
  // Carry angular velocity across the handoff instead of stopping at every key.
  const last=grabKeys.length-1
  const before=grabKeys[n-1]||grabKeys[last]
  const after=grabKeys[n+2]||grabKeys[n===last?1:0]
  const dt=(next?next[0]:.91)-prev[0]
  const blend=u*u*(3-2*u)
  const angle=i=>{
    const other=i===13?13:i<=6?i+6:i-6
    const end=next?next[i]:grabKeys[0][other]
    const v0=(end-before[n?i:other])/((next?next[0]:.91)-before[0]+(n?0:.91))
    const v1=(after[n+2>last?other:i]-prev[i])/(after[0]-prev[0]+(n+2>last ? .91 : 0))
    return prev[i]+(end-prev[i])*blend+dt*u*(1-u)*((1-u)*v0-u*v1)
  }
  const layer=jointPainter(a.sheet,'grab',pulse)
  function bone(box,x,y,rotation,px,py,scale=1){
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(scale,scale);ctx.translate(-px,-py)
    layer(box)
    ctx.restore()
  }
  ctx.save()
  ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-315,-452)
  ctx.lineCap='round'
  function arm(near){
    const active=near===nearTurn
    const column=(active?1:7)+(near?3:0)
    const upper=angle(column),lower=angle(column+1),palm=angle(column+2)
    const sx=near?310:260,sy=216
    const elbowX=sx-(near?103:99)*Math.cos(upper),elbowY=sy-(near?103:99)*Math.sin(upper)
    const handX=elbowX-(near?94:69)*Math.cos(lower),handY=elbowY-(near?94:69)*Math.sin(lower)
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(elbowX,elbowY)
    ctx.lineWidth=near?45:37;ctx.strokeStyle='#15091a';ctx.stroke()
    ctx.lineWidth=near?37:29;ctx.strokeStyle=near?'#91367a':'#662761';ctx.stroke()
    if(near)bone(a.front,sx,sy,upper+.79,315,215,1.17)
    else bone(a.sleeve,260,216,upper+.06,260,216)
    const offering=active&&t>=.6&&t<.80
    const grip=active&&t>=.29&&t<.6
    const reach=active?t<.23:t>=.53
    const bend=near?palm-lower:offering?palm-.29-lower:grip||reach?palm-lower:palm-.32-lower
    drawForearm(handX,handY,lower,bend,near,pulse)
    if(!near){
      layer(a.body)
      const feed=t>=.45&&t<.75,chew=t>=.75||(t<.06&&z.nextNear!==undefined)
      const head=feed?a.open:chew?a.full:a.ready
      bone(head,268,171,angle(13),feed?262:chew?282:268,feed?180:chew?181:171)
    }
    if(near){
      const hand=offering?a.offer:grip?a.grip:reach?a.reach:a.curl
      bone(hand,handX,handY,palm,0,0)
    }else if(offering)bone(a.cup,handX,handY,palm-1.86,164,239)
    else if(grip)bone(a.fist,handX,handY,palm,109,228)
    else if(reach)bone(a.spread,handX,handY,palm,107,218)
    else bone(a.claw,handX,handY,palm-.32,158,233)
    if(active&&t>=.29&&t<.72){
      const size=Math.min(1,(.72-t)/.08)
      const cx=handX-44*Math.cos(palm)+17*Math.sin(palm)
      const cy=handY-44*Math.sin(palm)-17*Math.cos(palm)
      ellipse(cx,cy,14*size,11*size,'#d97a22')
      ellipse(cx,cy-3*size,12*size,9*size,'#ffe788')
      glint(cx-6*size,cy-6*size,16*size,.4,'#fffedc')
    }
  }
  arm(false)
  arm(true)
  ctx.restore()
}
function walkerPose(z){
  const {x,r,step,wind,bite,stun,boss,hit}=z,y=Y(r),k=boss?1.43:1
  const pulse=hitPulse(hit)
  shadow(x,y,132*k)
  if(wind>0||bite>0){
    grabPose(z,x+k*(pulse*9+10),y,.325*k,pulse)
  }else{
    // Keep the movement phase intact; one painted stride per full step cycle.
    const n=Math.floor(step*3/Math.PI)%6
    paintFrame(walkerFrames[n],x+k*pulse*13,y,k*(n<3?.377:.356),pulse)
  }
  if(stun>.14){
    for(let i=0;i<3;i++){
      const angle=beat*9+i*2.09
      label('✦',x+25+36*Math.sin(angle),y-140*k+Math.cos(angle)*10,'#ffff61',21)
    }
  }
  if(boss)label(foes[0][0],x,y-147*k,'#ffdb49',27)
  health(z,boss?155:91)
}
