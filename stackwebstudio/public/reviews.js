(()=>{
 const section=document.querySelector('#reviews')
 if(!section)return
 const $=(s,el=section)=>el.querySelector(s)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let paused=reduced,visible=true,last=0,raf=0
 const record=document.querySelector('#record')
 if(record){
  record.addEventListener('click',()=>section.querySelectorAll('audio').forEach(audio=>audio.pause()))
  new MutationObserver(()=>{
   const busy=record.disabled||record.textContent==='Stop recording'
   section.querySelectorAll('.note button').forEach(button=>button.disabled=busy)
  }).observe(record,{attributes:true,attributeFilter:['disabled'],childList:true})
 }
 const playPause=$('.stopReviews')
 const rows=Array.from(section.querySelectorAll('.reviewRow'),(row,index)=>{
  const cards=Array.from(row.children)
  let stride=0,offset=0,drag=null,hover=false,delay=0,goal=0
  const mod=(n,d)=>((n%d)+d)%d
  function draw(){
   if(!stride)return
   const cycle=cards.length*stride
   cards.forEach((card,i)=>{
    const px=mod(offset+(i+1)*stride,cycle)-stride
    card.style.transform='translate3d('+(px-i*stride)+'px,0,0)'
   })
  }
  function measure(){
   const width=cards[0].getBoundingClientRect().width
   const next=width+parseFloat(getComputedStyle(row).columnGap)
   if(!(next>0))return
   const count=Math.min(3,Math.max(1,Math.floor(row.clientWidth/next)))
   offset=stride?offset*next/stride:(row.clientWidth-count*next+next-width)/2
   stride=next;row.classList.add('running');draw()
  }
  measure();window.addEventListener('resize',measure)
  const touch=()=>delay=performance.now()+3200
  row.onpointerenter=e=>{if(e.pointerType==='mouse')hover=true}
  row.onpointerleave=()=>hover=false
  row.onpointerdown=e=>{
   if(e.button!==0||e.target.closest('button,input'))return
   drag={x:e.clientX,initial:offset};goal=0;row.setPointerCapture(e.pointerId)
  }
  row.onpointermove=e=>{if(drag){offset=drag.initial+e.clientX-drag.x;draw()}}
  row.onlostpointercapture=()=>{drag=null;touch()}
  row.onpointercancel=()=>{drag=null;touch()}
  row.onfocusin=e=>{
   const card=e.target.closest('.reviewCard')
   if(!card||!stride)return
   const r=card.getBoundingClientRect(),w=row.clientWidth
   if(r.left<w*.04||r.right>w*.96){offset+=w/2-r.left-r.width/2;goal=0;draw()}
  }
  function step(d){
   touch()
   if(reduced){offset+=d*stride;draw()}else goal+=d*stride
  }
  row.onkeydown=e=>{
   if(e.target.matches('input'))return
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?-1:1)}
  }
  return {step,move(dt,t){
   if(!stride||drag)return
   if(goal){let change=goal*(1-Math.exp(-dt/92));if(Math.abs(goal)<.6)change=goal;offset+=change;goal-=change}
   else if(paused||hover||t<delay||row.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')||$('.live',row)||document.querySelector('dialog[open]'))return
   else offset+=dt*(index ? .016 : -.019)
   draw()
  }}
 })
 const controls=section.querySelectorAll('.reviewTools button')
 controls[0].onclick=()=>rows.forEach(r=>r.step(1))
 controls[2].onclick=()=>rows.forEach(r=>r.step(-1))
 function label(){playPause.textContent=paused?'Resume':'Pause';playPause.setAttribute('aria-pressed',String(paused))}
 playPause.onclick=()=>{paused=!paused;label()};label()
 function frame(t){
  if(!visible)return
  const dt=Math.min(50,t-last);last=t
  rows.forEach(r=>r.move(dt,t));raf=requestAnimationFrame(frame)
 }
 if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;cancelAnimationFrame(raf);if(visible)raf=requestAnimationFrame(frame)
 }).observe(section)
 else raf=requestAnimationFrame(frame)
 section.querySelectorAll('.note').forEach(note=>{
  const audio=$('audio',note),btn=$('button',note),seek=$('input',note),bars=note.querySelectorAll('i'),clock=$('.duration',note)
  const name=btn.getAttribute('aria-label')
  function paint(){
   let pct=(audio.currentTime/(audio.duration||8))*100
   seek.value=pct
   bars.forEach((bar,i)=>bar.classList.toggle('heard',i*100/bars.length<pct))
   const seconds=Math.ceil(Math.max(0,(audio.duration||8)-audio.currentTime))
   clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  }
  function status(on){
   note.classList.toggle('live',on)
   btn.setAttribute('aria-label',on?name.replace('Play','Pause'):name)
   $('path',btn).setAttribute('d',on?'M4 3h4v14H4zM12 3h4v14h-4z':'M5 2.5 18 10 5 17.5z')
  }
  btn.onclick=async()=>{
   if(!audio.paused){audio.pause();return}
   try{await audio.play()}catch{clock.textContent='Retry';status(false)}
  }
  audio.addEventListener('play',()=>status(true))
  audio.addEventListener('pause',()=>status(false))
  audio.onended=()=>{audio.currentTime=0;status(false);paint()}
  audio.ontimeupdate=audio.onloadedmetadata=paint
  seek.oninput=()=>{
   const fraction=seek.value/100
   const apply=()=>{audio.currentTime=audio.duration*fraction;paint()}
   if(audio.duration)apply()
   else {audio.onloadedmetadata=apply;if(!audio.networkState||audio.networkState===1)audio.load()}
  }
 })
})()
