// Contact and feedback forms, plus the voice note recorder. Nothing leaves the device until the visitor sends the email.
const $=s=>document.querySelector(s)
export function setupForms(){
let form=$('form'),blob,recorder,waiting=false
if(form){
 const service=form.querySelector('select')
 if(service){
  const slug=new URLSearchParams(location.search).get('service')
  const index=['wordpress','web-design','software','hosting','support','safarios'].indexOf(slug)
  if(index>=0)service.selectedIndex=index+1
 }
 const review=$('#review'),status=$('.status')
 // Each problem is described next to its field, and clears as soon as it is fixed
 const problem=field=>{
  const v=field.validity,name=field.name
  if(v.valueMissing)return {Name:'Please add your name.',Email:'Please add your email so we can reply.',Details:'Tell us a little about what you need.'}[name]||'Please fill this in.'
  if(v.typeMismatch)return 'This email looks incomplete. It should look like name@company.com.'
  return ''
 }
 const mark=field=>{
  const text=problem(field);let note=field.parentElement.querySelector('.error')
  field.toggleAttribute('aria-invalid',!!text);if(text)field.setAttribute('aria-invalid','true')
  if(text&&!note){note=document.createElement('span');note.className='error';note.id='error-'+field.name;field.after(note);field.setAttribute('aria-describedby',note.id)}
  if(note)note.textContent=text
  if(!text&&note){note.remove();field.removeAttribute('aria-describedby')}
  return !text
 }
 const fields=[...form.querySelectorAll('input:not([type=checkbox]),textarea')]
 fields.forEach(field=>{field.addEventListener('blur',()=>{if(field.value)mark(field)});field.addEventListener('input',()=>{if(field.hasAttribute('aria-invalid'))mark(field)})})
 form.onsubmit=evt=>{
 evt.preventDefault()
 const wrong=fields.filter(field=>!mark(field))
 if(wrong.length){wrong[0].focus();return}
 if(waiting||recorder?.state==='recording'){status.textContent='Stop recording first.';return}
 if($('#record')&&!blob&&!$('textarea').value.trim()){status.textContent='Please add a voice note or a few words.';return}
 let body=Array.from(new FormData(form),([key,v])=>v?key+': '+v:'').filter(Boolean).join('\n\n')
 if(blob)body+='\n\nVoice note to attach: '+$('#take a').download
 $('#review pre').textContent=body
 $('#review a').href='mailto:hello@stackwebstudio.com?subject='+encodeURIComponent($('#record')?'Studio feedback':'New project enquiry')+'&body='+encodeURIComponent(body)
 review.hidden=false;form.hidden=true;document.dispatchEvent(new Event('layout'));$('#review a').focus()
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
 ctx.clearRect(0,0,800,120);ctx.fillStyle='#2454f5'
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
 if(!data?.size){notice.textContent='We didn’t catch any sound. Please try again.';return}
 blob=data;audio.src=URL.createObjectURL(blob);$('#take a').href=audio.src;$('#take a').download=name
 $('#take').hidden=false;notice.textContent='Listen back, then download the note to attach to your email.'
}
file.onchange=()=>{let f=file.files[0];if(f&&f.type.startsWith('audio/'))attach(f,f.name);else notice.textContent='Choose an audio file.'}
$('#discard').onclick=()=>{reset();notice.textContent='Recording removed.'}
function release(){
 stream?.getTracks().forEach(t=>t.stop());clearInterval(timer);cancelAnimationFrame(frame);analyser=null;context?.close().catch(()=>{});draw();waiting=false;rec.disabled=file.disabled=false;rec.removeAttribute('aria-busy');rec.firstElementChild.textContent='Record voice note'
}
rec.onclick=async()=>{
 if(recorder?.state==='recording'){waiting=true;rec.disabled=true;recorder.stop();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){notice.textContent='Recording isn’t available here. Choose an audio file instead.';return}
 waiting=true;rec.disabled=file.disabled=true;rec.setAttribute('aria-busy','true');notice.textContent='Your browser will ask to use your microphone.'
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 recorder=new MediaRecorder(stream)
 let parts=[]
 recorder.ondataavailable=e=>parts.push(e.data)
 recorder.onstop=()=>{
 const type=recorder.mimeType||parts[0]?.type||'audio/webm'
 release();attach(new Blob(parts,{type}),'studio-note.'+(type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm'))
 }
 recorder.onerror=()=>{release();notice.textContent='The recording stopped early. Please try again.'}
 if(window.AudioContext){context=new AudioContext();analyser=context.createAnalyser();context.createMediaStreamSource(stream).connect(analyser);draw()}
 reset();recorder.start();waiting=false;rec.disabled=false;rec.removeAttribute('aria-busy');rec.firstElementChild.textContent='Stop recording';notice.textContent='Recording on this device…'
 let start=Date.now()
 timer=setInterval(()=>{let n=Math.floor((Date.now()-start)/1000);$('time').textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(n>=120&&recorder.state==='recording')rec.click()},250)
 }catch{release();notice.textContent='We can’t reach your microphone. Check your browser’s permissions, or choose a file you’ve already recorded.'}
}
addEventListener('pagehide',()=>{if(recorder?.state==='recording')recorder.stop();release()})
}
