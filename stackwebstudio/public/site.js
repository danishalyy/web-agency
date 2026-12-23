// Navigation, hero film, screenshot zoom and voice note player.
(()=>{
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)]
const calm=matchMedia('(prefers-reduced-motion: reduce)')

// The header leaves on the way down and returns on the way up
const bar=$('header.site');let last=scrollY
addEventListener('scroll',()=>{
 const y=Math.max(0,scrollY)
 bar.classList.toggle('solid',y>innerHeight*.7||(document.body.dataset.top==='dark'&&y>40))
 if(Math.abs(y-last)>6){bar.classList.toggle('away',y>last&&y>160);last=y}
},{passive:true})
bar.addEventListener('focusin',()=>bar.classList.remove('away'))

const nav=$('#nav')
$('.menu').onclick=()=>nav.showModal()
$$('dialog').forEach(d=>{
 $('.close',d).onclick=()=>d.close()
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('nav a'))d.close()})
})
const zoom=$('#zoom')
if(zoom)$$('.shot').forEach(b=>b.onclick=()=>{const i=$('img',b),z=$('img',zoom);z.src=i.src;z.alt=i.alt;zoom.showModal()})

// Hero film. The still stays in place for reduced motion, data saver and slow starts.
const film=$('.hero video'),toggle=$('.motion')
if(film){
 let wanted=!calm.matches&&!navigator.connection?.saveData
 const tall=matchMedia('(max-aspect-ratio: 1/1)')
 const label=()=>toggle.textContent=wanted?'Pause motion':'Play motion'
 const play=()=>{if(!film.src)film.src=tall.matches?film.dataset.tall:film.dataset.wide;film.play().catch(()=>{wanted=false;label()})}
 film.addEventListener('playing',()=>film.classList.add('on'),{once:true})
 tall.addEventListener('change',()=>{film.removeAttribute('src');if(wanted)play()})
 calm.addEventListener('change',()=>{if(calm.matches){wanted=false;film.pause();label()}})
 toggle.hidden=false;label()
 toggle.onclick=()=>{wanted=!wanted;wanted?play():film.pause();label()}
 new IntersectionObserver(([e])=>{if(!wanted)return;e.isIntersecting?play():film.pause()}).observe(film)
}

// Voice notes. The waveform is drawn from the recording itself.
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
let current
$$('.voice').forEach(box=>{
 const button=$('button',box),range=$('input',box),time=$('time',box),canvas=$('canvas',box),audio=new Audio()
 const name=button.getAttribute('aria-label').replace('Play ','')
 let peaks=[],loaded=false
 audio.preload='metadata'
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio||1,2)
  if(!w)return
  canvas.width=w*r;canvas.height=h*r
  const c=canvas.getContext('2d'),n=Math.floor(w/6),done=audio.duration?audio.currentTime/audio.duration:0,ink=getComputedStyle(box).color
  c.scale(r,r);c.fillStyle=ink
  for(let i=0;i<n;i++){
   const p=peaks.length?peaks[Math.floor(i/n*peaks.length)]:0,b=Math.max(3,p*h)
   c.globalAlpha=i/n<done?1:.32;c.fillRect(i*6,(h-b)/2,3,b)
  }
 }
 async function load(){
  if(loaded)return;loaded=true
  audio.src=box.dataset.src
  try{
   const data=await(await fetch(box.dataset.src)).arrayBuffer()
   const buffer=await new OfflineAudioContext(1,1,44100).decodeAudioData(data),d=buffer.getChannelData(0),size=Math.floor(d.length/160)
   peaks=Array.from({length:160},(_,i)=>{let m=0;for(let j=i*size;j<(i+1)*size;j+=8)m=Math.max(m,Math.abs(d[j]));return m})
   const top=Math.max(...peaks)||1;peaks=peaks.map(p=>p/top)
  }catch{/* Playback still works without a waveform */}
  draw()
 }
 const show=()=>{time.textContent=clock(audio.currentTime||audio.paused&&audio.duration||0);range.value=audio.duration?audio.currentTime/audio.duration*100:0;range.setAttribute('aria-valuetext',clock(audio.currentTime)+' of '+clock(audio.duration||0));draw()}
 const state=()=>{box.classList.toggle('playing',!audio.paused);button.setAttribute('aria-label',(audio.paused?'Play ':'Pause ')+name)}
 button.onclick=()=>{load();if(audio.paused){if(current&&current!==audio)current.pause();current=audio;audio.play().catch(()=>{time.textContent='Unavailable'})}else audio.pause()}
 range.oninput=()=>{load();if(audio.duration){audio.currentTime=range.value/100*audio.duration;show()}}
 audio.onloadedmetadata=audio.ontimeupdate=show;audio.onplay=audio.onpause=state
 audio.onended=()=>{audio.currentTime=0;show();state()}
 new ResizeObserver(draw).observe(canvas)
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){load();o.disconnect()}},{rootMargin:'300px'}).observe(box)
})
})()
