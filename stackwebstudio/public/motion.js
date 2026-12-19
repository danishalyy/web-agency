(()=>{
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const wall=$('.wall'),glass=$('#inspect'),fold=$('.fold'),approach=$('#approach h2')
 if(wall){
  const lanes=all('.belt'),cells=all('.study'),hold=$('.hold')
  let count=0
  function columns(){
   const visible=innerWidth<=680?2:innerWidth<=940?3:4
   if(count===visible)return
   count=visible
   lanes.forEach((lane,i)=>{
    const block=document.createElement('div')
    if(i<visible)cells.slice(Math.floor(i*cells.length/visible),Math.floor((i+1)*cells.length/visible)).forEach(c=>block.append(c))
    lane.replaceChildren(block)
    const copy=block.cloneNode(true)
    copy.setAttribute('aria-hidden','true')
    copy.querySelectorAll('button').forEach(b=>b.tabIndex=-1)
    lane.append(copy)
   })
  }
  columns();addEventListener('resize',columns)
  wall.classList.add('animated')
  function pause(frozen){
   wall.classList.toggle('halted',frozen)
   hold.textContent=frozen?'Resume motion':'Pause motion'
   hold.setAttribute('aria-pressed',String(frozen))
  }
  pause(reduced)
  hold.onclick=()=>pause(!wall.classList.contains('halted'))
  wall.onclick=e=>{
   const item=e.target.closest('.study')
   if(!item)return
   const out=$('.preview')
   out.className='preview '+item.className.replace('study ','')
   out.replaceChildren(item.firstElementChild.cloneNode(true))
   out.querySelectorAll('img').forEach(img=>{
    img.removeAttribute('srcset')
    img.removeAttribute('sizes')
    img.fetchPriority='high'
    img.loading='eager'
   })
   glass.showModal()
  }
  glass.addEventListener('click',e=>{if(e.target===glass)glass.close()})
  wall.addEventListener('keydown',e=>{
   if(e.key!=='Tab')return
   const lane=e.target.closest('.belt')
   if(lane)lane.parentNode.classList.add('keyed')
  })
  wall.onfocusin=e=>{if(e.target.matches(':focus-visible')){const lane=e.target.closest('.lane');lane.classList.add('keyed');lane.scrollTop=e.target.offsetTop}}
  wall.onfocusout=e=>{const lane=e.target.closest('.lane');if(!lane.contains(e.relatedTarget)){lane.classList.remove('keyed');lane.scrollTop=0}}
 }
 if(fold&&!reduced){
  const words=approach.textContent.split(' ')
  approach.textContent=''
  const spans=words.map(w=>{const el=document.createElement('span');el.textContent=w+' ';approach.append(el);return el})
  const clamp=x=>Math.max(0,Math.min(1,x))
  function paint(){
   const f=clamp(scrollY/innerHeight)
   fold.style.transform='translate3d(0,'+f*26+'%,0)'
   fold.style.opacity=1-f*.85
   const r=approach.getBoundingClientRect()
   const t=clamp((innerHeight*.97-r.top)/(r.height+.32*innerHeight))
   spans.forEach((w,i)=>w.style.setProperty('--tone',Math.round(95+160*clamp(t*(spans.length+2)-i))))
  }
  paint();addEventListener('scroll',paint,{passive:true});addEventListener('resize',paint)
 }
 const video=$('.weave video')
 if(video){
  let stop=reduced,onScreen=true
  const b=$('.filmToggle')
  function toggle(){
   b.textContent=stop?'▶':'Ⅱ'
   b.setAttribute('aria-label',stop?'Play animation':'Pause animation')
   if(onScreen&&!stop&&!document.hidden)video.play().catch(()=>{stop=true;b.textContent='▶';b.setAttribute('aria-label','Play animation')})
   else video.pause()
  }
  b.onclick=()=>{stop=!stop;toggle()}
  document.addEventListener('visibilitychange',toggle)
  if('IntersectionObserver' in window)new IntersectionObserver(([v])=>{onScreen=v.isIntersecting;toggle()}).observe(video)
  else toggle()
 }
 all('audio').forEach(a=>a.onplay=()=>all('audio').forEach(other=>{if(other!==a)other.pause()}))
})()
