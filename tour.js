;(() => {
  // Each scene uses a render number from work/<project>-<number>.webp,
  // a label, a heading, a note, the plan's zero-based scene index (null for
  // a plan), and optional markers [destination index, x percent, y percent].
  const homes=[
   {name:'House with Pool', key:'house', scenes:[
    [8,'Ground floor','Living by the pool','A wall of glass runs the length of the lounge, dining area and kitchen, keeping the pool in view from all three.',null,[[1,38.5,32],[2,59.8,31],[3,61.7,55],[4,44,81]]],
    [4,'Living room','A view past the sofa','The sofa faces a timber media wall. Its low back keeps the garden in view from the dining table.',0],
    [5,'Kitchen','A place to pause','Three stools face the kitchen across the island, close enough for conversation and clear of the work surface.',0],
    [7,'Terrace','Shade at the edge','A slatted pergola casts bands of shade across the outdoor dining table while leaving the view into the garden open.',0],
    [1,'Pool at dusk','After the sun sets','Warm light from the house meets the cooler blue of the pool. The water catches both colours.',0],
    [9,'Upper floor','Three bedrooms upstairs','The main bedroom sits at one end of the house. A long balcony links the two smaller rooms on the pool side.',null,[[6,32.5,55]]],
    [6,'Main bedroom','A quieter palette','The olive bedcover picks up the colour of the trees. A dark window frame sets them against the pale walls.',5]
   ]},
   {name:'Coffee Shop',key:'cafe', scenes:[
    [8,'Floor plan','Two ways to stop for coffee','Guests can sit inside the glass pavilion or pick up a drink at the window in the brick wall.',null,[[1,42,34],[2,56.4,32],[3,70,54],[4,45,78]]],
    [5,'Seating','A seat by the glass','A long bench lines the solid wall. Smaller tables sit beside the windows, where the view extends to the terrace.',0],
    [1,'Counter','A warmer centre','The grain of the timber ceiling leads the eye to the counter, where narrow wooden slats turn the pattern upright.',0],
    [3,'Pickup window','Coffee on the move','A slim shelf under the window gives customers a spot to set down a bag or put a lid on a takeaway cup.',0],
    [7,'Terrace','Tables under cover','Low planters frame the terrace without blocking the view from inside. Umbrellas shade the tables beside the glass.',0],
    [2,'At dusk','A light on the corner','The glowing sign marks the pickup window. Through the glass, pendant lights draw attention to the counter.',0]
   ]},
   {name:'Timber Cabin',key:'cabin',scenes:[
    [8,'Floor plan','Under one pitched roof','The bedroom sits at the enclosed end of the cabin. The living space opens toward the glazed gable and the timber deck.',null,[[1,28,29],[2,48,49],[3,60.5,44],[4,74,56]]],
    [5,'Bedroom','A sheltered corner','Timber wraps the bedroom from floor to ceiling. A pair of low bedside lamps keeps the light close to the bed.',0],
    [4,'Living room','Around the stove','The stove divides the lounge from the kitchen without a wall. A slender black flue draws the eye up to the pitched roof.',0],
    [3,'Dining nook','A table at the gable','The round table sits between the kitchen and the glass wall. Above the table, the view runs all the way to the ridge.',0],
    [1,'Timber deck','A step beyond the glass','The deck projects past the roofline, extending the living area outdoors. Light boards contrast with the dark vertical cladding.',0],
    [2,'At dusk','The gable after dark','As the cladding falls into shadow, the glass wall reveals the warm timber ceiling beneath the dark roof.',0]
   ]}
  ]

  const tour = document.getElementById('tour')
  const $ = id => document.getElementById('tour-' + id)
  const reduce=paperMotion
  let house=0, pos=0, running=false, timer, clock, revision=0
  const current=()=>homes[house]
  const pathOf=(scene,project=house,small=false)=>
    'work/' + homes[project].key + '-' + scene[0] + (small ? '-sm' : '') + '.webp'
  const symbol=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'
  function action(text,fn){
   const el=document.createElement('button')
   el.type='button'; el.textContent=text; el.onclick=fn
   return el
  }
  function active(parent,index){
   Array.from($(parent).children).forEach((item,i)=>item.setAttribute('aria-pressed',i===index))
  }
  function moveTab(){
   let t=$('tabs').children[house]
   if(!t)return
   $('tabs').style.setProperty('--start',t.offsetLeft+'px')
   $('tabs').style.setProperty('--length',t.offsetWidth+'px')
  }
  function shift(e,frames,ms=530){
   if(!reduce.matches&&e.animate)return e.animate(frames,{duration:ms,easing:'cubic-bezier(.19,.80,.21,1)'})
  }
  function cue(){
   clearTimeout(timer)
   clock?.cancel()
   if(!running)return
   const t=6600
   if(!reduce.matches && $('time').animate)clock=$('time').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:t,fill:'forwards'})
   timer=setTimeout(()=>{
     if(pos===current().scenes.length-1) play(false)
     else show(pos+1)
   },t)
  }
  function play(on){
   if (running===on) return
   running=on
   $('play').innerHTML=symbol(on?'<path d="M8 5v14M16 5v14" stroke-width="4"/>':'<path d="M6 4v16l14-8Z" fill="currentColor" stroke="none"/>')+'<span>'+(on?'Pause tour':'Play tour')+'</span>'
   if(on&&pos===current().scenes.length-1)show(0)
   else cue()
  }
  // Wait for a new render before replacing the visible notes or controls.
  async function show(n,spot,projectIndex=house){
   const token=++revision
   const scenes=homes[projectIndex].scenes
   const next=(n+scenes.length)%scenes.length
   const scene=scenes[next]
   const [,title,heading,body,floor,pins]=scene
   const previous=$('photos').lastElementChild
   const photo=new Image()
   if (!previous) photo.loading='lazy'
   photo.alt=homes[projectIndex].name+' — '+title
   photo.draggable=false
   photo.src=pathOf(scene,projectIndex)
   photo.onerror=()=>{
     if(token===revision && !photo.src.endsWith('-sm.webp')) photo.src=pathOf(scene,projectIndex,true)
   }
   if (previous) {
     try { await photo.decode() } catch { /* Use the smaller image if necessary. */ }
   }
   if (token!==revision) return
   if (!previous || projectIndex!==house) {
     house=projectIndex
     buildRail()
     active('tabs',house)
     moveTab()
   }
   pos=next
   const planView=floor===null
   const pinsFocused=$('markers').contains(document.activeElement)
   $('stage').classList.toggle('plan',planView)
   $('meta').textContent=title
   $('count').textContent=String(pos+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0')
   $('heading').textContent=heading
   $('copy').textContent=body
   $('help').textContent=planView?'Select a marker to explore.':'Choose another view below.'
   const back=planView ? scenes.findIndex((item,i)=>item[4]===null && i!==next) : floor
   const changeFocus=pinsFocused || (document.activeElement===$('plan') && back<0)
   $('plan').hidden=back<0
   if (back>=0) {
     $('plan').querySelector('span').textContent=planView ? scenes[back][1] : 'Floor plan'
     $('plan').onclick=()=>choose(back)
   }
   if (changeFocus) $(back<0?'stage':'plan').focus({preventScroll:true})
   $('markers').replaceChildren()
   for(const [i,x,y] of (pins||[])){
     const name=scenes[i][1]
     const pin=action('',()=>choose(i,[x,y]))
     pin.setAttribute('aria-label','Explore '+name)
     pin.className='pin'
     pin.innerHTML='<i>'+symbol('<path d="M12 4v16M4 12h16"/>')+'</i><span>'+name+'</span>'
     pin.style.cssText='left:'+x+'%;top:'+y+'%;--delay:'+i*.18+'s'
     $('markers').append(pin)
     shift(pin,[{opacity:0,scale:.84},{opacity:0,scale:.84},{opacity:1,scale:1}],760)
   }
   if(previous){
     $('photos').replaceChildren(previous,photo)
     const origin=spot?spot[0]+'% '+spot[1]+'%':'50% 50%'
     previous.style.transformOrigin=origin
     photo.style.transformOrigin=origin
     shift(previous,[{transform:'scale(1)'},{transform:'scale('+(spot?1.45:1.06)+')'}],760)
     const a=shift(photo,[{opacity:0,transform:'scale(1.12)',clipPath:'circle('+(spot?'2':'24')+'% at '+origin+')'},{opacity:1,transform:'scale(1)',clipPath:'circle(135% at '+origin+')'}],760)
     if(a)a.onfinish=()=>previous.remove()
     else previous.remove()
     shift($('story'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}])
   }else $('photos').append(photo)
   active('rail',pos)
   const tile=$('rail').children[pos]
   const track=$('rail')
   if(track.scrollWidth>track.clientWidth)track.scrollTo({left:tile.offsetLeft-track.offsetLeft+tile.offsetWidth/2-track.clientWidth/2,behavior:reduce.matches?'instant':'smooth'})
   if($('full').open)syncFull()
   cue()
  }
  function choose(i,spot){play(false);show(i,spot)}
  function project(i){
   play(false)
   show(0,null,i)
  }
  function buildRail(){
   const items=current().scenes.map((s,k)=>{
     const btn=action(s[1],()=>choose(k))
     const thumb=new Image()
     thumb.loading='lazy';thumb.alt='';thumb.src=pathOf(s,house,true);thumb.draggable=false
     btn.prepend(thumb)
     return btn
   })
   $('rail').replaceChildren(...items)
   $('rail').style.setProperty('--size',items.length)
  }
  function syncFull(){
   $('large').src=pathOf(current().scenes[pos])
   $('large').alt=current().scenes[pos][1]
   $('largeTitle').textContent=$('large').alt
   shift($('large'),[{opacity:.5},{opacity:1}],280)
  }
  homes.forEach((h,i)=>$('tabs').append(action(h.name,()=>project(i))))
  $('play').onclick=()=>play(!running)
  $('expand').onclick=()=>{play(false);$('full').showModal();syncFull()}
  $('next').onclick=()=>choose(pos+1)
  $('prev').onclick=()=>choose(pos-1)
  $('close').onclick=()=>$('full').close()
  tour.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   const d=e.key==='ArrowLeft'?-1:1
   if($('tabs').contains(document.activeElement)){
     const j=(Array.from($('tabs').children).indexOf(document.activeElement)+d+homes.length)%homes.length
     project(j);$('tabs').children[j].focus()
   }else{
     choose(pos+d)
     if($('rail').contains(document.activeElement))$('rail').children[(pos+d+current().scenes.length)%current().scenes.length].focus({preventScroll:true})
   }
  })
  for(const area of [$('stage'),$('large')]){
   let origin
   area.ontouchstart=e=>{origin=e.touches.length===1?e.touches[0]:null}
   area.ontouchcancel=()=>{origin=null}
   area.ontouchend=e=>{
    if(!origin)return
    const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY
    if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.4))choose(pos+(dx<0?1:-1))
    origin=null
   }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)})
  // Suspend playback when another project or the rest of the site is in use.
  new IntersectionObserver(([entry])=>{
   $('stage').classList.toggle('in-view',entry.isIntersecting)
   if(!entry.isIntersecting) play(false)
  }).observe($('stage'))
  new ResizeObserver(moveTab).observe($('tabs'))
  document.addEventListener('click',e=>{if(running&&!e.composedPath().includes(tour))play(false)})
  window.addEventListener('workfilter',()=>{
   if(!tour.offsetHeight)play(false)
   else moveTab()
  })
  document.fonts.ready.then(moveTab)
  project(0)
})()
