// Atlas rows 0–1 are strides, 2–3 are attacks. Reach is measured from the
// centre of the impact pose to the leading claw, knuckle, jaw or blade.
const eliteArt={
  6:{size:.55,reach:57,height:17,ink:'#ff6938'},
  7:{size:.64,reach:67,height:15,ink:'#95ffb2'},
  8:{size:.67,reach:78,height:71,ink:'#ff5339'},
  9:{size:.62,reach:70,height:76,ink:'#aceeff'},
  10:{size:.61,reach:66,height:14,ink:'#ff9938'},
  11:{size:.59,reach:51,height:63,ink:'#73ffeb'},
  12:{size:.63,reach:72,height:60,ink:'#ffcc83'},
  13:{size:.60,reach:61,height:63,ink:'#ffdf6c'},
  14:{size:.61,reach:49,height:69,ink:'#d5fc75'},
  15:{size:.64,reach:73,height:63,ink:'#ffbc44'},
  16:{size:.62,reach:72,height:79,ink:'#fff1b1'},
  17:{size:.66,reach:63,height:76,ink:'#dc84ff'},
  18:{size:.59,reach:71,height:64,ink:'#bdf6ff'},
  19:{size:.60,reach:68,height:79,ink:'#4fffe4'},
  20:{size:.65,reach:73,height:24,ink:'#ff661c'}
}
const eliteScale=z=>z.boss?1.35:z.kind===METEOR?1.16:z.kind===IRON&&z.armor?1.08:1
function eliteCel(k,n,x,y,scale,angle,pulse){
  const key='elite'+k,m=scale*eliteArt[k].size
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  jointPainter(images[key],key,pulse)([n%3*252,Math.floor(n/3)*252,252,252,-126*m,-250*m,252*m,252*m])
  ctx.restore()
}
function elitePose(z,s,pulse){
  const {kind:k,x,r,wind,bite,stun,landing,ritual}=z,y=Y(r)
  const art=eliteArt[k],g=z.gait??z.step
  const phase=g*(k===6?1.48:k===19?1.32:k===7&&z.hp<z.max/2?1.35:1)
  const walk=Math.floor(phase*3/Math.PI)%6
  const a=wind>0?.29-wind:bite>0?.91-bite:-1
  if(k===IRON&&!z.armor){
    if(a>=0&&!stun)grabPose(z,x+s*(pulse*9+10),y,.325*s,pulse)
    else paintFrame(walkerFrames[walk],x+s*pulse*10,y,s*(walk<3?.377:.356),pulse)
    return
  }
  let n=walk,dx=0,dy=0,angle=.022*Math.sin(phase)
  const casting=ritual>0||k===CLOCK&&z.spell<=1.5&&!z.ice
  if(z.leap>0){
    const t=unit(1-z.leap/.52)
    n=t<.09?6:t<.24?7:t<.76?8:t<.91?2:6
    dy=-112*Math.sin(Math.PI*t);angle=.19*Math.cos(Math.PI*t)
  }else if(landing>0&&k!==19){
    if(k===METEOR)n=landing>.33?6:landing>.16?10:11
    if(k===13)n=landing>.42?11:landing>.2?8:6
    if(k===16){n=landing>.15?11:6;dy=-21*(landing/.42)**2}
    angle=-.055*Math.sin(landing*9)
  }else if(stun>0){
    n=6;angle=.075*unit(stun/.28)
  }else if(casting&&(a<.08||a>.52)){
    n=k===12?9:11;angle=k===CLOCK?0:.035*Math.sin(ritual*6)
  }else if(a>=0){
    // Exactly one contact pose begins on the damage tick. Use the last
    // measured separation during follow-through even if the pet retreated.
    const lift=unit(a/.19),drive=unit((a-.19)/.10),release=unit((a-.34)/.34)
    const push=drive*drive*(3-2*drive)*(1-release*release*(3-2*release))
    const gap=(z.reach??(z.boss?150:105))/s
    n=wind>0?(a<.085?6:a<.175?7:8):a<.415?9:a<.56?10:6
    if(k===10&&n===6||a>=.56&&(k===18||k===19||a<.73&&(k===6||k===7||k===9)))n=11
    const coil=Math.sin(Math.PI*lift)
    dx=6*coil+push*(art.reach-gap+32/s)
    angle=.054*coil-.028*Math.sin(release*Math.PI)
    if(k===11||k===14||k===13){angle-=.09*push;dx+=5*push}
    if(k===6||k===7||k===10)angle-=.032*push
  }
  if(k===19&&landing>0&&!calm){
    ctx.save();ctx.globalAlpha*=landing
    eliteCel(k,n,x+70*(.38-landing),y-9,s,angle,.55);ctx.restore()
  }
  // The ranged chain supplies its own moving anchor. Hide the short one.
  const throwing=k===12&&ritual>0&&n===9
  if(throwing){
    ctx.save();ctx.beginPath();ctx.rect(x-42*s,y-220*s,190*s,226*s);ctx.clip()
  }
  eliteCel(k,n,x+(dx+5*pulse)*s,y+dy,s,angle+.047*pulse,pulse)
  if(throwing)ctx.restore()
  if(calm||z.ice)return
  ctx.save();ctx.translate(x+dx*s,y+dy);ctx.scale(s,s)
  if(k===7&&z.hp<z.max/2)glint(24,-108,10+4*Math.sin(beat*12),beat*5,'#afffc7')
  if(k===10&&n<6)glint(-9,-61,6+3*Math.cos(phase*2),phase,'#fff08a')
  if(k===15&&n<6)cog(36,-104,13,phase*.48)
  if(k===15&&ritual>0)cog(36,-104,14,ritual*9)
  if(k===17&&ritual>0)ring(0,-93,92+28*ritual,74+28*ritual,'#dc92ff',4*ritual)
  if(a>=.29&&a<.52&&!stun&&!z.leap&&!throwing){
    const u=(a-.29)/.23
    ctx.translate(-art.reach,-art.height);ctx.globalAlpha*=(1-u)*.85
    if(k===7||k===10){
      ring(0,8,14+33*u,6+8*u,art.ink,3)
      ctx.strokeStyle='#85432f';ctx.lineWidth=3
      for(let i=-1;i<=1;i+=2){
        ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(i*20,11);ctx.lineTo(i*14,16);ctx.lineTo(i*41,22);ctx.stroke()
      }
    }else if(k===6||k===8||k===19||k===20){
      const rise=k===19?-1:1
      ctx.scale(1,rise)
      ctx.rotate(k===8?-.96:0)
      for(let i=0;i<(k===6||k===8?3:1);i++){
        const d=i*7
        ctx.beginPath();ctx.moveTo(38+d,-64+u*40)
        ctx.quadraticCurveTo(-10+d,-35,d,12+u*10)
        ctx.quadraticCurveTo(d,-31,38+d,-64+u*40)
        ctx.fillStyle=art.ink;ctx.fill()
      }
    }else if(k===16||k===17){
      ring(0,0,6+13*u,9+25*u,art.ink,4)
    }else if(k===9||k===15||k===18){
      glint(0,0,19,.5+u,art.ink);glint(12*u,-20*u,8,u,'#fff9cd')
    }
  }
  ctx.restore()
}
