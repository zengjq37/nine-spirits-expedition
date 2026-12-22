let audio, audible=true
function settings(){
  write($('#motion'),calm?'画面震动 · 关':'画面震动 · 开')
  write($('#music'),profile.music===false?'配乐 · 关':'配乐 · 开')
}
$('#motion').onclick=()=>{calm=!calm;profile.calm=calm;settings();save()}
$('#music').onclick=()=>{profile.music=profile.music===false;settings();save()}
// A soft plucked melody; advance with game time and leave room for combat cues.
const theme=[0,4,7,11,9,7,4,2,0,4,9,7,4,2,-3,-1]
function score(last){
  if(!audio||!audible||profile.music===false)return
  const duration=wave===4?.30:.38
  const i=Math.floor(elapsed/duration)
  if(i===Math.floor(last/duration))return
  const note=theme[i%theme.length],transpose=[0,5,-3,3,-2,7,2,8,-5,-2,4,-4,9][Math.floor(level/4)]
  const hz=220*2**((note+transpose)/12)
  ping(hz,.42,hz,.027)
  if(i%4===0)ping(hz/2,.65,hz/2,.048)
}

function ping(freq,len=.09,end=freq*1.4,vol=.05){
  if(!audible||!window.AudioContext)return
  audio??=new AudioContext()
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
  o.frequency.setValueAtTime(freq,t)
  o.frequency.exponentialRampToValueAtTime(end,t+len)
  g.gain.setValueAtTime(vol,t)
  g.gain.exponentialRampToValueAtTime(.0001,t+len)
  o.connect(g).connect(audio.destination)
  o.start(t);o.stop(t+len)
}
// Short noise and formant layers for punches, paws and the undead.
let noise
function thump(pitch,duration=.17,level=.13){
  if(!audible||!audio)return
  if(!noise){
    noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
    const a=noise.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  }
  const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),t=audio.currentTime
  s.buffer=noise
  f.type='bandpass';f.Q.value=1
  f.frequency.setValueAtTime(pitch,t)
  f.frequency.exponentialRampToValueAtTime(pitch*.28,t+duration)
  g.gain.setValueAtTime(level,t)
  g.gain.exponentialRampToValueAtTime(.001,t+duration)
  s.connect(f).connect(g).connect(audio.destination)
  s.start(t);s.stop(t+duration)
}
function crowCall(){
  if(!audible||!audio)return
  for(const [delay,pitch] of [[0,465],[.54,413]]){
    const t=audio.currentTime+delay
    const f=audio.createBiquadFilter(),g=audio.createGain()
    f.type='bandpass';f.frequency.value=1490;f.Q.value=2.8
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(.28,t+.035)
    g.gain.linearRampToValueAtTime(.19,t+.26)
    g.gain.exponentialRampToValueAtTime(.001,t+.42)
    f.connect(g).connect(audio.destination)
    for(const hz of [pitch,pitch+29]){
      const o=audio.createOscillator()
      o.type='sawtooth'
      o.frequency.setValueAtTime(hz*.79,t)
      o.frequency.linearRampToValueAtTime(hz*1.12,t+.06)
      o.frequency.linearRampToValueAtTime(hz,t+.25)
      o.frequency.exponentialRampToValueAtTime(hz*.57,t+.41)
      o.connect(f);o.start(t);o.stop(t+.42)
    }
  }
}
function growl(base){
  if(!audible||!audio)return
  const t=audio.currentTime
  for(const pitch of [base,base*1.016]){
    const o=audio.createOscillator(),f=audio.createBiquadFilter(),g=audio.createGain()
    o.type='sawtooth'
    o.frequency.setValueAtTime(pitch,t)
    o.frequency.linearRampToValueAtTime(pitch*1.27,t+.21)
    o.frequency.linearRampToValueAtTime(pitch*.68,t+.72)
    f.type='bandpass';f.frequency.value=510;f.Q.value=3.5
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(.09,t+.12)
    g.gain.linearRampToValueAtTime(0,t+.75)
    o.connect(f).connect(g).connect(audio.destination);o.start(t);o.stop(t+.76)
  }
}
