import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Demo page (?drone-demo): a foldable camera drone, built in code, that lives
// in a fixed full-screen layer above the page. Each frame the page tells it
// where to be on screen (x, y, size in px) and how far through the hero we
// are; the drone flies there, banks into the move and looks around. In the
// hero it tilts down to look at a glowing city map whose route lights up.

const damp = (c, t, l, dt) => c + (t - c) * (1 - Math.exp(-l * dt))
const clamp01 = (v) => Math.min(Math.max(v, 0), 1)
const smooth = (t) => t * t * (3 - 2 * t)
const SPAN = 2.5 // drone width incl. props, world units

/* ---------------- materials ---------------- */
function materials() {
  return {
    shell: new THREE.MeshPhysicalMaterial({ color: 0x3e4146, roughness: 0.55, metalness: 0.18, clearcoat: 0.3, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: 0x9aa0a8 }),
    shellTop: new THREE.MeshPhysicalMaterial({ color: 0x4a4d52, roughness: 0.45, metalness: 0.2, clearcoat: 0.45, clearcoatRoughness: 0.25 }),
    arm: new THREE.MeshPhysicalMaterial({ color: 0x2a2c30, roughness: 0.5, metalness: 0.25, clearcoat: 0.3 }),
    dark: new THREE.MeshPhysicalMaterial({ color: 0x1a1c1f, roughness: 0.5, metalness: 0.4, clearcoat: 0.35 }),
    gloss: new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.08, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 }),
    metal: new THREE.MeshPhysicalMaterial({ color: 0xb9bdc4, roughness: 0.22, metalness: 1 }),
    prop: new THREE.MeshPhysicalMaterial({ color: 0x2a2c30, roughness: 0.4, metalness: 0.2, clearcoat: 0.6 }),
    ledGreen: new THREE.MeshBasicMaterial({ color: 0x5dff9a }),
    ledWhite: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  }
}

function blurTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(128, 128, 10, 128, 128, 128)
  grd.addColorStop(0, 'rgba(60,62,66,0.0)')
  grd.addColorStop(0.25, 'rgba(70,72,78,0.55)')
  grd.addColorStop(0.85, 'rgba(110,114,120,0.5)')
  grd.addColorStop(0.95, 'rgba(160,164,170,0.35)')
  grd.addColorStop(1, 'rgba(160,164,170,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function glowTexture(color = '120,180,255') {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, `rgba(${color},1)`)
  grd.addColorStop(0.25, `rgba(${color},0.75)`)
  grd.addColorStop(1, `rgba(${color},0)`)
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// A rounded bar from a to b
function bar(a, b, w, h, mat, r = 0.03) {
  const len = a.distanceTo(b)
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, len, 3, r), mat)
  m.position.copy(a).add(b).multiplyScalar(0.5)
  m.lookAt(b)
  return m
}

/* ---------------- the drone ---------------- */
function buildDrone() {
  const M = materials()
  const drone = new THREE.Group() // +z = nose (towards the viewer by default)

  // Body: a rounded box tapered towards the nose and domed on top
  const bodyGeo = new RoundedBoxGeometry(0.62, 0.27, 1.08, 6, 0.11)
  const pos = bodyGeo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const t = (z + 0.54) / 1.08 // 0 rear, 1 nose
    pos.setX(i, x * (1 - 0.28 * t * t))
    pos.setY(i, y * (1 - 0.18 * t) + (y > 0 ? 0.025 * Math.cos(x * 4) : 0))
  }
  bodyGeo.computeVertexNormals()
  const body = new THREE.Mesh(bodyGeo, M.shell)
  drone.add(body)
  const lid = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.05, 0.7, 4, 0.024), M.shellTop)
  lid.position.set(0, 0.135, -0.06)
  drone.add(lid)
  // Front obstacle sensors and a small top status light
  for (const sx of [-1, 1]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 16), M.gloss)
    s.scale.set(1, 0.8, 0.55)
    s.position.set(sx * 0.11, 0.03, 0.53)
    drone.add(s)
  }
  // Rear battery seam
  const seam = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.015, 0.02, 2, 0.006), M.dark)
  seam.position.set(0, 0.02, -0.5)
  drone.add(seam)

  // Arms: front pair high and swept forward, rear pair low and swept back
  const ARMS = [
    { from: [0.27, 0.07, 0.28], to: [1.0, 0.07, 0.62], front: true, dir: 1 },
    { from: [-0.27, 0.07, 0.28], to: [-1.0, 0.07, 0.62], front: true, dir: -1 },
    { from: [0.25, -0.05, -0.3], to: [0.98, -0.03, -0.66], front: false, dir: -1 },
    { from: [-0.25, -0.05, -0.3], to: [-0.98, -0.03, -0.66], front: false, dir: 1 },
  ]
  const props = []
  const blurTex = blurTexture()
  for (const a of ARMS) {
    const from = new THREE.Vector3(...a.from)
    const to = new THREE.Vector3(...a.to)
    drone.add(bar(from, to, 0.11, 0.065, M.arm))
    // Motor
    const motor = new THREE.Group()
    motor.position.copy(to)
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.11, 32), M.dark)
    motor.add(can)
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.035, 32), M.metal)
    bell.position.y = 0.07
    motor.add(bell)
    drone.add(motor)
    // Leg (folding arm foot) with an LED at the bottom
    const legH = a.front ? 0.3 : 0.22
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.05, legH, 0.09, 3, 0.02), M.arm)
    leg.position.set(to.x * 0.96, to.y - 0.05 - legH / 2, to.z - (a.front ? 0.02 : 0))
    leg.rotation.x = a.front ? -0.08 : 0.1
    drone.add(leg)
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.02), a.front ? M.ledGreen : M.ledWhite)
    led.position.set(leg.position.x, leg.position.y - legH / 2 + 0.03, leg.position.z + 0.045)
    drone.add(led)
    // Propeller: two slim blades plus a motion-blur disc
    const prop = new THREE.Group()
    prop.position.set(to.x, to.y + 0.1, to.z)
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16), M.metal)
    prop.add(hub)
    for (const s of [0, Math.PI]) {
      const blade = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.008, 0.055, 2, 0.004), M.prop)
      blade.position.x = Math.cos(s) * 0.16
      blade.rotation.y = s
      blade.rotation.x = 0.12 * (s ? -1 : 1)
      prop.add(blade)
    }
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(0.36, 48),
      new THREE.MeshBasicMaterial({ map: blurTex, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide })
    )
    disc.rotation.x = -Math.PI / 2
    disc.position.y = 0.006
    prop.add(disc)
    drone.add(prop)
    props.push({ group: prop, dir: a.dir })
  }

  // Gimbal + camera under the nose
  const yoke = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.08, 0.1, 3, 0.03), M.dark)
  yoke.position.set(0, -0.16, 0.42)
  drone.add(yoke)
  const gimbal = new THREE.Group() // pitch pivot
  gimbal.position.set(0, -0.2, 0.47)
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.15, 0.16, 4, 0.05), M.shell)
  gimbal.add(head)
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.05, 32), M.dark)
  barrel.rotation.x = Math.PI / 2
  barrel.position.z = 0.09
  gimbal.add(barrel)
  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(0.046, 32),
    new THREE.MeshPhysicalMaterial({ color: 0x0b1020, roughness: 0.02, metalness: 0.5, clearcoat: 1, iridescence: 0.6, iridescenceIOR: 1.6 })
  )
  glass.position.z = 0.116
  gimbal.add(glass)
  drone.add(gimbal)

  return { drone, props, gimbal }
}

/* ---------------- the city map + route ---------------- */
function buildMap() {
  const group = new THREE.Group()
  const S = 2048
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  let seed = 11
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  // Streets: a loose grid of wobbly lines plus a few long avenues
  const road = (pts, w, a) => {
    g.strokeStyle = `rgba(205,215,232,${a})`
    g.lineWidth = w
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.beginPath()
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.stroke()
  }
  for (let k = 0; k < 26; k++) {
    const y0 = rnd() * S
    const pts = []
    for (let x = -50; x <= S + 50; x += 120) pts.push([x, y0 + Math.sin(x / 300 + k) * 40 + (rnd() - 0.5) * 30])
    road(pts, k % 6 === 0 ? 7 : 3, k % 6 === 0 ? 0.7 : 0.45)
  }
  for (let k = 0; k < 26; k++) {
    const x0 = rnd() * S
    const pts = []
    for (let y = -50; y <= S + 50; y += 120) pts.push([x0 + Math.cos(y / 260 + k) * 50 + (rnd() - 0.5) * 30, y])
    road(pts, k % 5 === 0 ? 7 : 3, k % 5 === 0 ? 0.7 : 0.45)
  }
  // short side streets
  for (let k = 0; k < 160; k++) {
    const x = rnd() * S
    const y = rnd() * S
    const ang = rnd() < 0.5 ? 0 : Math.PI / 2
    const l = 60 + rnd() * 140
    road([[x, y], [x + Math.cos(ang) * l, y + Math.sin(ang) * l]], 2, 0.3)
  }
  // A river
  road(
    Array.from({ length: 30 }, (_, i) => [S * 0.5 + Math.sin(i * 0.5) * 160 + (i - 15) * 18, (i / 29) * S]),
    10,
    0.55
  )
  // Fade the edges out
  g.globalCompositeOperation = 'destination-in'
  const fade = g.createRadialGradient(S / 2, S / 2, S * 0.12, S / 2, S / 2, S * 0.5)
  fade.addColorStop(0, 'rgba(0,0,0,1)')
  fade.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = fade
  g.fillRect(0, 0, S, S)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const SIZE = 7
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(SIZE, SIZE),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })
  )
  plane.rotation.x = -Math.PI / 2
  group.add(plane)

  // The route: a glowing cyan line that draws itself in, with moving lights
  const routePts = []
  const way = [
    [-2.2, 1.6], [-1.4, 1.2], [-0.9, 0.5], [-0.2, 0.35], [0.4, -0.1], [1.0, -0.2], [1.5, -0.8], [2.2, -1.2],
  ]
  const curve = new THREE.CatmullRomCurve3(way.map(([x, z]) => new THREE.Vector3(x, 0.01, z)))
  for (let i = 0; i <= 240; i++) routePts.push(curve.getPoint(i / 240))
  const routeGeo = new THREE.BufferGeometry().setFromPoints(routePts)
  const route = new THREE.Line(routeGeo, new THREE.LineBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0, linewidth: 2 }))
  group.add(route)
  const glow = glowTexture()
  const lights = [0, 0.5].map((off) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0x3d8bff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))
    s.scale.set(0.45, 0.45, 1)
    group.add(s)
    return { s, off }
  })
  return { group, plane, route, routeCount: routePts.length, curve, lights }
}

/* ---------------- mount ---------------- */
export function mountDemoDrone(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.0
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.55
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(2, 5, 6)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x9cc4ff, 2.2)
  rim.position.set(-6, 3, -4)
  scene.add(rim)
  const warm = new THREE.DirectionalLight(0xffb07a, 0.9)
  warm.position.set(6, 1, -3)
  scene.add(warm)
  scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x1a1c22, 0.5))

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200)
  camera.position.set(0, 0, 30)
  camera.lookAt(0, 0, 0)

  const rig = new THREE.Group() // placed in screen space each frame
  scene.add(rig)
  const tilt = new THREE.Group() // bank / pitch / yaw
  rig.add(tilt)
  const { drone, props, gimbal } = buildDrone()
  drone.position.y = 0.15
  tilt.add(drone)
  const map = buildMap()
  map.group.position.set(0, -1.35, -0.6)
  map.group.rotation.x = 0.32 // tip the map towards the viewer
  rig.add(map.group)

  // Shared state the page writes into
  const target = { x: window.innerWidth / 2, y: window.innerHeight / 2, size: 300, look: 0, mapOn: 0 }
  const cur = { x: target.x, y: target.y, size: target.size, vx: 0, vy: 0 }
  const pointer = { x: 0, y: 0, px: window.innerWidth / 2, py: window.innerHeight / 2, ax: 0, ay: 0 }
  const onMove = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    pointer.px = e.clientX
    pointer.py = e.clientY
  }
  window.addEventListener('pointermove', onMove, { passive: true })

  let W = 1
  let H = 1
  const resize = () => {
    W = window.innerWidth
    H = window.innerHeight
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)

  const clock = new THREE.Clock()
  let raf = 0
  let routeT = 0
  const tick = () => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime

    // Follow the target (screen px), remembering velocity for the bank
    const px = cur.x
    const py = cur.y
    cur.x = damp(cur.x, target.x, 4.5, dt)
    cur.y = damp(cur.y, target.y, 4.5, dt)
    cur.size = damp(cur.size, target.size, 4, dt)
    cur.vx = damp(cur.vx, (cur.x - px) / Math.max(dt, 1e-3), 6, dt)
    cur.vy = damp(cur.vy, (cur.y - py) / Math.max(dt, 1e-3), 6, dt)

    // Screen px → world at z = 0
    const worldH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)
    const wpp = worldH / H
    rig.position.set((cur.x - W / 2) * wpp, -(cur.y - H / 2) * wpp + Math.sin(t * 1.6) * 0.04 * (cur.size * wpp), 0)
    rig.scale.setScalar((cur.size * wpp) / SPAN)

    // Where the cursor is, relative to the drone (−1 … 1 each way), eased
    pointer.ax = damp(pointer.ax, THREE.MathUtils.clamp((pointer.px - cur.x) / (W * 0.35), -1, 1), 5, dt)
    pointer.ay = damp(pointer.ay, THREE.MathUtils.clamp((pointer.py - cur.y) / (H * 0.35), -1, 1), 5, dt)

    // Attitude: look down in the hero; elsewhere face the content and glance around
    const look = target.look
    const side = (cur.x - W / 2) / (W / 2) // -1 left … 1 right
    const browse = 1 - look
    const yaw = browse * (-side * 0.35 + Math.sin(t * 0.45) * 0.12) + pointer.ax * 0.45
    const pitch = 0.12 + look * 0.6 + pointer.y * 0.06 + clamp01(cur.vy / 900) * 0.25 - clamp01(-cur.vy / 900) * 0.15
    const roll = -THREE.MathUtils.clamp(cur.vx / 1400, -0.45, 0.45)
    tilt.rotation.set(pitch, yaw, roll, 'YXZ')
    // The gimbal camera aims at the cursor
    gimbal.rotation.set(THREE.MathUtils.clamp(look * 0.9 + pointer.ay * 0.7, -0.4, 1.3), pointer.ax * 0.75, 0, 'YXZ')

    for (const p of props) p.group.rotation.y += dt * 55 * p.dir

    // Map + route, hero only
    const m = target.mapOn
    map.group.visible = m > 0.01
    if (map.group.visible) {
      map.plane.material.opacity = m * 0.9
      routeT = Math.min(routeT + dt * 0.35 * (look > 0.3 ? 1 : -1), 1)
      routeT = Math.max(routeT, 0)
      map.route.geometry.setDrawRange(0, Math.floor(map.routeCount * smooth(routeT)))
      map.route.material.opacity = m
      for (const l of map.lights) {
        const u = (t * 0.12 + l.off) % 1
        if (u <= smooth(routeT)) {
          l.s.position.copy(map.curve.getPoint(u))
          l.s.position.y = 0.03
          l.s.material.opacity = m * (0.75 + 0.25 * Math.sin(t * 6 + l.off * 10))
        } else l.s.material.opacity = 0
      }
    }

    renderer.render(scene, camera)
  }
  tick()

  return {
    set(next) {
      Object.assign(target, next)
    },
    dispose() {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', resize)
      renderer.dispose()
      pmrem.dispose()
      renderer.domElement.remove()
    },
  }
}
