import { setupForms } from './forms.js'
import { setupVoices } from './voice.js'

const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

// Menu and screenshot zoom
const nav = $('#nav')
$('.menu').onclick = () => nav.showModal()
$$('dialog').forEach((d) => {
  $('.close', d).onclick = () => d.close()
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('nav a')) d.close() })
})
const zoom = $('#zoom')
if (zoom) $$('.shot').forEach((b) => { b.onclick = () => { const i = $('img', b), z = $('img', zoom); z.src = i.src; z.alt = i.alt; zoom.showModal() } })

if ($('form')) setupForms()
if ($('.voice')) setupVoices()

// Closing film. The poster stays in place for reduced motion, data saver and slow connections.
const film = $('.ending video'), toggle = $('.motion')
if (film) {
  let wanted = !calm && !navigator.connection?.saveData
  const label = () => { toggle.textContent = wanted ? 'Pause film' : 'Play film' }
  const play = () => { if (!film.src) film.src = film.dataset.src; film.play().catch(() => { wanted = false; label() }) }
  toggle.hidden = false; label()
  toggle.onclick = () => { wanted = !wanted; wanted ? play() : film.pause(); label() }
  new IntersectionObserver(([e]) => { if (wanted) e.isIntersecting ? play() : film.pause() }, { rootMargin: '200px' }).observe(film)
}

// Service list: the picture for the row you point at, tab to or scroll to. Without a fine pointer each row keeps its own picture.
$$('.index li').forEach((row, i, rows) => {
  if (!i) row.classList.add('on')
  const pick = () => rows.forEach((r) => r.classList.toggle('on', r === row))
  row.addEventListener('pointerenter', pick); row.addEventListener('focusin', pick); row.addEventListener('reach', pick)
})

// Everything that moves is loaded separately, so the page reads without it
if (!calm) import('./motion.js').then((m) => m.setupMotion()).catch(() => document.documentElement.classList.remove('flow'))
