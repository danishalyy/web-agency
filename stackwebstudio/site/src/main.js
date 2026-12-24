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

// Films. The picture underneath stays for reduced motion, data saver and slow connections, until someone presses play.
// Banner films run on every screen size. The larger set inside the page runs on wide windows only.
const films = $$('.film'), toggles = $$('.motion')
if (films.length) {
  const link = navigator.connection, saver = link?.saveData || /(^|-)(2g|3g)$/.test(link?.effectiveType || '')
  const wide = matchMedia('(min-width: 901px)'), near = new Set()
  let wanted = !calm && !saver
  try { const kept = sessionStorage.getItem('films'); if (kept) wanted = kept === 'on' } catch { /* Private windows may refuse storage */ }
  // In the pinned scene only the picture on show plays
  const shown = (f) => { const card = f.closest('.flow .story li'); return near.has(f) && (!f.matches('.large') || wide.matches) && (!card || card.matches('.near')) }
  const start = (f) => {
    if (!f.src) { f.src = (matchMedia('(max-aspect-ratio: 1/1)').matches && f.dataset.tall) || f.dataset.src; f.addEventListener('playing', () => f.classList.add('live'), { once: true }) }
    if (f.paused) f.play().catch((e) => { if (e.name === 'NotAllowedError') { wanted = false; update() } })
  }
  const update = () => {
    toggles.forEach((b) => { b.classList.toggle('paused', !wanted); b.setAttribute('aria-label', wanted ? 'Pause film' : 'Play film') })
    films.forEach((f) => { wanted && shown(f) ? start(f) : f.pause() })
  }
  toggles.forEach((b) => { b.hidden = false; b.onclick = () => { wanted = !wanted; try { sessionStorage.setItem('films', wanted ? 'on' : 'off') } catch { /* As above */ } update() } })
  const watch = new IntersectionObserver((list) => { list.forEach((e) => near[e.isIntersecting ? 'add' : 'delete'](e.target)); update() }, { rootMargin: '25% 0px' })
  films.forEach((f) => watch.observe(f)); document.addEventListener('films', update); wide.addEventListener('change', update)
  update()
}

// Service list: the picture for the row you point at, tab to or scroll to. Without a fine pointer each row keeps its own picture.
$$('.index li').forEach((row, i, rows) => {
  if (!i) row.classList.add('on')
  const pick = () => rows.forEach((r) => r.classList.toggle('on', r === row))
  row.addEventListener('pointerenter', pick); row.addEventListener('focusin', pick); row.addEventListener('reach', pick)
})

// Everything that moves is loaded separately, so the page reads without it
if (!calm) import('./motion.js').then((m) => m.setupMotion()).catch(() => document.documentElement.classList.remove('flow'))
