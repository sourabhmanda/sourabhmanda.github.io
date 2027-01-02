// Orbit Run. Simulation distances are logical pixels, time is in seconds.
export function start(dialog){
 const canvas=dialog.querySelector('canvas'),g=canvas.getContext('2d')
 const $=id=>dialog.querySelector('#'+id),ready=$('ready'),launch=$('launch'),pause=$('pause')
 const events=new AbortController(),listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal})
 const keys=new Set(),tau=Math.PI*2,rand=(a,b)=>a+(b-a)*Math.random()
 let w,h,bg,pts,life,x,y,inv,time,spawn,rocks,sparks,mode,last,raf,target,best=0
 try{best=Number(localStorage.getItem('orbit-best'))||0}catch{}
 function circle(a,b,r,c){g.beginPath();g.arc(a,b,r,0,tau);g.fillStyle=c;g.fill()}
 function poly(points,c){g.beginPath();points.forEach(([a,b])=>g.lineTo(a,b));g.closePath();g.fillStyle=c;g.fill()}
 function backdrop(){
 const gradient=g.createLinearGradient(0,0,w*.6,h)
 gradient.addColorStop(0,'#060722');gradient.addColorStop(.48,'#2a195e');gradient.addColorStop(1,'#080e2f')
 g.fillStyle=gradient;g.fillRect(0,0,w,h)
 for(let i=0;i<350;i++)circle(Math.random()*w,Math.random()*h,rand(.3,1.4),'#cad6ff99')
 g.save();g.translate(w*.71,h*.31);g.rotate(-.34)
 const r=w*.153
 g.strokeStyle='#8992ed60';g.lineWidth=r*.18
 function ring(start){g.beginPath();g.ellipse(0,0,r*1.7,r*.29,0,start,start+Math.PI);g.stroke()}
 ring(Math.PI)
 const light=g.createRadialGradient(-r*.38,-r*.9,0,0,0,r)
 light.addColorStop(0,'#ffb696');light.addColorStop(.35,'#c7559f');light.addColorStop(.75,'#4e297e');light.addColorStop(1,'#251850')
 circle(0,0,r,light);ring(0);g.restore()
 }
 function resize(){
 const ratio=canvas.clientWidth/canvas.clientHeight
 const prev=w||1
 w=Math.max(370,Math.round(600*ratio));h=600
 x=x*w/prev;target=null
 for(const item of rocks||[])item.x*=w/prev
 canvas.width=w*1.5;canvas.height=h*1.5;g.setTransform(1.5,0,0,1.5,0,0)
 backdrop();bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;bg.getContext('2d').drawImage(canvas,0,0)
 }
 function ship(){
 g.save();g.translate(x,y)
 if(inv>0){circle(0,0,34,'#68eaff33');g.strokeStyle='#8afaff';g.lineWidth=2;g.stroke()}
 g.shadowColor='#22bfff';g.shadowBlur=16
 poly([[-7,14],[0,32+Math.sin(time*42)*6],[7,14]],'#6aefff')
 g.shadowBlur=0
 for(let dir of [-1,1]){
 g.save();g.scale(dir,1)
 poly([[3,-15],[24,15],[23,21],[5,14]],'#789bff')
 poly([[10,4],[18,11],[14,-8]],'#ed8267')
 poly([[0,-28],[10,5],[7,17],[0,15]],dir<0?'#fff':'#bfceff')
 poly([[0,-15],[5,2],[0,0]],'#142462')
 g.restore()
 }
 g.restore()
 }
 function items(){
 for(const o of rocks){
 g.save();g.translate(o.x,o.y);g.rotate(o.a)
 if(o.gem){
 g.shadowColor='#36dfff';g.shadowBlur=18
 poly([[0,-16],[11,0],[0,16],[-11,0]],'#26beff')
 poly([[0,-16],[0,4],[-11,0]],'#e7ffff')
 poly([[0,4],[0,16],[11,0]],'#0078ff')
 }else{
 for(let j=0;j<o.shape.length;j++)poly([[0,0],o.shape[j],o.shape[(j+1)%o.shape.length]],['#96577e','#ce7f74','#ffa687','#ce796f','#a75d70','#683766','#492c57','#613868','#73426a'][j])
 circle(-o.r*.28,o.r*.28,o.r*.28,'#431c5180');circle(o.r*.31,-o.r*.23,o.r*.18,'#52204970')
 }
 g.restore()
 }
 }
 function create(gem,py=-32,px=rand(32,w-32)){
 const r=gem?12:rand(15,Math.min(36,w/14))
 rocks.push({gem,x:px,y:py,r,a:0,v:rand(135,187)+time*3,spin:rand(-2,2),shape:Array.from({length:9},(_,i)=>{const a=i*tau/9,radius=rand(.78,1.12)*r;return [radius*Math.cos(a),radius*Math.sin(a)]})})
 }
 function draw(){
 g.drawImage(bg,0,0,w,h)
 items();ship()
 for(const s of sparks)circle(s.x,s.y,Math.max(.1,s.t*6),s.color)
 $('hud').textContent='◆ '+pts+'   ·   Shields '+life+'   ·   '+Math.ceil(45-time)+'s   ·   Best '+best
 }
 function init(){
 x=w/2;y=h*.78;life=3;inv=pts=time=spawn=0;rocks=[];sparks=[];target=null;keys.clear()
 }
 function overlay(title,copy,label){
 ready.hidden=false;ready.querySelector('strong').textContent=title;ready.querySelector('p').textContent=copy
 launch.textContent=label;pause.disabled=true
 }
 function stop(){
 mode='over';best=Math.max(best,pts)
 try{localStorage.setItem('orbit-best',best)}catch{}
 overlay(life?'Clear skies!':'Out of shields',pts+' crystals collected · Best '+best,'Fly again')
 }
 function frame(ms){
 if(mode!=='play')return
 const dt=Math.min(.05,(ms-last)/1000);last=ms
 time=Math.min(45,time+dt);inv-=dt;spawn-=dt
 if(spawn<=0){create(Math.random()<.33);spawn=rand(.33,.48)-time*.003}
 if(target){
 const dx=target.x-x,dy=target.y-y,m=Math.min(1,dt*550/(Math.hypot(dx,dy)||1))
 x+=dx*m;y+=dy*m
 }else{
 x+=(keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*345
 y+=(keys.has('ArrowDown')-keys.has('ArrowUp'))*dt*345
 }
 x=Math.max(23,Math.min(w-23,x));y=Math.max(34,Math.min(h-31,y))
 rocks=rocks.filter(o=>{
 o.y+=dt*o.v;o.a+=dt*o.spin
 if(Math.hypot(o.x-x,o.y-y)<o.r+12){
 if(o.gem)pts++
 else if(inv<=0){life--;inv=1.6}
 for(let i=0;i<13;i++)sparks.push({x:o.x,y:o.y,vx:rand(-120,120),vy:rand(-120,120),t:rand(.2,.5),color:o.gem?'#78eeff':'#ff9579'})
 return false
 }
 return o.y<h+40
 })
 sparks=sparks.filter(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;s.t-=dt;return s.t>0})
 if(life<=0||time>=45)stop()
 draw()
 if(mode==='play')raf=requestAnimationFrame(frame)
 }
 function freeze(){
 if(mode!=='play')return
 mode='paused';cancelAnimationFrame(raf);keys.clear();target=null
 overlay('Flight paused','Your shields and score are saved for this run.','Resume')
 }
 function fly(){
 if(mode==='play')return
 if(mode!=='paused')init()
 mode='play';ready.hidden=true;pause.disabled=false;last=performance.now();raf=requestAnimationFrame(frame)
 }
 function aim(e){
 const rect=canvas.getBoundingClientRect()
 target={x:(e.clientX-rect.left)*w/rect.width,y:(e.clientY-rect.top)*h/rect.height-(e.pointerType==='touch'?45:0)}
 }
 listen(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);aim(e)})
 listen(canvas,'pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))aim(e)})
 listen(dialog,'keydown',e=>{
 if(e.key.startsWith('Arrow')){e.preventDefault();target=null;keys.add(e.key)}
 if(e.key.toLowerCase()==='p'&&!e.repeat){if(mode==='paused')fly();else freeze()}
 })
 listen(dialog,'keyup',e=>keys.delete(e.key))
 listen(document,'visibilitychange',()=>{if(document.hidden)freeze()})
 listen(window,'blur',freeze)
 listen(window,'resize',()=>{if(dialog.open){resize();draw()}})
 listen(launch,'click',fly);listen(pause,'click',freeze)
 listen(dialog,'close',()=>{cancelAnimationFrame(raf);events.abort()})
 resize();init();mode='idle'
 for(const [a,b] of [[.14,.17],[.22,.57],[.38,.33],[.78,.68],[.88,.43],[.64,.84],[.55,.42],[.31,.79]])create(a===.38||a===.64||a===.88,h*b,w*a)
 draw();overlay('Orbit Run','Collect blue crystals. Dodge rocks for 45 seconds with three shields.','Launch')
}
