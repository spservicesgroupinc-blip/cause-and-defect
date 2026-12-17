const $=sel=>document.querySelector(sel)
const date=new Date()
$('#date').textContent=date.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})
$('#date').dateTime=date.toLocaleDateString('sv-SE')
const toggle=$('#toggle'),menu=$('#menu')
function setMenu(open){
 menu.hidden=!open
 toggle.setAttribute('aria-expanded',String(open))
 toggle.setAttribute('aria-label',open?'Close menu':'Menu')
}
toggle.onclick=()=>setMenu(menu.hidden)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!menu.hidden){setMenu(false);toggle.focus()}
})
document.addEventListener('click',e=>{if(!e.target.closest('header'))setMenu(false)})
const cards=[...document.querySelectorAll('[data-story]')]
// Keep the full feed readable without scripts and on history restores.
if($('.latest') && 'IntersectionObserver' in window &&
   matchMedia('(prefers-reduced-motion: no-preference)').matches &&
   performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
     if(!entry.isIntersecting)continue
     observer.unobserve(entry.target)
     entry.target.classList.replace('awaiting-entry','arriving')
   }
 })
 for(const card of cards){
   card.classList.add('awaiting-entry')
   observer.observe(card)
 }
}
const buttons=[...document.querySelectorAll('[data-save]')]
function bookmarks(){
 try{return new Set(JSON.parse(localStorage.getItem('cd-saved')||'[]'))}catch{return new Set()}
}
function sync(){
 const saved=bookmarks()
 buttons.forEach(btn=>{
   const on=saved.has(btn.dataset.save)
   btn.setAttribute('aria-pressed',String(on))
   btn.setAttribute('aria-label',on?'Remove from saved':'Save story')
   btn.querySelector('span').textContent=on?'Saved':'Save'
 })
 if($('#saved')){
   cards.forEach(c=>c.hidden=!saved.has(c.dataset.story))
   $('#saved').hidden=false
   $('#empty').hidden=cards.some(c=>!c.hidden)
 }
}
buttons.forEach(btn=>btn.onclick=()=>{
 const saved=bookmarks(),id=btn.dataset.save
 if(saved.has(id))saved.delete(id)
 else saved.add(id)
 try{localStorage.setItem('cd-saved',JSON.stringify([...saved]));sync()}
 catch{alert('Bookmarks require browser storage.')}
})
sync()
window.addEventListener('storage',sync)
window.addEventListener('pageshow',sync)
const highlights=$('.highlights')
if(highlights)setupHighlights(highlights)
function setupHighlights(root){
 const track=root.querySelector('.slides')
 const slides=[...track.children]
 const controls=root.querySelector('.slide-controls')
 const picks=[...controls.querySelectorAll('.pick')]
 const rotation=controls.querySelector('.rotation')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let current=0, paused=motion.matches, visible=true, hovering=false, drag=null, timer, fill
 const interval=4200

 function schedule(){
   clearTimeout(timer)
   fill?.cancel()
   rotation.classList.toggle('paused',paused)
   rotation.setAttribute('aria-label',paused?'Start rotation':'Pause rotation')
   track.setAttribute('aria-live',paused?'polite':'off')
   if(paused || !visible || document.hidden || hovering || drag)return
   if(!motion.matches)fill=picks[current].firstElementChild.animate(
     [{transform:'scaleX(.18)'},{transform:'scaleX(1)'}],interval)
   timer=setTimeout(()=>show(current+1),interval)
 }
 function show(target){
   const next=(target+slides.length)%slides.length
   if(next===current)return schedule()
   const direction=Math.sign(target-current)
   const outgoing=slides[current], incoming=slides[next]
   outgoing.getAnimations().forEach(a=>a.cancel())
   outgoing.style.setProperty('--exit',direction*-36+'px')
   outgoing.setAttribute('inert','')
   outgoing.setAttribute('aria-hidden','true')
   picks[current].removeAttribute('aria-current')
   current=next
   picks[next].setAttribute('aria-current','true')
   incoming.removeAttribute('inert')
   incoming.removeAttribute('aria-hidden')
   if(!motion.matches){
     incoming.style.removeProperty('--exit')
     incoming.animate([
       {opacity:0,transform:'translateX('+direction*48+'px)'},
       {opacity:1,transform:'translateX(0)'}
     ],{duration:360,delay:75,fill:'backwards',easing:'cubic-bezier(.2,.75,.25,1)'})
   }
   schedule()
 }
 controls.querySelector('.previous').onclick=()=>show(current-1)
 controls.querySelector('.next').onclick=()=>show(current+1)
 picks.forEach((button,i)=>button.onclick=()=>show(i))
 rotation.onclick=()=>{paused=!paused;schedule()}
 root.addEventListener('keydown',e=>{
   if(e.key!=='ArrowRight' && e.key!=='ArrowLeft')return
   e.preventDefault()
   paused=true
   show(current+(e.key==='ArrowRight'?1:-1))
   picks[current].focus({preventScroll:true})
 })
 root.addEventListener('focusin',e=>{
   if(track.contains(e.target)||e.target.matches(':focus-visible')){
     paused=true
     schedule()
   }
 })
 track.addEventListener('pointermove',e=>{
   if(e.pointerType==='mouse' && !hovering && (e.movementX||e.movementY)){hovering=true;schedule()}
 })
 track.addEventListener('pointerleave',()=>{if(hovering){hovering=false;schedule()}})
 document.addEventListener('visibilitychange',schedule)
 motion.addEventListener('change',()=>{paused=motion.matches;schedule()})
 if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>{
     visible=entry.intersectionRatio>=.25
     schedule()
   },{threshold:.25}).observe(track)
 }

 // Let vertical scrolling and pinch zoom stay native. Capture only a horizontal swipe.
 track.addEventListener('pointerdown',e=>{
   if(!e.isPrimary || e.pointerType==='mouse' || e.target.closest('button'))return
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
   schedule()
 })
 track.addEventListener('pointermove',e=>{
   if(e.pointerId!==drag?.id)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.active){
     if(Math.hypot(dx,dy)<10)return
     if(Math.abs(dx)<=Math.abs(dy))return finishSwipe()
     drag.active=true
     track.setPointerCapture(e.pointerId)
     track.classList.add('dragging')
   }
   track.style.setProperty('--drag',dx*.45+'px')
 })
 function finishSwipe(e){
   const start=drag
   drag=null
   track.classList.remove('dragging')
   track.style.removeProperty('--drag')
   if(e && start.active){
     const dx=e.clientX-start.x
     const velocity=Math.abs(dx)/Math.max(1,e.timeStamp-start.time)
     if(Math.abs(dx)>55 || (Math.abs(dx)>20 && velocity>.35))
       return show(current-Math.sign(dx))
   }
   schedule()
 }
 track.addEventListener('pointercancel',e=>{if(e.pointerId===drag?.id)finishSwipe()})
 track.addEventListener('pointerup',e=>{if(e.pointerId===drag?.id)finishSwipe(e)})
 controls.hidden=false
 schedule()
}
const query=$('#query')
if(query){
 const search=()=>{
  const terms=query.value.trim().toLowerCase().split(/\s+/)
  for(const c of cards){
   const text=c.querySelector('.cardline a').textContent+' '+c.querySelector('h2').textContent
   c.hidden=!terms.every(t=>text.toLowerCase().includes(t))
  }
  $('#empty').hidden=cards.some(c=>!c.hidden)
 }
 query.oninput=search
 window.addEventListener('pageshow',search)
}
if($('#share'))$('#share').onclick=async()=>{
 try{
   if(navigator.share)await navigator.share({title:document.title,url:location.href})
   else{await navigator.clipboard.writeText(location.href);$('#status').textContent='Link copied.'}
 }catch(err){if(err.name!=='AbortError')$('#status').textContent=location.href}
}
const form=$('form')
if(form){
 const status=$('#status')
 form.oninput=()=>status.textContent=''
 form.onsubmit=async e=>{
   e.preventDefault()
   const values=Object.fromEntries(new FormData(form))
   const tip=form.dataset.kind==='receipts'
   if(!form.dataset.endpoint){
     status.textContent=(tip?'Tip preview\n':'Subscription preview\n')+Object.values(values).filter(Boolean).join('\n')+'\nNothing was sent.'
     return
   }
   const submit=form.querySelector('button')
   submit.disabled=true
   status.textContent='Sending…'
   try{
     const response=await fetch(form.dataset.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)})
     if(!response.ok||(await response.json()).ok!==true)throw Error()
     status.textContent=tip?'Tip received. Thank you.':'Subscription request received.'
     form.reset()
   }catch{status.textContent='Delivery could not be confirmed. Check your connection and try again.'}
   finally{submit.disabled=false}
 }
}
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{})

const activeSection=$('.sections [aria-current]')
if(activeSection){
 const bar=activeSection.parentElement
 bar.scrollLeft=activeSection.offsetLeft-(bar.clientWidth-activeSection.offsetWidth)/2
}
const progress=$('#progress')
if(progress){
 const story=$('.bodytext')
 function updateProgress(){
   const end=story.getBoundingClientRect().bottom+scrollY-innerHeight
   progress.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,end))+')'
 }
 addEventListener('scroll',updateProgress,{passive:true})
 addEventListener('resize',updateProgress)
 addEventListener('pageshow',updateProgress)
}
