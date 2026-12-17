function createPaperTurn(plate,reduced,home,paintHome){
 let drag=null,pick=null,holdU=360,holdV=325
 let fu=0,fv=0,cornerU=0,cornerV=0
 let rise=0,shift=0,pull=0
 function movePaper(dt){
  // Never transplant a live crease to a new corner.
  const switching=drag&&(cornerU!==drag.cu||cornerV!==drag.cv)&&Math.hypot(fu,fv)>1
  const k=reduced()?1:1-Math.exp(-dt*(switching?32:drag?18:13))
  if(drag&&!switching){cornerU=drag.cu;cornerV=drag.cv}
  fu+=((switching?0:drag?.fu||0)-fu)*k
  fv+=((switching?0:drag?.fv||0)-fv)*k
  if(Math.hypot(fu,fv)<1&&!drag)fu=fv=0
  if(drag){
   const track=rise<1?1:k
   holdU+=(drag.u-holdU)*track;holdV+=(drag.v-holdV)*track
  }
  rise+=((drag?.height||0)-rise)*k
  shift+=((drag?.dx||0)-shift)*k
  pull+=((drag?.dy||0)-pull)*k
  if(!drag&&rise<.08)rise=shift=pull=0
 }
 let resumeLoop=null,linked=false,previous=0
 let burns=[]
 // Keep each scroll cycle reversible, including the roughness of each front.
 let peak=0,lastOrigin=null,tempo=1
 function origin(){
  let left=Math.random()<.5
  const v=24+Math.random()*602
  if(lastOrigin&&left===lastOrigin.left&&Math.abs(v-lastOrigin.v)<165)left=!left
  lastOrigin={left,v}
  return lastOrigin
 }
 function spark(start,where){
  return {...where,start,width:100+Math.random()*190,reach:245+Math.random()*160,
   speed:.58+Math.random()*1.24,seed:Math.random()*80}
 }
 function ignite(){
  const first=origin()
  tempo=.82+Math.random()*.42
  peak=0
  burns=[spark(0,first)]
  for(let i=1;i<=6;i++)burns.push(spark(.075*i+Math.random()*.07,
   {left:i%2?!first.left:first.left,v:Math.random()*650}))
 }

 const sheet=plate.querySelector('.folio'),g=sheet.getContext('2d')
 sheet.style.touchAction='none'
 let progress=0,frame=0,sequence=0,goal=0
 let returnClock=0,returning=false,scroll=0,lastWheel=0,restored=false
 let idle=0,start=0,time=0,px=0,py=0,mx=0,my=0,paper
 let grip=0,focusV=330,contactV=330,velocity=0,inkPull=0,trail=0
 function wheelRow(e){
  const scale=Math.min(innerWidth/(innerWidth/innerHeight<.84?1160:innerWidth/innerHeight<1.32?1380:1536),(innerHeight-30)/864)
  const y=(e.clientY-(innerHeight-28)/2)/scale
  const x=(e.clientX-innerWidth/2)/scale
  return 650*clamp((y+.27*x+355)/640)
 }
 const clamp=x=>Math.min(1,Math.max(0,x))
 function ease(x){x=clamp(x);return x*x*(3-2*x)}
 let seed=137
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const red='#a20018',ink='#1c1a22'
 function label(c,str,x,y,size,color=ink,weight=500){
  c.save()
  c.font=weight+' '+size+'px Arial,system-ui,sans-serif'
  c.letterSpacing=(size*.105)+'px'
  c.fillStyle=color;c.fillText(str,x,y);c.restore()
 }
 function line(c,x,y,a,b,color,width=1,q=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(x+(a-x)*q,y+(b-y)*q)
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function barcode(c,x,y,w,h){
  for(let i=0;i<w;i+=2)box(c,x+i,y,1+Math.sin(i*43)*.7,h,ink)
 }
 function engrave(){
  const mark=document.createElement('canvas')
  mark.width=540;mark.height=126
  const c=mark.getContext('2d')
  c.scale(3,3);c.fillStyle='#100f13'
  // Stencil cuts and worn edges in the bureau seal.
  c.beginPath()
  c.moveTo(1,6);c.lineTo(12,6);c.bezierCurveTo(30,6,30,32,12,32)
  c.lineTo(1,32);c.closePath();c.rect(6,11,6,16)
  c.moveTo(12,11);c.bezierCurveTo(23,11,23,27,12,27);c.closePath()
  c.fill('evenodd')
  c.beginPath()
  const emblem=[[27,32],[27,6],[32,6],[40,18],[48,6],[53,6],[53,32],[48,32],[48,15],[40,27],[32,15],[32,32]]
  for(const [x,y] of emblem)c.lineTo(x,y)
  c.fill()
  c.beginPath()
  c.moveTo(56,6);c.lineTo(68,6);c.bezierCurveTo(76,6,78,15,73,18)
  c.bezierCurveTo(80,22,77,32,68,32);c.lineTo(56,32);c.closePath()
  for(const y of [11,21]){
   c.moveTo(61,y);c.lineTo(68,y);c.bezierCurveTo(72,y,72,y+6,68,y+6)
   c.lineTo(61,y+6);c.closePath()
  }
  c.fill('evenodd')
  c.font='bold 8.8px Arial,sans-serif'
  ;['DREAM','MANAGEMENT','BUREAU'].forEach((word,i)=>c.fillText(word,92,13+i*9,68))
  box(c,82,6,.65,26,ink)
  c.clearRect(0,26,8,1.3)
  for(let i=0;i<340;i++)c.clearRect(random()*76,random()*30+4,random()**3*1.6,.2+random()*.52)
  return mark
 }
 const seal=engrave()
 function stock(){
  const surface=document.createElement('canvas');surface.width=1440;surface.height=1300
  const c=surface.getContext('2d');c.scale(2,2)
  const gradient=c.createLinearGradient(0,0,688,180)
  ;['#cfced6','#eeedf2','#fbfaff','#e6e6ed','#fbfaff','#cac9d1'].forEach((v,i)=>gradient.addColorStop(i/5,v))
  box(c,0,0,720,650,gradient)
  for(let i=0;i<39000;i++)box(c,random()*720,random()*650,random()*6,.55,i%2?'#33304711':'#ffffffa0')
  for(let y=85;y<650;y+=27)line(c,32,y,698,y,'#6764772e',.75)
  line(c,46,0,46,650,'#ac233832')
  label(c,'DIARY  // No.',65,70,21)
  label(c,'137',233,70,22,red,600)
  line(c,65,84,638,84,'#443e5155',.8)
  ;['DATE   : 20XX.08.23','SUBJECT : Record','NOTE   :'].forEach((str,i)=>label(c,str,61,128+i*25,15))
  // Pressure varies along each connected stroke. Broken ink leaves paper fibres visible.
  c.lineCap='round'
  for(let j=0;j<8;j++){
   let x=66+random()*35,y=240+j*44
   const end=415+random()*210
   while(x<end){
    const run=3+Math.floor(random()*7)
    for(let i=0;i<run;i++){
     const dx=4+random()*7,up=random()<.17?12+random()*15:random()*6
     const down=random()<.13?10+random()*9:random()*2
     const base=y+Math.sin(.046*x+j)*1.6+random()*1.4
     c.beginPath();c.moveTo(x,base)
     c.bezierCurveTo(x+dx*.55,base-1,x+dx+up*1.04,base-up-4,x+dx+up*.83,base-up)
     c.bezierCurveTo(x+dx+up*.72,base-up*.6,x+dx-down*1.08-4,base+down+3,x+dx,base)
     c.strokeStyle='rgba(28,24,32,'+(.32+random()*.53)+')'
     c.lineWidth=.4+random()*.65;c.stroke()
     if(up>12)line(c,x+1,base-4,x+dx+9,base-6,'#14131d99',.62)
     x+=dx
    }
    x+=9+random()*16
   }
  }
  for(let i=0;i<5200;i++)box(c,random()*700,200+random()*420,random()*4,.8,'#ffffff8f')
  return surface
 }
 const grain=Array.from({length:651},()=>random()-.5)
 // Uneven patches of bonded fibres release together, then separate in flight.
 const patches=Array.from({length:39},(_,i)=>({
  row:(i+random())*650/39,span:12+random()*54,phase:random()*28,
  rate:.09+random()*.22,drift:random()*140-85,depth:random()*400-186,
  strength:random()**2,ruby:random()<.18
 }))
 const fragments=[]
 for(const patch of patches){
  const count=10+Math.floor(patch.strength*24)
  for(let i=0;i<count;i++){
   const v=Math.round(Math.max(0,Math.min(650,patch.row+(random()-.5)*patch.span)))
   const r=1.5+random()**3.4*23
   const wide=r*(.48+random()**2*2.65)
   const outline=[[-wide,-r*.7],[wide*random(),-r],[wide,-r*random()],[wide*(.2+random()*.8),r],[-wide*.85,r*random()]]
   fragments.push({patch,v,r,wide,outline,thickness:.4+r*random()*.34,
    phase:random(),rate:.075+random()*.2,spin:random()*6-3,roll:random()*5-2.5,
    reach:45+random()**2*188,height:random()*158-90,depth:random()*236-98,
    ruby:patch.ruby||random()<.045,ink:random(),delay:random()*52})
  }
 }
 function noise(x){
  const i=Math.floor(x),f=ease(x-i)
  return grain[i%651]*(1-f)+grain[(i+1)%651]*f
 }
 function polygon(points,color){
  g.beginPath();g.moveTo(points[0][0],points[0][1])
  for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1])
  g.closePath();g.fillStyle=color;g.fill()
 }
 const flecks=Array.from({length:540},()=>({
  v:Math.floor(random()*650),speed:.11+random()*.19,phase:random(),
  size:.42+random()**3*2.15,depth:random()*280-125,dx:random()*176,dy:random()*138-93
 }))
 const rails=[
  [294,315,488,594],[294,315,584,221],[410,168,423,99],[423,99,802,115],
  [486,704,480,748],[480,748,1100,759],[1100,759,1151,390],
  [1198,459,1299,466],[1299,466,1294,612],[1294,612,896,627],
  [338,566,399,136],[353,479,633,494],[977,135,1191,143]
 ]
 function draw(){
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2,2400/w,Math.sqrt(2700000/(w*h))),mobile=w/h<.84,compact=w/h<1.32
  if(!w||h<=30)return
  if(sheet.width!==Math.round(w*d)||sheet.height!==Math.round(h*d)){sheet.width=Math.round(w*d);sheet.height=Math.round(h*d)}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h)
  const s=Math.min(w/(mobile?1160:compact?1380:1536),(h-30)/864),ox=w/2-768*s,oy=(h-28)/2-432*s
  const clock=returning?returnClock:time
  const intro=reduced()?2:time
  const bridge=linked?ease(intro/.68):1
  const seat=ease((intro-.83)/.97)
  const fade=linked?ease(intro/.63):1
  if(linked&&bridge<1){
   const now=performance.now()
   paintHome(bridge,Math.min(.05,(now-previous)/1000))
   previous=now
  }
  sheet.style.opacity=String(ease(intro/.28))

  if(linked&&intro<=0)return
  g.save();g.globalAlpha=fade
  const bg=g.createLinearGradient(0,h,w*.87,0)
  bg.addColorStop(0,'#9d9ca9');bg.addColorStop(.48,'#c9c8d1');bg.addColorStop(.78,'#e6e5ec');bg.addColorStop(1,'#cfced7')
  box(g,0,0,w,h,bg)
  const shade=g.createRadialGradient(w*.57,h*.42,0,w*.57,h*.42,w*.62)
  shade.addColorStop(0,'#ffffff69');shade.addColorStop(1,'#45405209')
  box(g,0,0,w,h,shade)
  const phase=clock*Math.PI/14
  const centerX=w*.51+Math.sin(phase)*w*.035+px*13
  const centerY=h*.47+Math.cos(phase)*h*.024+py*10
  for(let i=0;i<3;i++){
   const t=phase+i*1.25664
   g.beginPath()
   g.ellipse(centerX,centerY,w*(.33+i*.038),h*(.18+i*.037),-.39+Math.sin(t)*.12,t,t+2.74)
   g.strokeStyle=i===2?'#8e112528':'#39456524';g.lineWidth=.75;g.stroke()
  }
  for(let x=0;x<w;x+=48)line(g,x,0,x,h,'#ffffff27',.6)
  for(let y=0;y<h;y+=38)line(g,0,y,w,y,'#ffffff23',.6)
  g.restore();g.save();g.translate(ox,oy);g.scale(s,s)
  g.save()
  // Match the homepage axes in CSS pixels, independent of paper projection.
  const axis=.76/s, marker=.75/s
  rails.forEach(([x,y,a,b],i)=>{
   const shift=px*8+Math.sin(phase)*4
   const q=ease((intro-i*.031)/.53)
   line(g,x+shift,y,a+shift,b,i>=10?'#920d2544':i>=7?'#99052064':i<2?'#26354878':'#3142545b',axis,q)
   if(i===3||i===5){
    const head=.5+.48*Math.sin(phase+i)
    const mid=x+shift+(a-x)*head
    const top=y+(b-y)*head
    g.globalAlpha=q*.55
    line(g,mid-6,top,mid+6,top,ink,marker)
    line(g,mid,top-8,mid,top+8,ink,marker)
    g.globalAlpha=1
   }
  })
  const ringX=mobile?1085:1195
  g.beginPath();g.arc(ringX,352,244,-1.7+phase*.12,-1.7+phase*.12+5.65*ease(intro/.98))
  g.strokeStyle='#af143059';g.lineWidth=.75/s;g.stroke()
  g.restore()
  g.save();g.globalAlpha=ease((intro-.26)/.98)
  const hair=axis
  for(const x of [390,1186]){
   const slide=px*13+Math.sin(phase)*9
   line(g,x+slide,28,x-137+slide,819,'#8d0b2459',hair)
  }
  for(const [x,y] of [[479,100],[1074,759],[1298,466]]){
   line(g,x-10,y,x+10,y,'#15182088',marker);line(g,x,y-12,x,y+12,'#15182088',marker)
  }
  if(mobile){
   for(let j=0;j<5;j++)for(let i=0;i<15;i++)box(g,443+i*11,823+j*10,2.6,2.6,'#2421308a')
   barcode(g,1122,802,120,8)
  }
  g.restore()
  // Curved paper in book coordinates, projected through a moving pinhole camera.
  if(seat>0){
  const lift=1-seat,drift=reduced()?0:Math.sin(clock*.77)*1.2
  const cameraX=px*(tilting?.105:.042)+lift*.31+progress*.18
  const cameraY=py*(tilting?.09:.034)-lift*.36
  const cx=Math.cos(cameraX),sx=Math.sin(cameraX),cy=Math.cos(cameraY),sy=Math.sin(cameraY)
  // Project a bent sheet around its centre. Both edges curl independently.
  // Shared falloff links the fold and ink to the row touched by the reader.
  const influence=Array.from({length:651},(_,i)=>Math.exp(-(((i-focusV)/137)**2)))
  const strain=progress-inkPull
  function point(u,v,z=0){
   const t=clamp(v/650),a=clamp(u/720)
   const fold=37*Math.sin(t*3.12)*Math.cos(a*2.1)+28*a**5+15*(1-t)**6
   const local=influence[Math.max(0,Math.min(650,Math.round(v)))]
   const bend=local*(grip*25+progress*39+strain*64)*Math.min(1,a*a*2)
   const weight=rise?Math.exp(-((u-holdU)**2+(v-holdV)**2)/195000):0
   const up=rise*(.12+.88*weight)
   const depth=up+z+fold+bend+3*Math.sin(5*a+clock*.82)*Math.sin(t*3.14)
   const x=shift*(.25+.75*weight)-397-bend*.52+.88*u+.477*v-24*Math.sin(t*3.14)*(1-a)
   const y=pull*(.25+.75*weight)-up*.26-248-.237*u+.858*v+15*Math.sin(a*3.14)-10*t*a
   const rx=x*cx+depth*sx,rz=depth*cx-x*sx
   const ry=y*cy-rz*sy,viewZ=rz*cy+y*sy
   const k=2050/Math.max(880,2050-viewZ)
   return [768+(rx+px*3-lift*98)*k,432+(ry-viewZ*.16+py*3+lift*74+drift)*k,viewZ,up]
  }
  // The same moving front cuts the writing, stains the fibres and emits the particles.
  const edge=[],leftEdge=[],leftHeat=[],rightHeat=[]
  for(const burn of burns){
   const p=clamp((inkPull-burn.start)/(1-burn.start))
   burn.amount=p*burn.speed/(1+p*(burn.speed-1))
  }
  for(let v=0;v<=650;v++){
   let left=0,right=0
   for(const burn of burns){
    const amount=burn.amount
    if(!amount)continue
    const radius=Math.sqrt(amount)
    const offset=(v-burn.v)/(burn.width*radius)
    if(Math.abs(offset)>=1)continue
    const rough=66*noise(burn.seed+v/46)+32*noise(burn.seed+v/10)+grain[v]*15
    const distance=(burn.reach+rough)*amount**.72*(1-offset*offset)**.74
    if(burn.left)left=Math.max(left,distance)
    else right=Math.max(right,distance)
   }
   const scale=Math.min(1,684/Math.max(1,left+right))
   leftEdge.push(left*scale);edge.push(720-right*scale)
   leftHeat.push(ease(left/31));rightHeat.push(ease(right/31))
  }
  g.save()
  if(seat<1){
   g.beginPath()
   for(let j=0;j<=650;j+=25)g.lineTo(...point(-175,j+100))
   for(let j=750;j>=-30;j-=10)g.lineTo(...point(-145+seat*1050,j))
   g.lineTo(...point(-175,-30));g.closePath();g.clip()
  }
  g.save();g.globalAlpha=fade*seat
  // Invert the current projection, including the cut-away silhouette.
  pick=(x,y)=>{
   if(seat<.98||returning)return null
   let u=360,v=325
   for(let i=0;i<5;i++){
    const [a,b]=point(u,v),[c,d]=point(u+1,v),[e,f]=point(u,v+1)
    const det=(c-a)*(f-b)-(d-b)*(e-a)
    if(Math.abs(det)<.01)return null
    const dx=(x-ox)/s-a,dy=(y-oy)/s-b
    u+=(dx*(f-b)-dy*(e-a))/det
    v+=(dy*(c-a)-dx*(d-b))/det
    if(u< -300||u>1020||v< -300||v>950)return null
   }
   const j=Math.round(v)
   return j>=0&&j<=650&&u>=leftEdge[j]&&u<=edge[j]?{u,v,s}:null
  }
  // Area light from upper left. Sample a wider penumbra where the sheet lifts.
  // Split the actual surviving sheet at the moving crease in paper coordinates.
  const length=Math.hypot(fu,fv),folding=length>1
  const nu=folding?fu/length:0,nv=folding?fv/length:0
  const reach=length*.5
  const radius=Math.min(23,reach*.27)
  const distance=(u,v)=>reach-(u-cornerU)*nu-(v-cornerV)*nv
  function reverse(u,v,z=0){
   const q=Math.max(0,distance(u,v))
   const theta=Math.min(Math.PI/2,q/radius)
   const flat=Math.max(0,q-radius*Math.PI/2)
   const offset=q+radius*(1-Math.cos(theta))+flat*.98
   const height=radius*Math.sin(theta)+flat*.16
   return point(u+nu*offset,v+nv*offset,height+z)
  }
  let face,flap
  if(folding){
   const rim=[]
   for(let j=0;j<=650;j+=2)rim.push([leftEdge[j],j])
   for(let i=1;i<90;i++)rim.push([leftEdge[650]+(edge[650]-leftEdge[650])*i/90,650])
   for(let j=650;j>=0;j-=2)rim.push([edge[j],j])
   for(let i=89;i>0;i--)rim.push([leftEdge[0]+(edge[0]-leftEdge[0])*i/90,0])
   face=[];flap=[]
   let a=rim.at(-1),da=distance(...a)
   for(const b of rim){
    const db=distance(...b)
    if((da>0)!==(db>0)){
     const f=da/(da-db)
     const cross=[a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]
     face.push(cross);flap.push(cross)
    }
    ;(db>0?flap:face).push(b)
    a=b;da=db
   }
   // Subdivide the crease so it follows the curvature of the rest of the page.
   for(const loop of [face,flap]){
    for(let i=loop.length-1;i>=0;i--){
     const a=loop[i],b=loop[(i+1)%loop.length]
     const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/12)
     for(let k=count-1;k>0;k--)loop.splice(i+1,0,[a[0]+(b[0]-a[0])*k/count,a[1]+(b[1]-a[1])*k/count])
    }
   }
  }
  function trace(loop,project){
   g.beginPath()
   for(const [u,v] of loop)g.lineTo(...project(u,v))
   g.closePath()
  }
  const contour=folding?face.map(([u,v])=>point(u,v)):[]
  if(!folding){
  for(let j=0;j<=650;j+=5)contour.push(point(leftEdge[j],j))
  for(let i=1;i<24;i++)contour.push(point(leftEdge[650]+(edge[650]-leftEdge[650])*i/24,650))
  for(let j=650;j>=0;j-=5)contour.push(point(edge[j],j))
  for(let i=23;i>0;i--)contour.push(point(leftEdge[0]+(edge[0]-leftEdge[0])*i/24,0))
  }
  const samples=8
  g.fillStyle='#15121f'
  g.globalAlpha=fade*seat*.35/samples
  for(let i=0;i<samples;i++){
   const r=Math.sqrt((i+.5)/samples),ax=.32+.35*r*Math.cos(i*2.4),ay=.65+.37*r*Math.sin(i*2.4)
   g.beginPath()
   for(const [x,y,z,up] of contour){
    const gap=18+Math.max(0,z-up)*.37+up
    g.lineTo(x+gap*ax,y+gap*ay)
   }
   g.closePath();g.fill()
  }
  g.globalAlpha=fade*seat*.31;g.shadowOffsetX=3000*s*d
  g.shadowColor='#161426aa';g.shadowBlur=(17+rise*.16)*s*d
  g.beginPath()
  for(const [x,y,z,up] of contour)g.lineTo(x-3000+up*.24,y+5+up*.57)
  g.closePath();g.fill()
  g.restore()
  const front=ease((inkPull-.012)/.085)
  const surge=velocity>0?grip*ease(velocity/1.8):0
  const surfacePoint=(u,v,z)=>folding&&distance(u,v)>0?reverse(u,v,z):point(u,v,z)
  const flight=[]
  for(const piece of front?fragments:[]){
   const {patch,v,phase,rate}=piece
   const left=leftHeat[v]>0&&(rightHeat[v]===0||phase<.5)
   const heat=left?leftHeat[v]:rightHeat[v]
   if(!heat)continue
   const boundary=left?leftEdge[v]:edge[v]
   const burst=noise(34+patch.phase+clock*patch.rate)
   const age=(1+phase+clock*rate+burst*.18)%1
   const release=age*age
   const local=influence[v]
   const lag=(inkPull-trail)*local
   const impulse=release*(1+burst*.83+surge*.68)+lag*.92
   const u=boundary+(left?-1:1)*(piece.reach*impulse+age*53-piece.delay)
   const row=v+(piece.height+patch.drift)*impulse+16*age*noise(clock*.72+patch.phase)
   const z=(piece.depth+patch.depth)*impulse+age*38+surge*age*58+local*(grip*18+lag*258)
   const alpha=front*ease(age/.15)*(1-ease((age-.55)/.45))*heat
   if(alpha<.01)continue
   const center=surfacePoint(u,row,z)
   flight.push({piece,boundary,u,row,z,age,alpha,center,angle:impulse+lag+burst*.25})
  }
  flight.sort((a,b)=>a.center[2]-b.center[2])
  function drawShard({piece,boundary,u,row,z,age,alpha,angle,center}){
   const {spin,roll,outline,thickness,r,wide,ruby}=piece
   const yaw=spin*angle,pitch=roll*angle
   const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch)
   const scale=1-.47*age*age
   // Each prism has two caps and five bevel faces in the paper's own 3D space.
   function vertex(x,y,h){
    const dy=y*cb-h*sb,dz=y*sb+h*cb
    return surfacePoint(u+(x*ca+dz*sa)*scale,row+dy*scale,z+(dz*ca-x*sa)*scale)
   }
   const upper=outline.map(([x,y])=>vertex(x,y,thickness))
   const lower=outline.map(([x,y])=>vertex(x,y,-thickness))
   const cap=upper[0][2]>lower[0][2]?upper:lower
   const base=cap===upper?lower:upper
   const glint=Math.max(0,sa*cb*.48-sb*.66+ca*cb*.56)
   g.globalAlpha=alpha*(.38+.45*piece.ink)
   for(let i=0;i<cap.length;i++){
    const j=(i+1)%cap.length,a=cap[i],b=cap[j],c=base[i]
    if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)continue
    polygon([a,b,base[j],c],ruby?'#650819':i%2?'#32323d':'#858691')
   }
   g.globalAlpha=alpha*(ruby?.66:.24+piece.ink*.47)
   polygon(cap,ruby?'#ae001b':piece.ink>.49?'#242430':'#d3d3df')
   if(r>9){
    g.save();g.clip()
    const a=vertex(wide,0,0),b=vertex(0,r,0)
    g.transform((a[0]-center[0])/wide,(a[1]-center[1])/wide,(b[0]-center[0])/r,(b[1]-center[1])/r,center[0],center[1])
    g.globalAlpha=alpha*(ruby?.11:.31)
    g.drawImage(paper,Math.max(0,Math.min(1280,2*(boundary-wide))),Math.min(1210,2*piece.v),wide*3,r*4,-wide,-r,2*wide,2*r)
    g.restore()
   }
   g.globalAlpha=alpha*glint*.68
   line(g,cap[0][0],cap[0][1],cap[1][0],cap[1][1],'#e4fdff',1.25)
  }
  for(const part of flight)if(part.z<0)drawShard(part)
  g.globalAlpha=seat
  {
   g.save();g.beginPath()
   for(let j=0;j<=650;j++)g.lineTo(...point(leftEdge[j],j))
   for(let i=1;i<36;i++)g.lineTo(...point(leftEdge[650]+(edge[650]-leftEdge[650])*i/36,650))
   for(let j=650;j>=0;j--)g.lineTo(...point(Math.max(0,edge[j]),j))
   for(let i=35;i>0;i--)g.lineTo(...point(leftEdge[0]+(edge[0]-leftEdge[0])*i/36,0))
   if(folding)trace(face,point)
   g.closePath();g.fillStyle='#e8e7ed';g.fill();g.clip()
   const du=36,dv=32.5
   const overlap=Math.max(.9,1.05/(s*d))
   for(let v=0;v<650;v+=dv){
    // A jagged edge can retreat and advance within the same texture strip.
    const limit=720
    for(let u=0;u<limit;u+=du){
     const [x,y]=point(u,v),b=point(u+du,v),c=point(u,v+dv)
     g.save();g.translate(x,y)
     g.transform((b[0]-x)/du,(b[1]-y)/du,(c[0]-x)/dv,(c[1]-y)/dv,0,0)
     g.drawImage(paper,u*2,v*2,du*2,dv*2,0,0,du+overlap,dv+overlap)
     g.restore()
    }
   }
   if(rise){
    const [x,y]=point(holdU,holdV)
    const light=g.createLinearGradient(x-330,y-285,x+330,y+285)
    for(const [at,color] of [[0,'#28233700'],[.24,'#ffffff78'],[.45,'#ffffff19'],[.69,'#211d335c'],[1,'#312e4100']])light.addColorStop(at,color)
    const mask=g.createRadialGradient(x,y,0,x,y,610)
    mask.addColorStop(0,'#ffffff60');mask.addColorStop(1,'#ffffff00')
    g.globalAlpha=rise/190
    g.fillStyle=light;g.fillRect(-300,-400,2200,1800)
    g.fillStyle=mask;g.fillRect(-300,-400,2200,1800)
    g.globalAlpha=1
   }
   if(inkPull>0)for(const side of [-1,1]){
    const border=side<0?leftEdge:edge,heat=side<0?leftHeat:rightHeat
    for(const [width,color] of [[92,'#433c4b14'],[44,'#30293629'],[18,'#241e2a55'],[6,'#100e1785']]){
     g.beginPath()
     for(let j=0;j<=650;j+=2){
      const rough=width*(.86+grain[(j+19)%651]*.58+.22*Math.sin(j*.077))
      g.lineTo(...point(border[j]-side*rough*heat[j],j))
     }
     for(let j=650;j>=0;j-=2)g.lineTo(...point(border[j],j))
     g.closePath();g.fillStyle=color;g.fill()
    }
   }
   if(folding&&flap.length){
    trace(flap,reverse)
    g.shadowBlur=(9+radius)*s*d;g.shadowColor='#211c32b0'
    g.shadowOffsetY=radius*.85*s*d;g.shadowOffsetX=radius*.42*s*d
    g.fillStyle='#272337';g.fill()
   }
   g.restore()
   if(folding&&flap.length){
    g.save()
    trace(flap,reverse)
    g.strokeStyle='#ffffffdd';g.lineWidth=2;g.stroke();g.clip()
    const begin=point(cornerU+nu*reach,cornerV+nv*reach)
    const end=reverse(cornerU,cornerV)
    const gloss=g.createLinearGradient(begin[0],begin[1],end[0],end[1])
    const roll=Math.min(.35,radius/reach)
    for(const [t,color] of [[0,'#a6a5b4'],[roll*.26,'#ffffff'],[roll,'#e4e3eb'],[.57,'#cac9d6'],[1,'#f5f4fa']])gloss.addColorStop(t,color)
    g.fillStyle=gloss;g.fillRect(-500,-600,2800,2300)
    // Faint reversed ink seen through the stock.
    g.globalCompositeOperation='multiply';g.globalAlpha=.30
    for(let v=0;v<650;v+=25)for(let u=0;u<720;u+=24){
     if(distance(u,v)<-36)continue
     const [x,y]=reverse(u,v),b=reverse(u+24,v),c=reverse(u,v+25)
     g.save();g.transform((b[0]-x)/24,(b[1]-y)/24,(c[0]-x)/25,(c[1]-y)/25,x,y)
     g.drawImage(paper,u*2,v*2,48,50,0,0,25,26);g.restore()
    }
    g.restore()
   }
  }
  for(const part of flight)if(part.z>=0)drawShard(part)
  for(const f of front?flecks:[]){
   const left=leftHeat[f.v]>0&&(rightHeat[f.v]===0||f.phase<.5)
   const heat=left?leftHeat[f.v]:rightHeat[f.v]
   if(!heat)continue
   const age=(clock*f.speed+f.phase)%1
   const spread=age*age*(1+surge*.75)+Math.max(0,inkPull-trail)*influence[f.v]
   const [x,y]=surfacePoint(left?leftEdge[f.v]-spread*f.dx:edge[f.v]+spread*f.dx,f.v+spread*f.dy,spread*f.depth)
   g.globalAlpha=front*heat*ease(age/.12)*(1-ease((age-.33)/.67))*.64
   g.fillStyle=f.phase<.12?red:ink
   g.beginPath();g.arc(x,y,f.size*(1-age*.48),0,Math.PI*2);g.fill()
  }
  g.restore()
  }
  if(!mobile){
   if(!compact)for(let j=0;j<11;j++)for(let i=0;i<3;i++){
    const tone=Math.sin(i*13+j*17)
    if(tone>-.45)box(g,139+i*23,138+j*12,22,12,'rgba(16,15,21,'+(.12+tone**4*.81)+')')
   }
   for(let i=0;i<20;i++)for(let j=0;j<5;j++)box(g,243+i*9,754+j*10,1.3,1.3,ink)
   if(!compact)barcode(g,1414,562,70,8)
  }
  g.restore()
  const unit=Math.max(w<520?.81:.96,s),pad=w*.034
  g.save();g.globalAlpha=ease((intro-.32)/.38)
  g.translate(pad,h*.042);g.scale(unit,unit)
  g.drawImage(seal,0,-8,170,40)
  line(g,196,26,213,11,red,1.6);line(g,204,26,221,11,red,1)
  g.restore()
  g.save();g.globalAlpha=ease((intro-.43)/.39)
  g.textAlign='right';label(g,'RD-137',w-pad,h*.07,18*unit,ink,700);label(g,'// REWRITTEN DIARY',w-pad,h*.07+22*unit,12*unit)
  g.textAlign='left'
  const left=compact?h*.158:h*.34
  ;['DIARY //','MEMORY //','IDENTITY //','OVERWRITE //'].forEach((str,i)=>{
   const reveal=ease((intro-.42-i*.095)/.36)
   g.save();g.globalAlpha*=reveal
   label(g,str,pad+13,left+i*21*unit+(1-reveal)*6,12*unit,ink,500)
   g.restore()
  })
  line(g,pad,left-15,pad,left+76*unit,'#31425470',.65,ease((intro-.31)/.48))
  g.save();g.translate(pad,mobile?h*.74:h*.7);g.scale(.58,1)
  const size=Math.min(w*.15,h*.25)
  g.fillStyle=red;g.font='bold '+size+'px Arial,sans-serif'
  g.beginPath();g.rect(-4,-size,size*1.4,size+8)
  g.moveTo(0,3);g.lineTo(size*1.25,-size*.34);g.lineTo(size*1.25,-size*.29);g.lineTo(0,12);g.closePath()
  g.clip('evenodd');g.fillText('01',0,0);g.restore()
  line(g,pad,mobile?h*.74:h*.7,pad+w*.15,mobile?h*.69:h*.575,red,2)
  const tag=mobile?h*.202:compact?h*.18:h*.379
  box(g,w-pad-185*unit,tag,185*unit,25*unit,red)
  label(g,'// DATA CORRUPTION',w-pad-174*unit,tag+18*unit,13*unit,'white')
  g.textAlign='right'
  const rowGap=Math.round(21*unit)
  const baseline=Math.round(Math.min(h*.86,h-104))
  const margin=Math.round(pad)
  g.textAlign='left'
  g.font='500 '+Math.max(10.5,12*unit)+'px "Consolas","Liberation Mono",monospace'
  const step=g.measureText('0').width
  const x=w-margin-21*step
  ;['ORIGINAL','OVERWRITE','UNKNOWN'].forEach((word,i)=>{
   const y=baseline-(2-i)*rowGap
   g.fillStyle=ink;g.fillText('LAYER[0'+(i+1)+']',x,y)
   g.fillStyle=i===2?red:ink
   g.fillText(':',x+10*step,y);g.fillText(word,x+12*step,y)
  })
  const pulse=reduced()?1:(1-Math.cos(clock*4.2))*.5
  g.save();g.globalAlpha*=.35+.65*pulse
  box(g,margin,baseline-10*unit,10*unit,10*unit,red)
  g.restore()
  label(g,'RECORDING'+'.'.repeat(reduced()?3:Math.floor(clock*3)%4),margin+19*unit,baseline,13*unit)
  g.restore()
 }
 function prepare(){
  if(paper)return
  paper=stock()
  if(typeof createImageBitmap==='function')createImageBitmap(paper).then(bitmap=>{paper=bitmap}).catch(()=>{})
 }
 window.addEventListener('resize',()=>{if(!plate.hidden)draw()})
 function enter(fromHome=false){
  linked=fromHome&&!reduced()
  prepare()
  start=performance.now()
  previous=start
  let last=start,painted=-Infinity
  function loop(now){
   if(plate.hidden||returning)return
   const calm=time>1.9&&!drag&&!rise&&!inkPull&&!goal&&Math.abs(mx-px)+Math.abs(my-py)<.01
   if(document.hidden||(calm&&now-painted<31)){idle=requestAnimationFrame(loop);return}
   painted=now
   time=reduced()?2:Math.max(0,(now-start)/1000)
   const dt=Math.min(.04,Math.max(0,now-last)/1000)
   last=now
   movePaper(dt)
   const lag=drag||rise||fu||fv?0:1-Math.exp(-dt*5)
   px+=(mx-px)*lag;py+=(my-py)*lag
   const rate=tempo*(16+11*grip)
   const delta=progress-goal,decay=Math.exp(-rate*dt)
   const slope=velocity+rate*delta
   progress=clamp(goal+(delta+slope*dt)*decay)
   velocity=(velocity-rate*slope*dt)*decay
   grip+=(Math.min(1,Math.abs(velocity)*.35)-grip)*(1-Math.exp(-dt*12))
   focusV+=(contactV-focusV)*(1-Math.exp(-dt*15))
   inkPull+=(progress-inkPull)*(1-Math.exp(-dt*17))
   trail+=(inkPull-trail)*(1-Math.exp(-dt*8))
   if(goal===0&&inkPull<.001)inkPull=0
   draw()
   if(!reduced())idle=requestAnimationFrame(loop)
  }
  resumeLoop=loop;loop(performance.now())
 }
 let swipe=null,zero=null,tilting=false,timeout,attempt=0
 const gyro=plate.querySelector('.gyro')
 const mobileInput=window.matchMedia?.('(any-pointer:coarse)').matches||window.navigator?.maxTouchPoints>0
 function stopTilt(message='倾斜视差'){
  attempt++;clearTimeout(timeout)
  window.removeEventListener?.('deviceorientation',orient)
  zero=null;tilting=false;mx=my=0
  gyro.textContent=message;gyro.setAttribute?.('aria-pressed','false')
 }
 function orient(e){
  if(!tilting||plate.hidden||returning||drag||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return
  const angle=window.screen?.orientation?.angle??window.orientation??0
  if(!zero||zero.angle!==angle){
   zero={angle,x:e.gamma,y:e.beta}
   clearTimeout(timeout);gyro.textContent='关闭视差'
  }
  const a=angle*Math.PI/180
  const x=((e.gamma-zero.x+270)%180)-90,y=((e.beta-zero.y+540)%360)-180
  mx=Math.tanh((x*Math.cos(a)+y*Math.sin(a))/17)
  my=Math.tanh((y*Math.cos(a)-x*Math.sin(a))/17)
 }
 if(mobileInput){
  plate.querySelector('.gesture').textContent='上滑解离 · 下滑复原 · 拖角翻折'
  gyro.hidden=false
  gyro.onclick=async()=>{
   if(tilting){stopTilt();return}
   if(reduced()){stopTilt('动效已暂停');return}
   const sensor=window.DeviceOrientationEvent,id=++attempt
   if(!sensor){stopTilt('无传感器');return}
   try{
    const granted=!sensor.requestPermission||await sensor.requestPermission()==='granted'
    if(id!==attempt||plate.hidden)return
    if(!granted){stopTilt('未授权');return}
    tilting=true;gyro.textContent='校准中';gyro.setAttribute('aria-pressed','true')
    window.addEventListener('deviceorientation',orient)
    timeout=setTimeout(()=>{if(!zero)stopTilt('重试视差')},3000)
   }catch{if(id===attempt)stopTilt('未授权')}
  }
 }
 function refreshGrab(){
  if(reduced()){movePaper(0);draw()}
 }
 sheet.addEventListener('pointerdown',e=>{
  if(drag||swipe||returning||e.button!==0||!e.isPrimary)return
  const hit=pick?.(e.clientX,e.clientY)
  const corner=hit&&Math.hypot(Math.min(hit.u,720-hit.u),Math.min(hit.v,650-hit.v))<150
  if(e.pointerType==='touch'&&!corner){
   e.preventDefault()
   swipe={id:e.pointerId,y:e.clientY}
   sheet.setPointerCapture(e.pointerId)
   return
  }
  if(!hit)return
  e.preventDefault()
  const cu=hit.u<360?0:720,cv=hit.v<325?0:650
  drag={...hit,cu,cv,id:e.pointerId,x:e.clientX,y:e.clientY,height:0,dx:0,dy:0,
   corner:Math.hypot(hit.u-cu,hit.v-cv)<215}
  sheet.setPointerCapture(e.pointerId)
  sheet.style.cursor='grabbing'
  refreshGrab()
 })
 sheet.addEventListener('pointermove',e=>{
  if(swipe){
   if(e.pointerId!==swipe.id)return
   const dy=swipe.y-e.clientY
   if(Math.abs(dy)<2)return
   swipe.y=e.clientY
   if(time>=1.8&&!returning)adjust(e,dy*850/Math.max(180,innerHeight*.52),true)
   return
  }
  if(drag){
   if(drag.id!==e.pointerId)return
   const x=(e.clientX-drag.x)/drag.s,y=(e.clientY-drag.y)/drag.s
   if(Math.hypot(x,y)*drag.s<3){drag.dx=drag.dy=drag.height=drag.fu=drag.fv=0;refreshGrab();return}
   drag.dx=130*Math.tanh(x/150)
   drag.dy=92*Math.tanh(y/145)
   drag.height=22*Math.tanh(Math.hypot(x,y)/50)+120*Math.tanh((Math.max(0,-y)+Math.abs(x)*.45)/180)
   if(drag.corner){
    const su=drag.cu?-1:1,sv=drag.cv?-1:1
    const du=Math.max(0,su*(.858*x-.477*y)/.868)
    const dv=Math.max(0,sv*(.237*x+.88*y)/.868)
    const inward=Math.hypot(du,dv)
    const mix=Math.min(1,inward/75)
    const travel=Math.min(620,inward+mix*Math.min(60,Math.hypot(drag.u-drag.cu,drag.v-drag.cv)))
    const angle=Math.max(.22,Math.min(1.35,Math.atan2(dv,du)))
    drag.fu=su*travel*Math.cos(angle);drag.fv=sv*travel*Math.sin(angle)
    drag.dx=drag.dy=drag.height=0
   }
   refreshGrab()
  }else{
   sheet.style.cursor=pick?.(e.clientX,e.clientY)?'grab':'default'
   if(!tilting&&!reduced()){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}
  }
 })
 function drop(e){
  if(swipe&&(!e||e.pointerId===swipe.id))swipe=null
  if(!drag||(e&&drag.id!==e.pointerId))return
  const id=drag.id;drag=null
  if(sheet.hasPointerCapture?.(id))sheet.releasePointerCapture(id)
  sheet.style.cursor=e&&pick?.(e.clientX,e.clientY)?'grab':'default'
  refreshGrab()
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])sheet.addEventListener(event,drop)
 window.addEventListener('blur',()=>{drop();mx=my=0})
 function returnHome(){
  if(returning||plate.hidden)return
  drop()
  returnClock=time;returning=true;linked=true;previous=performance.now()
  cancelAnimationFrame(idle)
  const snapshot=time,stamp=performance.now(),ticket=++sequence
  const phase=Math.min(snapshot,1.82)
  plate.classList.add('turning')
  function rewind(now){
   if(ticket!==sequence)return
   const q=reduced()?1:clamp((now-stamp)/1380)
   movePaper(.016)
   time=phase*(1-ease(q))
   if(q<1){draw();frame=requestAnimationFrame(rewind);return}
   home()
  }
  rewind(stamp)
 }
 plate.addEventListener('wheel',e=>{
  if(e.ctrlKey||returning||!e.deltaY||innerHeight<=30)return
  if(drag||swipe){e.preventDefault();return}
  if(time<1.8&&e.deltaY>0){e.preventDefault();return}
  e.preventDefault()
  adjust(e,e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1),false)
 },{passive:false})
 function adjust(e,delta,touch){
  const now=performance.now()
  // Ignore the inertial tail of the gesture that restored the paper.
  const fresh=now-lastWheel>280
  if(now-lastWheel>210){scroll=0;restored=false}
  lastWheel=now
  if(delta<0&&goal===0){
   if(touch||restored)return
   scroll-=delta
   if(scroll>=32)returnHome()
   return
  }
  scroll=0
  if(goal===0&&inkPull<.002&&delta>0)ignite()
  else if(fresh&&delta>0&&goal>=peak&&goal>0&&goal<.88&&burns.length<12){
   // Add a local front only on new ground, leaving the previous scroll path intact.
   const extra=spark(goal,origin())
   extra.reach*=1-goal
   burns.push(extra)
  }
  contactV=wheelRow(e)
  goal=clamp(goal+(touch?delta/850:Math.max(-.2,Math.min(.2,delta/850))))
  peak=Math.max(peak,goal)
  restored=goal===0
  if(reduced()){
   progress=inkPull=trail=goal
   focusV=contactV
   draw()
  }
 }
 function cancel(){
  swipe=null;stopTilt()
  px=py=mx=my=0;drag=pick=null;fu=fv=rise=shift=pull=0;sheet.style.cursor="default"
  cancelAnimationFrame(idle);cancelAnimationFrame(frame)
  sequence++;scroll=lastWheel=0;restored=returning=false;progress=goal=grip=velocity=inkPull=trail=0
  plate.classList.remove('turning')
 }
 plate.addEventListener('click',e=>{
  if(e.target.closest('a[href="#home"]')){e.preventDefault();returnHome()}
 })
 return {cancel,enter,prepare,returnHome,syncMotion(){if(!returning&&resumeLoop){cancelAnimationFrame(idle);resumeLoop(performance.now())}}}
}
