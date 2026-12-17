function createReader(root){
 const ui=document.createElement('div')
 ui.id='reader'
 ui.innerHTML='<span><b></b></span><button aria-live="polite"></button><i></i>'
 root.prepend(ui)
 const btn=ui.querySelector('button'),num=ui.querySelector('b')
 let pos=0,target=0,drag=null,arrive=0,zoom=-1,ready=false,previous=-1,speed=0
 const clamp=x=>Math.min(1,Math.max(0,x))
 const api={pos:0,settle:0,box:null,reset,step,advance,back:()=>turn(-1)}
 let wheelSum=0,wheelAt=-Infinity,consumed=false
 root.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY||root.hidden)return
  e.preventDefault()
  const now=performance.now()
  if(now-wheelAt>180){wheelSum=0;consumed=false}
  wheelAt=now
  if(consumed||!ready||drag||zoom>=0||Math.abs(pos-target)>.22)return
  wheelSum+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  if(Math.abs(wheelSum)>=40){turn(Math.sign(wheelSum));consumed=true}
 },{passive:false})
 function reset(){
  wheelAt=-Infinity;consumed=false;wheelSum=0
  pos=target=arrive=speed=0;zoom=previous=-1;drag=null;ready=false;api.box=null
  api.pos=api.settle=0;root.style.cursor='';root.classList.add('reading');root.classList.remove('holding','visible')
 }
 function turn(d){
  if(!ready||zoom>=0||drag||Math.abs(pos-target)>.22)return
  target=Math.min(3,Math.max(0,target+d))
 }
 function advance(){turn(1)}
 btn.onclick=advance
 function step(t,dt,reduced){
  if(t<3.65)return Math.min(3.65,t+dt)
  arrive+=reduced?1:dt
  const f=clamp(arrive/.53)
  api.settle=f*f*(3-2*f)
  ready=f>=.8
  if(reduced&&!drag){pos=target;speed=0}
  if(!drag){
   const delta=pos-target,rate=9.6,decay=Math.exp(-rate*dt),s=speed+rate*delta
   pos=target+(delta+s*dt)*decay;speed=(speed-rate*s*dt)*decay
   if(Math.abs(pos-target)<.002){pos=target;speed=0}
  }
  api.pos=pos
  if(!drag&&target===3&&pos===3&&zoom<0)zoom=reduced?2:0
  if(zoom>=0){zoom+=dt;root.classList.remove('visible','reading');return 4.52+zoom}
  const stage=Math.min(2,Math.round(pos))
  if(previous!==stage){
   num.textContent=['COVER','01 / 02','02 / 02'][stage]
   btn.textContent=['点击封面或下滚翻页','左拖或点击右页','翻页进入首页'][stage]
   previous=stage
  }
  ui.style.setProperty('--progress',(pos/3*100)+'%')
  root.classList.toggle('visible',ready)
  return 3.65
 }
 function hit(e){
  const b=api.box
  if(!ready||!b||zoom>=0||target===3||Math.abs(pos-target)>.22)return 0
  const x=e.clientX-b.x,y=e.clientY-b.y
  const u=(x*Math.cos(b.a)+y*Math.sin(b.a))/b.k+b.p,v=(y*Math.cos(b.a)-x*Math.sin(b.a))/b.k
  if(Math.abs(v)>180||Math.abs(u)>250)return 0
  return u>=0?1:target>0?-1:0
 }
 root.onpointerdown=e=>{
  if(e.target!==root||drag||e.button!==0)return
  const dir=hit(e);if(!dir)return
  pos=target;speed=0
  root.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,t:e.timeStamp,v:0,dir,start:target,span:Math.min(innerWidth*.53,api.box.k*(target===0?222:320)),dist:0}
  root.classList.add('holding');root.style.cursor='grabbing'
 }
 root.onpointermove=e=>{
  if(!drag){root.style.cursor=hit(e)?'grab':'';return}
  if(e.pointerId!==drag.id)return
  const d=drag,dx=d.x-e.clientX
  d.dist=Math.max(d.dist,Math.hypot(dx,d.y-e.clientY))
  d.v=.45*d.v+.55*(d.last-e.clientX)/Math.max(5,e.timeStamp-d.t);d.t=e.timeStamp;d.last=e.clientX
  const f=clamp(dx*d.dir/d.span)
  pos=d.start+d.dir*(.5-Math.asin(1-2*f)/Math.PI)
 }
 function release(e){
  if(!drag||e.pointerId!==drag.id)return
  const d=drag,v=e.timeStamp-d.t<115?d.v*d.dir:0
  const commit=e.type==='pointerup'&&(d.dist<6||Math.abs(pos-d.start)+Math.max(-.25,Math.min(.26,v*.31))>.46)
  target=d.start+(commit?d.dir:0);drag=null;speed=0
  root.classList.remove('holding');root.style.cursor=''
 }
 window.addEventListener('blur',()=>{if(drag)release({pointerId:drag.id,type:'pointercancel'})})
 root.onpointerup=root.onpointercancel=root.onlostpointercapture=release
 return api
}
