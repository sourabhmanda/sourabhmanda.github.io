const paperMotion=new EventTarget()
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
paperMotion.matches=systemMotion.matches
document.documentElement.toggleAttribute('data-still',paperMotion.matches)

const $=id=>document.getElementById(id)
const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})
function tick(){$('ist').textContent=fmt.format(new Date())+' IST'}
tick();setInterval(tick,15000)
$('year').textContent=new Date().getFullYear()
$('scan').onclick=()=>$('card').showModal()
$('card').onclick=e=>{const {left,right,top,bottom}=$('card').getBoundingClientRect();if(e.target===$('card') && (e.clientX<left || e.clientX>right || e.clientY<top || e.clientY>bottom))$('card').close()}
const views = {
  house: ['Pool at dusk','Pool by day','Street elevation','Living room','Kitchen','Main bedroom','Terrace','Ground floor','Upper floor','Wireframe'],
  cafe: ['Service counter','Exterior at dusk','Takeaway window','Front elevation','Seating area','Coffee bar','Terrace','Cutaway','Rear elevation','Wireframe'],
  cabin: ['Exterior','Cabin at dusk','Kitchen and dining','Living room','Bedroom','Entrance','Rear elevation','Cutaway','Wireframe'],
  street: ['Street corner by day','Street at dusk','Café pavement','Side road','Rooftops','Ten assembled buildings','Shopfronts, awnings and signs','Wireframe']
}
const gallery = $('gallery')
const thumbnails = $('thumbnails')
let model, index
function showView(n) {
  const names = views[model]
  index = (n + names.length) % names.length
  $('render').src = 'work/' + model + '-' + (index+1) + '.webp'
  $('render').alt = $('modelTitle').textContent + ' — ' + names[index]
  $('viewName').textContent = names[index]
  $('viewCount').textContent = (index+1) + ' / ' + names.length
  Array.from(thumbnails.children).forEach((button,i) => button.setAttribute('aria-pressed', i===index))
  const active = thumbnails.children[index]
  thumbnails.scrollLeft = active.offsetLeft - (thumbnails.clientWidth - active.offsetWidth)/2
  if (thumbnails.contains(document.activeElement)) active.focus({preventScroll:true})
}
document.querySelectorAll('[data-model]').forEach(trigger => {
  trigger.onclick = () => {
    model = trigger.dataset.model
    $('modelTitle').textContent = trigger.querySelector('.model-name').textContent
    thumbnails.replaceChildren(...views[model].map((name,i) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.setAttribute('aria-label',name)
      const img = new Image()
      img.src = 'work/' + model + '-' + (i+1) + '-sm.webp'
      img.alt = ''
      button.append(img)
      button.onclick = () => showView(i)
      return button
    }))
    gallery.showModal()
    showView(0)
  }
})
$('previous').onclick = () => showView(index-1)
$('next').onclick = () => showView(index+1)
gallery.querySelector('.dismiss').onclick = () => gallery.close()
gallery.addEventListener('click',e => {
  if (e.target !== gallery) return
  const box = gallery.getBoundingClientRect()
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) gallery.close()
})
gallery.onkeydown = e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
  e.preventDefault()
  showView(index + (e.key === 'ArrowRight' ? 1 : -1))
}
let touch
$('render').ontouchstart = e => { touch = e.touches.length === 1 ? e.touches[0] : null }
$('render').ontouchend = e => {
  if (!touch) return
  const dx = e.changedTouches[0].clientX - touch.clientX
  const dy = e.changedTouches[0].clientY - touch.clientY
  if (Math.abs(dx) > Math.max(42,Math.abs(dy)*1.5)) showView(index + (dx<0 ? 1 : -1))
  touch = null
}

const root = document.documentElement
function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light'
  $('theme').querySelector('use').setAttribute('href', dark ? '#sun' : '#moon')
  $('theme').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode')
}
setTheme(root.dataset.theme === 'dark')
$('theme').onclick = () => {
  setTheme(root.dataset.theme !== 'dark')
  try { localStorage.setItem('sm-theme', root.dataset.theme) } catch {}
}

const art = document.querySelector('.art')
art.onpointermove = e => {
  if (e.pointerType !== 'mouse' || paperMotion.matches) return
  const box = art.getBoundingClientRect()
  art.style.setProperty('--ry', ( (e.clientX - box.left) / box.width - .5) * 25 + 'deg')
  art.style.setProperty('--rx', (.5 - (e.clientY - box.top) / box.height) * 25 + 'deg')
}
art.onpointerleave = () => {
  art.style.removeProperty('--ry')
  art.style.removeProperty('--rx')
}

const filters = document.querySelectorAll('[data-filter]')
const projects = document.querySelectorAll('.collection > section')
function filterWork(category) {
  filters.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === category))
  const modelsOnly = category === 'architecture'
  document.querySelector('#game .feature').hidden = modelsOnly
  projects.forEach(p => {
    const show = category === 'all' || p.id === category || (modelsOnly && p.id === 'game')
    p.hidden = !show
  })
  window.dispatchEvent(new Event("workfilter"))
}
filters.forEach(b => b.onclick = () => filterWork(b.dataset.filter))
function revealTarget(hash) {
  if (['#work','#game','#hangar','#void-harbinger'].includes(hash) || Array.from(projects).some(p => hash === '#' + p.id && p.hidden)) filterWork('all')
}
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', () => revealTarget(a.hash))
})
window.addEventListener('hashchange', () => revealTarget(location.hash))

const cinema = $('cinema')
const video = cinema.querySelector('video')
$('watch').onclick = () => {
  cinema.showModal()
  if (!video.src) video.src = 'assets/nebula-swarm.mp4'
  video.play().catch(() => { /* Native controls allow manual playback. */ })
}
cinema.querySelector('.dismiss').onclick = () => cinema.close()
cinema.addEventListener('click', e => {
  if (e.target !== cinema) return
  const box = cinema.getBoundingClientRect()
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) cinema.close()
})
cinema.onclose = () => {
  video.pause()
  video.currentTime = 0
}
