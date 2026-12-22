const art=/*ART*/, $=s=>document.querySelector(s), images={}
for(const key in art){
  images[key]=new Image()
  images[key].src=art[key]
}
document.querySelectorAll('[data-art]').forEach(el=>el.src=art[el.dataset.art])
const game=$('#game')
// Prefer software-backed surfaces from the first frame. WebView2 can lose the
// accelerated battle layer under sustained 2x combat, leaving only the scenery.
const battleContext=surface=>surface.getContext('2d',{willReadFrequently:true})
let canvas=$('canvas'),ctx=battleContext(canvas)
function resize(){
  game.style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1800,innerHeight/1024)+')'
}
onresize=resize
resize()
