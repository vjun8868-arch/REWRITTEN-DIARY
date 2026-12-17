function createAtlas(app,back,tone,records){
const root=document.querySelector('#atlas'),q=s=>root.querySelector(s),can=q('canvas'),g=can.getContext('2d'),hud=q('.hud'),sheet=q('.sheet'),jump=q('.jump'),map=document.createElement('canvas'),ctx=map.getContext('2d')
const {sin,cos,abs,min,max,floor,sqrt,hypot,PI}=Math,clamp=(x,a=0,b=1)=>max(a,min(x,b)),ease=x=>(x=clamp(x),x*x*(3-2*x)),tau=PI*2
let seed=137,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let field=Float32Array.from({length:65536},rand)
function noise(x,y){
 let i=floor(x),j=floor(y),a=ease(x-i),b=ease(y-j),k=i+j*256
 return (field[k&65535]*(1-a)+field[k+1&65535]*a)*(1-b)+(field[k+256&65535]*(1-a)+field[k+257&65535]*a)*b
}
const N=600,height=new Float32Array(N*N),light=new Float32Array(N*N)
let fieldRenderer,fieldFrame,fieldAttempted=false
let built=false
function bake(){
 if(built)return
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  let x=i/N*2-1,y=j/N*2-1,d=hypot(x,y),r=d+.105*noise(7*x,7*y)+.062*noise(x*14,y*14),ridge=0,amp=.62
  for(let k=5;k<420;k*=2.12){let v=1-abs(2*noise(x*k+33,y*k+18)-1);ridge+=amp*v*v;amp*=.53}
  let wall=ease((r-.47)/.39)*ease((1.14-r)/.21)
  height[i+j*N]=(.014+.038*ease((d-.19)/.65)+.162*wall)*(.15+ridge)*ease((1.105-r)/.097)
 }
 for(let k=N+1;k<N*N-N-1;k++){
  let a=150*(height[k+1]-height[k-1]),b=150*(height[k+N]-height[k-N])
  let l=clamp((a*.88+b*.32+.45)/sqrt(1+a*a+b*b))
  light[k]=(.105+.91*l*l)*(.17+min(1,height[k]*7.6))*(.8+.34*rand())
 }
 built=true
}
let W,H,D,R,X,Y,A=.52,B=.61,Z=1,az=A,el=B,zoom=1,wire=false,active=0,hover=-1,raf,started,still,t=0,last=0,dirty=true,high=false,enter=true
let small,ca,sa,cb,sb
let split=0,explode=0,motionNow=false,guide=0,detail=false,origin=null
const paint=window.createBureau?.()
const blue=q('.blueprint'),drawing=q('.drawing'),imgs=drawing.children
function enlarge(v){drawing.classList.toggle('big',v);q('.enlarge').textContent=v?'适合窗口':'放大图纸';drawing.scrollTop=drawing.scrollLeft=0}
function plans(v){
 blue.hidden=!v;hud.inert=can.inert=v
 if(v){q('.dismiss').focus();tone(600)}else q('.plan').focus()
}
q('.dismiss').onclick=()=>plans(false);q('.plan').onclick=()=>plans(true)
q('.enlarge').onclick=()=>enlarge(!drawing.classList.contains('big'))
q('.alt').onclick=()=>{imgs[0].hidden=!imgs[0].hidden;imgs[1].hidden=!imgs[0].hidden;q('.alt').textContent=imgs[0].hidden?'建筑图纸':'材质样片';enlarge(false)}
function lens(on){
 if(on===detail)return
 detail=on
 if(on){
  origin=[az,el,zoom,active];select(0);az=A+Math.atan2(sin(.45-A),cos(.45-A));el=.37;zoom=small?3.05:2.83
 }else{
  let [a,b,z,i]=origin;az=A+Math.atan2(sin(a-A),cos(a-A));el=b;zoom=z;explode=0;select(i)
 }
 q('.detail').textContent=on?'←　返回全图':'近观 DMB　↗'
 q('.split').setAttribute('aria-pressed',!!explode)
}
q('.detail').onclick=()=>lens(!detail)
q('.split').onclick=()=>{lens(true);explode=1-explode;zoom=small?3.05:explode?2.54:2.83;q('.split').setAttribute('aria-pressed',!!explode);tone(560)}

const sites=[[0,0],[-.53,-.32],[-.045,-.47],[.56,-.11],[.38,.43],[-.18,.52],[-.49,.12]].map(([x,y],i)=>{
 let buildings=[]
 for(let j=0;j<(i?23:69);j++){
  const a=j*2.4,d=sqrt(j)*(i?.014:.016),size=(i?.012:.018)*(.5+rand())
  buildings.push({x:x+d*sin(a),y:y+d*cos(a),h:j?(i?.14:.32)*(.13+rand()**2*.88)*(1-d*5):i?.154:.385,w:j?size:i?.021:.035,v:rand()})
 }
 return {x,y,buildings,id:i?'0'+i:'00',name:i?'观测区 '+('0'+i):'梦境管理局'}
})
const trails=Array.from({length:520},()=>{let a=rand()*tau,r=.12+rand()*.58;return [cos(a)*r,sin(a)*r,rand(),rand()]})
function size(){
 W=innerWidth;H=innerHeight;small=W<610;D=min(2,devicePixelRatio||1,2400/W);can.width=W*D;can.height=H*D;g.setTransform(D,0,0,D,0,0)
 X=W*.5;Y=H*(small?.475:.56);dirty=true
 q('.readout div').textContent=small?'拖动 · 双指缩放':'拖动旋转　滚轮缩放'
}
function project(x,y,h=0){return [X+R*(x*ca-y*sa),Y+R*((x*sa+y*ca)*sb-h*cb)]}
function terrain(fine){
 const f=fine?min(D*1.1,1920/W):min(.68,700/W),w=map.width=Math.ceil(W*f),h=map.height=Math.ceil(H*f)
 const buf=ctx.createImageData(w,h),data=buf.data,s=R*f
 const inc=fine?.002:.005
 for(let i=max(0,floor(f*X-s*1.1));i<min(w,f*X+s*1.1);i++){
  let u=(i-X*f)/s,ceiling=h,limit=sqrt(max(0,1.21-u*u))
  for(let v=limit;v>-limit;v-=inc){
   let x=(u*ca+v*sa+1)*300,y=(-u*sa+v*ca+1)*300
   if(x<1||x>=599||y<1||y>=599)continue
   let ix=x|0,iy=y|0,k=ix+iy*N,b=y-iy,a=x-ix
   let z=(height[k]*(1-a)+height[k+1]*a)*(1-b)+(height[k+N]*(1-a)+height[k+N+1]*a)*b
   if(z<.0004)continue
   let row=floor(Y*f+s*(v*sb-z*cb))
   if(row>=ceiling)continue
   if(ceiling===h)ceiling=min(h,row+1)
   let grid=(x%5<.37||y%5<.37),edge=clamp(z*96)
   let L=light[k],rim=clamp(.56-.51*u-.46*v,.12,1.12)
   let detail=clamp((height[k]-height[k+2])*110)*rim
   let lum=wire?6+grid*(42+L*160):8+L*(84+159*rim)+grid*(14+L*53)+detail*37
   let glow=clamp(1-2.8*hypot(u,v))**2*75
   for(let j=max(row,0);j<ceiling;j++){
    let p=(j*w+i)*4,l=lum*(j===row?1:.81)
    data[p]=l+glow;data[p+1]=l*1.015+1;data[p+2]=l*1.09+5;data[p+3]=255*edge
   }
   ceiling=row;if(row<0)break
  }
 }
 ctx.putImageData(buf,0,0);high=fine;dirty=false
}
function poly(points,fill,stroke,width=1){
 g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function halo(x,y,r,col){
 let h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,col);h.addColorStop(1,'transparent');g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r)
}
function city(site,i,rise){
 if(!i&&paint){
  let top=project(-.025-.039*split,0,.018+.367*rise+split*.046)
  site.pos=top;site.base=project(0,0,.02)
  halo(...site.base,.255*R,active===0?'#ff001b99':'#ad172846')
  paint(g,X,Y,R,A,B,D,wire,split,motionNow,active===0,rise,W,H)
  g.globalCompositeOperation='lighter'
  if(!wire){
   for(let h of [.085,.172,.28])halo(...project(0,0,.018+h*rise+.092*split),R*.055,'#ff081634')
   halo(...top,18,'#ff183879')
  }
  g.globalCompositeOperation='source-over'
  if(active===0||hover===0){let a=15+sin(3*t)*1.5;for(let k of [-1,1])for(let l of [-1,1])poly([[top[0]+k*(a-6),top[1]+l*a],[top[0]+k*a,top[1]+l*a],[top[0]+k*a,top[1]+l*(a-6)]],null,'#fff',1)}
  return
 }

 const hot=i===active,lit=hot||i===hover,red=hot?'#ff182c':lit?'#fff':'#dbe6ff'
 let [x,y]=project(site.x,site.y,.027)
 halo(x,y,R*(i?.125:.27),hot?'#ff0014b0':'#bedaff68')
 if(x<-.15*R||x>W+.15*R||y<-.2*R||y>H+.3*R)return;let buildings=site.buildings
 buildings.sort((a,b)=>(a.x-b.x)*sa+(a.y-b.y)*ca)
 for(let obj of buildings){
  let {x,y,h,w,v}=obj;w*=.5;h*=rise
  let corners=[[-w,-w],[w,-w],[w,w],[-w,w]].map(([a,b])=>project(x+a,y+b,.017))
  let roof=corners.map(([a,b])=>[a,b-R*h*cb])
  for(let j=0;j<4;j++){
   let k=(j+1)%4,p=corners[j],b=corners[k]
   if(p[0]<b[0])continue
   let shade=(j%2?1:.48)*(.65+.35*v)
   let c=hot?'rgba('+floor(211*shade)+',0,18,.94)':'rgba('+floor(135*shade)+','+floor(156*shade)+','+floor(190*shade)+',.93)'
   poly([p,b,roof[k],roof[j]],wire?'#090b12c0':c,red+'9a',.58)
   if(!wire){
    g.fillStyle=red+'99'
    for(let n=3;n<h*R*cb;n+=3.4)if((floor(n+v*100)%7)>2)g.fillRect(p[0]+(b[0]-p[0])*.45,p[1]+(b[1]-p[1])*.45-n,max(1,w*R*.5),.85)
   }
  }
  poly(roof,red,'#ffffffad',.55)
 }
 let top=project(site.x,site.y,.017+(i?.154:.385)*rise)
 site.pos=top;site.base=[x,y]
 if(lit){halo(...top,24,hot?'#ff152dab':'#fff7');let a=13+sin(t*3)*2;for(let k of [-1,1])for(let l of [-1,1])poly([[top[0]+k*(a-6),top[1]+l*a],[top[0]+k*a,top[1]+l*a],[top[0]+k*a,top[1]+l*(a-6)]],null,'#fff',1)}
}
// Survey strokes share the terrain and building camera.
const survey=[]
function stroke(points,at,duration,ink){survey.push({points,at,duration,ink})}
function buildSurvey(){
if(survey.length)return
for(let j=-16;j<=16;j++){
 const v=j/18
 for(let axis=0;axis<2;axis++){
  const pts=[]
  for(let i=-50;i<=50;i++){
   const u=i/52,x=axis?v:u,y=axis?u:v
   const h=height[Math.round((1+x)*300)+N*Math.round((1+y)*300)]
   if(h>.001)pts.push([x,y,h+.001])
  }
  if(pts.length>1)stroke(pts,.68+.014*(j+16),.65,'#bec3ce')
 }
}
for(const [x,y,z,w,d,h,mat,a,layer,detail] of bureauPlan()){
 if(detail&&w<4&&d<4)continue
 const points=[]
 for(let k=0;k<4;k++){
  const dx=(k===0||k===3?-1:1)*w/2,dy=(k<2?-1:1)*d/2
  points.push([(x+dx*cos(a)-dy*sin(a))*.001,(y+dx*sin(a)+dy*cos(a))*.001,(z+h)*.001])
 }
 const at=1.14+z*.002
 stroke([points[0].slice(0,2).concat(z*.001),points[0],points[1],points[2],points[3],points[0]],at,.45,mat===3?'#bf3945':'#e7e7ea')
}
}
function surveyPass(){
 const fade=1-ease((t-2.65)/.83)
 if(!fade)return
 g.save();g.globalAlpha=.78*fade
 for(const s of survey){
  const count=clamp((t-s.at)/s.duration)*(s.points.length-1)
  if(count<=0)continue
  const pts=s.points.slice(0,Math.floor(count)+1).map(p=>project(...p))
  const next=s.points[Math.floor(count)+1]
  if(next){const q=project(...next),p=pts[pts.length-1],f=count%1;pts.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])}
  poly(pts,null,s.ink,.68)
 }
 g.restore()
}
function draw(){
 g.fillStyle='#07080a';g.fillRect(0,0,W,H);let near=ease((Z-1.15)/1.5)
 g.globalAlpha=(1-.78*near)*ease((t-1.62)/1.05);g.drawImage(fieldFrame||map,0,0,W,H)
 g.globalAlpha=1-.68*near
 let plate=[[-.58,-.55],[.58,-.55],[.58,.55],[-.58,.55],[-.58,-.55]].map(([x,y])=>project(x,y,.042))
 poly(plate,'#b4c2df0e','#f84b575b',.9)
 for(let j=-11;j<=11;j++){let n=j*.05;for(let k of [0,1])poly([-.55,.55].map(v=>project(k?n:v,k?v:n,.042)),null,'#dce8ff17',.65)}
 g.globalCompositeOperation='lighter'
 for(let [x,y,u,v] of trails){
  let p=project(x,y,.055),l=(.002+v**4*.066)*R
  g.fillStyle=u>.73?'#55caff':'#ff1227';g.globalAlpha=(1-.72*near)*(.55+.44*sin(t*2+u*70))*(.42+v*.52)
  g.fillRect(...p,l,1);if(v>.81)g.fillRect(p[0]-l*.4,p[1]+3,l*.4,2)
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over'
 let rise=still?1:.33+.67*ease((t-.79)/.98)
 let order=sites.map((s,i)=>i).sort((a,b)=>(sites[a].x-sites[b].x)*sa+(sites[a].y-sites[b].y)*ca)
 for(let i of order){
  g.save();if(i!==0)g.globalAlpha=1-.88*near
  else{
   g.globalAlpha=.48
   for(let side of [-1,1]){
    let dx=side*(.025+split*.039)
    poly([[dx-.024,0],[dx+.024,0],[dx+.135,-.27],[dx+.084,-.27]].map(([x,y])=>project(x,y,.021)),'#000006')
   }
   g.globalAlpha=1
  }
  g.globalAlpha*=ease((t-1.66)/1.1);city(sites[i],i,rise);g.restore()
 }
 if(enter)surveyPass();
 let tri=[[0,0,.37*rise],[-.13,.22,.075],[.23,-.07,.05]].map(v=>project(...v))
 g.globalAlpha=.88*guide*(1-ease((Z-1.14)/.78))
 for(let j=0;j<3;j++){let [x,y]=tri[j],[u,v]=tri[(j+1)%3],p=ease(guide*3-j);poly([[x,y],[x+(u-x)*p,y+(v-y)*p]],null,'#08080a',2);poly([[x,y],[x+(u-x)*p,y+(v-y)*p]],null,'#ff374755',.7)}
 for(let [x,y] of tri){
  poly([[x,y],[x+(x-X)*1.05,-5]],null,'#8f929875',.8)
  g.strokeStyle='#030307';g.lineWidth=2;g.beginPath();g.arc(x,y,9,0,tau);g.stroke()
  g.fillStyle='#fff';g.fillRect(x-1.5,y-1.5,3,3)
 }
 g.globalAlpha=1
 if(Z>1.9&&!small){
  let tags=[[.364,.046,'01  /  CROWN'],[.271,.092,'02  /  BRIDGE'],[.019,0,'03  /  PLINTH']]
  for(let [h,l,v] of tags){
   let [x,y]=project(-.049-(l===.046?.039*split:0),.023+(l===.092?.095*split:0),h+.018+split*l)
   if(y<H*.12||y>H*.89)continue
   let u=min(x-49,W*.269),b=y-24
   g.globalAlpha=ease((Z-1.9)/.6)
   poly([[x,y],[u,b],[u-117,b]],null,'#e0e5f1ac',.75)
   g.fillStyle='#ff2138';g.fillRect(x-2,y-2,5,5)
   g.fillStyle='#07080ac9';g.fillRect(u-118,b-22,118,21)
   g.fillStyle='#fff';g.font='12px monospace';g.fillText(v,u-110,b-7)
  }
  g.globalAlpha=1
 }
 if(!small){
  let x=W*.021;g.font='10px monospace'
  for(let i=0;i<=60;i++){
   let y=H*(.375+i*.005);g.fillStyle=i===30?'#ff2034':'#e0e0ec99';g.fillRect(x,y,i%10?4:11,1)
   if(i%20===0)g.fillText(i*15+'',x+15,y+3)
  }
  g.strokeStyle='#ffffff70';g.lineWidth=.8;g.beginPath();g.arc(X,Y,R*.91,3.49+A,4.98+A);g.stroke()
  for(let k of [-1,1]){let x=X+k*W*.47,y=H*.76;g.fillStyle='#c1c3cd';g.fillRect(x-9,y,18,1);g.fillRect(x,y-9,1,18)}
  g.fillStyle='#b7b9c0';g.fillText('AZ  '+((A*180/PI%360+360)%360).toFixed(1)+'°    EL  '+(B*180/PI).toFixed(1)+'°',W*.5-60,H*.975)
 }
}
let paperProgress=null
let fingers=new Map(),tap=null,spread=0
function step(ms){
 if(root.hidden)return
 if(!blue.hidden||!sheet.hidden){last=ms;raf=requestAnimationFrame(step);return}
 let dt=clamp((ms-last)/1000,0,.08);last=ms
 t=paperProgress!==null?1.25+paperProgress*2.14:still?5:(ms-started)/1000
 let k=still?1:1-Math.exp(-dt*(fingers.size?16:6.2))
 guide=ease((t-1.68)/.84)
 let v=still?1:ease((t-.92)/1.55)
 split+=(explode-split)*k
 if(abs(split-explode)<.001)split=explode
 let moving=abs(A-az)+abs(B-el)+abs(Z-zoom)>.0008
 if(moving){A+=(az-A)*k;B+=(el-B)*k;Z+=(zoom-Z)*k;dirty=true}
 else if(A!==az||B!==el||zoom!==Z){A=az;B=el;Z=zoom;dirty=true}
 if(enter&&v<1){
  A=az-.53*(1-v);B=el-.24*(1-v);Z=zoom+2.24*(1-v);moving=dirty=true
 }
 ca=cos(A);sa=sin(A);cb=cos(B);sb=sin(B)
 motionNow=moving||split!==explode||t<1.8
 if(moving)dirty=true
 R=min(W*(small?.555:.445),H*(small?.39:.603))*Z
 let close=ease((Z-1)/1.4)
 Y=H*(small?.475:.56)+close*(R*(.204+split*.027)*cb-H*(small?.077:.059))
 root.classList.toggle('zoomed',close>.4)
 if(enter){
  if(paperProgress===null&&t<1.68)app.page(.15+t*1.22)
  let d=ease((t-.69)/.94),x=130-160*d
  can.style.clipPath=paperProgress!==null||d===1?'none':'polygon('+x+'% 0,130% 0,130% 100%,'+(x-28)+'% 100%)'
  hud.style.opacity=ease((t-2.6)/.52)
  if(t>=3.5){enter=false;root.style.background='#07080a';hud.inert=false;jump.hidden=true;can.focus()}
 }
 if(t>.66){
  fieldFrame=fieldRenderer?.(W,H,X,Y,R,A,B,still?0:Math.max(0,t-2),wire)
  if(!fieldFrame&&(dirty||!high&&!motionNow))terrain(!motionNow)
  draw()
  if(enter&&!still&&paperProgress===null){
   let d=ease((t-.69)/.94)
   for(let i=0;i<270;i++){
    let a=field[i],b=field[i+314],v=ease((t-.74-a*.33)/.76)
    let x=(1-v)*W*(1.3-1.6*d-.28*b+.33*a)+v*X,y=b*H*(1-v)+v*(Y-R*.25)
    let l=R*.028*(1-v)*a;g.fillStyle=i%3?'#b0001a':'#efeff6';g.fillRect(x,y,l,l)
   }
  }
 }
 raf=requestAnimationFrame(step)
}
function select(i){
 active=i;let s=sites[i];q('.focus span').textContent=i?'AREA  /  '+s.id:'AREA_BFR_012'
 q('.focus strong').textContent=s.name
 Array.from(q('.dial').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 tone(390+i*45)
}
sites.forEach((s,i)=>{let el=document.createElement('button');el.textContent=s.id;el.setAttribute('aria-label',s.name);el.onclick=()=>{if(detail)lens(false);if(zoom>1.5)zoom=1;select(i)};q('.dial').append(el)})
function file(){
 let s=sites[active]
 q('.sheet div').innerHTML='<h2>'+s.name+'</h2><em>'+(active?'AREA  /  '+s.id:'AREA_BFR_012')+'</em>'+(active?'<h3>区域档案</h3><p>该区域的独立档案尚未收录。</p>':'<h3>建筑研究　/　概念方案</h3><p>两座塔楼错位排列，三座连桥横跨中缝。选择「分层」可拆开楼体、连桥与基座，选择「图纸」可对照平面和立面。建筑尺寸为设计参数。</p><h3>梦世界地图</h3><p>公会区　／　系统商店　／　集会厅</p>')+records.slice(active?1:0).map(([a,b])=>'<h3>'+a+'</h3><p>'+b+'</p>').join('')
 sheet.hidden=false;sheet.scrollTop=0;hud.inert=true;can.inert=true;q('.sheet button').focus();tone()
 if(!still)sheet.animate([{opacity:0,transform:'translateX(12%)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.22,.8,.28,1)'})
}
function fold(){sheet.hidden=true;hud.inert=can.inert=false;q('.focus button').focus()}
q('.sheet button').onclick=fold;q('.focus button').onclick=file;q('.exit').onclick=back
function reset(){lens(false);az=A+Math.atan2(sin(.52-A),cos(.52-A));el=.61;zoom=1;select(0)}
function scale(s){zoom=clamp(zoom*s,.65,5.2)}
let tools=q('.tools').children
tools[0].onclick=()=>{wire=!wire;dirty=true;tools[0].textContent=wire?'合成':'线稿';tone()}
tools[1].onclick=()=>scale(.8);tools[2].onclick=()=>scale(1.25);tools[3].onclick=reset
function hit(x,y){
 let best=small?26:34,id=-1
 sites.forEach((s,i)=>{if(!s.pos)return;let r=hypot(x-s.pos[0],y-clamp(y,s.pos[1],s.base[1]));if(!i)r=max(0,r-R*(.07+.039*split));if(r<best){best=r;id=i}})
 return id
}
can.onwheel=e=>{e.preventDefault();if(sheet.hidden&&!enter)scale(Math.exp(-clamp(e.deltaY,-150,150)*.0018))}
const dist=()=>{let [a,b]=fingers.values();return hypot(a.x-b.x,a.y-b.y)}
can.onpointerdown=e=>{
 if(!blue.hidden||!sheet.hidden||enter||e.button!==0)return
 can.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);tap=fingers.size===1?e:null;if(fingers.size===2)spread=dist()
}
can.onpointermove=e=>{
 let old=fingers.get(e.pointerId)
 if(!old){hover=hit(e.x,e.y);can.style.cursor=hover>=0?'pointer':'grab';return}
 fingers.set(e.pointerId,e);hover=-1
 if(fingers.size===2){let d=dist();if(spread>1)scale(d/spread);spread=d;return}
 if(tap&&hypot(tap.x-e.x,tap.y-e.y)>5)tap=null
 if(!tap){az+=(e.x-old.x)*.006;el=clamp(el+(e.y-old.y)*.004,.16,1.25);can.style.cursor='grabbing'}
}
can.onpointerup=e=>{
 if(tap&&hypot(tap.x-e.x,tap.y-e.y)<6){let id=hit(e.x,e.y);if(id>=0){if(id===0&&!detail)lens(true);else if(id===active)file();else{if(detail)lens(false);select(id)}}}
 tap=null;fingers.delete(e.pointerId);can.style.cursor='grab'
}
can.onpointercancel=can.onlostpointercapture=e=>{fingers.delete(e.pointerId);tap=null}
can.onpointerleave=()=>hover=-1
function skipIntro(){started=performance.now()-4000;can.focus()}
jump.onclick=skipIntro
root.onkeydown=e=>{
 if(e.key==='Escape'){e.preventDefault();if(!blue.hidden)plans(false);else if(!sheet.hidden)fold();else if(detail)lens(false);else if(enter)skipIntro();else back();return}
 if(!blue.hidden||!sheet.hidden||enter)return
 if(e.key==='ArrowLeft')az-=.17;if(e.key==='ArrowRight')az+=.17
 if(e.key==='ArrowUp')el=clamp(el+.08,.34,1.25);if(e.key==='ArrowDown')el=clamp(el-.08,.34,1.25)
 if(e.key==='+'||e.key==='=')scale(1.16);if(e.key==='-')scale(.86)
 if(/^[0-6]$/.test(e.key)){if(detail)lens(false);select(+e.key)}
 if(e.target===can&&e.key==='Enter')file()
}
return {show(reduced,target){
 if(!root.hidden)return
 paperProgress=target==='underlay'?0:null;root.hidden=false;root.style.background=paperProgress===null?'transparent':'#07080a';sheet.hidden=true;hud.inert=true;can.inert=false;hud.style.opacity=0;can.style.clipPath='inset(100%)'
 still=reduced;enter=true;jump.hidden=still;size();select(active);bake();buildSurvey()
 if(!fieldAttempted){fieldAttempted=true;fieldRenderer=window.createDreamField?.(height,N)}
 window.addEventListener('resize',size);started=last=performance.now();step(last)
 if(target==='plans'||target==='bureau'){
  skipIntro();if(detail)lens(false);lens(true)
  if(target==='plans')plans(true)
 }else if(paperProgress===null){if(!still)jump.focus();else can.focus()}
},point:project,scrub(v){paperProgress=v},land(target){
 paperProgress=null;started=performance.now()-3390;jump.hidden=true
 enter=false;hud.inert=false;hud.style.opacity=1;can.inert=false;root.style.background='#07080a'
 if(target==='plans'||target==='bureau'){lens(true);if(target==='plans')plans(true)}
 if(target!=='plans')can.focus()
},hide(){paperProgress=null;cancelAnimationFrame(raf);window.removeEventListener('resize',size);blue.hidden=true;root.hidden=true;fingers.clear();tap=null;hover=-1}}
}
