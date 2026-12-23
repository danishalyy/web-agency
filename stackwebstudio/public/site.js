(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=x=>Math.max(0,Math.min(1,x))

// Menu and dialogs
$('.burger').onclick=()=>$('#nav').showModal()
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('.shot').forEach(b=>b.onclick=()=>{
 const from=b.querySelector('img'),to=$('#zoom img')
 to.src=from.src;to.alt=from.alt;to.classList.toggle('portrait',b.classList.contains('phone'))
 $('#zoom').showModal()
})

// Header leaves on the way down and returns on the way up
const head=$('header.site'),hero=$('.hero'),say=$('.say')
let last=scrollY
function header(){
 if(Math.abs(scrollY-last)<6)return
 head.classList.toggle('away',scrollY>last&&scrollY>120)
 last=scrollY
}

// The belief statement darkens word by word as it is read
let words=[]
if(say&&!calm){
 const parts=say.textContent.split(' ')
 say.replaceChildren(...parts.flatMap(w=>{const s=document.createElement('span');s.textContent=w;return[s,' ']}))
 words=[...say.querySelectorAll('span')]
}
if(hero&&!calm)hero.classList.add('run')

function paint(){
 header()
 if(hero&&!calm){
  const p=clamp(scrollY/(hero.offsetHeight-innerHeight)*1.25)
  hero.style.setProperty('--p',p*p*(3-2*p))
  hero.classList.toggle('open',p>.2)
 }
 if(words.length){
  const r=say.getBoundingClientRect(),t=clamp((innerHeight*.85-r.top)/(r.height+innerHeight*.3))
  words.forEach((w,i)=>w.style.setProperty('--t',clamp(t*(words.length+2)-i)))
 }
}
let due=false
const ask=()=>{if(!due){due=true;requestAnimationFrame(()=>{due=false;paint()})}}
paint();addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask)

// Hero reel
if(hero){
 const frames=all('.reel picture'),link=$('.label a'),toggle=$('.label button')
 let at=0,paused=calm,seen=true
 const load=f=>f.querySelector('img').loading='eager'
 function next(){
  if(paused||!seen||document.hidden)return
  const to=(at+1)%frames.length,img=frames[to].querySelector('img')
  load(frames[to])
  if(!img.complete)return
  frames[at].classList.remove('on');frames[to].classList.add('on');at=to
  link.textContent=frames[to].dataset.name;link.href=frames[to].dataset.href
  load(frames[(to+1)%frames.length])
 }
 const label=()=>{toggle.textContent=paused?'Play':'Pause';toggle.setAttribute('aria-pressed',paused)}
 toggle.onclick=()=>{paused=!paused;label();if(!paused)next()}
 label()
 new IntersectionObserver(([e])=>seen=e.isIntersecting).observe(hero)
 addEventListener('load',()=>{load(frames[1]);setInterval(next,2400)})
}
})()
