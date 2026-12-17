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
