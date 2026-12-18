(()=>{
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const scroll=!reduce&&window.Lenis?new Lenis({autoRaf:true,lerp:.115}):null
const modal=d=>{d.showModal();scroll?.stop();d.addEventListener('close',()=>scroll?.start(),{once:true})}
$('#menu').onclick=()=>modal($('#nav'))
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#up').onclick=()=>scroll?scroll.scrollTo(0):window.scrollTo(0,0)
if(!reduce&&'IntersectionObserver' in window){
 let watch=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('seen');watch.unobserve(target)}}),{rootMargin:'0px 0px 2% 0px'})
 document.body.classList.add('js')
 all('.reveal').forEach(el=>watch.observe(el))
}
const head=$('header'),track=$('.track'),wide=$('.wide img')
const feature=$('.feature')
all('#nav nav a').forEach((el,i)=>el.style.setProperty('--i',i))
function move(){
 head.classList.toggle('fixed',scrollY>60)
 if(reduce)return
 if(track&&scrollY<innerHeight)track.style.transform='translateY('+scrollY*.23+'px)'
 if(feature&&innerWidth>=900){let r=feature.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)feature.style.setProperty('--lift',((r.top+r.height*.5-innerHeight*.5)*.12)+'px')}
 if(wide){let r=wide.parentElement.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)wide.style.transform='translateY('+(-13*(innerHeight-r.top)/(innerHeight+r.height))+'%)'}
}
move();addEventListener('scroll',move,{passive:true})
all('.shot').forEach(b=>b.onclick=()=>{
 const img=b.querySelector('img'),big=$('#zoom img')
 big.src=img.src;big.alt=img.alt;big.classList.toggle('portrait',img.src.includes('mobile'))
 modal($('#zoom'));$('#zoom').scrollTop=0
})
$('#zoom').onclick=()=>$('#zoom').close()
all('.filters button').forEach((b,i)=>b.onclick=()=>{
 all('.filters button').forEach(c=>c.setAttribute('aria-pressed',c===b))
 all('.card').forEach(c=>{c.hidden=!!i&&b.textContent!==c.dataset.category})
})
let form=$('form'),blob,recorder,waiting=false
if(form){
 const service=form.querySelector('select')
 if(service){
  const slug=new URLSearchParams(location.search).get('service')
  const index=['wordpress','web-design','software','hosting','support','safarios'].indexOf(slug)
  if(index>=0)service.selectedIndex=index+1
 }
 const review=$('#review'),status=$('.status')
 form.onsubmit=evt=>{
 evt.preventDefault()
 if(waiting||recorder?.state==='recording'){status.textContent='Stop recording first.';return}
 if($('#record')&&!blob&&!$('textarea').value.trim()){status.textContent='Please add a voice note or a few words.';return}
 if(!$('#record')&&!$('textarea').value.trim()){status.textContent='Please add your project details.';return}
 let body=Array.from(new FormData(form),([key,v])=>v?key+' — '+v:'').filter(Boolean).join('\n\n')
 if(blob)body+='\n\nVoice note to attach — '+$('#take a').download
 $('#review pre').textContent=body
 $('#review a').href='mailto:hello@stackwebstudio.com?subject='+encodeURIComponent($('#record')?'Studio feedback':'New project enquiry')+'&body='+encodeURIComponent(body)
 review.hidden=false;form.hidden=true;$('#review a').focus()
 }
 $('#edit').onclick=()=>{form.hidden=false;review.hidden=true;status.textContent='';$('form input').focus()}
 $('#copy').onclick=async e=>{try{await navigator.clipboard.writeText($('#review pre').textContent);e.target.textContent='Copied'}catch{e.target.textContent='Select the text above to copy'}}
}
if(!$('#record'))return
let rec=$('#record'),notice=$('#notice'),audio=$('#take audio'),file=$('.pick input'),timer,stream,context,analyser,frame
let ctx=$('canvas').getContext('2d')
function draw(){
 let values=new Uint8Array(100)
 if(analyser)analyser.getByteFrequencyData(values)
 ctx.clearRect(0,0,800,120);ctx.fillStyle='#5481ff'
 values.forEach((v,i)=>{let h=5+v*.42;ctx.fillRect(i*8,60-h/2,4,h)})
 if(analyser)frame=requestAnimationFrame(draw)
}
draw()
function reset(){
 if(form.hidden)$('#edit').click()
 audio.pause();if(blob)URL.revokeObjectURL(audio.src)
 audio.removeAttribute('src');blob=null;$('#take').hidden=true;file.value='';$('time').textContent='0:00'
}
function attach(data,name){
 reset()
 if(!data?.size){notice.textContent='No audio captured. Please try again.';return}
 blob=data;audio.src=URL.createObjectURL(blob);$('#take a').href=audio.src;$('#take a').download=name
 $('#take').hidden=false;notice.textContent='Listen back, then download the note to attach to your email.'
}
file.onchange=()=>{let f=file.files[0];if(f&&f.type.startsWith('audio/'))attach(f,f.name);else notice.textContent='Choose an audio file.'}
$('#discard').onclick=()=>{reset();notice.textContent='Recording removed.'}
function release(){
 stream?.getTracks().forEach(t=>t.stop());clearInterval(timer);cancelAnimationFrame(frame);analyser=null;context?.close().catch(()=>{});draw();waiting=false;rec.disabled=file.disabled=false;rec.textContent='Record voice note'
}
rec.onclick=async()=>{
 if(recorder?.state==='recording'){waiting=true;rec.disabled=true;recorder.stop();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){notice.textContent='Recording isn’t available here. Choose an audio file instead.';return}
 waiting=true;rec.disabled=file.disabled=true;notice.textContent='Allow microphone access to begin.'
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 recorder=new MediaRecorder(stream)
 let parts=[]
 recorder.ondataavailable=e=>parts.push(e.data)
 recorder.onstop=()=>{
 const type=recorder.mimeType||parts[0]?.type||'audio/webm'
 release();attach(new Blob(parts,{type}),'studio-note.'+(type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm'))
 }
 recorder.onerror=()=>{release();notice.textContent='Recording interrupted. Please try again.'}
 if(window.AudioContext){context=new AudioContext();analyser=context.createAnalyser();context.createMediaStreamSource(stream).connect(analyser);draw()}
 reset();recorder.start();waiting=false;rec.disabled=false;rec.textContent='Stop recording';notice.textContent='Recording on this device…'
 let start=Date.now()
 timer=setInterval(()=>{let n=Math.floor((Date.now()-start)/1000);$('time').textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(n>=120&&recorder.state==='recording')rec.click()},250)
 }catch{release();notice.textContent='Microphone unavailable. Check permissions or choose a saved voice note.'}
}
addEventListener('pagehide',()=>{if(recorder?.state==='recording')recorder.stop();release()})
})()
