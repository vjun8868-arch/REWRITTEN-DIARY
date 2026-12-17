// DMB study 02. Local coordinates in design metres. Box origins at bottom centre.
// m = basalt / cladding / red glazing / signal / titanium / lamp / graphite glass / roof / cold glass
function bureauPlan(){
 const parts=[],pi=Math.PI
 let layer=0,seed=837,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function box(x,y,z,w,d,h,m=0,a=0,detail=0){parts.push([x,y,z,w,d,h,m,a,layer,detail])}
 function ring(rad,z,width,h,m,n=64,start=0,end=n){
  for(let j=start;j<end;j++){let a=j*2*pi/n;box(rad*Math.cos(a),rad*Math.sin(a),z,width,2*rad*Math.tan(pi/n)*1.005,h,m,a,1)}
 }
 function tower(x,y,w,d,h,base,glass=2,hero=false){
  let z=base,step=hero?28:24,top=base+h
  box(x,y,z,w-2,d-2,h,0)
  while(z<top-3){
   let b=Math.min(step,top-z)
   box(x,y,z,w,d,b-1,glass)
   box(x,y,z+b-1,w+1.4,d+1.4,1,1)
   for(let j=4;j<b-1;j+=4)box(x,y,z+j,w+.35,d+.35,.29,6,0,2)
   for(let sign of [-1,1]){
    let count=hero?7:3
    for(let i=0;i<count;i++){
     let f=(i+.5)/count-.5
     if(r()>.68)box(x+w*f,y+sign*(d/2+.34),z+4*Math.floor(r()*(b-4)/4)+1,w/count*.69,.48,.72,glass===2?3:5,0,2)
     if(r()>.62)box(x+sign*(w/2+.34),y+d*f,z+4*Math.floor(r()*(b-4)/4)+1,.48,d/count*.73,.59,glass===2?3:5,0,2)
    }
   }
   z+=step
  }
  for(let s of [-1,1]){
   for(let t of [-1,1])box(x+s*w/2,y+t*d/2,base,1.7,1.7,h+2,1)
   let count=hero?10:4
   for(let j=1;j<count;j++){
    let u=j/count-.5,m=j%3===0?4:1
    box(x+w*u,y+s*(d/2+.48),base,.45,1,h,m,0,1)
    box(x+s*(w/2+.48),y+d*u,base,1,.45,h,m,0,1)
   }
  }
  box(x,y,top,w+2,d+2,1.5,7)
  box(x,y,top+1.5,w*.8,d*.75,1.2,0,0,1)
  for(let j=0;j<6;j++)box(x-w*.29+j*w*.115,y,top+2.7,w*.08,d*.54,1.3,4,0,2)
  if(hero){
   box(x,y-d*.18,top+2,w*.68,d*.35,6,1)
   for(let i=0;i<3;i++){let l=13+i*7;box(x-5+i*4,y-d*.18,top+8,.67,.67,l,4,0,1);box(x-5+i*4,y-d*.18,top+8+l,.9,.9,1,3,0,1)}
  }
 }
 // podium and segmented perimeter
 ring(151,1,16,5,0);ring(145,6,1.2,.9,3);ring(118,6,4,1,4)
 for(let i=0;i<4;i++)box(0,0,i*4.5,221-9*i,207-9*i,4.5,i%2?1:0)
 for(let i=0;i<16;i++)box(0,133-i*2.1,1+i,52,3,1.14,7,0,1)
 for(let s of [-1,1]){
  box(31*s,116,2,5,44,16,1);box(s*31,116,18,1,44,1,3)
  for(let i=0;i<18;i++)box(s*100,-86+i*10,14,11,1.6,3,4,0,1)
 }
 layer=1
 for(let s of [-1,1]){
  tower(s*25,0,36,52,s>0?310:348,18,2,true)
  box(s*6.3,0,19,1.25,55,s>0?308:348,3)
  box(s*38,0,18,8,57,s>0?267:304,1)
  box(s*38,29,20,1.1,1.1,s>0?263:300,3)
  tower(s*69,-18,24,35,s>0?145:181,18,6)
  tower(s*72,39,23,23,s>0?110:89,18,2)
  for(let i=0;i<5;i++)box(s*78,-67+i*3.2,18,39,2,26,1,0,1)
 }
 box(0,-13,18,13,22,225,0);box(0,1,20,2,2,331,3)
 layer=2
 for(let z of [69,154,267]){
  box(0,1,z,93,59,3,1);box(0,1,z+3,87,56,8,6)
  box(0,1,z+11,93,59,2,1)
  for(let s of [-1,1]){
   box(0,s*30+1,z+1,91,.6,.9,3)
   for(let i=-10;i<=10;i++)box(i*4,s*28.5+1,z+3,1,1,8,4,0,1)
  }
 }
 for(let s of [-1,1])for(let z of [54,101]){
  box(s*56,-17,z,35,11,6,4);box(s*56,-17,z+1,35,12,4,6)
 }
 box(0,62,18,92,38,26,6);box(0,63,44,106,45,3,4);box(0,86,44,106,1,1,3)
 for(let j=-7;j<=7;j++)box(j*6.3,82,18,1,2,26,1,0,1)
 // DMB relief, oriented towards the principal approach
 let mark=['1111010001011110','1000111011010001','1000110101011110','1000110001010001','1111010001011110']
 mark.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='1')box((i-7.5)*1.6,30.6,259-j*1.68,1.63,1.6,1.73,5,0,1)}))
 layer=3
 for(let j=0;j<36;j++){
  let a=j*pi/18,x=Math.cos(a)*129,y=Math.sin(a)*129
  if(Math.abs(x)<46||Math.abs(y)<26||Math.abs(x)<99&&Math.abs(y)<94)continue
  let h=18+r()**2*86
  tower(x,y,11+r()*6,13,h,6,j%3?2:6)
 }
 for(let j=0;j<95;j++){
  let a=r()*2*pi,d=163+r()*69,x=d*Math.cos(a),y=d*Math.sin(a)
  if(Math.abs(x)<28||Math.abs(y)<20)continue
  let w=5+r()*11,h=3+r()**3*25
  box(x,y,0,w,w*.74,h,1,a,1);box(x,y,h,w,w*.74,.65,j%4?7:3,a,1)
 }
 // Archive wing with a raised access deck, instrument dome and segmented arch.
 layer=0
 box(4,-142,9,99,50,36,1)
 for(let j=0;j<5;j++)box(4,-142,14+6*j,100,51,1.2,7)
 for(let j=0;j<10;j++){
  box(-47+j*10,-168,10,1.6,2,35,4)
  box(75+j*7,-103,1,3,8,18,1)
 }
 box(96,-103,19,91,10,3,4)
 for(let j=0;j<28;j++){
  const angle=(j+.5)*pi/28
  box(4+43*Math.cos(angle),-138,47+46*Math.sin(angle),5.4,4,5.1,4)
 }
 for(let band=0;band<12;band++){
  const phi=(band+.5)*pi/24,rad=25*Math.cos(phi)
  for(let j=0;j<28;j++){
   const a=(j+(band%2)/2)*2*pi/28
   box(71+rad*Math.cos(a),-143+rad*Math.sin(a),14+25*Math.sin(phi),4,rad*.229,3.6,j%7===0?4:8,a,1)
  }
 }
 return parts
}
if(typeof module!=='undefined')module.exports=bureauPlan
// Depth-tested orthographic renderer. Cache geometry until the lens changes.
function createBureau(){
 const model=bureauPlan(),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const colors=[[18,21,29],[85,79,87],[176,1,20],[255,15,34],[179,179,192],[255,254,250],[62,9,22],[112,116,126],[173,211,255]]
 let key='',depth,img
 return function paint(g,X,Y,R,A,B,D,wire,split,moving,hot,rise,W,H){
  const ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B)
  const f=Math.min(D*(moving?.84:1.45),(moving?830:1900)/Math.max(1,Math.min(W,R*.51),Math.min(H,R*.58)))
  const left=Math.max(0,Math.floor(X-.261*R)),top=Math.max(0,Math.floor(Y-(.45*cb+.24*sb+.12*split)*R))
  const w=Math.ceil((Math.min(W,X+.261*R)-left)*f),h=Math.ceil((Math.min(H,Y+.256*R)-top)*f)
  if(w<=0||h<=0)return
  const tag=[A,B,R,D,wire,split,moving,hot,rise,w,h,X,Y].join()
  if(tag!==key){
   key=tag
   if(!img||w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;img=ctx.createImageData(w,h);depth=new Float32Array(w*h)}
   depth.fill(-1e6)
   const pixel=new Uint32Array(img.data.buffer);pixel.fill(0)
   const unit=R*.001,ox=(X-left)*f,oy=(Y-top)*f
   const verts=Array.from({length:8},()=>new Float64Array(3))
   function face(a,b,c,d,mat,l,edge){
    let u=verts[a],v=verts[b],p=verts[c],q=verts[d]
    const ux=v[0]-u[0],uy=v[1]-u[1],vx=q[0]-u[0],vy=q[1]-u[1],det=ux*vy-uy*vx
    if(Math.abs(det)<.015)return
    let dzx=((v[2]-u[2])*vy-(q[2]-u[2])*uy)/det,dzy=((q[2]-u[2])*ux-(v[2]-u[2])*vx)/det
    let col=colors[mat],sig=mat===3||mat===5,glazing=mat===2||mat===6
    let j0=Math.max(0,Math.ceil(Math.min(u[1],v[1],p[1],q[1]))),j1=Math.min(h,Math.ceil(Math.max(u[1],v[1],p[1],q[1])))
    let x0,x1
    function cut(r,s,j){if((r[1]>j)===(s[1]>j))return;let x=r[0]+(s[0]-r[0])*(j-r[1])/(s[1]-r[1]);if(x<x0)x0=x;if(x>x1)x1=x}
    for(let j=j0;j<j1;j++){
     x0=w;x1=0;cut(u,v,j);cut(v,p,j);cut(p,q,j);cut(q,u,j)
     let begin=Math.max(0,Math.ceil(x0)),end=Math.min(w,Math.ceil(x1)),z=u[2]+(begin-u[0])*dzx+(j-u[1])*dzy
     for(let i=begin;i<end;i++,z+=dzx){
      let idx=j*w+i
      if(z<depth[idx])continue
      depth[idx]=z
      let line=edge&&(i-x0<1||x1-i<1||j===j0||j===j1-1)
      let grain=((i*13+j*71+i*j*17)&15)*.73
      let shade=sig?1.14:l*(.37+.61*(1-j/h))
      if(glazing)shade*=.77+.18*Math.sin(i*.045/f+sa*3)+.14*Math.cos(i*.014/f+j*.008/f)
      if(mat===3&&Math.abs(x1-x0)>6*f)shade=.62+.34*(i-x0)/(x1-x0)+.08*Math.sin(j*.065/f)
      if(mat===4)shade*=.74
      let spec=glazing?Math.max(0,1-Math.abs((i*.71+j*.24)/w+sa*.45-.62)*7)**3*69:0
      let add=spec+(line?22:0)+grain
      let red=Math.min(255,col[0]*shade+add),green=Math.min(255,col[1]*shade+add*.58),blue=Math.min(255,col[2]*shade+add*.72)
      if(wire&&!sig){red=green=blue=line?174:12;blue+=8}
      if(!hot&&mat!==5){red=red*.63;green+=red*.44;blue+=red*.61}
      pixel[idx]=0xff000000|(Math.min(255,blue)<<16)|(Math.min(255,green)<<8)|red
     }
    }
   }
   for(const [x,y,z,a,b,c,m,phi,group,lod] of model){
    if(lod===2&&unit<.93||lod===1&&unit<.29)continue
    let lift=split*[0,46,92,21][group],grow=Math.min(1,Math.max(.002,rise*1.32-(group===1?.29:group===2?.32:0)))
    let xx=x+split*(group===1?Math.sign(x)*39:group===3?Math.sign(x)*18:0),yy=y+split*(group===2?95:0)
    let xc=xx*ca-yy*sa,yc=xx*sa+yy*ca,rot=A+phi,cr=Math.cos(rot),sr=Math.sin(rot)
    for(let i=0;i<8;i++){
     let dx=i&1?a*.5:-a*.5,dy=i&2?b*.5:-b*.5,xx=xc+dx*cr-dy*sr,yy=yc+dx*sr+dy*cr,zz=18+lift+(z+(i&4?c:0))*grow
     let v=verts[i];v[0]=ox+unit*f*xx;v[1]=oy+unit*f*(yy*sb-zz*cb);v[2]=yy*cb+zz*sb
    }
    const side=sr>0?1:0,front=cr>0?2:0,edge=lod<2
    face(side,side+2,side+6,side+4,m,.37+.53*Math.abs(cr),edge)
    face(front,front+1,front+5,front+4,m,.77+.53*Math.abs(cr),edge)
    face(4,5,7,6,m,1.56,edge)
   }
   ctx.putImageData(img,0,0)
  }
  g.drawImage(canvas,left,top,w/f,h/f)
 }
}
