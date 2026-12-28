;(() => {
  const calm = paperMotion
  const clamp = (n,min=0,max=1) => Math.max(min,Math.min(n,max))
  const ease = t => t*t*(3-2*t)
  const section = document.querySelector('.void')
  const stage = section.querySelector('.hangar-stage')
  const levels = [...section.querySelectorAll('[data-level]')]
  const frames = [...section.querySelectorAll('figure')]
  const modal = document.getElementById('inspector')
  const choices = [
    ['Frost Sovereign','Frostblade','#183c62'],
    ['Inferno Tyrant','Inferno X','#59232a'],
    ['Void Predator','Void Stalker','#3a225e'],
    ['Celestial Overlord','Celestial Prime','#524027'],
    ['Void Harbinger','Void Harbinger','#253859']
  ]
  let index=-1, dock=0, distance=0, nearby=false, previousProgress=-1
  let queued=false, photoTimer, expanded, slot
  const viewers = new Map()
  const movieFrames = [...document.querySelectorAll('.demo-reel video')]
  const art = document.querySelector('.art')
  const hero = document.querySelector('.intro')
  const game = document.querySelector('.feature')
  const architecture = [...document.querySelectorAll('.models .project-link')]
  const kinetic = [...document.querySelectorAll('.discipline, .projectart, .detail, #contact h2')]
  const staticFile = location.protocol === 'file:'

  // Defer expensive work until the visitor settles on a pair.
  function scheduleModels() {
    clearTimeout(photoTimer)
    if (staticFile || !nearby || index<0) return
    const selected=index
    photoTimer=setTimeout(async()=>{
      try {
        const studio=await import('./assets/studio.js')
        if(index!==selected || !nearby) return
        frames.forEach(frame=>{
          if(!viewers.has(frame)) viewers.set(frame,studio.start(frame))
          const api=viewers.get(frame)
          if(!api || api.file===frame.dataset.file) return
          api.file=frame.dataset.file
          api.show(api.file).catch(()=>{api.file=null})
        })
      } catch { /* The still images remain available without WebGL. */ }
    },135)
  }

  function select(i) {
    if(i===index || modal.open) return
    index=i
    levels.forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
    const level=levels[i].dataset.level
    frames.forEach((frame,n)=>{
      const api=viewers.get(frame)
      if(api){api.hide();api.file=null}
      const name=choices[i][n]
      const file=frame.dataset.object+(level==='100'?'':level)
      frame.dataset.file=file
      frame.style.setProperty('--sky',choices[i][2])
      const preview=frame.querySelector('img')
      preview.src='assets/'+file+'.webp'
      preview.alt=name+' — level '+level+(n?' spaceship':' boss')
      frame.querySelector('canvas').setAttribute('aria-label',preview.alt+'. Arrow keys to rotate, Home to reset.')
      frame.querySelector('strong').textContent=name
      frame.querySelector('.reset').setAttribute('aria-label','Reset '+preview.alt)
      frame.querySelector('.expand').setAttribute('aria-label','Expand '+preview.alt)
      if(!calm.matches && frame.animate){
        preview.animate([{opacity:.38,transform:'scale(.93)'},{opacity:1,transform:'scale(1)'}],{duration:230,easing:'ease-out'})
        frame.querySelector('strong').parentElement.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:280})
      }
    })
    scheduleModels()
  }

  function measure() {
    if(modal.open || !stage.offsetHeight) return
    const spare=innerHeight-stage.offsetHeight
    dock=calm.matches || spare<24 ? 0 : Math.round(spare/2)
    distance=dock ? Math.round(clamp(innerHeight*.55,300,580))*4 : 0
    section.style.setProperty('--dock',dock+'px')
    section.style.setProperty('--run',distance+'px')
    previousProgress=-1
    request()
  }
  function turn() {
    if(modal.open || !section.offsetHeight) return
    const box=section.getBoundingClientRect()
    if(box.top>innerHeight+460 || box.bottom< -460) return
    const progress=distance?clamp((dock-box.top)/distance):index/4
    if(progress===previousProgress) return
    previousProgress=progress
    if(distance) select(Math.round(progress*4))
    section.style.setProperty('--progress',.2+.8*progress)
    const phase=distance ? (progress*4-index)*1.18 : 0
    frames.forEach((frame,i)=>{
      frame.turn=phase
      frame.style.setProperty('--star-x',(i?-1:1)*phase*22+'px')
      viewers.get(frame)?.track()
    })
  }
  function go(i) {
    select(i)
    if(distance){
      const y=scrollY+section.getBoundingClientRect().top-dock+distance*i/4
      scrollTo({top:y,behavior:'instant'})
    }
    previousProgress=-1
    request()
  }
  levels.forEach((b,i)=>{
    b.onclick=()=>go(i)
    b.onkeydown=e=>{
      if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return
      e.preventDefault()
      const n=(i+(e.key==='ArrowRight'?1:-1)+levels.length)%levels.length
      levels[n].focus({preventScroll:true})
      go(n)
    }
  })
  // Reuse the same canvas, camera and texture set for full-screen inspection.
  frames.forEach(frame=>{
    frame.querySelector('.expand').onclick=()=>{
      expanded=frame
      slot=document.createElement('div')
      slot.style.height=frame.offsetHeight+'px'
      frame.replaceWith(slot)
      modal.append(frame)
      modal.setAttribute('aria-label',frame.querySelector('img').alt)
      modal.showModal()
      viewers.get(frame)?.track()
    }
  })
  modal.querySelector('.dismiss').onclick=()=>modal.close()
  modal.onclose=()=>{
    slot.replaceWith(expanded)
    expanded.querySelector('.expand').focus({preventScroll:true})
    viewers.get(expanded)?.track()
    expanded=slot=null
    measure()
  }
  new IntersectionObserver(entries=>{
    nearby=entries[0].isIntersecting
    if(nearby){turn();scheduleModels()}
    else clearTimeout(photoTimer)
  },{rootMargin:'360px 0px'}).observe(section)

  // Seek the two muted recordings in small steps, only while visible.
  function scrub(video) {
    if(calm.matches || navigator.connection?.saveData || !video.offsetWidth) return
    const rect=video.getBoundingClientRect()
    if (rect.top>innerHeight+200 || rect.bottom< -200) return
    if(!video.dataset.requested){
      video.dataset.requested='true'
      video.onloadeddata=()=>{video.classList.add('live');request()}
      video.onseeked=request
      video.onerror=()=>video.classList.remove('live')
      video.preload='auto'
      video.muted=true
      // The small local clips must be seekable even on hosts without byte ranges.
      if(staticFile) video.src=video.dataset.film
      else fetch(video.dataset.film)
        .then(response=>{
          if(!response.ok) throw Error('Clip unavailable')
          return response.blob()
        })
        .then(blob=>{video.src=URL.createObjectURL(new Blob([blob],{type:'video/mp4'}))})
        .catch(()=>{video.src=video.dataset.film})
    }
    if(!video.duration || video.seeking || video.readyState<2) return
    const p=clamp((innerHeight*.76-rect.top)/(innerHeight*.68+rect.height*.4))
    const to=p*(video.duration-.043)
    if(Math.abs(to-video.currentTime)>.024)video.currentTime=to
  }

  function request(){
    if(!queued){queued=true;requestAnimationFrame(update)}
  }
  function update(){
    queued=false
    turn()
    if(calm.matches || modal.open) return
    const vh=innerHeight
    const intro=hero.getBoundingClientRect()
    if(intro.bottom>0){
      const p=clamp(scrollY/(intro.height*.94))
      art.style.rotate=(p*24)+'deg'
      art.style.translate='0 '+p*6+'%'
      art.style.scale=1+p*.065
    }
    if(game.offsetHeight){
      const box=game.getBoundingClientRect()
      if(box.top<vh && box.bottom>0){
        const p=ease(clamp((vh-box.top)/Math.min(vh*.64,box.height*1.2)))
        game.style.transform='translateY('+(1-p)*22+'px) scale('+(1-(1-p)*.055)+')'
        game.querySelector('.scene img').style.transform='scale('+(1.12-p*.12)+')'
      }
    }
    movieFrames.forEach(scrub)
    architecture.forEach((item,i)=>{
      if(!item.offsetHeight)return
      const box=item.getBoundingClientRect()
      if(box.top>vh+80 || box.bottom<0)return
      const lag=innerWidth>760?i*.055:0
      const p=1-ease(clamp(((vh-box.top)/Math.min(430,vh*.52)-lag)*1.3))
      item.querySelector('img').style.clipPath=p<.001?'none':
        'inset('+p*9+'% '+p*15+'% 0 round '+p*50+'% '+p*50+'% 0 0)'
    })
    kinetic.forEach(el=>{
      if(!el.offsetHeight)return
      const box=el.getBoundingClientRect()
      if(box.top>vh+100 || box.bottom<0)return
      const p=1-ease(clamp((vh-box.top)/Math.min(vh*.26,195)))
      el.style.translate='0 '+p*22+'px'
      el.style.opacity=1-.8*p
    })
  }
  function preferences(){
    if(calm.matches){
      for(const el of [art,game,game.querySelector('.scene img'),...kinetic,...architecture.map(x=>x.querySelector('img'))]){
        for(const prop of ['translate','rotate','scale','transform','clip-path','opacity'])el.style.removeProperty(prop)
      }
      frames.forEach(f=>{f.turn=0;viewers.get(f)?.track()})
    }
    measure()
  }
  function anchor(){
    if(location.hash==='#void-harbinger')go(4)
    else if(location.hash==='#hangar')go(0)
  }
  select(0)
  measure()
  new ResizeObserver(measure).observe(stage)
  addEventListener('resize',measure)
  addEventListener('scroll',request,{passive:true})
  addEventListener('workfilter',()=>{measure();request()})
  addEventListener('hashchange',anchor)
  calm.addEventListener('change',preferences)
  document.fonts.ready.then(()=>{measure();anchor();request()})
})()
