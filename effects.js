;(()=>{
 const page=document.documentElement
 const one=selector=>document.querySelector(selector), all=selector=>[...document.querySelectorAll(selector)]
 const art=one('.art'), intro=one('.intro'), sky=one('.cosmos'), footer=one('.ending')
 const clip=(a,lo=0,hi=1)=>Math.max(lo,Math.min(a,hi))
 const dark=()=>page.dataset.theme==='dark'
 const motionKey=one('#motion-toggle')
 const symbols=['<svg viewBox="0 0 24 24"><path stroke-width="3" d="M8 5v14M16 5v14"/></svg>','<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4v16l13-8z"/></svg>']
 function motionKeyLabel() {
  motionKey.innerHTML=symbols[Number(paperMotion.matches)]
  motionKey.title=paperMotion.matches?'Enable motion':'Pause motion'
  motionKey.setAttribute('aria-label',motionKey.title)
 }
 function motionPreference(reduced) {
  const here=[...all('.collection>section:not([hidden]), .ending')].reverse().find(n=>n.getBoundingClientRect().top<innerHeight*.3)
  const y=here?.getBoundingClientRect().top
  paperMotion.matches=reduced
  page.toggleAttribute('data-still',reduced)
  paperMotion.dispatchEvent(new Event('change'))
  if (reduced) cancelReveals()
  motionKeyLabel()
  if(here&&here.id!=='game') scrollBy({top:here.getBoundingClientRect().top-y,behavior:'instant'})
  else if(one('#hangar').getBoundingClientRect().top<=10 && one('#hangar').getBoundingClientRect().bottom>0){
   one('.levels [aria-pressed=true]').click()
   if(reduced)one('#hangar').scrollIntoView({behavior:'instant'})
  }
  draw(true)
 }
 motionKey.onclick=()=>motionPreference(!paperMotion.matches)
 systemMotion.addEventListener('change',e=>motionPreference(e.matches))
 one('#theme').addEventListener('click',()=>draw(true))
 motionKeyLabel()
 // A repeating, low-contrast texture keeps the broad colour fields soft.
 let seed=1758
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const speck=document.createElement('canvas')
 speck.width=speck.height=168
 const dust=speck.getContext('2d'), pixels=dust.createImageData(168,168)
 for(let i=0;i<pixels.data.length;i+=4){
  let k=rand()*255
  pixels.data.set([k,k,k,255],i)
 }
 dust.putImageData(pixels,0,0)
 const paper=speck.toDataURL()
 all('.dust').forEach(a=>a.style.backgroundImage='url('+paper+')')
 const stars=Array.from({length:340},()=>[rand(),rand(),rand(),rand()*6.28,rand()*.65+.35])
 const heading=one('.ribbon-stage .silk'), lower=one('.contact-sky .silk'), field=one('#starfield')
 const ink=canvas=>canvas.getContext('2d',{alpha:true})
 let px=0,py=0,dx=0,dy=0,t=0,raf=0,last=0,begin=0,lastDraw=0,need=true
 let headVisible=true,skyVisible=false,contactVisible=false
 let night=dark()
 let planetScroll=0,heroScroll=0,footerScroll=0
 const knot=window.makeKnot?.(one('.knot-live'),art)
 function fit(el,w,h,r){
   const ratio=Math.min(r,devicePixelRatio||1)
   el.width=Math.round(w*ratio);el.height=Math.round(h*ratio)
   ink(el).setTransform(ratio,0,0,ratio,0,0)
   el.w=w; el.h=h
 }
 function resize(){
   for(const el of [heading,lower])fit(el,el.clientWidth,el.clientHeight,1.65)
   const H=Math.min(sky.offsetHeight,innerHeight+80)
   field.style.height=H+'px';fit(field,sky.offsetWidth,H,1.6)
   knot?.size()
   position()
 }
 function position(){
   const a=intro.getBoundingClientRect(), g=sky.getBoundingClientRect(), f=footer.getBoundingClientRect()
   headVisible=a.bottom>-80&&a.top<innerHeight
   contactVisible=f.top<innerHeight&&f.bottom>0
   skyVisible=g.width>0&&g.bottom>0&&g.top<innerHeight
   heroScroll=clip(-a.top/Math.max(1,a.height))
   planetScroll=clip(-g.top,0,Math.max(0,g.height-field.h))
   footerScroll=clip((innerHeight-f.top)/Math.max(f.height,1))
   if(skyVisible)field.style.transform='translateY('+planetScroll+'px)'
   draw(true)
 }
 function flare(ctx,x,y,k,color){
   ctx.fillStyle=color
   ctx.beginPath()
   ctx.moveTo(x-k,y)
   ctx.quadraticCurveTo(x,y,x,y-k*1.24)
   ctx.quadraticCurveTo(x,y,x+k,y)
   ctx.quadraticCurveTo(x,y,x,y+k*1.24)
   ctx.quadraticCurveTo(x,y,x-k,y)
   ctx.fill()
 }
 function ribbon(el,isBase){
   let ctx=ink(el),w=el.w,h=el.h
   if(!w||!h)return
   const narrow=w<=655,isDark=night||isBase
   const seconds=t*.58, rise=paperMotion.matches?0:(isBase?(footerScroll-.5)*.22:heroScroll*.17)
   const c1=isDark?'79,142,255':'48,89,243',c2=isDark?'96,218,255':'74,144,255'
   ctx.clearRect(0,0,w,h)
   ctx.save()
   ctx.translate(w*(px*.012),h*(py*.015-rise))
   
   // Each family of curves fans out from a moving waist, following the knot's silhouette.
   for(let layer=0;layer<3;layer++){
    const n=(narrow?25:44)
    const grad=ctx.createLinearGradient(0,0,w,0)
    const bright=layer===1
    const col=bright?'255,255,255':layer===2?c2:c1
    const op=(bright?.59:isDark?.43:.36)*(isBase?.7:narrow?.77:1)
    for(const [v,alpha] of [[0,.02],[.24,.03],[.44,.22],[.63,.79],[.86,.73],[1,1]]){
      grad.addColorStop(v,'rgba('+col+','+(alpha*op)+')')
    }
    ctx.strokeStyle=grad
    for(let i=0;i<n;i++){
      const u=i/(n-1), z=u-.5, p=seconds+layer*1.42
      const y0=.62+z*.34+Math.sin(p+u)*.045
      const y1=.86+Math.sin(p+.8*u)*.061+layer*.04
      const y2=.43+z*.32+.1*Math.sin(p+u*1.8)
      const y3=.36+z*.30+.085*Math.cos(p+1.5*u)
      const y4=.17+Math.sin(p*.82+u)*.11-z*.35
      ctx.beginPath()
      if(isBase){
       ctx.moveTo(-.11*w,h*(.42+z*.28))
       ctx.bezierCurveTo(w*.38,(1.22+y1*.22)*h,w*.38,h*(.16+z*.39+.13*Math.cos(p)),w*.67,h*(.16+.24*z+.07*Math.sin(p+u)))
       ctx.bezierCurveTo(w*.86,h*(.08+.42*z+.09*Math.sin(p)),w*.87,h*(.61-.36*z),w*1.12,h*(.10+.41*z))
      }else if(layer===0){
       ctx.moveTo(-.06*w,h*y0)
       ctx.bezierCurveTo(w*.26,h*(.77-.26*z),w*.45,h*(y1+.13*z),w*.7,h*(.61+z*.16+.07*Math.sin(p+u)))
       ctx.bezierCurveTo(w*.95,h*(2*(.61+z*.16+.07*Math.sin(p+u))-(y1+.13*z)),w*.91,h*(.2+z*.48+Math.sin(p)*.1),w*1.09,h*y2)
      }else if(layer===1){
       ctx.moveTo(-.07*w,h*(y0+.09))
       ctx.bezierCurveTo(w*.25,h*(1.11+.22*z),w*.53,h*(y1-.22*z),w*.74,h*(.64+.13*z+.06*Math.sin(p)))
       ctx.bezierCurveTo(w*.95,h*(2*(.64+.13*z+.06*Math.sin(p))-(y1-.22*z)),w*.99,h*(.2+z*.24+Math.cos(p)*.14),w*1.12,h*(y4+.14))
      }else{
       ctx.moveTo(w*.15,h*1.04)
       ctx.bezierCurveTo(w*.46,h*(.78+z*.23),w*.52,h*(.34-z*.2+Math.cos(p)*.07),w*.69,h*(y3+.04))
       ctx.bezierCurveTo(w*.86,h*(2*(y3+.04)-(.34-z*.2+Math.cos(p)*.07)),w*.9,h*(y1-.15*z),w*1.11,h*(y2+.08))
      }
      ctx.lineWidth=(narrow?.64:.87)*(i===1||i===n-1?1.7:1)
      ctx.globalAlpha=.5+.5*Math.sin(u*3.14)
      ctx.stroke()
    }
   }
   if(!isBase){
    for(let i=0;i<(narrow?22:55);i++){
     const [x,y,r,s]=stars[i]
     const a=(.38+.26*Math.sin(s+seconds))*(x>.25?1:.26)
     const X=(.44+x*.57)*w, Y=(.11+y*.75+Math.sin(seconds*.48+s)*.026)*h
     ctx.globalAlpha=a
     const col=night||i%3?'#fff':'#2458ff'
     if(i%11===2)flare(ctx,X,Y,(3+r*5)*(narrow?.55:1),col)
     else{ctx.beginPath();ctx.arc(X,Y,.5+r*1.4,0,6.29);ctx.fillStyle=col;ctx.fill()}
    }
   }
   ctx.restore()
 }
 function space(){
   const ctx=ink(field),w=field.w,h=field.h
   if(!w||!h)return
   ctx.clearRect(0,0,w,h)
   const n=Math.min(340,Math.round(w*h/3400))
   for(let i=0;i<n;i++){
    const [x,y,r,s,speed]=stars[i]
    const X=((x*w+t*(1+speed*3)+Math.sin(s+t*.1)*3)%(w+16))-8
    const Y=((y*h-t*1.3-planetScroll*(.07+speed*.22))%(h+20)+(h+20))%(h+20)-10
    ctx.globalAlpha=.39+.28*Math.sin(t*speed+s)+.22*speed
    const ink=i%4?'#e1f6ff':'#7ab5ff'
    if(i%33===1)flare(ctx,X,Y,2.4+r*3.2,ink)
    else{ctx.beginPath();ctx.fillStyle=ink;ctx.arc(X,Y,.24+Math.pow(r,4)*1.22,0,6.3);ctx.fill()}
   }
   ctx.globalAlpha=1
 }
 function draw(force){
   need=need||force
   if(!raf&&!document.hidden)raf=requestAnimationFrame(paint)
 }
 function paint(now){
   raf=0
   if(document.hidden)return
   night=dark()
   const anim=!paperMotion.matches&&!one('dialog[open]')
   const dt=last?Math.min(65,now-last):16
   if(!begin)begin=now
   if(anim)t+=dt/1000
   last=now
   const k=anim?1-Math.exp(-dt/160):1
   px+=((anim?dx:0)-px)*k;py+=((anim?dy:0)-py)*k
   if(need||now-lastDraw>=32){
    if(headVisible)ribbon(heading,false)
    if(contactVisible)ribbon(lower,true)
    if(skyVisible)space()
    lastDraw=now; need=false
   }
   if(headVisible)knot?.render(anim?t:0,px,py,night)
   if(anim&&(headVisible||skyVisible||contactVisible))draw(false)
 }
 document.addEventListener('pointermove',e=>{
   if(!headVisible||paperMotion.matches||e.pointerType!=='mouse')return
   dx=clip(e.clientX/innerWidth,0,1)*2-1; dy=clip(e.clientY/innerHeight,0,1)*2-1
 },{passive:true})
 document.documentElement.addEventListener('pointerleave',()=>{dx=dy=0})
 for(const b of all('.quick a, .entry a, #scan, .save')){
   b.addEventListener('pointermove',e=>{
    if(paperMotion.matches||e.pointerType!=='mouse')return
    const box=b.getBoundingClientRect()
    b.style.translate=clip((e.clientX-box.left-box.width/2)*.115,-5,5)+'px '+clip((e.clientY-box.top-box.height/2)*.14,-4,4)+'px'
   })
   b.addEventListener('pointerleave',()=>b.style.removeProperty('translate'))
 }
 const reveals=new Set()
 function animateIn(el,frames,duration,delay=0){
   if(paperMotion.matches||!el.animate)return
   const a=el.animate(frames,{duration,delay,easing:'cubic-bezier(.16,.86,.24,1)',fill:'backwards'})
   reveals.add(a)
   a.onfinish=()=>reveals.delete(a)
 }
 function cancelReveals(){reveals.forEach(a=>a.cancel());reveals.clear()}
 const reveal=new IntersectionObserver(items=>{
  for(const entry of items){
   if(!entry.isIntersecting)continue
   const el=entry.target
   reveal.unobserve(el)
   if(el.matches('.demo-reel, #tour-stage')){
     animateIn(el,[{clipPath:'inset(6% 2% 18% round 26px)',opacity:.5},{clipPath:'inset(0% 0% 0% round 0px)',opacity:1}],1100,el.closest('.demos > div:nth-child(2)')?110:0)
   }else{
     animateIn(el,[{transform:'translateY(26px)',opacity:.05},{transform:'translateY(0)',opacity:1}],800)
   }
  }
 },{rootMargin:'0px 0px -3% 0px'})
 all('#workTitle,.demo-reel,.caption,.tour-title,#tour-stage,#tour-story,.models .model-name,.game-copy,.reach').forEach(el=>reveal.observe(el))
 document.fonts.ready.then(()=>{
  if(scrollY<80)all('.meta,h1 span,h1 em,h1 b,.words>p,.hire,.quick').forEach((el,i)=>{
   const marks=el.matches('h1 b')
   animateIn(el,[{opacity:.02,translate:'0 '+(i===1||i===2?'38':'16')+'px'},{opacity:1,translate:'0 0'}],840,i*74)
  })
  resize()
 })
 const tint=()=>one('.hangar-stage').style.setProperty('--light',one('.pair figure')?.style.getPropertyValue('--sky')||'#20426e')
 new MutationObserver(tint).observe(one('.levels'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
 tint()
 const sizes=new ResizeObserver(()=>resize())
 for(const el of [intro,sky,footer])sizes.observe(el)
 const dialogs=new MutationObserver(()=>draw(true))
 for(const d of all('dialog'))dialogs.observe(d,{attributes:true,attributeFilter:['open']})
 addEventListener('resize',resize)
 addEventListener('scroll',position,{passive:true})
 addEventListener('workfilter',resize)
 document.addEventListener('visibilitychange',()=>draw(true))
 resize()
})()
