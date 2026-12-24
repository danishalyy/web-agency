const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)]
// Voice notes. The waveform is drawn from the recording itself.
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
let current
export function setupVoices(){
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
}
