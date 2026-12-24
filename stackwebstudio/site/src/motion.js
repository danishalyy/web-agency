// One motion system: 200-300ms for hovers, 700-1200ms for reveals, one easing curve.
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)]
const root = document.documentElement
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
const small = matchMedia('(max-width: 900px)')
const tall = () => innerWidth < innerHeight

export function setupMotion() {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase)
  CustomEase.create('calm', '0.16,1,0.3,1')
  gsap.defaults({ ease: 'calm', duration: 1 })
  ScrollTrigger.config({ ignoreMobileResize: true })
  gsap.ticker.lagSmoothing(0)
  root.classList.add('flow')

  if (fine) smooth()
  tones()
  headings()
  images()
  layout()
  if (fine) { magnets(); tilts() }
  if ($('.stage')) scenes()
  document.fonts?.ready.then(() => ScrollTrigger.refresh())
  document.addEventListener('layout', () => ScrollTrigger.refresh())
}

function smooth() {
  const lenis = new Lenis({ lerp: 0.14, anchors: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  $$('dialog').forEach((d) => new MutationObserver(() => d.open ? lenis.stop() : lenis.start()).observe(d, { attributes: true, attributeFilter: ['open'] }))
}

// The whole page takes the tone of the section in the middle of the window
function tones() {
  const all = $$('[data-tone]').filter((e) => e !== document.body), first = document.body.dataset.tone
  const pick = () => {
    const line = innerHeight * 0.56; let tone = first, here = null
    for (const s of all) { const r = s.getBoundingClientRect(); if (r.top <= line && r.bottom > line) { here = s; tone = s.dataset.tone } }
    $('.stage')?.classList.toggle('off', !!here && !('stage' in here.dataset))
    if (document.body.dataset.tone !== tone) document.body.dataset.tone = tone
  }
  // Untinted sections on inner pages count as light
  $$('main>section:not([data-tone]),main>article>section').forEach((s) => { s.dataset.tone = 'light'; all.push(s) })
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: pick, onRefresh: pick })
}

function headings() {
  $$('[data-lines]').forEach((h) => {
    SplitText.create(h, {
      type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, { yPercent: 108, duration: 1.1, stagger: 0.09, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }),
    })
  })
}

function images() {
  $$('[data-clip]').forEach((f) => gsap.fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, scrollTrigger: { trigger: f, start: 'top 82%', once: true } }))
  $$('[data-drift]').forEach((i) => gsap.fromTo(i, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: i.parentElement, scrub: true } }))
}

function layout() {
  const m = gsap.matchMedia()
  m.add({ wide: '(min-width: 901px)', narrow: '(max-width: 900px)' }, (c) => {
    const k = c.conditions.narrow ? 0.4 : 1
    $$('[data-speed]').forEach((e) => gsap.fromTo(e, { y: () => -e.dataset.speed * k * innerHeight / 100 }, { y: () => e.dataset.speed * k * innerHeight / 100, ease: 'none', scrollTrigger: { trigger: e.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }))
  })
  const film = $('.ending video')
  if (film) gsap.fromTo(film, { yPercent: -6 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: film.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: true } })
}

function magnets() {
  $$('[data-magnet]').forEach((b) => {
    const x = gsap.quickTo(b, 'x', { duration: 0.5 }), y = gsap.quickTo(b, 'y', { duration: 0.5 })
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.x - r.width / 2) * 0.22); y((e.clientY - r.y - r.height / 2) * 0.3) })
    b.addEventListener('pointerleave', () => { x(0); y(0) })
  })
}
function tilts() {
  $$('[data-tilt]').forEach((c) => {
    gsap.set(c, { transformPerspective: 1100 })
    const x = gsap.quickTo(c, 'rotationX', { duration: 0.7 }), y = gsap.quickTo(c, 'rotationY', { duration: 0.7 })
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect(), px = (e.clientX - r.x) / r.width, py = (e.clientY - r.y) / r.height
      x((0.5 - py) * 5); y((px - 0.5) * 6); c.style.setProperty('--lx', px * 100 + '%'); c.style.setProperty('--ly', py * 100 + '%')
    })
    c.addEventListener('pointerleave', () => { x(0); y(0) })
  })
}

// The two pinned scenes. Text runs with or without 3D; the object joins once it has loaded.
function scenes() {
  const box = $('.stage'), canvas = $('canvas', box), story = $('.story'), process = $('.process')
  // Where the object sits and how it stands at each point, for wide and tall windows
  const views = () => tall()
    ? { hero: { x: 0, y: -0.17, zoom: 1 }, open: { x: 0, y: -0.14, zoom: 0.74 }, near: { x: 0.02, y: -0.18, zoom: 1.12 }, plan: { x: 0, y: -0.2, zoom: 0.6 }, done: { x: 0, y: -0.2, zoom: 0.84 } }
    : { hero: { x: 0.28, y: -0.16, zoom: 0.76 }, open: { x: 0.12, y: 0.04, zoom: 0.82 }, near: { x: 0.2, y: 0, zoom: 1.45 }, plan: { x: 0.2, y: 0, zoom: 0.66 }, done: { x: 0.2, y: 0, zoom: 0.86 } }
  let v = views()
  const state = { open: 0, fan: 0, spread: 0, pull: 0, turn: 0.52, pitch: 0.3, aim: 0, ...v.hero }

  const cards = $$('.story li'), title = $('.story h2')
  const steps = $$('.process li')
  const m = gsap.matchMedia()
  m.add({ wide: '(min-aspect-ratio: 1/1)', narrow: '(max-aspect-ratio: 1/1)' }, () => {
    v = views(); Object.assign(state, { open: 0, fan: 0, spread: 0, pull: 0, turn: 0.52, pitch: 0.3, aim: 0, ...v.hero })
    const t = gsap.timeline({ defaults: { ease: 'sine.inOut', duration: 1 }, scrollTrigger: { trigger: story, start: 'top 85%', end: 'bottom bottom', scrub: 0.6 }, onUpdate: () => cards.forEach((c) => c.classList.toggle('on', +gsap.getProperty(c, 'opacity') > 0.5)) })
    t.to(state, { open: 1, fan: 0.55, turn: 0.36, pitch: 0.2, ...v.open, duration: 1.3 }, 0)
      .fromTo(title, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.5 }, 0.45)
      .to(title, { opacity: 0, y: -50, duration: 0.35 }, 1.45)
    ;[1, 0, -1].forEach((aim, i) => {
      const at = 1.55 + i * 1.15
      t.to(state, { aim, ...v.near, turn: [0.62, 0.3, 0.5][i], pitch: [0.24, 0.3, 0.42][i], duration: 0.75 }, at)
      t.fromTo(cards[i], { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 0.35 }, at + 0.28)
      if (i < 2) t.to(cards[i], { opacity: 0, y: -60, duration: 0.28 }, at + 1.12)
    })
    t.to({}, { duration: 0.35 })
    // Tabbing to a link in a card brings that card's moment into view
    const reach = cards.map((c, i) => () => { if (!c.matches('.on')) { const s = t.scrollTrigger; scrollTo({ top: s.start + (s.end - s.start) * (2.4 + i * 1.15) / t.duration(), behavior: 'instant' }) } })
    cards.forEach((c, i) => c.addEventListener('focusin', reach[i]))

    // Apart on the drawing board, one piece brought forward to try, then built, then finished as the logo
    const go = gsap.timeline({ defaults: { ease: 'sine.inOut', duration: 1 }, scrollTrigger: { trigger: process, start: 'top 60%', end: 'bottom bottom', scrub: 0.6, onUpdate: (s) => {
      const n = gsap.utils.clamp(0, 3, Math.floor(gsap.utils.mapRange(0.16, 1, 0, 4, s.progress)))
      steps.forEach((li, i) => li.classList.toggle('on', i === n))
    } } })
    go.fromTo(state, { open: 1, fan: 0, spread: tall() ? 0.12 : 0.3, pull: 0, turn: 0.85, pitch: 0.34, aim: 0, ...v.plan }, { turn: 0.62, pitch: 0.32, immediateRender: false, duration: 1 }, 0)
      .to(state, { pull: 1, turn: 0.3, pitch: 0.26, zoom: v.plan.zoom * 1.18 }, 1)
      .to(state, { pull: 0, open: 0.35, spread: 0, turn: 0.55, pitch: 0.3, zoom: v.done.zoom }, 2)
      .to(state, { open: 0, turn: 0, pitch: 0.05 }, 3)
    steps[0].classList.add('on')
    return () => cards.forEach((c, i) => c.removeEventListener('focusin', reach[i]))
  })

  // Hero words clear out before the object opens behind them
  gsap.fromTo('.hero .words', { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: () => (tall() ? '3%' : '12%') + ' top', end: () => (tall() ? '30%' : '46%') + ' top', scrub: true, invalidateOnRefresh: true } })
  // The object enters and leaves with its scene, so text never slides across it
  const hold = () => {
    const h = innerHeight, a = story.getBoundingClientRect(), b = process.getBoundingClientRect()
    const y = b.top < h ? (b.top > 0 ? b.top : Math.min(0, b.bottom - h)) : Math.min(0, a.bottom - h)
    box.style.translate = `0 ${Math.max(-h, y)}px`
  }
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: hold, onRefresh: hold })

  const show = () => $$('[data-stage]').some((s) => { const r = s.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 })
  let stage
  const update = () => { const near = show(); if (stage) near && !document.hidden ? stage.start() : stage.stop() }
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update })
  document.addEventListener('visibilitychange', update)

  const load = () => import('./stage.js').then(async ({ createStage }) => {
    stage = await createStage(canvas, { light: small.matches })
    // The timelines write to the shared state, and the stage reads from it
    stage.follow(state)
    stage.draw(performance.now()); box.classList.add('live'); update()
    if (fine) addEventListener('pointermove', (e) => stage.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true })
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stage.stop(); box.classList.remove('live') })
  }).catch(() => { /* The still picture stays */ })
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 900 }); else setTimeout(load, 300)
}
