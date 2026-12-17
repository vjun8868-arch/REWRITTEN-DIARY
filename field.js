// Height and lighting are evaluated in map coordinates, before camera projection.
function createDreamField(height, size) {
 const canvas = document.createElement('canvas')
 const gl = canvas.getContext('webgl', {alpha:true, antialias:true, premultipliedAlpha:true})
 if (!gl) return null
 const vertex = `
 attribute vec3 cell;
 uniform vec2 camera, origin, viewport;
 uniform float radius, clock;
 varying vec3 surface;
 varying float boundary;
 float hollow(vec2 d,float radius,float phase){
  float angle=atan(d.y,d.x);
  float lip=length(d)-radius*(1.+.16*sin(2.*angle+phase));
  float wall=exp(-lip*lip*380.)*(.54+.46*sin(angle+phase));
  float basin=1.-smoothstep(-.12,.015,lip);
  return .12*wall-.065*basin;
 }
 void main(){
  vec2 p=cell.xy;
  float r=length(p);
  float belt=smoothstep(.19,.57,r)*(1.-smoothstep(.98,1.09,r));
  float phase=atan(p.y,p.x)*3.+r*8.;
  float crest=sin(phase-clock*.46+sin(p.y*5.+clock*.23));
  float fold=smoothstep(-.24,.97,crest);
  vec2 shift=vec2(-p.y,p.x)*.033*belt*sin(phase+clock*.31);
  float h=cell.z+belt*(.068*fold*fold+.023*sin(r*16.-clock*.63+phase*.3));
  h+=belt*(hollow(p-vec2(-.48,.34),.18,clock*.13)+hollow(p-vec2(.56,-.29),.155,1.+clock*.16)+hollow(p-vec2(.12,.65),.13,2.-clock*.12));
  surface=vec3(p+shift,h);
  boundary=smoothstep(.0005,.009,cell.z);
  float u=surface.x*cos(camera.x)-surface.y*sin(camera.x);
  float v=surface.x*sin(camera.x)+surface.y*cos(camera.x);
  float depth=v*cos(camera.y)+h*sin(camera.y);
  vec2 pixel=origin+radius*vec2(u,v*sin(camera.y)-h*cos(camera.y));
  gl_Position=vec4(pixel/viewport*vec2(2.,-2.)+vec2(-1.,1.),-depth*.43,1.);
 }`
 const fragment = `
 #extension GL_OES_standard_derivatives : enable
 precision mediump float;
 varying vec3 surface;
 varying float boundary;
 uniform float wire;
 void main(){
  if(boundary<.08)discard;
  vec3 normal=normalize(cross(dFdx(surface),dFdy(surface)));
  if(normal.z<0.)normal=-normal;
  float light=max(0.,dot(normal,normalize(vec3(-.68,-.64,.59))));
  float flank=smoothstep(.015,.19,surface.z);
  float band=surface.z*82.;
  float line=1.-smoothstep(0.,max(.03,fwidth(band)*1.15),abs(fract(band+.5)-.5));
  float porcelain=.055+.59*pow(light,1.55)+.14*flank;
  float value=mix(porcelain+.07*line,.025+line*(.23+.53*light),wire);
  gl_FragColor=vec4(vec3(value*.97,value,value*1.035)*boundary,boundary);
 }`
 if (!gl.getExtension('OES_standard_derivatives')) return null
 const program=gl.createProgram()
 for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return null
  gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 const steps=236, points=[], faces=[]
 for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++){
  const x=Math.round(i*(size-1)/steps),y=Math.round(j*(size-1)/steps)
  points.push(x/300-1,y/300-1,height[y*size+x])
  if(i<steps&&j<steps){const a=j*(steps+1)+i,b=a+steps+1;faces.push(a,b,a+1,a+1,b,b+1)}
 }
 function buffer(type,data){const b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,data,gl.STATIC_DRAW)}
 buffer(gl.ARRAY_BUFFER,new Float32Array(points));buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(faces))
 const cell=gl.getAttribLocation(program,'cell');gl.enableVertexAttribArray(cell);gl.vertexAttribPointer(cell,3,gl.FLOAT,false,0,0)
 const u=Object.fromEntries(['camera','origin','viewport','radius','clock','wire'].map(key=>[key,gl.getUniformLocation(program,key)]))
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
 return function render(w,h,x,y,r,a,b,time,lines){
  if(gl.isContextLost())return null
  const d=Math.min(window.devicePixelRatio||1,1.5,1680/w)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform2f(u.camera,a,b);gl.uniform2f(u.origin,x,y);gl.uniform2f(u.viewport,w,h)
  gl.uniform1f(u.radius,r);gl.uniform1f(u.clock,time);gl.uniform1f(u.wire,Number(lines))
  gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0)
  return canvas
 }
}
