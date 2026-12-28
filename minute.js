;(()=>{
  const section=document.getElementById('animation')
  const editions=Array.from(section.querySelectorAll('[data-image]'))
  const images=section.querySelector('#mastery-images')
  const zoom=images.querySelector('.art-zoom')
  const viewer=section.querySelector('#art-viewer')
  const stage=viewer.querySelector('.art-stage')
  const options=Array.from(viewer.querySelectorAll('[data-view]'))
  const scale=viewer.querySelector('.art-scale')
  function magnify(on){
    viewer.toggleAttribute('data-magnified',on)
    scale.title=on?'Fit to screen':'Zoom in'
    scale.setAttribute('aria-label',scale.title)
    stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2
    stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2
  }
  scale.onclick=()=>magnify(!viewer.hasAttribute('data-magnified'))
  stage.onclick=e=>{
    if(!e.target.closest('.creator-portrait'))scale.click()
  }
  function show(view){
    viewer.dataset.view=view
    options.forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))
    const source={portrait:'.creator-crop img',episode:'.episode-frame',banner:'.brand-strip'}[view]
    const copy=images.querySelector(source).cloneNode(true)
    if(view==='portrait'){
      copy.className='portrait'
      copy.alt='Sourabh Manda’s illustrated MinuteMastery avatar'
      copy.loading='eager'
    }else{
      copy.querySelectorAll('img').forEach(n=>n.loading='eager')
    }
    if(view==='episode'){
      copy.querySelector('#media').removeAttribute('id')
      copy.querySelector('#gold-fill').id='zoom-gold-fill'
      copy.querySelector('path[fill^="url"]').setAttribute('fill','url(#zoom-gold-fill)')
      const portrait=copy.querySelector('.creator-portrait')
      portrait.removeAttribute('aria-haspopup')
      portrait.onclick=()=>{show('portrait');options[1].focus({preventScroll:true})}
    }
    stage.replaceChildren(copy)
    if(!viewer.open)viewer.showModal()
    magnify(false)
  }
  zoom.onclick=()=>show(section.dataset.art||'episode')
  images.querySelector('.creator-portrait').onclick=()=>show('portrait')
  options.forEach(b=>b.onclick=()=>show(b.dataset.view))
  viewer.querySelector('.art-close').onclick=()=>viewer.close()
  viewer.addEventListener('close',()=>stage.replaceChildren())
  viewer.addEventListener('click',e=>{
    if(e.target!==viewer)return
    const {left,top,right,bottom}=viewer.getBoundingClientRect()
    if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)viewer.close()
  })
  let effect
  function selectImage(button){
    const next=button.dataset.image==='identity.png'?'banner':'episode'
    if((section.dataset.art||'episode')===next)return
    const from=section.getBoundingClientRect().top
    effect?.cancel()
    section.dataset.art=next
    zoom.setAttribute('aria-label',next==='episode'?'Enlarge episode artwork':'Enlarge channel banner')
    editions.forEach(el=>el.setAttribute('aria-pressed',el.dataset.image===button.dataset.image))
    const offset=section.getBoundingClientRect().top-from
    if(Math.abs(offset)>.5)window.scrollBy({top:offset,behavior:'instant'})
    if(!paperMotion.matches&&section.animate){
      const shown=section.querySelector(next==='episode'?'.episode-frame':'.brand-strip')
      effect=shown.animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:390,easing:'cubic-bezier(.19,.75,.22,1)'})
    }
  }
  for(const button of editions)button.onclick=()=>selectImage(button)
  paperMotion.addEventListener('change',()=>effect?.cancel())
})()
