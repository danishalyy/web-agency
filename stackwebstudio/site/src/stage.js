// The signature object: the logo's three bars as glass, machined aluminium and ceramic.
// To use a modelled file instead, put a GLB in public/models/ and set MODEL to its address.
// The file needs three top-level nodes named layer-1 (bottom), layer-2 and layer-3 (top),
// each centred on its own origin and about 5.4 x 0.72 x 2.5 units.
import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, InstancedMesh, Matrix4, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RepeatWrapping,
  Scene, SRGBColorSpace, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const MODEL = ''
const W = 5.4, H = 0.72, D = 2.5, STEP = 1, GAP = 0.3

// Soft boxes for the reflections, laid out like a product studio
function studioLight(renderer) {
  const room = new Scene()
  room.background = new Color('#30393c')
  const panel = (x, y, z, w, h, power, tint = '#ffffff') => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(power), side: 2 }))
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m)
  }
  panel(-4, 9, 2, 9, 4, 9)
  panel(-11, 3, 4, 2, 9, 7, '#fff4e6')
  panel(10, 5, -2, 3, 8, 6, '#e8f0ff')
  panel(0, 5, -11, 16, 2, 5)
  panel(3, 2, 12, 9, 5, 1.6)
  panel(0, -8, 0, 20, 20, 0.25)
  const pmrem = new PMREMGenerator(renderer)
  const map = pmrem.fromScene(room, 0.025).texture
  pmrem.dispose()
  return map
}

function painted(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size
  draw(c.getContext('2d'), size)
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace
  return t
}
// Graphite sweep with a soft pool of light behind the object
const sweep = () => painted(512, (g, s) => {
  g.fillStyle = '#141b1e'; g.fillRect(0, 0, s, s)
  const glow = g.createRadialGradient(s * 0.62, s * 0.42, 0, s * 0.62, s * 0.42, s * 0.62)
  glow.addColorStop(0, '#3a474b'); glow.addColorStop(0.45, '#252f33'); glow.addColorStop(1, 'rgba(20,27,30,0)')
  g.fillStyle = glow; g.fillRect(0, 0, s, s)
})
const contact = () => painted(256, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  r.addColorStop(0, 'rgba(6,9,10,.95)'); r.addColorStop(0.45, 'rgba(6,9,10,.62)'); r.addColorStop(0.75, 'rgba(6,9,10,.16)'); r.addColorStop(1, 'rgba(6,9,10,0)')
  g.fillStyle = r; g.fillRect(0, 0, s, s)
})
// Fine horizontal grain for the brushed metal
const brushed = () => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256
  const g = c.getContext('2d')
  for (let y = 0; y < 256; y++) { const v = 120 + Math.random() * 110 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, 256, 1) }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; return t
}

function ceramicLayer() {
  const g = new Group()
  g.add(new Mesh(new RoundedBoxGeometry(W, H, D, 5, 0.05), new MeshPhysicalMaterial({ color: '#dfe1dc', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.25 })))
  return g
}
function metalLayer(light) {
  const g = new Group(), n = light ? 34 : 48, pitch = W / n
  const metal = new MeshPhysicalMaterial({ color: '#c3cacc', metalness: 1, roughness: 0.42, roughnessMap: brushed() })
  const fins = new InstancedMesh(new RoundedBoxGeometry(pitch * 0.54, H, D, 2, 0.012), metal, n)
  const m = new Matrix4()
  for (let i = 0; i < n; i++) fins.setMatrixAt(i, m.makeTranslation(-W / 2 + pitch * (i + 0.5), 0, 0))
  g.add(fins)
  for (const s of [-1, 1]) { const rail = new Mesh(new BoxGeometry(W - 0.1, H * 0.34, D * 0.1), metal); rail.position.z = s * D * 0.27; g.add(rail) }
  return g
}
function glassLayer() {
  const g = new Group()
  const glass = new Mesh(new RoundedBoxGeometry(W, H, D, 5, 0.055), new MeshPhysicalMaterial({
    color: '#f3f7f8', roughness: 0.035, transmission: 1, thickness: 0.9, ior: 1.47, attenuationColor: new Color('#a9c0cf'), attenuationDistance: 5, envMapIntensity: 1.25, specularIntensity: 1,
  }))
  const film = new Mesh(new BoxGeometry(W * 0.94, 0.02, D * 0.88), new MeshPhysicalMaterial({ color: '#0d37d6', roughness: 0.62, specularIntensity: 0.25 }))
  film.position.y = -H * 0.24
  glass.userData.clear = true
  g.add(film, glass)
  return g
}

export async function createStage(canvas, { light = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.92
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.transmissionResolutionScale = light ? 0.5 : 0.85

  const scene = new Scene()
  scene.background = sweep()
  scene.environment = studioLight(renderer)
  const camera = new PerspectiveCamera(26, 1, 0.1, 80)

  const key = new DirectionalLight('#fff8ef', 2.1)
  key.position.set(-5, 9, 4); key.castShadow = true; key.shadow.radius = 7
  key.shadow.mapSize.set(light ? 512 : 1024, light ? 512 : 1024)
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03
  scene.add(key)

  const object = new Group(); scene.add(object)
  let layers = [ceramicLayer(), metalLayer(light), glassLayer()]
  if (MODEL) {
    try {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
      const file = await new GLTFLoader().loadAsync(MODEL)
      const found = [1, 2, 3].map((i) => file.scene.getObjectByName('layer-' + i))
      if (found.every(Boolean)) layers = found
    } catch { /* Keep the built object */ }
  }
  layers.forEach((l) => { l.traverse((o) => { if (o.isMesh) { o.castShadow = !o.userData.clear; o.receiveShadow = !o.userData.clear } }); object.add(l) })
  const ground = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: contact(), transparent: true, depthWrite: false, toneMapped: false }))
  ground.rotation.x = -Math.PI / 2; ground.renderOrder = -1; object.add(ground)

  // Everything the scroll timelines move. x and y shift the picture as a share of the window.
  let state = { open: 0, fan: 0, spread: 0, pull: 0, turn: 0.52, pitch: 0.3, aim: 0, zoom: 1, x: 0.17, y: 0.02 }
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  let width = 1, height = 1, ratio = Math.min(devicePixelRatio || 1, light ? 1.5 : 2), frame = 0, running = false, slow = 0, previous = 0

  function resize() {
    width = canvas.clientWidth || innerWidth; height = canvas.clientHeight || innerHeight
    renderer.setPixelRatio(ratio); renderer.setSize(width, height, false)
  }
  function draw(now = 0) {
    const s = state, sway = Math.sin(now / 3800)
    pointer.x += (pointer.tx - pointer.x) * 0.06; pointer.y += (pointer.ty - pointer.y) * 0.06
    layers.forEach((l, i) => {
      const k = i - 1
      l.position.set(k * STEP + k * s.spread * 2.1, H / 2 + i * (H + GAP + s.open * 1.25), (i === 2 ? 1 : 0) * s.pull * 2.4)
      l.rotation.set(0, k * s.fan * 0.34, 0)
      l.position.y += s.open * 0.05 * Math.sin(now / 1500 + i * 1.7)
    })
    const bottom = layers[0]
    ground.position.set(bottom.position.x, 0.004, 0); ground.rotation.z = bottom.rotation.y; ground.scale.set(W * 1.42, D * 1.75, 1)
    object.rotation.y = s.turn + pointer.x * 0.13 + sway * 0.03
    const total = 3 * H + 2 * (GAP + s.open * 1.25), look = total / 2 + s.aim * (H + GAP + s.open * 1.25)
    const aspect = width / height, fit = aspect < 1 ? 1.02 / Math.max(0.46, aspect) * 0.92 : Math.max(1, 1.5 / aspect)
    const far = 17.5 * fit / s.zoom, pitch = s.pitch - pointer.y * 0.05
    camera.position.set(0, look + Math.sin(pitch) * far, Math.cos(pitch) * far); camera.lookAt(0, look, 0)
    camera.aspect = aspect; camera.setViewOffset(width, height, -s.x * width, -s.y * height, width, height)
    renderer.render(scene, camera)
  }
  function loop(now) {
    if (!running) return
    frame = requestAnimationFrame(loop)
    // Lower the resolution if this device can't hold the frame rate
    const gap = now - previous; previous = now
    if (gap > 24 && gap < 250) slow++; else if (slow) slow -= 0.5
    if (slow > 30 && ratio > 1) { ratio = Math.max(1, ratio - 0.25); slow = 0; resize() }
    draw(now)
  }
  resize()
  addEventListener('resize', resize)
  return {
    state, draw,
    follow(shared) { state = shared },
    point(x, y) { pointer.tx = x; pointer.ty = y },
    start() { if (!running) { running = true; previous = performance.now(); frame = requestAnimationFrame(loop) } },
    stop() { running = false; cancelAnimationFrame(frame) },
  }
}
