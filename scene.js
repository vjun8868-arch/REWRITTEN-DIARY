// Both archive sequences use the same perspective, winding, pigments and edge light.
function diaryVoxel(ctx,X,Y,depth,size,yaw,pitch,hot,glint,originX,originY,lens){
 const ca=Math.cos(yaw),sa=Math.sin(yaw),co=Math.cos(pitch),so=Math.sin(pitch)
 const v=[]
 for(let h=0;h<8;h++){
  const x=h&1?size:-size,y=h&2?size:-size,z=h&4?size:-size
  const yy=y*co-z*so,zz=y*so+z*co
  const f=lens/(lens-depth+x*sa-zz*ca)
  v.push([originX+(X-originX+x*ca+zz*sa)*f,originY+(Y-originY+yy)*f])
 }
 const palette=hot?diaryVoxel.ruby:diaryVoxel.graphite
 for(let i=0;i<6;i++){
  const face=diaryVoxel.faces[i],a=v[face[0]],b=v[face[1]],c=v[face[2]],e=v[face[3]]
  if((b[0]-a[0])*(c[1]-a[1])<(c[0]-a[0])*(b[1]-a[1]))continue
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.lineTo(...e)
  ctx.closePath();ctx.fillStyle=palette[i];ctx.fill()
  if(glint){
   ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b)
   ctx.strokeStyle='#fff9';ctx.lineWidth=.42;ctx.stroke()
  }
 }
 return v
}
diaryVoxel.faces=[[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[0,1,5,4],[6,7,3,2]]
diaryVoxel.ruby=['#b50012','#72000c','#650815','#f1242c','#ff6760','#530007']
diaryVoxel.graphite=['#46454b','#262731','#21212b','#787582','#aeabb2','#171821']
function diary(canvas,make){
const c=canvas.getContext('2d'),{sin,cos,PI,abs,min,max,pow}=Math,K='#151820',M='#525962',B='#144cff',colors=['#05cbfc','#244dff','#ff169f','#ffd527','#60ffd8'],cl=x=>max(0,min(1,x)),ease=t=>1-(1-cl(t))**4
let seed=37,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(r()*a.length)]
let g=c,W,H,m,S,X,Y,D,back,art=[],shards=[],buttons=[],dots=[]
function rect(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
function path(a,f,w=0){g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);if(w){g.strokeStyle=f;g.lineWidth=w;g.stroke()}else{g.closePath();g.fillStyle=f;g.fill()}}
function line(x,y,u,v,f=K,w=.6){path([x,y,u,v],f,w)}
function cross(x,y,s=6){line(x-s,y,x+s,y);line(x,y-s*1.6,x,y+s*1.6);path([x-s*.6,y,x-1,y-1,x,y-s,x+1,y-1,x+s*.6,y,x+1,y+1,x,y+s,x-1,y+1],K)}
function txt(s,x,y,z,f=K,weight=500,align='left',font='sans-serif'){g.fillStyle=f;g.font=weight+' '+z+'px '+font;g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y)}
const glyphs=[
['244 207 341 100 402 98 369 121 326 143','248 291 361 115 393 101 344 167','346 127 550 128 531 136 340 136','341 163 366 148 494 149 465 156 379 156 379 205 341 234','465 152 479 139 493 151 493 199 465 217','365 169 456 169 449 176 365 176','353 194 481 194 466 201 345 201','227 359 381 208 416 207 388 233','380 226 487 226 497 215 505 222 456 233 375 233','240 365 460 231 489 220 454 260 339 321','367 245 390 243 420 263 569 328 537 361 524 326 412 285'],
['507 160 527 142 705 142 687 153 546 153 507 194','647 149 687 121 708 117 705 154 659 193 659 147','520 250 548 172 592 165 558 242','554 187 642 187 654 176 654 195 552 195','556 220 634 220 650 207 674 215 669 286 623 326 595 298 625 298 640 278 640 228 553 228','468 269 495 263 596 262 618 241 618 268'],
['344 325 376 343 376 445 344 480','322 336 440 336 463 321 489 340 462 343 333 343','454 340 471 329 490 341 490 446 455 493','349 392 422 392 430 386 475 386 468 394 349 398','341 457 455 457 476 447 458 463 329 463','423 488 489 416 490 441'],
['553 338 578 330 636 330 671 309 671 382 641 403 641 338','560 361 574 345 602 361','512 372 559 371 559 440 533 458 533 378 504 378','510 478 583 420 550 469 510 504','581 374 601 378 647 378 648 385 610 385 610 457 662 457 737 404 676 475 582 475 539 496 583 462','628 493 700 443 699 470 661 493']]
function layer(w,h,d=1){let a=make(Math.round(w*d),Math.round(h*d));g=a.getContext('2d');g.scale(d,d);return a}
function resize(w,h,d){
 veil=null;buttons=[];W=w;H=h;D=d;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);m=w/h<.89;S=min(w/(m?610:1024),h/(m?1060:576));X=w*(m?.5:.498);Y=h*(m?.411:.51);seed=37
 back=layer(w,h,d)
 let grad=g.createLinearGradient(0,0,w*.76,h);['#dce0e9','#eef0f5','#f8f8fa','#e9ecf3','#d1d7e3'].forEach((v,i)=>grad.addColorStop(i/4,v));rect(0,0,w,h,grad)
 for(let i=0;i<6;i++){let x=r()*w*1.6;path([x,-20,x+12+r()*180,-20,x-h*1.35,h,x-h*1.35-62,h],i%2?'#ffffff20':'#35486606')}
 const base=g
 const grain=layer(192,192)
 for(let x=0;x<192;x+=4)for(let y=0;y<192;y+=4)if(r()<.42)rect(x,y,.8,.8,'#343a481c')
 for(let i=0;i<4055;i++)rect(r()*192,r()*192,r()*1.6,.7,r()<.5?'#111b330d':'#ffffff83')
 g=base
 rect(0,0,w,h,g.createPattern(grain,'repeat'))
 g.translate(X,Y);g.scale(S,S);g.translate(-509,-296)
 for(let i=0;i<140;i++){let a=r()*6.28,x=507+cos(a)*r()*356,y=297+sin(a)*r()*257;line(x,y,x+r()*135,y,'#2a385223',.38)}
 for(let i=0;i<25;i++){let x=r()*480+255,y=r()*420+82;line(x,y,x+95,y-42,'#16213833',.44);if(i%3==0)cross(x,y,3)}
 for(let x of [327,508,672])line(x,60,x,536,'#22304830',.45)
 for(let y of [143,229,347,476])line(195,y,840,y,'#1722352c',.44)
 for(let i=0;i<36;i++){let x=245+r()*481,y=pick([130,148,205,229,265,349,389,456,474])+r()*7;for(let j=0;j<20;j++)rect(x+r()*76,y+r()*7,r()*4,.3+r()*2,pick(['#17233533','#080a1655','#ffffffaa']))}
 for(let [x,y,l] of [[213,150,125],[662,348,189],[210,248,114],[594,475,131],[332,64,75],[663,215,71],[352,498,141]]){
 for(let a=0;a<l;a+=2){rect(x+a,y,2.2,1+r()*2,colors[Math.floor(a/l*5)]+'88');if(r()<.43)rect(x+a,y+r()*10-6,r()*7,r()*3,pick(colors)+'66')}}
 art=[];dots=[]
 glyphs.forEach((arr,j)=>{
 let a=layer(600,500,min(3,max(1.6,S*d)));g.translate(-210,-45)
 let cx=j%2?607:393,cy=j<2?203:407
 g.beginPath()
 for(let item of arr){let p=item.split(' ').map(Number);g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}
 g.fillStyle='#11131a';g.fill();g.clip()
 for(let i=0;i<490;i++){let x=cx+(r()-.5)*390,y=cy+(r()-.5)*279,u=r()*46;path([x,y,x+u,y-r()*25,x+r()*25,y+r()*28],pick(['#00000952','#0b0c15bc','#77869a44','#f5ffff21','#15162471','#03050bba']))}
 for(let i=0;i<5500;i++){let x=cx+(r()-.5)*345,y=cy+(r()-.5)*272;rect(x,y,r()*2,r()*1.5,'#ffffff54');if(i%9==0)rect(x,y,r()*12,r()*4,pick(['#eeeff245','#ffffff27','#11151c88']))}
 for(let i=0;i<36;i++){
 let a=cx+(r()-.5)*270,b=cy+(r()-.5)*186
 for(let k=0;k<14;k++){let u=a+r()*35,v=b+r()*11;rect(u,v,r()*7,.35+r()*3,pick(['#fbfbfacc','#ffffff83','#c4ced4ac','#11141b98']))}
}
for(let i=0;i<34;i++){let x=cx+(r()-.5)*285,y=cy+(r()-.5)*229;line(x,y,x+65,y-51,'#f6f7ff77',r()*.92)}
 const original=g
 const mask=layer(600,500)
 g.drawImage(a,0,0,600,500)
 let data=g.getImageData(0,0,600,500).data
 g=original
 for(let i=0;i<6700;i++){let x=r()*600,y=r()*500;if(data[(Math.floor(y)*600+Math.floor(x))*4+3]>110)dots.push([210+x,45+y,r(),r()])}
 art.push(a)
 })
 shards=Array.from({length:295},(_,i)=>{let a=r()*PI*2;return [a,r(),r(),r()*6.28,i<40?4+r()*10:1+r()*4,pick(i%4?colors:[K,'#919eaf','#fff']),r()]})
 g=c
}
function space(t,x,y){
 // The corners of parallel sheets are projected from different distances.
 let rx=.11*sin(t*.21)+.11*y,ry=.16*cos(t*.18)+.13*x
 let n=min(W,H),f=n*1.64
 for(let i=0;i<8;i++){
 let a=((i/8+t*.022)%1),z=3.95-a*3.49,ang=-.27+.18*sin(i*3+t*.12)
 let opacity=cl(a*6)*cl((1-a)*6)
 function project(u,v){
 let ax=(u*cos(ang)-v*sin(ang))*n,ay=(v*cos(ang)+u*sin(ang))*n
 let d=f/(n*z+ax*ry+ay*rx)
 return [X+(ax+(x*.05+.038*sin(t*.3+i))*n)*d,Y+(ay+(.04*y+.028*cos(t*.34+i))*n)*d]
 }
 let h=.448+.09*sin(i),w=.78+.12*cos(i),pts=[...project(-w,-h),...project(w,-h),...project(w,h),...project(-w,h)]
 g.save();g.globalAlpha=opacity
 let sh=g.createLinearGradient(pts[0],pts[1],pts[4],pts[5])
 sh.addColorStop(0,'#ffffff96');sh.addColorStop(.37,'#fdfdff12');sh.addColorStop(.8,'#8493aa08');sh.addColorStop(1,'#748ba843')
 path(pts,sh);path([...pts,...pts.slice(0,2)],'#ffffffbc',1.1)
 for(let v of [-h,h]){
 let q=project(-w,v),end=project(w,v),o=project(-w,v+.08)
 let b=g.createLinearGradient(...q,...o);b.addColorStop(0,'#34476918');b.addColorStop(1,'#45527100')
 path([...q,...end,...project(w,v+.08),...o],b)
 for(let j=0;j<40;j++){
 let u=-w+(j+.5)*w/20
 line(...project(u,v),...project(u,v+(j%5?.006:.022)),'#45506844',.55)
 }
 }
 for(let j of [-1,1]){let q=project(j*w,h*j);g.globalAlpha=.37*opacity;cross(...q,4)}
 g.restore()
 }
}
function hyper(t,x,y,amp,manual){
 const theta=Number.isFinite(manual)?manual*PI/180:.073*t+.37+x*.63+y*.26+amp*.71
 const rot=(a,b,q)=>[a*cos(q)-b*sin(q),a*sin(q)+b*cos(q)]
 function project(i,q){
 let u=i&1?1:-1,v=i&2?1:-1,z=i&4?1:-1,w=i&8?1:-1
 ;[u,w]=rot(u,w,q)
 let d=4.2/(4.2-w)
 ;[u,z]=rot(u,z,.6+x*.23)
 ;[v,z]=rot(v,z,.32+y*.25)
 ;[u,v]=rot(u,v,-.18)
 const s=d*4.9/(5.2-z*d)*S,scale=m?96:148
 return [X+u*s*scale*(m?1:1.24),Y-v*s*scale,z*d]
 }
 let pts=Array.from({length:16},(_,i)=>project(i,theta))
 g.save()
 let intensity=ease((t-.5)/1.65),weight=.28+.62*amp
 g.globalAlpha=intensity*weight
 for(let [a,b,n] of [[1,0,'x'],[0,-1,'y'],[.84,-.46,'z'],[.87,.34,'w']]){
  let extent=S*(b===-1?264:m?262:398)
  let l=X-a*extent,h=Y-b*extent
  g.setLineDash(n==='w'?[6,4]:[])
  let f=n==='w'?'#204ad9':'#314254'
  line(l,h,X+a*extent,Y+b*extent,f,.64)
  g.setLineDash([])
  for(let j=-16;j<=16;j++){let k=j%4?1.5:4,dx=X+a*extent*j/17,dy=Y+b*extent*j/17;line(dx-b*k,dy+a*k,dx+b*k,dy-a*k,f,.65)}
  txt(n,X+a*extent+5,Y+b*extent-8,Math.max(10,S*10),f,500,'center','monospace')
 }
 for(let i=0;i<16;i++){
  const [u,v,z]=pts[i]
  for(let bit of [1,2,4,8])if(!(i&bit)){
    let [a,b,d]=pts[i|bit]
    g.globalAlpha=intensity*weight*cl(.56+(z+d)*.092)
    if(bit===8)g.setLineDash([4,3])
    line(u,v,a,b,bit===8?'#254ab5':'#1e3655',(.77+.21*amp)*Math.max(.9,S))
    g.setLineDash([])
  }
  g.globalAlpha=intensity*weight;rect(u-1.6,v-1.6,3.2,3.2,K)
 }
 let prev=project(15,theta-PI*2)
 for(let j=1;j<=144;j++){
   let q=project(15,theta-PI*2+PI*j/72)
   g.globalAlpha=intensity*(.22+.38*amp)*(j>119?1:.52)
   line(prev[0],prev[1],q[0],q[1],j>119?B:'#405689',j>119?1.3:.75);prev=q
 }
 let [a,b]=pts[15]
 g.globalAlpha=intensity
 rect(a-2.7,b-2.7,5.4,5.4,B)
 g.strokeStyle='#215dff77';g.lineWidth=.8;g.beginPath();g.arc(a,b,7+sin(t*2),0,2*PI);g.stroke()
 txt('P',a+12,b-8,Math.max(S*10,10),'#1843ab',500,'left','monospace')
 g.restore()
 return theta
}
let cover
function prepareCover(){
 const old=g
 cover=layer(240,338,2)
 seed=137
 let f=g.createLinearGradient(0,338,230,0)
 ;['#151722','#363945','#535664','#303344'].forEach((c,i)=>f.addColorStop(i/3,c))
 rect(0,0,240,338,f)
 for(let i=0;i<27000;i++)rect(r()*240,r()*338,.6+r(),.6,r()<.5?'#ffffff14':'#0307142a')
 rect(1,0,5,338,'#10111c');rect(7,0,1,338,'#ffffff80')
 rect(30,0,3,338,'#171921');rect(33,0,.9,338,'#ffffffca')
 rect(45,44,2,42,'#fafbff')
 txt('日 记',57,55,23,'#fff',600)
 for(let i=0;i<40;i++)rect(52+i*1.6,304,r()+.2,11,'#e6e9fa')
 g=old
}
let cells
const glide=(t,start,duration)=>smooth((t-start)/duration)
function trace(x,y,w,h,t,color){
 const p=glide(t,0,.25)
 if(!p)return
 line(x,y,x+w*min(1,p*2),y,color,1.15)
 line(x,y,x,y+h*min(1,p*2),color,1.15)
 if(p>.5){
  line(x+w,y,x+w,y+h*(2*p-1),color,1.15)
  line(x,y+h,x+w*(2*p-1),y+h,color,1.15)
 }
}
function assemble(t,mid,cy,scale,red){
 if(!cells){
  seed=137
  cells=[]
  for(let j=0;j<56;j++)for(let i=0;i<40;i++){
   const x=i*6+3,y=(j+.5)*338/56
   cells.push({x,y,hit:1.14+2.46*(x+.39*(338-y))/372+(r()-.5)*.105,
    z:18+145*r()**3,twist:r()*5-2.5,roll:r()*5-2.5,dx:r()*102-19,dy:r()*96-61,
    ruby:r()<.27,mag:r(),n:r()})
  }
  cells.sort((a,b)=>a.hit-b.hit)
 }
 const q=smooth((t-.75)/3.05),angle=-.39+.19*q,k=scale*(.91+.19*q),sx=.83+.15*q
 g.save();g.translate(mid,cy);g.rotate(angle);g.scale(k*sx,k);g.translate(-120,-169)
 const white='#ffffff',end=1-smooth((t-3.62)/.35)
 g.save();g.globalAlpha=smooth(t/.52)*end
 const spine=glide(t,.34,.49),foot=glide(t,.72,.37)
 if(spine)line(0,338,0,338*(1-spine),white,1.45)
 if(foot)line(0,338,240*foot,338,white,1.3)
 if(t>.66)line(31,0,31,338*glide(t,.66,.59),'#ffffffb5',1)
 if(t>1.04)line(0,0,240*glide(t,1.04,.32),0,'#ffffff90')
 if(t>1.14)line(0,99,240*glide(t,1.14,.39),99,'#ffffff90')
 if(t>1.34)line(240,338,240,338*(1-glide(t,1.34,.44)),'#ffffff88')
 for(let [x,y,at] of [[0,338,.34],[0,0,.83],[240,338,1.1],[240,0,1.38]])if(t>at)cross(x,y,4)
 g.restore()
 // A stair-stepped clipping edge meets the last row of voxels.
 const edge=y=>(t-1.14)*372/2.46-.39*(338-y)
 if(t>1.04){
  g.save();g.beginPath()
  for(let i=0;i<56;i++){
   const y=i*338/56,w=min(240,6*Math.floor((edge(y+3)+4)/6))
   if(w>0)g.rect(-7,y-.3,w+7,338/56+.7)
  }
  g.clip()
  rect(-6,0,240,338,'#0b0b10');rect(-4,0,2,338,'#66636b')
  g.drawImage(cover,0,0,240,338)
  g.restore()
 }
 const live=[]
 for(const c of cells){
  let d=c.hit-t
  if(d<-.055||d>.53)continue
  const b=smooth(d/.53),depth=c.z*b
  live.push({c,d,b,depth})
 }
 live.sort((a,b)=>a.depth-b.depth)
 for(const {c,d,b,depth} of live){
  const hot=c.ruby&&d>.042,large=hot&&c.mag>.955
  const size=(3.02+(large?10:0)*sin(PI*b))*(1-.75*b)
  const X=c.x+c.dx*b,Y=c.y+c.dy*b
  const v=diaryVoxel(g,X,Y,depth,size,c.twist*b,c.roll*b,hot,large||c.mag>.82,120,169,620)
  if(large&&d<.32)txt('0.'+Math.floor(137+c.n*98),v[0][0],v[0][1]-5,6,K,600,'left','monospace')
  if(c.n>.5&&d>.08){
   let x=v[0][0]+c.n*b*34,y=v[0][1]-b*21
   rect(x,y,1.6,1.6,hot?red:K)
   if(c.n>.87)g.strokeRect(x-2,y-3,5,5)
  }
 }
 g.restore()
 return y=>{
  const x=(max(16,min(226,edge(y)+24))-120)*sx
  return [mid+k*(x*cos(angle)-(y-169)*sin(angle)),cy+k*(x*sin(angle)+(y-169)*cos(angle))]
 }
}
function imprint(t,classic=true){
 if(!cover)prepareCover()
 const red='#b9001e',white='#f4f6ff',mid=W*.5,cy=H*.482,
 scale=min(H/530,W/(m?485:1070)),u=min(1.8,max(.83,scale)),p=cl((t-.95)/2.69),
 out=classic?0:glide(t,3.39,.26),progress=String(Math.floor(100*p)).padStart(3,'0')
 g.save();g.globalAlpha=1
 const bg=g.createLinearGradient(0,H*.2,W*.8,H*.47)
 bg.addColorStop(0,'#a4a6af');bg.addColorStop(.64,'#dbddea');bg.addColorStop(1,'#eff2ff')
 rect(0,0,W,H,bg)
 g.globalAlpha=1-out
 function label(s,x,y,z=10,color=K,align='left'){txt(s,x,y,z*u,color,600,align,'monospace')}
 const pad=26*u,top=H*.105,foot=H*.864
 function type(s,at,x,y,z=10,color=K,align='left'){
  const n=Math.floor(max(0,t-at)*58)
  if(n)label(s.slice(0,n),x,y,z,color,align)
 }
 type('DMB  /  ARCHIVE',.15,pad,top)
 if(t>.39)cross(pad+5,top+20*u,4*u)
 type('C-137',.68,W-pad,top,11,K,'right')
 type('DREAM WORLD',.87,pad,foot)
 type('REWRITE   '+progress+'%',1.18,W-pad,foot,11,K,'right')
 rect(pad,foot+15*u,(W-pad*2)*glide(t,.91,.43),.6,'#10142050')
 rect(pad,foot+15*u,(W-pad*2)*p,1.6,red)
 if(!m&&t>1.45){
  for(let j=0;j<19*glide(t,1.45,.38);j++)rect(W-pad-11*u,H*.18+j*6*u,11*u,3*u,j<19*p?red:'#14172830')
  if(t>1.7)label(progress+'%',W-pad-24*u,H*.18+110*u,12,K,'right')
  type('PRIVATE DIARY',1.86,mid,foot,10,red,'center')
 }
 g.globalAlpha=1
 const locate=assemble(t,mid,cy,scale,red)
 const span=min(W*(m?.91:.565),H*1.46),ht=span*(m?.178:.131)
 const fade=1-smooth((t-3.92)/.32)
 const blackout=classic?smooth((t-3.5)/.29)*(1-smooth((t-3.98)/.32)):0
 if(blackout>0){
  g.save();g.globalAlpha=blackout;rect(0,0,W,H,'#060609');g.restore()
 }
 if(t<1.52){
  const grow=smooth((t-.03)/.3),z=span*.099
  g.save();g.translate(mid,cy);g.globalAlpha=grow
  const block=ht*1.28*(1-smooth((t-.14)/.25))
  rect(-block/2,-block/2,block,block,'#0a0a0e')
  seed=532
  for(let j=0;j<46;j++){
   let h=3+r()*8*u,x=(r()-.5)*span*1.46,y=(r()-.5)*ht*(1.4-smooth(t/1.1))
   g.globalAlpha=smooth((t-.1)/.24)*(1-smooth((t-.7)/.45))*.54
   g.lineWidth=.8;g.strokeStyle=K;g.strokeRect(x,y,h,h)
  }
  g.globalAlpha=grow*(1-smooth((t-1.1)/.09))
  const ink=glide(t,.25,.23),bold=glide(t,.51,.27),opacity=g.globalAlpha
  g.globalAlpha=opacity*(1-ink)
  txt('C-137',0,0,z,white,300,'center','monospace')
  g.globalAlpha=opacity*ink
  txt('C-137',0,0,z,'#08080f',400,'center','monospace')
  g.globalAlpha=opacity*bold
  txt('C-137',0,0,z,'#08080f',400,'center','monospace')
  let a=smooth((t-.93)/.21),b=smooth((t-1.16)/.34)
  g.globalAlpha=1-b
  for(let side of [-1,1]){
   let w=span*.22*a,h=z*.83*a
   rect(side*span*(.11+.34*b)-w/2,-h/2,w,h,red)
  }
  g.restore()
 }
 function frame(x,y,w,h,weight=1){
  g.strokeStyle='#12141c';g.lineWidth=weight;g.strokeRect(x,y,w,h)
 }
 if(!m){
  g.save();g.globalAlpha=smooth((t-2.44)/.28)*fade*(1-out)
  let [x,y]=locate(68),w=52*scale
  trace(x,y,w,w,t-2.49,K)
  type('DIARY',2.7,x+w+7*u,y+4*u,10,blackout>.5?white:K)
  type('FILE  [ 01 ]',2.81,x+w+7*u,y+17*u,9,red)
  if(t>2.83)line(W*.779+8*u,H*.735,W*.779+8*u,H*(.735-.131*glide(t,2.83,.19)),red,.8)
  if(t>2.94)rect(W*.779,H*.735,17*u,17*u,red)
  g.restore()
 }
 g.save();g.translate(mid,cy)
 if(!classic&&t>3.06){
  const print=glide(t,3.06,.21),end=glide(t,3.39,.26)
  g.globalAlpha=1-end
  const w=span*print*(1-end),h=ht*.74*(1-end)
  g.beginPath();g.rect(-w/2,-h/2,w,h);g.clip()
  rect(-span/2,-ht,span,2*ht,'#0c0e13')
  txt('REWRITTEN DIARY',0,0,span*.069,'#f4f6ff',700,'center','monospace')
  rect(w/2-6*u,-h/2,6*u,h,red)
 }else if(t>3.06&&t<4.55){
  const a=smooth((t-3.06)/.26),b=smooth((t-3.3)/.17),flip=smooth((t-4.02)/.13)
  const write=glide(t,3.44,.55),exit=glide(t,4.26,.29)
  const w=span*a+(W-span)*exit,h=ht*(.15+.85*a)*(1-exit)+exit*1.5
  g.globalAlpha=a
  rect(-w/2,-h/2,w,h,red)
  if(b>0){
   const f=w*b
   rect(-f/2,-h/2,f,h,'#fafaff')
   for(let j=0;j<3;j++){
    let r=f*(1-.055*j*(1-flip))
    frame(-r/2,-h/2+j*3*u,r,h-j*6*u,1.3*u)
   }
   const black=flip*f
   rect(-black/2,-h/2,black,h,'#08080d')
   g.save()
   g.globalAlpha*=1-glide(t,4.26,.21)
   const title='REWRITTEN DIARY',start=-span*.074*.6*7.5
   g.beginPath();g.rect(start,-h/2,-2*start*write,h);g.clip()
   txt(title,start,0,span*.074,K,900,'left','monospace')
   g.beginPath();g.rect(-black/2,-h/2,black,h);g.clip()
   txt(title,start,0,span*.074,'#fafaff',900,'left','monospace')
   g.restore()
  }
 }
 g.restore()
}
function smooth(v){let q=cl(v);return q*q*(3-2*q)}
// The English title plate closes to a crease. Two paper edges carry it outward.
let veil
function press(t){
 const mid=H*.482,age=t-4.53
 const span=glide(age,0,.93),curl=sin(PI*span)
 const d=min(D,1.5)
 if(!veil){
  veil=layer(W,H,d)
  g.setTransform(veil.width/W,0,0,veil.height/H,0,0)
  imprint(4.56)
  g=c
 }
 const rise=span*span*(2-span)+.38*curl
 for(const side of [-1,1]){
  const extent=side<0?mid:H-mid
  const depth=extent*span,lip=min(W,H)*.096*curl
  const outer=depth+lip
  g.save()
  g.translate(0,mid);g.scale(1,side)
  if(outer<extent){
   g.save();g.beginPath();g.rect(0,outer,W,extent-outer);g.clip()
   g.scale(1,side);g.translate(0,-mid+side*rise*extent*.18)
   g.drawImage(veil,0,0,W,H)
   g.restore()
  }
  if(lip>.1){
   const shadow=g.createLinearGradient(0,outer,0,outer+lip*.64)
   shadow.addColorStop(0,'#0d152a55');shadow.addColorStop(1,'#172a4100')
   rect(0,outer,W,lip*.64,shadow)
   const paper=g.createLinearGradient(0,depth,0,outer)
   ;['#b5bccb','#fafbff','#f5f7fd','#dde1eb','#a9b1c3'].forEach((v,i)=>paper.addColorStop([0,.09,.4,.87,1][i],v))
   rect(0,depth,W,lip+.7,paper)
   g.globalAlpha=curl*.72
   for(let i=0;i<3;i++)line(0,depth+lip*(.66+i*.074),W,depth+lip*(.66+i*.074),'#8c97ab',.5)
   const pitch=max(6,W/168)
   for(let n=-84;n<=84;n++){
    let x=W/2+n*pitch
    rect(x,depth+lip*.12,.75,lip*(n%7?.05:.16),'#333948')
   }
   g.save();g.translate(W*.5,depth+.44*lip);g.scale(1,side)
   txt(side<0?'C-137    /    ORIGINAL':'C-137    /    COPY',0,0,min(11,lip*.19),K,600,'center','monospace')
   g.restore()
  }
  g.globalAlpha=1-glide(age,.69,.24)
  rect(0,depth,W,1.2,K)
  g.globalAlpha*=curl
  rect(0,depth-2,W,1.8,side<0?'#00c5eb':'#eb2259')
  g.restore()
 }
}
// Print the contours first, then register the two pigment layers against the black plate.
const contours=glyphs.map(group=>group.map(s=>s.split(' ').map(Number)))
function register(t,j,amp){
 const origin=j<2?286:299,dir=j<2?-1:1
 const age=t-.49-[.035,.12,.16,.06][j]
 if(age<=0)return
 const q=glide(age,0,.78),settle=1-q
 const reach=glide(age,.02,.49)*310
 g.save()
 g.translate(509,origin);g.scale(1+.09*settle,1+.13*settle);g.translate(-509,-origin)
 if(q<1){
  g.globalAlpha=(1-amp)*sin(PI*q)*.65
  for(const points of contours[j]){
   path([...points,points[0],points[1]],'#132146',.7)
  }
  for(let i of [-1,1]){
   g.save()
   g.globalAlpha=(1-amp)*sin(PI*q)*.8
   g.translate(i*settle*19,-dir*(i>0?13:24)*settle)
   g.beginPath();g.rect(150,origin,740,dir*(reach+46));g.clip()
   for(const points of contours[j])path(points,i>0?'#00c8ef':'#fa1856')
   g.restore()
  }
 }
 g.globalAlpha=(1-.933*amp)*glide(age,.09,.24)
 if(q<1){
  g.beginPath();g.rect(140,origin-dir*(34+250*q),740,dir*(reach+34+250*q));g.clip()
  g.translate(-dir*settle*6,dir*settle*4)
 }
 g.drawImage(art[j],210,45,600,500)
 g.restore()
}
let leaf
const pen='"DiaryPen","KaiTi","STKaiti","Kaiti SC",serif'
function journalPage(day){
 const old=g, page=layer(462,660,2)
 rect(0,0,462,660,'#eeeae2')
 seed=97+day
 for(let i=0;i<4000;i++)rect(r()*462,r()*660,r()*3+.4,.5,'#66544511')
 for(let y=108;y<620;y+=33)line(24,y,437,y,'#797d8725',.8)
 txt(day===1?'八月二十三日　星期日　雨':'八月二十四日　星期一　晴',34,69,22,'#53514e',400,'left',pen)
 const rows=day===1?[
  '　　回来时雨还没停。钥匙放在桌上，',
  '底下这张纸湿了一小块。拿袖口按了',
  '一下，水印倒比原来更大了。',
  '　　我把本子翻过来，背面也有字。',
  '凑到灯底下才看清，是昨天的笔痕。',
  '原来那几行写得这么用力。',
  '　　窗台又开始滴水。我拿杯子去接，',
  '回来忘了刚才想写什么。笔握了半天，',
  '最后只在这里留下一个墨点。',
  '　　纸还潮着。今晚先摊着吧。'
 ]:[
  '　　早上把本子摊在窗边。昨晚那圈',
  '水印干了，纸边稍微有点卷。',
  '　　阳光斜过来的时候，昨天看不清的',
  '那几笔忽然都浮起来了。我找了支铅笔，',
  '用笔尖的侧面，沿着凹痕轻轻涂过去。',
  '　　认出来的时候有点好笑。这两个字，',
  '我明明闭着眼睛也写得出来。',
  '　　杯子还在窗台上。我把水倒掉，',
  '拿它压住翘起来的纸角。等吃完早饭',
  '再来看，应该就平了。'
 ]
 rows.forEach((row,i)=>{
  const baseline=133+i*33, size=19+r()*1.3
  let x=32+r()*3
  for(const ch of row){
   g.save();g.translate(x,baseline+sin(x*.026+i)*1.25+r()*.7)
   g.rotate((r()-.53)*.065)
   txt(ch,0,0,size,'rgba(53,48,46,'+(.63+r()*.18)+')',400,'left',pen)
   g.restore();x+=size*(.94+r()*.045)
  }
 })
 g=old;return page
}
function inkPage(){leaf=journalPage(1)}
function manuscript(age,px,py){
 if(!leaf)inkPage()
 const red='#a40015',fade=1-glide(age,1.99,.46),open=glide(age,0,.45)
 const s=min(W/(m?965:1536),H/864),ratio=W/s,half=ratio/2-48
 const progress=glide(age,.09,1.53),end=glide(age,1.75,.72)
 const label=(v,x,y,size=13,f=K,align='left')=>txt(v,x,y,size,f,500,align,'monospace')
 g.save();g.globalAlpha=fade
 g.drawImage(back,0,0,W,H)
 g.translate(W*.5,H*.5);g.scale(s,s)
 g.save();g.globalAlpha=fade*.38
 for(let x=-half;x<half;x+=32)line(x,-460,x,460,'#fff9')
 for(let x of [-490,-198,312,428])line(x+85,-520,x-100,520,red,.8)
 g.strokeStyle=red;g.lineWidth=1.05;g.beginPath();g.arc(438,-92,258,-1.6,-1.6+6.2*glide(age,.18,.95));g.stroke()
 g.restore()
 g.save();g.translate(px*16,py*10)
 const turn=.065*(1-open)-.04*end,mag=(m?.84:1)*(.87+.13*open+.35*end)
 g.scale(mag,mag);g.rotate(turn)
 path([-280,170,-474,-117,-348,-157,-349,-344,-73,-330],K,1)
 cross(-289,-340,11);cross(309,327,11)
 for(let j=2;j>=0;j--){
  const split=glide(age,.13+j*.045,.79)*(1-end)
  g.save();g.translate(-398-j*14*split,-247+j*25*split)
  g.transform(.94,-.245,.48,.87,0,0)
  g.translate(0,315);g.scale(1,.15+.85*open);g.translate(0,-315)
  if(j){
   g.globalAlpha=fade*(j===1?.29:.19)
   rect(0,0,660,640,j===1?'#313242':red)
   g.drawImage(leaf,0,0,640,640)
   g.restore();continue
  }
  seed=137
  for(let i=0;i<64;i++){
   const edge=cl(.17+progress*.68+i*.001+.138*sin(i*.31)+r()*.07)
   const w=720*(edge+(1-edge)*glide(age,1.45,.46))
   const y=i*10
   g.globalAlpha=fade
   g.drawImage(leaf,0,i*16,w*1.6,16,0,y,w,10.6)
   g.globalAlpha=fade*(1-glide(age,1.54,.42))
   if(i%13===2)rect(w-190,y,212,10,i%2?'#9e002352':'#18193144')
   rect(w-85,y,86,1,'#11dafa8c')
  }
  g.restore()
 }
 seed=137
 for(let i=0;i<64;i++){
  let u=.17+progress*.68+i*.001+.138*sin(i*.31)+r()*.07
  let w=720*(u+(1-u)*glide(age,1.45,.46))
  let x=-398+w*.94+i*4.8,y=-247-w*.245+i*8.7
  let state=seed
  seed=i*138+7
  for(let l=0;l<19;l++){
   let phase=(r()+age*.78)%1,dist=phase*phase*192,z=1+r()**5*34
   let a=x+dist+r()*49-60,b=y+(r()-.5)*(dist*.8+51)
   let col=pick(['#101628','#17171c','#aa0317','#d6071d','#73717e','#fdfaff'])
   g.globalAlpha=fade*open*(1-glide(age,1.36,.57))*sin(PI*phase)*(.4+.6*r())
   rect(a,b,z,z,col)
   if(z>13){path([a,b,a-4,b+3,a-4,b+z+3,a,b+z],'#19182f80');rect(a,b,z,1,'#fff9')}
  }
  seed=state
 }
 g.restore()
 g.globalAlpha=fade*glide(age,.06,.27)
 const top=m?-H/s*.36:-389,base=-top
 txt('DMB',-half,top,37,K,900)
 ;['DREAM','MANAGEMENT','BUREAU'].forEach((v,i)=>label(v,-half+92,top+i*11-10,10))
 label('RD-137',half,top,19,K,'right');label('// REWRITTEN DIARY',half,top+24,12,K,'right')
 const offset=m?base-124:100
 g.save();g.translate(-half,offset);g.scale(.72,1)
 txt('01',0,0,202,red,700)
 g.restore()
 line(-half+14,offset+88,-half+241,offset-35,red,2.6)
 if(!m)['DIARY  //','MEMORY  //','IDENTITY  //','OVERWRITE  //'].forEach((v,i)=>label(v,-half+19,-130+22*i))
 let cue=glide(age,.55,.24)*(1-glide(age,1.55,.23))
 const y=m?top+109:-97
 rect(half-190*cue,y-14,190*cue,27,red)
 if(cue>.87)label('DATA CORRUPTION',half-16,y,16,'white','right')
 cross(half-8,y-104,10)
 ;['ORIGINAL','OVERWRITE','UNKNOWN'].forEach((v,i)=>{
  g.globalAlpha=fade*glide(age,.4+i*.14,.17)
  label('LAYER[0'+(i+1)+'] : '+v,half-181,base-106+i*24,14,i===2?red:K)
 })
 g.globalAlpha=fade*open
 rect(-half,base-40,12,12,K);label('RECORDING...',-half+24,base-34,14)
 g.restore()
}

// Coordinates are book units. The cover is rigid; each page is a ruled
// surface whose tangents are integrated along the width to preserve length.
let homePage,liner,second,verso
// Freeze completed ink layers once instead of sampling a live canvas for each strip.
const textures=new WeakMap()
function texture(layer){
 if(!textures.has(layer)){
  textures.set(layer,layer)
  if(typeof createImageBitmap==='function'){
   createImageBitmap(layer).then(bitmap=>textures.set(layer,bitmap)).catch(()=>{})
  }
 }
 return textures.get(layer)
}
function openDiary(t,R){
 if(!cover)prepareCover()
 if(!leaf)inkPage()
 if(!liner){
  const old=g
  liner=layer(240,338,3)
  rect(0,0,240,338,'#181b24');rect(4,4,232,330,'#ced0d9')
  rect(7,7,226,324,'#e4e5ec')
  seed=912
  for(let i=0;i<2900;i++)rect(8+224*r(),8+321*r(),.42+r()*3,.28,'#23294415')
  txt('夏衍',122,174,31,K,400,'center',pen)
  g=old
 }
 if(!second)second=journalPage(2)
 if(!verso){
  const old=g
  verso=layer(462,660,2)
  rect(0,0,462,660,'#ede9e1')
  seed=314
  for(let i=0;i<4000;i++)rect(r()*462,r()*660,r()*3+.4,.5,'#66544511')
  for(let y=108;y<620;y+=33)line(24,y,437,y,'#797d8725',.8)
  g=old
 }
 const frontCover=texture(cover),insideCover=texture(liner),firstPage=texture(leaf),nextPage=texture(second),backPage=texture(verso)
 const open=R?cl(R.pos):glide(t,3.69,1.04),push=glide(t,4.52,1.39),settle=R?R.settle:glide(t,3.65,1.17)
 const initial=1.1*min(H/530,W/(m?485:1070))
 const spread=R?min(W/(345+209*open),H/495):min(W/565,H/448)
 const start=initial+(spread-initial)*settle
 const end=max(W/204,H/286),k=start*Math.pow(end/start,push)
 const tilt=(-.2+.128*settle)*(1-push),aspect=.98+.02*settle
 const pivot=120*(1-open)+120*push
 const base=H*(.482+.018*push)
 if(R)R.box={x:W/2,y:base,p:pivot,k,a:tilt}
 const lx=-.51*cos(tilt)-.37*sin(tilt),ly=.51*sin(tilt)-.37*cos(tilt)
 const ln=Math.hypot(lx,ly,1)
 const bg=g.createLinearGradient(0,H*.2,W*.8,H*.47)
 bg.addColorStop(0,'#a4a6af');bg.addColorStop(.64,'#dbddea');bg.addColorStop(1,'#eff2ff')
 rect(0,0,W,H,bg)
 g.save();g.translate(W/2,base);g.rotate(tilt);g.scale(k*aspect,k);g.translate(-pivot,0)
 const gradient=(x,w,colors)=>{
  const ramp=g.createLinearGradient(x,0,x+w,0)
  colors.forEach((v,j)=>ramp.addColorStop(j/(colors.length-1),v));return ramp
 }
 const gutter=(x,w,opacity)=>{
  g.save();g.globalAlpha=opacity
  rect(x,-165,w,330,gradient(x,w,['#111629cd','#28273362','#00000000']))
  g.restore()
 }
 // Cast the rigid cover onto the desk before drawing the page block.
 // Each sample shares the spine and uses the height of the lifted free edge.
 const theta=PI*open,edgeX=240*cos(theta),edgeZ=240*sin(theta)
 g.save()
 for(let i=0;i<24;i++){
  const radius=.18*Math.sqrt((i+.5)/24),az=i*2.39996
  const dx=lx+radius*cos(az),dy=ly+radius*sin(az)
  const sx=-8*dx,sy=-8*dy,ex=edgeX-(edgeZ+8)*dx,ey=-(edgeZ+8)*dy
  path([sx,sy-169,ex,ey-169,ex,ey+169,sx,sy+169],'rgba(21,23,36,.025)')
 }
 g.shadowBlur=12*k*D;g.shadowColor='#171a2780'
 g.shadowOffsetX=-lx*11*k*D;g.shadowOffsetY=-ly*11*k*D
 rect(-4,-167,241,335,'#252731')
 g.restore()
 rect(-6,-169,246,338,'#16171e');rect(-4,-169,1.6,338,'#77767c')
 for(let i=6;i>0;i--)rect(1,-165+i,230+i,329,i%2?'#c3c6ce':'#868996')
 path([185,157,195,157,195,187,190,182,185,187],'#970015')
 rect(0,-165,231,329,'#e8eaf1')
 // The live home canvas is printed into the right page at its final aspect.
 const z=(1-push)*min(212/W,302/H)+push/end
 const pw=W*z,ph=H*z
 g.save();g.beginPath();g.rect(0,-165,231,329);g.clip()
 g.drawImage(homePage,120-pw/2,-ph/2,pw,ph)
 g.globalAlpha=1-smooth((push-.12)/.74)
 txt('REWRITTEN DIARY',19,-147,5,K,600,'left','monospace')
 line(18,-139,215,-139,'#252b414a',.4)
 txt('01',216,148,7,K,600,'right','monospace')
 line(18,145,60,145,'#a9001c',.75)
 g.restore()
 gutter(0,32,1-glide(push,.67,.31))
 // Integrate a curved sheet in perspective and map its texture in narrow strips.
 function sheet(progress,board,num){
  const arc=sin(progress*PI),width=board?240:231,half=board?169:165
  const count=board?30:48,step=width/count,reverse=progress>.5
  const paperTex=num===2?nextPage:firstPage, image=board?(reverse?insideCover:frontCover):(reverse?backPage:paperTex)
  let x=0,z=0
  function vertex(){
   const p=950/(950-z)
   return [(x-.098*z)*p,(-half-.093*z)*p,2*half*p]
  }
  if(R&&(progress===0||progress===1)){
   const l=reverse?-width:0
   g.drawImage(image,l,-half,width,2*half)
   if(board&&!reverse){
    g.save();g.globalAlpha=.14*R.settle
    rect(l,-half,width,2*half,gradient(0,width,['#dae1ff','#ffffff11','#07091a']))
    g.restore()
   }
   if(!board||reverse)gutter(0,reverse?-24:24,.69)
   return
  }
  if(progress===0||progress===1){
   const l=reverse?-width:0
   g.drawImage(image,l,-half,width,2*half)
   if(!board){g.save();g.globalAlpha=.18;rect(l,-half,width,2*half,'#fff');g.restore()}
   return
  }
  let a=vertex()
  const strips=[],ridge=[[0,0]]
  for(let j=0;j<count;j++){
   const u=(j+.5)/count,angle=PI*progress+(board?0:arc*(.66-1.22*u+.075*num))
   x+=cos(angle)*step;z+=sin(angle)*step
   ridge.push([x,z]);let b=vertex()
   strips.push([a,b,j,angle]);a=b
  }
  g.save()
  if(R){
   // Project the deformed sheet onto the desk/page plane for each area-light sample.
   // Projected height thickens the penumbra towards the free edge.
   const samples=18
   g.globalAlpha=(1-Math.pow(1-(board?.019:.014),43/samples))*smooth(arc/.12)
   for(let h=0;h<samples;h++){
    const radius=.155*Math.sqrt(h/samples),az=h*2.39996
    const dx=lx+radius*cos(az),dy=ly+radius*sin(az)
    const outline=[]
    for(let j=0;j<=count;j+=board?count:3){const [xx,zz]=ridge[j];outline.push(xx-zz*dx,-half-zz*dy)}
    for(let j=count;j>=0;j-=board?count:3){const [xx,zz]=ridge[j];outline.push(xx-zz*dx,half-zz*dy)}
    path(outline,'#161a2f')
   }
   gutter(0,32,.54*arc);gutter(0,-26,.48*arc)
  }else{
  let extent=x*.91+.12*z
  g.globalAlpha=arc*.38
  rect(min(extent,0),-165,abs(extent)+1,330,'#151929')
  if(abs(extent)>1)gutter(extent,extent>0?60:-60,arc*.39)
  }
  g.restore()
  // On the back of a leaf the leading edge may occlude the curl.
  strips.sort((a,b)=>a[0][2]-b[0][2])
  for(let [p,q,j,angle] of strips){
   const w=q[0]-p[0],backface=w<0
   if(abs(w)<.016)continue
   const tex=board?(backface?insideCover:frontCover):(backface?backPage:paperTex)
   let tw=tex.width/count,sx=backface?(count-1-j)*tw:j*tw
   const left=backface?q:p,right=backface?p:q
   const dw=abs(w)+min(.63/k,abs(w)*.66)
   g.save();g.transform(dw,right[1]-left[1],0,(p[2]+q[2])*.5,left[0],left[1])
   g.drawImage(tex,sx,0,tw,tex.height,0,0,1,1)
   if(R){
    // Local normal, viewer and normalized light / view half vector.
    const sign=backface?-1:1,nx=-sign*sin(angle),nz=sign*cos(angle)
    const [xx,zz]=ridge[j],vx=93-xx,vz=950-zz
    const vn=Math.hypot(vx,88,vz),hx=lx/ln+vx/vn,hz=1/ln+vz/vn
    const diffuse=max(0,(nx*lx+nz)/ln)
    const shine=pow(cl((nx*hx+nz*hz)/Math.hypot(hx,ly/ln+88/vn,hz)),board?54:25)
    const weight=smooth(arc/.19)
    if(board&&!backface){
     g.globalAlpha=(1-weight)*.14*(1-j/count)
     rect(0,0,1,1,'#dae1ff')
    }
    g.globalAlpha=weight*cl((.86-diffuse)*(board?.56:.43))
    rect(0,0,1,1,'#10152b')
    g.globalAlpha=weight*(board?.32:.24)*shine
    rect(0,0,1,1,'#fffdf7')
    g.restore();continue
   }
   const shade=arc*(board?.29:.10+.26*(1-abs(cos(angle))))
   g.globalAlpha=shade
   rect(0,0,1,1,backface?'#24273d':'#070918')
   g.globalAlpha=arc*(board?.19:.42)*Math.exp(-(((j/count-.76+progress*.56)/.18)**2))
   rect(0,0,1,1,'#fff')
   g.restore()
  }
  if(board){line(a[0],a[1],a[0],a[1]+a[2],'#181a24',2.2*arc)}
 }
 if(push<.999){
  let leaves=R?[open,cl(R.pos-1),cl(R.pos-2)]:[open,glide(t,3.91,1.01),glide(t,4.065,1.04)]
  if(R){
   for(let i=0;i<3;i++)if(leaves[i]===1)sheet(1,i===0,i)
   for(let i=2;i>=0;i--)if(leaves[i]===0)sheet(0,i===0,i)
   for(let i=0;i<3;i++)if(leaves[i]>0&&leaves[i]<1)sheet(leaves[i],i===0,i)
  }else{
   for(let i=0;i<3;i++)if(leaves[i]>=.5)sheet(leaves[i],i===0,i)
   for(let i=2;i>=0;i--)if(leaves[i]<.5)sheet(leaves[i],i===0,i)
  }
  if(!R&&open>.95)gutter(0,-27,glide(open,.95,.05)*.76)
 }
 g.restore()
}

function draw(t,o={}){
const turning=!o.paper&&o.intro>=3.65&&o.intro<5.91
if(!o.paper&&o.intro<3.65&&buttons.length===8){
 g=c;g.setTransform(D,0,0,D,0,0);imprint(o.intro,false);return buttons
}
if(turning&&o.reader&&o.reader.pos<2.95&&homePage&&homePage.width===canvas.width&&homePage.height===canvas.height&&buttons.length===8){
 g=c;g.setTransform(D,0,0,D,0,0);openDiary(o.intro,o.reader);return buttons
}
if(turning&&(!homePage||homePage.width!==canvas.width||homePage.height!==canvas.height))
 homePage=make(canvas.width,canvas.height)

if(o.paper&&o.intro>=4.52&&o.intro<6.49&&buttons.length===8){
 g=c;g.setTransform(D,0,0,D,0,0)
 const age=o.intro-4.52
 if(age<.36){
  imprint(4.53)
  g.save();g.beginPath();const a=H*glide(age,0,.36)
  g.rect(0,(H-a)*.482,W,a);g.clip();manuscript(age,o.x,o.y);g.restore()
 }else manuscript(age,o.x,o.y)
 return buttons
}
if(o.paper&&o.intro<4.53&&buttons.length===8){g=c;g.setTransform(D,0,0,D,0,0);imprint(o.intro);return buttons}
let {x=0,y=0,hover=-1,focus=-1,audio=false,paused=false}=o
let k=m?1:min(2.35,max(.96,S)),pad=m?21:W*.027
g=turning?homePage.getContext("2d"):c;g.setTransform(D,0,0,D,0,0);g.drawImage(back,0,0,W,H);buttons=[];space(t,x,y);const amp=o.amp||0,theta=hyper(t,x,y,amp,o.inspect?o.angle:null)
function button(a,b,w,h){buttons.push({a,b,w,h});if(buttons.length>4&&focus===buttons.length-1){g.strokeStyle=B;g.lineWidth=2;g.strokeRect(a,b,w,h)}}
// Carry the actual title plate and its flying pigments into the diary plane.
const bridge=o.bridge||0,bank=smooth(bridge),carry=smooth((bridge-.12)/.86)
const scale=S*(1-.17*bank)
g.save()
g.translate(X+x*6+bank*(W*.48-X),Y+y*5+bank*(H*.47-Y))
g.transform(1,-.255*bank,.36*bank,1-.13*bank,0,0)
g.scale(scale,scale);g.translate(-509,-296)
for(let [a,b,d,f,s,col,j] of shards){
 let phase=(t*(.066+.056*j)+b)%1,angle=f+t*(.24+j*.51),v=sin(angle),u=cos(angle),flight=1-(1-glide(t,.71+j*.23,.98))**2,radius=(80+phase*188+d*34)*(.36+.64*flight)
 let px=507+cos(a)*radius*1.22+x*(d-.5)*41,py=297+sin(a)*radius*.87+phase*phase*21+y*d*23
 let z=1/(.87+phase*.48-.15*v),size=s*z*(1+1.6*d*(1-flight))
 g.globalAlpha=(1-.92*amp)*glide(t,.77+j*.24,.49)*smooth(phase*6)*smooth((1-phase)*6)*(.68+d*.32)
 if(carry){
  const stream=carry*(.74+.26*j)
  px+=(745+cos(a)*58-px)*stream
  py+=(290+sin(a)*210-py)*stream
  g.globalAlpha*=1-carry*.55
 }
 g.save();g.translate(px,py);g.rotate(a+angle*.38+(1-flight)*1.6);g.scale(size,size)
 let h=.09+.41*abs(v)
 path([-1,0,.62,-h,1.18,.22,.12,h*.62],col)
 path([-1,0,.62,-h,.1,.05],u>0?'#ffffff7c':'#090e4857')
 path([.1,.05,1.18,.22,.12,h*.62],v>0?'#1815696b':'#ffffff99')
 line(-1,0,.62,-h,'#ffffffaf',.055);g.restore()
}
g.globalAlpha=1
for(let j=0;j<4;j++)register(t,j,amp+(1-amp)*smooth((bridge-.32-.055*j)/.61))
const speck=(1-.96*amp)*smooth((t-1.16)/.82)
seed=357
for(let i=0;i<680&&dots.length;i++){
 let [a,b]=pick(dots),s=r(),l=(r()-.5)*2,dist=s*s*(21+24*sin(i+t*.55)**2)
 g.globalAlpha=speck*(.4+r()*.55)
 rect(a+l*dist,b-(i%3==0?l*dist*.81:0),1+r()**4*11,.38+r()**3*3,i%9==0?pick(colors):i%4?K:'#ffffff')
}
g.globalAlpha=(1-.78*amp)*ease(t/.6)
line(508,295-255*ease(t/.59),508,295+255*ease(t/.59),K,.67);line(507,143,507,229,'white',1)
g.globalAlpha=(1-.8*amp)*glide(t,.83,.58);cross(508,100,15);cross(508,265,8);cross(508,429,12);cross(797,235,7);cross(326,309,5)
line(268,325,634,205,'#ffffffaa',.8);line(305,415,704,244,K,.5);line(249,293,392,63,K,.54)
for(let i=0;i<3;i++){let h=242+i*342;line(h,90,h,465,'#17213312',.4)}
g.restore()
g.globalAlpha=1;let top=m?37:H*.051,bot=H-(m?37:H*.1),R=W-pad
g.save();g.globalAlpha=glide(t,1.22,.43)
function spaced(str,x,y,size,ls,align=false,f=K){
 g.font='500 '+size+'px sans-serif'
 let widths=Array.from(str,ch=>g.measureText(ch).width)
 if(align)x-=widths.reduce((a,b)=>a+b,0)+(str.length-1)*ls
 Array.from(str).forEach((ch,i)=>{txt(ch,x,y,size,f);x+=widths[i]+ls})
}
let u=m?min(1,W/390):k
spaced('REWRITTEN DIARY',pad,top,7.4*u,3.72*u)
for(let i=0;i<5;i++)rect(pad+(138+5*i)*u,top-2*u,4.8*u,4*u,[K,'#973969','#10bccb','#568eac','#f9d36c'][i])
spaced('复写日记',pad,top+16*u,9*u,2*u)
if(!m){spaced('REWRITTEN DIARY',R-13*k,top,7*k,.45*k,true);spaced('// 2025',R-13*k,top+16*k,7*k,1*k,true);cross(R,top,9*k)}
g.restore()
let entries=['WORLD','CHARACTER','ARCHIVE','DUNGEON'],cn=['世界观','人物','作品','副本']
let gap=m?min(55,H*.077):min(25*k,H*.06),b=m?H*.70:H*.18
for(let i=0;i<4;i++){
 let u=m?pad+(i%2)*(W*.5-pad+4):pad,v=m?b+Math.floor(i/2)*gap:b+i*gap,w=m?W*.5-pad-6:min(W*.17,160*k),p=glide(t,1.27+i*.078,.42),on=hover===i||focus===i
 button(u-5,v-gap*.59,w,gap*.99);g.save();g.globalAlpha=p;g.translate(u+(p-1)*12,v)
 if(p<1){g.beginPath();g.rect(-8,-gap*.58,(w+12)*p,gap);g.clip();rect((w+12)*p-10,-gap*.27,2,gap*.54,B)}
 let h=m?1:k
 txt('//',0,-10*h,7*h,on?B:K,500,'left','monospace')
 if(on){rect(-8,0,3,9*h,B);rect(-6,0,1,9*h,'#ff3399')}
 spaced(entries[i],on?4:0,3*h,(m?9:6.5)*h,2.52*h,false,on?B:K)
 if(m||on)txt(cn[i],w-12,3*h,m?12:9*h,on?B:M,500,'right')
 g.restore()
}
g.globalAlpha=glide(t,1.41,.53)
if(!m){
 let v=b+3*gap+19*k;line(pad,v,pad,v+50*k,M);rect(pad-1,v+50*k,2,2,K);cross(pad,v+70*k,6*k)
 ;['记忆不只存在于过去，','它也在被复写。','而你，正处于','那两种真实的交界。'].forEach((s,i)=>spaced(s,pad+9*k,H*.596+14*k*i,7.4*k,2.3*k,false,M))
 rect(pad+9*k,H*.596+60*k,15*k,.85,K)
 for(let i=0;i<6;i++)spaced(['THE','DIARY','IS','NOT','ONLY','A RECORD'][i],R,H*.411+i*10.3*k,6.15*k,2.5*k,true)
 cross(R,H*.253,6*k)
 for(let i=0;i<8;i++)rect(R-1,H*.303+i*H*.014,1.3,1.3,K)
 for(let i=0;i<4;i++)rect(R-1,H*.555+i*H*.014,1.5,1.5,K)
}
spaced('复写日记    ///',R,bot-16*k,8*k,1.55*k,true)
seed=196
for(let i=0;i<49;i++)rect(R-(i+1)*1.35*k,bot-4*k,(.2+r()*.93)*k,11*k,M)
for(let i=0;i<3;i++){
 let xx=pad+11*k+i*(m?44:35*k),yy=bot
 button(xx-(m?19:16*k),yy-21,m?38:32*k,42)
 let f=hover===i+4?B:K
 g.save();g.translate(xx,yy);g.scale(m?1.06:k*.8,m?1.06:k*.8)
 if(!i)for(let j=0;j<5;j++){let l=audio?3+abs(sin(j+t*5))*13:[4,8,15,8,4][j];rect(j*4-9,-l/2,2,l,f)}
 if(i===1){if(paused)path([-5,-7,7,0,-5,7],f);else for(let x of [-5,2])rect(x,-7,3,14,f)}
 if(i===2){g.beginPath();g.arc(0,0,8,-1.85,3.52);g.strokeStyle=f;g.lineWidth=1.6;g.stroke();path([-9,-9,-9,-2,-2,-3],f)}
 g.restore()
}
g.globalAlpha=1
let bx=m?W/2:R,by=m?H*.63:H*.724,w=m?146:135*k,align=m?'center':'right'
button(m?bx-w/2:bx-w,by-21,w+(!m?5:0),44)
g.save();g.globalAlpha=glide(t,1.44,.49)
let ink=hover===7||focus===7||amp>.5?B:K
txt((o.inspect?'−  ':'＋  ')+'观察结构',bx,by-5,Math.max(11,10*k),ink,600,align,'monospace')
txt('θ = '+(((theta*180/PI)%360+360)%360).toFixed(2)+'°',bx,by+11*k,Math.max(9,8.4*k),M,500,align,'monospace')
if(!m||amp>.01){
 g.globalAlpha*=m?amp:.55+.45*amp
 let left=m?W/2:pad,mid=m?H*.16:H*.465,side=m?'center':'left',z=Math.max(10,8.75*k)
 txt('x′ = x cos θ − w sin θ',left,mid,z,'#223754',500,side,'monospace')
 txt('w′ = x sin θ + w cos θ',left,mid+z*1.65,z,'#223754',500,side,'monospace')
}
g.restore()
if(turning){g=c;g.setTransform(D,0,0,D,0,0);openDiary(o.intro,o.reader)}
else if(!o.paper){homePage=null;if(o.intro<3.65)imprint(o.intro,false)}
else if(o.paper&&o.intro>=4.52&&o.intro<7)manuscript(o.intro-4.52,x,y)
else if(o.intro<4.53)imprint(o.intro)
else if(o.intro<5.46)press(o.intro);else {veil=null}
return buttons
}
return {refreshInk(){cover=leaf=second=liner=verso=null},resize,draw,page(age){g=c;g.setTransform(D,0,0,D,0,0);manuscript(age,0,0)}}}
