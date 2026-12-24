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
  banners()
  words()
  layout()
  gallery()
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

// Banners: the film keeps pushing in while the words lift away
function banners() {
  $$('.cover').forEach((c) => {
    const trigger = { trigger: c, start: 'top top', end: 'bottom top', scrub: true }
    gsap.to($$('.scene>*', c), { scale: 1.14, yPercent: 7, ease: 'none', scrollTrigger: trigger })
    gsap.to($('.words', c), { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { ...trigger, start: '25% top', end: '85% top' } })
  })
  const hero = $('.hero .scene')
  if (hero) ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: (t) => {
    // The opening shot narrows into a widescreen frame and gives way to the object behind it
    hero.style.animation = 'none'; const k = t.progress; hero.style.clipPath = k ? `inset(${k * 16}% ${k * 13}% ${k * 16}% ${k * 13}% round ${k * 14}px)` : ''
    gsap.set($$('*', hero), { scale: 1 + k * 0.16 })
  } })
  const pin = $('.window .pin')
  if (pin) {
    const start = small.matches ? 'inset(22% 12% 22% 12% round 14px)' : 'inset(22% 9% 22% 47% round 14px)', t = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.window', start: 'top 70%', end: 'bottom bottom', scrub: 0.4 } })
    t.fromTo(pin, { clipPath: start }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.72, ease: 'sine.inOut' }, 0)
      .fromTo($$('.scene>*', pin), { scale: 1.34 }, { scale: 1, duration: 1, ease: 'sine.out' }, 0)
      .fromTo($('h2', pin), { opacity: 0, y: 90 }, { opacity: 1, y: 0, duration: 0.24, ease: 'sine.out' }, 0.56)
  }
}

// Longer statements light up word by word as they cross the window
function words() {
  $$('.tale .big,.split .big').forEach((p) => SplitText.create(p, {
    type: 'words', autoSplit: true,
    onSplit: (s) => gsap.fromTo(s.words, { opacity: 0.28 }, { opacity: 1, ease: 'none', stagger: 0.05, duration: 0.2, scrollTrigger: { trigger: p, start: 'top 84%', end: 'bottom 62%', scrub: 0.3 } }),
  }))
}

function images() {
  $$('[data-grow]').forEach((f) => {
    gsap.fromTo(f, { clipPath: () => `inset(9% ${innerWidth * 0.12}px 9% ${innerWidth * 0.12}px round 10px)` }, { clipPath: 'inset(0% 0px 0% 0px round 0px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 92%', end: 'center 52%', scrub: true, invalidateOnRefresh: true } })
  })
  // Pictures settle and come into focus as they open
  $$('[data-clip] img,.posts img,.process img').forEach((i) => gsap.fromTo(i, { filter: 'blur(12px) brightness(.72)' }, { filter: 'blur(0px) brightness(1)', duration: 1.3, clearProps: 'filter', scrollTrigger: { trigger: i.closest('figure'), start: 'top 86%', once: true } }))
  $$('[data-clip]').forEach((f) => gsap.fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, scrollTrigger: { trigger: f, start: 'top 82%', once: true } }))
  $$('[data-drift]').forEach((i) => gsap.fromTo(i, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: i.parentElement, scrub: true } }))
}

function layout() {
  $$('.index li').forEach((row) => ScrollTrigger.create({ trigger: row, start: 'top 52%', end: 'bottom 52%', onToggle: (t) => t.isActive && row.dispatchEvent(new Event('reach')) }))
  const m = gsap.matchMedia()
  m.add({ wide: '(min-width: 901px)', narrow: '(max-width: 900px)' }, (c) => {
    const k = c.conditions.narrow ? 0.4 : 1
    $$('[data-speed]').forEach((e) => gsap.fromTo(e, { y: () => -e.dataset.speed * k * innerHeight / 100 }, { y: () => e.dataset.speed * k * innerHeight / 100, ease: 'none', scrollTrigger: { trigger: e.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }))
  })
  const film = $('.ending .scene')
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

// The build: scrolling down moves the row of pictures sideways. Small windows get a normal column.
function gallery() {
  const section = $('.process'), pin = $('.process .pin')
  if (!section) return
  gsap.matchMedia().add('(min-width: 901px)', () => {
    const far = () => -(pin.scrollWidth - innerWidth)
    const t = gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true } })
    t.to($$('h2,ol', pin), { x: far }, 0).fromTo($$('img', pin), { xPercent: -5 }, { xPercent: 5 }, 0)
  })
}

// The pinned opening. Text and pictures run with or without 3D; the object joins once it has loaded.
function scenes() {
  const box = $('.stage'), canvas = $('canvas', box), story = $('.story')
  // Where the object sits before and after it opens, for wide and tall windows
  const views = () => tall()
    ? { hero: { x: 0, y: -0.17, zoom: 1 }, open: { x: 0, y: -0.14, zoom: 0.74 } }
    : { hero: { x: 0.28, y: -0.16, zoom: 0.76 }, open: { x: 0.12, y: 0.04, zoom: 0.82 } }
  const pose = () => ({ open: 0, fan: 0, spread: 0, pull: 0, turn: 0.52, pitch: 0.3, aim: 0, ...views().hero })
  const state = pose()

  let covered = false // true while a picture fills the window, so the object behind it can rest
  const cards = $$('.story li'), title = $('.story h2')
  const m = gsap.matchMedia()
  m.add({ wide: '(min-aspect-ratio: 1/1)', narrow: '(max-aspect-ratio: 1/1)' }, () => {
    const v = views(); Object.assign(state, pose())
    const glass = cards.map((c) => $('.glass', c))
    const t = gsap.timeline({
      defaults: { ease: 'sine.inOut', duration: 1 },
      scrollTrigger: { trigger: story, start: 'top 85%', end: 'bottom bottom', scrub: 0.6 },
      onUpdate: () => { covered = t.time() > 2.65; let moved = false; cards.forEach((c, i) => { const on = t.time() > 1.75 + i * 1.35 && t.time() < 4 + i * 1.35; if (on !== c.matches('.near')) { c.classList.toggle('near', on); moved = true } }); if (moved) document.dispatchEvent(new Event('films')); const at = glass.findLastIndex((g) => +gsap.getProperty(g, 'opacity') > 0.5); cards.forEach((c, i) => c.classList.toggle('on', i === at)) },
    })
    t.to(state, { open: 1, fan: 0.55, turn: 0.36, pitch: 0.2, ...v.open, duration: 1.4 }, 0)
      .fromTo(title, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.5 }, 0.45)
      .to(state, { turn: 0.05, zoom: v.open.zoom * 1.12 }, 1.4)
    cards.forEach((c, i) => {
      const at = 1.9 + i * 1.35
      t.fromTo($('figure', c), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7 }, at)
        .fromTo($$('img,.film', c), { scale: 1.2 }, { scale: 1, duration: 1.5, ease: 'sine.out' }, at)
        .fromTo(glass[i], { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 0.35 }, at + 0.45)
    })
    t.to({}, { duration: 0.3 })
    // Tabbing to a link in a card brings that card's moment into view
    const reach = cards.map((c, i) => () => { if (!c.matches('.on')) { const s = t.scrollTrigger; scrollTo({ top: s.start + (s.end - s.start) * (2.95 + i * 1.35) / t.duration(), behavior: 'instant' }) } })
    cards.forEach((c, i) => c.addEventListener('focusin', reach[i]))
    return () => cards.forEach((c, i) => c.removeEventListener('focusin', reach[i]))
  })

  // Hero words clear out before the object opens behind them
  gsap.fromTo('.hero .words', { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: () => (tall() ? '3%' : '12%') + ' top', end: () => (tall() ? '30%' : '46%') + ' top', scrub: true, invalidateOnRefresh: true } })
  // The object leaves with its scene, so text never slides across it
  const hold = () => { box.style.translate = `0 ${Math.max(-innerHeight, Math.min(0, story.getBoundingClientRect().bottom - innerHeight))}px` }
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: hold, onRefresh: hold })

  // The opening film hides the object until you scroll
  const show = () => !covered && scrollY > innerHeight * 0.03 && $$('[data-stage]').some((s) => { const r = s.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 })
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
