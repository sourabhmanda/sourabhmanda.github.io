// A trefoil built from a continuous swept tube. Lighting is evaluated in view space.
window.makeKnot=(container,holder)=>{
  const surface=document.createElement('canvas')
  let gl=surface.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:false,powerPreference:'low-power'})
  if(!gl)return
  const vert=`#version 300 es
  precision highp float;
  uniform vec3 angles;
  uniform vec3 zoom;
  in vec3 position;
  in vec3 normal;
  in float block;
  out vec3 N;
  out vec3 P;
  out float AO;
  void main(){
    vec3 c=cos(angles),s=sin(angles);
    mat3 rx=mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
    mat3 ry=mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y);
    mat3 rz=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.);
    mat3 view=rz*ry*rx;
    P=view*position;
    N=view*normal;
    AO=block;
    gl_Position=vec4(P.xy*zoom.xy+vec2(0,zoom.z),-P.z*.19,1.);
  }`
  const frag=`#version 300 es
  precision highp float;
  in vec3 N;
  in vec3 P;
  in float AO;
  uniform vec3 light;
  out vec4 color;
  float sat(float a){return clamp(a,0.,1.);}
  float fall(float a,float k){return exp(-k*a*a);}
  float band(vec3 r,vec3 axis,float altitude,float k){return fall(dot(r,normalize(axis))-altitude,k);}
  void main(){
    vec3 n=normalize(N);
    vec3 v=normalize(vec3(-.054*P.xy,1.));
    vec3 R=reflect(-v,n);
    vec3 r=normalize(R+vec3(light.xy,0.));
    vec3 key=normalize(vec3(-.52,.81,.34));
    float soft=sat(.56+.53*dot(n,key));
    float sheen=pow(1.-sat(dot(n,v)),3.);
    float top=smoothstep(-.62,.77,r.y);
    vec3 ink=vec3(.017,.028,.12);
    vec3 body=mix(ink,vec3(.082,.175,.81),pow(soft,1.6));
    body+=vec3(.05,.09,.17)*top;
    body+=vec3(.009,.03,.26)*smoothstep(.15,1.,r.x)*soft;
    body*=1.-.65*fall(r.y+.42,5.)*sat(r.x+.36);
    body+=vec3(.05,.07,.28)*band(r,vec3(.12,1.,.06),-.8,17.);
    body+=vec3(.05,.195,.46)*sheen;
    float panel=band(r,vec3(.24,1.,-.18),.77,37.);
    float silk=band(r,vec3(.24,1.,-.18),.79,520.);
    float side=band(r,vec3(1.,.19,.05),-.83,155.)*smoothstep(-.65,.2,r.y);
    float bounce=band(r,vec3(.32,1.,.04),-.87,260.)*smoothstep(.15,.85,-r.x+.35);
    float rim=band(r,vec3(.76,-.18,.51),.77,360.)*smoothstep(-.9,.8,r.y);
    float strip=band(r,vec3(-.4,.4,.9),-.5,660.)*smoothstep(-.4,.7,r.y);
    vec3 reflection=vec3(.25,.33,.55)*panel + vec3(.8,1.,1.1)*(silk*.78+side*.54+strip*.52)
                    +vec3(.85,.92,1.)*(rim*.34+bounce*.27);
    reflection+=vec3(.45,.53,.72)*pow(max(0.,dot(r,normalize(vec3(-.5,.82,.22)))),14.);
    reflection+=vec3(.37,.44,.87)*pow(1.-sat(n.z),8.);
    vec3 col=body*mix(.32,1.,AO)+reflection*pow(AO,1.95);
    col+=vec3(.07,.17,.35)*light.z*sheen;
    color=vec4(clamp(col,0.,1.),1.);
  }`
  function shader(type,src){
    const part=gl.createShader(type)
    gl.shaderSource(part,src);gl.compileShader(part)
    if(!gl.getShaderParameter(part,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(part))
    return part
  }
  const program=gl.createProgram()
  try{
    gl.attachShader(program,shader(gl.VERTEX_SHADER,vert))
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag))
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
  }catch{return}
  gl.useProgram(program)
  const {sin,cos,PI}=Math, circle=PI*2, steps=264, sides=64, fat=.632
  const path=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.08*sin(3*t)]
  const norm=([x,y,z])=>{const len=1/Math.hypot(x,y,z);return [x*len,y*len,z*len]}
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
  const matrices=[],tri=[]
  const curve=Array.from({length:52},(_,i)=>path(i*circle/52))
  for(let i=0;i<steps;i++){
    const t=i*circle/steps
    const pos=path(t)
    const tangent=norm([cos(t)+4*cos(2*t),-sin(t)+4*sin(2*t),-3.24*cos(3*t)])
    const u=norm(cross([0,0,1],tangent)), v=cross(tangent,u)
    for(let j=0;j<sides;j++){
      const phi=circle*j/sides
      const normal=u.map((n,k)=>n*cos(phi)+v[k]*sin(phi))
      const pt=pos.map((n,k)=>n+fat*normal[k])
      let block=0
      for(let s=0;s<curve.length;s++){
        let diff=Math.abs(s/curve.length-i/steps)
        if(diff<.11||diff>.89)continue
        const p=curve[s],x=p[0]-pt[0],y=p[1]-pt[1],z=p[2]-pt[2]
        const d=x*x+y*y+z*z
        const f=Math.max(0,normal[0]*x+normal[1]*y+normal[2]*z)
        block+=f/(d*d+.02)
      }
      matrices.push(...pt,...normal,Math.exp(-block*.35))
      const a=i*sides+j,b=i*sides+(j+1)%sides,c=(a+sides)%(steps*sides),d=(b+sides)%(steps*sides)
      tri.push(a,c,d,a,d,b)
    }
  }
  for(const [type,data] of [[gl.ARRAY_BUFFER,new Float32Array(matrices)],[gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(tri)]]){
    gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW)
  }
  for(const [name,len,offset] of [['position',3,0],['normal',3,12],['block',1,24]]){
    const loc=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,len,gl.FLOAT,false,28,offset)
  }
  const rot=gl.getUniformLocation(program,'angles'), zoom=gl.getUniformLocation(program,'zoom'), key=gl.getUniformLocation(program,'light')
  gl.enable(gl.DEPTH_TEST)
  surface.addEventListener('webglcontextlost',()=>holder.classList.remove('live'))
  container.append(surface)
  let aspect=1
  function size(){
    const w=container.clientWidth,h=container.clientHeight
    if(!w||!h)return
    const d=Math.min(Math.max(devicePixelRatio||1,1.4),1.9,1176/w)
    aspect=w/h
    surface.width=Math.round(w*d);surface.height=Math.round(h*d)
    gl.viewport(0,0,surface.width,surface.height)
  }
  function render(t,x,y,dark){
    if(!surface.width||gl.isContextLost())return
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(rot,.03+.125*sin(t*.47)+y*.29,-.10+.14*sin(t*.37)+x*.34,-.126+.067*sin(t*.51))
    gl.uniform3f(zoom,.252/aspect,.252,.045+.021*sin(t*1.1))
    gl.uniform3f(key,-x*.12+.035*sin(t*.7),y*.1,dark?1:0)
    gl.drawElements(gl.TRIANGLES,tri.length,gl.UNSIGNED_SHORT,0)
    holder.classList.add('live')
  }
  return {render,size}
}
