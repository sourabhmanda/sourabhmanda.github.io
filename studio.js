(()=>{
'use strict'
const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const menu=one('#menu'),nav=one('#smallnav'),brief=one('#brief'),planner=one('#planner')
nav.innerHTML=one('header nav').innerHTML
function toggle(open){nav.hidden=!open;menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>toggle(nav.hidden)
matchMedia('(max-width:1000px)').addEventListener('change',()=>toggle(false))
document.addEventListener('click',e=>{if(!nav.hidden&&!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){toggle(false);menu.focus()}})
function float(){one('.float').classList.toggle('visible',one('#work').getBoundingClientRect().top<0&&one('#contact').getBoundingClientRect().top>innerHeight)}
addEventListener('scroll',float,{passive:true});float()
for(const dlg of all('.studio')){
 dlg.querySelector('.x').onclick=()=>dlg.close()
 dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}}
}
function openStudio(id){
 const dlg=document.getElementById(id)
 if(dlg.open)return
 dlg.showModal();dlg.scrollTop=0
 if(id==='reel'){const v=dlg.querySelector('video');if(!v.src)v.src='reel.mp4';v.play().catch(()=>{})}
 if(id==='pavilion')loadHouse()
 if(id==='guide')one('#ask').focus()
}
all('[data-open]').forEach(b=>{b.setAttribute('aria-haspopup','dialog');b.onclick=()=>openStudio(b.dataset.open)})
one('#reel').onclose=()=>{const v=one('#reel video');v.pause();v.currentTime=0}
const service=one('#service'),units=one('#units'),budget=one('#budget'),due=one('#due'),notes=one('#notes')
const scope={websites:'page',game:'level',architecture:'view',animation:'scene'}
const rate=one('#rate')
const money=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2})
const now=new Date()
due.min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
let draft='',look=''
function validate(){
 if(!rate.validity.valid)one('#rate-options').open=true
 return planner.reportValidity()
}
function estimate(unit,qty,amount){
 if(!units.validity.valid)return 'Choose a whole number from 1 to 500 for the quantity.'
 if(!due.validity.valid)return 'Choose today or a later date.'
 if(!budget.validity.valid)return 'Enter a budget from ₹1 to ₹99,99,99,999 in whole rupees.'
 if(!rate.validity.valid)return 'Check your unit rate. Enter ₹1 to ₹9,99,99,999 in whole rupees, or leave it blank.'
 if(!rate.value)return amount?money(amount/qty)+' per '+unit+' if split evenly. Final quote follows review.':'Add a budget to see your allowance per '+unit+'.'
 const total=rate.valueAsNumber*qty
 let summary=money(total)+' estimated at your rate of '+money(rate.value)+' per '+unit+'. '
 if(amount)summary+=money(Math.abs(amount-total))+(amount>=total?' left in budget. ':' over budget. ')
 return summary+'Final quote follows review.'
}
function plan(){
 const unit=scope[service.value],qty=units.valueAsNumber,amount=budget.valueAsNumber
 one('#unit-label').textContent=unit[0].toUpperCase()+unit.slice(1)+'s'
 one('#copy-brief').textContent='Copy brief'
 one('#rate-label').textContent='Your reference rate per '+unit+' in ₹'
 one('#reference').hidden=!(look&&service.value==='architecture')
 one('#reference p').textContent=look
 const ready=planner.checkValidity()
 one('#estimate').textContent=estimate(unit,qty,amount)
 draft=['Hi Sourabh, I’d like a quote for '+service.selectedOptions[0].textContent+'.',qty+' '+unit+(qty===1?'':'s'),due.value?'Target date: '+due.value:'',amount?'Budget: '+money(amount):'',rate.value?'My reference estimate: '+money(rate.value*qty)+' at '+money(rate.value)+' per '+unit:'',service.value==='architecture'?look:'',notes.value.trim()].filter(Boolean).join('\n')
 const body=encodeURIComponent(draft)
 for(const [id,url] of [['#send-wa','https://wa.me/919652539966?text='+body],['#send-mail','mailto:sourabh.manda24@gmail.com?subject=Project%20enquiry&body='+body]]){
 const a=one(id)
 a.href=ready?url:'#estimate'
 a.setAttribute('aria-describedby','estimate')
 a.onclick=e=>{if(!validate())e.preventDefault()}
 }
}
one('#clear-look').onclick=()=>{look='';plan()}
 service.onchange=()=>{rate.value='';plan()}
 planner.oninput=plan;planner.onsubmit=e=>e.preventDefault()
one('#copy-brief').onclick=async()=>{if(!validate())return;try{await navigator.clipboard.writeText(draft);one('#copy-brief').textContent='Copied'}catch{prompt('Copy your brief',draft)}}
function showBrief(key){
 if(Object.hasOwn(scope,key)&&key!==service.value){service.value=key;rate.value=''}
 plan();openStudio('brief')
}
all('[data-brief]').forEach(b=>{b.setAttribute('aria-haspopup','dialog');b.onclick=()=>{
 if(b.closest('#resources'))one('#resources').close()
 if(b.closest('#pavilion')){
 look='Pavilion reference: '+[state.finish,state.time,state.floor==='all'?'both floors':state.floor+' floor',state.view+' view',state.furnished?'furnished':'unfurnished'].join(', ')+'\n'+houseLink()
 one('#pavilion').close()

 }
 showBrief(b.dataset.brief)
}})
const answers=[
 ['bike bicycle height downhill gryke suspension rider frame cycle','GRYKE lets you compress a downhill bike’s suspension and check frame fit by height.','gryke/','Explore GRYKE'],
 ['sangtaaq interiors renovation before after studio divider five homes','Sangtaaq is an interiors demo with a renovation slider and five homes arranged by time of day.','sangtaaq/','See Sangtaaq'],
 ['price prices pricing quote estimate fees cost much budget rate rates charges hire pay payment rupees afford costing','Plan a budget by page, level, view or scene. Sourabh quotes after reviewing your scope.','#brief-websites','Build a brief'],
 ['architecture architectural visualization house plan plans 3d tours pool home exterior render furnished floor architect model property','Explore furnished plans and room views. For live materials, lighting and floor controls, open Pavilion.','#pavilion','Try Pavilion'],
 ['game games gaming shooter android windows nebula swarm play download bosses','Nebula Swarm has 100 levels and runs on Android and Windows. Find both store links and the trailer in the showcase.','#game','View the game'],
 ['websites website development sites site portfolio web ecommerce landing','Explore two demos or plan the pages for your own website.','#websites','See website demos'],
 ['tutorials tutorial learn editing animation captions video youtube minutemastery shorts','MinuteMastery covers one editing technique per Short, including timing captions with Whisper.','minutemastery/','See MinuteMastery'],
 ['about who location located where skills tools india sourabh manda developer','Sourabh is a creative developer and 3D designer in India. His work spans web, games, architecture and tutorials.','#about','Meet Sourabh'],
 ['email contact whatsapp connect instagram call phone reach chat talk touch connect enquire','Send Sourabh your project details by email or WhatsApp, or save his contact card.','#contact','Contact Sourabh'],
 ['svg vector print art illustration wallpaper free loop press','Create a geometric print and save the SVG for personal or commercial use.','#printlab','Make a print'],
 ['time timeline fast delivery deadline days long weeks','Timing depends on scope. Add your preferred date to the brief and ask Sourabh to confirm availability.','#brief-websites','Plan a project']]
// Local nearest-neighbour intent model. Train from short examples and approved topic names.
// Character trigrams let the guide recognise inflections and minor spelling errors.
const examples=[
 'check frame fit|compress the suspension|downhill bike|cycle size|bicycle demo',
 'daylight interiors|home renovation|before after slider|interior studio',
 'how much will it cost|what will i pay|what are your rates|how to hire you|send a quotation|price range|project pricing',
 'floor plan|see inside a house|virtual tour|3d renders|building visualisation|pavilion|change room materials|pool house',
 'mobile game|where can i play|android app|space shooter|windows download|nebula swarm',
 'make a website|need a web developer|online store|business landing page|build an online portfolio|web design',
 'learn video editing|gemini script|whisper captions|how to use whisper|youtube channel|animated shorts|video production',
 'tell me about sourabh|where are you based|what can you do|technical skills|technology stack|experience|who built this|biography',
 'get in touch|send a message|social media links|phone number|talk directly|contact details|call sourabh|write an email',
 'download artwork|commercial licence|vector file|free graphics|digital assets|svg prints',
 'how long does it take|when can we start|turnaround time|how soon|schedule',
 'play in browser|online game|play nebula swarm|launch game|browser version|play now',
 'download portfolio pdf|save portfolio|offline portfolio|brochure|resume',
 'coffee shop|cafe concept|café layout',
 'timber cabin|wooden cabin|cottage',
 'city street kit|modular buildings|cityscape'
]
answers.push(
 ['browser online launch arcade','Fly the full Nebula Swarm campaign on the game’s own website.','https://sourabhtibbu.github.io/','Play Nebula Swarm'],
 ['pdf brochure resume','Download a six-page selection of projects with links to the live work.','Sourabh-Manda.pdf','Portfolio PDF'],
 ['café cafe coffee','Explore the café concept from the counter to the exterior.','coffee-shop/','See Coffee Shop'],
 ['cabin timber','Compare interior views with a cutaway of the cabin.','timber-cabin/','See Timber Cabin'],
 ['street kit modular','The City Street Kit includes 246 parts and ten assembled buildings.','city-street-kit/','See City Street Kit'])
const vector=text=>{
 const features=new Map()
 for(const word of text.toLowerCase().match(/[a-z0-9é]+/g)||[]){
 if(/^(i|a|an|you|your|the|to|in|on|at|my|and|for|do|does|of|that|is|can|me|how|what|are|it|will|he|get|this|please|tell|about|where|make|use|would|like|want|need|with|see|could|have|give|show)$/.test(word))continue
 features.set(word,2)
 const s=' '+word+' '
 for(let i=0;i<s.length-2;i++)features.set('~'+s.slice(i,i+3),1)
 }
 const length=Math.hypot(...features.values())||1
 for(const [k,n] of features)features.set(k,n/length)
 return features
}
const corpus=answers.map(([tokens],i)=>[...examples[i].split('|'),...tokens.split(' ')].map(vector))
function classify(q){
 const query=vector(q)
 return answers.map(([, ...result],i)=>{
 const scores=corpus[i].map(sample=>{
 let score=0
 for(const [k,v] of sample)score+=v*(query.get(k)||0)
 return score
 }).sort((a,b)=>b-a)
 return [scores[0]+scores[1]*.18,result]
 }).filter(([s])=>s>.34).sort((a,b)=>b[0]-a[0])
}
function answer(q){
 const hits=classify(q),out=one('#answer')
 out.replaceChildren()

 if(hits.length){
 const category=hits.map(h=>h[1][1]).find(x=>['#pavilion','#game','minutemastery/','gryke/','sangtaaq/','#websites'].includes(x))
 const key={'#pavilion':'architecture','#game':'game','minutemastery/':'animation'}[category]||'websites'
 for(const [,a] of hits)if(a[1]==='#brief-websites')a[1]='#brief-'+key
 }
 if(!hits.length)hits.push([0,['I couldn’t match that question. Try a project name or ask Sourabh directly.','#contact','Contact Sourabh']])
 for(const [,[text,url,label]] of hits.slice(0,2)){
 const link=document.createElement('a')
 link.href=url;link.textContent=label+' ↗';link.className='inklink'
 link.onclick=e=>{one('#guide').close();if(url.startsWith('#brief-')||['#pavilion','#printlab'].includes(url)){e.preventDefault();route(url)}else if(url.startsWith('#'))filterWork('all')}
 out.append(document.createTextNode(text),link)
 }
}
one('#question').onsubmit=e=>{e.preventDefault();answer(one('#ask').value)}
all('#guide .case-links button').forEach(b=>b.onclick=()=>{one('#ask').value=b.textContent;answer(b.textContent)})
const defaults={time:'day',finish:'oak',floor:'all',view:'pool',furnished:true}
let state={...defaults},house,version=0
const host=one('#model'),settings=one('.settings')
const copyHouse=one('#copy-house')
function houseLink(){
 return 'https://sourabhmanda.github.io/#pavilion?'+new URLSearchParams(state)
}
if(copyHouse)copyHouse.onclick=async()=>{
 const link=houseLink()
 try{await navigator.clipboard.writeText(link);copyHouse.textContent='Link copied'}
 catch{prompt('Copy this view',link)}
}
function update(){
 if(copyHouse)copyHouse.textContent='Copy setup link'
 for(const key of ['time','finish','floor','view'])for(const b of settings.querySelectorAll('[data-'+key+']')){
 b.setAttribute('aria-pressed',state[key]===b.dataset[key])
 b.onclick=()=>{state[key]=b.dataset[key];update()}
 }
 one('#furnish').checked=state.furnished
 house?.set({...state})
}
one('#furnish').onchange=e=>{state.furnished=e.target.checked;update()}
async function loadHouse(){
 const token=++version
 settings.hidden=false
 host.classList.remove('still-house')
 update()
 host.textContent='Building the model…'
 try{
 const m=await import('./pavilion.js')
 if(version!==token||!one('#pavilion').open)return
 host.replaceChildren()
 house=m.mount(host);update()
 }catch(e){
 if(version!==token||!one('#pavilion').open)return
 host.classList.add('still-house')
 host.innerHTML='<div class="compare"><img src="pavilion-dusk.jpg" alt="Pavilion at dusk"><img src="pavilion.jpg" alt="Pavilion by day"><span aria-hidden="true">↔</span><input type="range" min="0" max="100" value="50" aria-label="Compare daylight and dusk"></div><p>Live 3D is unavailable here. Drag the divider to compare day and dusk.</p><a class="inklink" href="#architecture">Explore the photo tour ↗</a>'
 const input=host.querySelector('input')
 input.oninput=()=>input.parentElement.style.setProperty('--split',input.value+'%')
 settings.hidden=true
 host.querySelector('a').onclick=()=>{filterWork('all');one('#pavilion').close()}
 }
}
function release(){version++;house?.dispose();house=null;host.replaceChildren()}
one('#pavilion').onclose=release
one('#reset-house').onclick=()=>{release();state={...defaults};loadHouse()}
function print(){
 const loops=+one('#loops').value,angle=+one('#twist').value
 const paths=Array.from({length:loops},(_,i)=>'<ellipse cx="300" cy="300" rx="'+(255-i*158/loops)+'" ry="'+(93+i*54/loops)+'" transform="rotate('+angle*i+' 300 300)"/>').join('')
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="1200" height="1200"><rect width="600" height="600" fill="#f2f3ff" stroke="none"/><g fill="none" stroke="'+one('#colour').value+'" stroke-width="3">'+paths+'</g></svg>'
 one('#poster').innerHTML=svg;one('#download').href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
one('#printlab').oninput=print;print()
function route(hash){
 const id=hash.slice(1)
 if(id.startsWith('pavilion?')){
  const params=new URLSearchParams(id.slice(9))
  state={...defaults}
  for(const key of ['time','finish','floor','view']){
   const value=params.get(key)
   if(all('#pavilion [data-'+key+']').some(b=>b.dataset[key]===value))state[key]=value
  }
  state.furnished=params.get('furnished')!=='false'
  if(one('#pavilion').open)update()
  else openStudio('pavilion')
  return
 }
 if(id==='arcade'){filterWork('all');one('#game').scrollIntoView();return}
 if(['pavilion','printlab','guide','reel','resources'].includes(id))openStudio(id)
 else if(id.startsWith('brief-'))showBrief(id.slice(6))
 else if(['street','cafe','cabin','house'].includes(id)){
 filterWork('all');one('#architecture').scrollIntoView();one('[data-model="'+id+'"]').click()
 }
}
route(location.hash);addEventListener('hashchange',()=>route(location.hash))
})()
