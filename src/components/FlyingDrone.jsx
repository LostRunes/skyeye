import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTheme } from '../hooks/useTheme'
import { importScene, resilient } from '../three/resilient'

// The home page's drone, after drone.riotters.com: one aircraft in a fixed
// layer over the page that flies down with you. It enters as you leave the
// hero, climbs out of frame while the About section assembles its own drone,
// then descends to hover over the mountain.
// Positions are waypoints tied to page sections; the scene eases between them
// and banks/pitches from its own velocity, so it reads as flight.

const smooth = (t) => t * t * (3 - 2 * t)
const lerp = (a, b, t) => a + (b - a) * t

// Each waypoint: an anchor (element id or selector), where in the page it
// applies, and the pose there. x/y are viewport units (-1..1).
function waypoints(wide) {
  const W = (desk, phone) => (wide ? desk : phone)
  return [
    { at: () => 0, pose: { x: W(0.6, 0.3), y: 1.6, scale: 0.7, yaw: -0.7 } },
    { el: '#overview', at: 'center', pose: { x: W(0.72, 0.4), y: W(0.62, 0.7), scale: W(0.55, 0.5), yaw: -0.5 } },
    { el: '#home-about', at: 'pin-start', pose: { x: W(0.9, 0.5), y: 1.7, scale: 0.6, yaw: 0.4 } },
    // The build section's drone dives out of the bottom of the frame as it
    // ends; this one takes over from below (a cut while both are off-screen).
    // The service stops (serviceStops) follow.
    { el: '#home-about', at: 'pin-end', snap: true, pose: { x: W(0.1, 0.2), y: -1.6, scale: W(0.42, 0.36), yaw: 0 } },
    { el: '.terrain3d', at: 'top', pose: { x: W(-0.2, 0), y: 1.55, scale: 0.55, yaw: -0.3 } },
    { el: '.terrain3d-stage', at: 'center', pose: { x: W(0.6, 0.25), y: W(-0.3, -0.42), scale: W(0.5, 0.38), yaw: -0.2 } },
    { el: '#home-contact', at: 'top-center', pose: { x: W(0.25, 0.2), y: -1.7, scale: 0.5, yaw: 0.3 } },
  ]
}

// Scroll position at which a waypoint applies
function keyFor(w) {
  if (w.at instanceof Function) return w.at()
  const el = document.querySelector(w.el)
  if (!el) return null
  const top = el.getBoundingClientRect().top + window.scrollY
  const h = el.offsetHeight
  const vh = window.innerHeight
  switch (w.at) {
    case 'center':
      return top + h / 2 - vh / 2
    case 'top':
      return top - vh
    case 'top-center':
      return top - vh / 2
    case 'pin-start':
      return top
    case 'pin-mid':
      return top + (h - vh) / 2
    case 'pin-end':
      return top + h - vh
    default:
      return top
  }
}

// The service tour: after the build, the drone visits each service block on
// the home page and shines a light on its photo. Each block gets a hover spot
// in the space above it: beside the first, up and to the left of the second,
// up and to the right of the third. Stops are measured from the layout.
const STOP_GAP_Y = 0.3 // drone's height on screen at a stop (fraction of the viewport, from the top)
function serviceStops(wide) {
  const blocks = [...document.querySelectorAll('#home-services .hs-block')]
  const vw = window.innerWidth
  const vh = window.innerHeight
  const toX = (px) => (px / vw) * 2 - 1
  return blocks.slice(0, 3).map((block, i) => {
    const r = block.getBoundingClientRect()
    const top = r.top + window.scrollY
    const pad = parseFloat(getComputedStyle(block).paddingTop) || 0
    const media = block.querySelector('.hs-media').getBoundingClientRect()
    // Scroll position where the gap above the block is centred on STOP_GAP_Y
    const k = top + pad / 2 - vh * STOP_GAP_Y
    let x
    if (!wide) x = 0.28
    else if (i === 0) x = toX(media.right + (r.right - media.right) * 0.12) // beside the photo
    else if (i === 1) x = toX(r.left + r.width * 0.14) // up and to the left
    else x = toX(r.right - r.width * 0.14) // up and to the right
    const hold = vh * 0.16
    const pose = { x, y: 1 - 2 * STOP_GAP_Y, scale: wide ? 0.42 : 0.34, yaw: wide ? [0.25, 0.45, -0.45][i] : 0 }
    return { block, k, hold, pose }
  })
}

export default function FlyingDrone() {
  const { theme } = useTheme()
  const layerRef = useRef(null)
  const sceneRef = useRef(null)
  const beamRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    let keys = []
    let stops = []
    let frame = 0

    const measure = () => {
      const wide = window.innerWidth / window.innerHeight > 1.1
      stops = serviceStops(wide)
      keys = waypoints(wide)
        .map((w) => ({ k: keyFor(w), pose: w.pose, snap: w.snap }))
        .concat(
          stops.flatMap((st, i) => {
            const out = [
              { k: st.k - st.hold, pose: st.pose },
              { k: st.k + st.hold, pose: st.pose },
            ]
            // Between stops, travel high and a little smaller, clear of the copy
            const next = stops[i + 1]
            if (next) {
              out.push({
                k: (st.k + st.hold + next.k - next.hold) / 2,
                pose: { x: (st.pose.x + next.pose.x) / 2, y: 0.72, scale: st.pose.scale * 0.8, yaw: 0 },
              })
            }
            return out
          })
        )
        .filter((w) => w.k !== null)
        .sort((a, b) => a.k - b.k)
    }

    // How lit each service is: full while the drone holds at its stop,
    // fading in and out on either side
    const lightFor = (st, y) => {
      const d = Math.abs(y - st.k) - st.hold * 0.55
      return d <= 0 ? 1 : Math.max(0, 1 - d / (window.innerHeight * 0.14))
    }

    // The beam follows the drone every frame (it keeps easing after the
    // scroll stops); it only touches the DOM while a light is on
    let beamRaf = 0
    let wasLit = true
    const beamTick = () => {
      beamRaf = requestAnimationFrame(beamTick)
      const svg = beamRef.current
      const s = sceneRef.current
      if (!svg || !s || !stops.length) return
      const y = window.scrollY
      let best = null
      let lit = 0
      for (const st of stops) {
        const l = lightFor(st, y)
        if (l > lit) {
          lit = l
          best = st
        }
      }
      if (lit < 0.002 && !wasLit) return
      wasLit = lit >= 0.002
      for (const st of stops) st.block.style.setProperty('--lit', lightFor(st, y).toFixed(3))
      stops[0].block.parentElement.style.setProperty('--any-lit', lit.toFixed(3))
      svg.style.opacity = String(lit)
      if (!wasLit) return
      const a = s.getAnchor()
      const m = best.block.querySelector('.hs-media').getBoundingClientRect()
      // From just under the drone (its gimbal camera) to a pool of light on the photo
      const sx = a.x
      const sy = a.y + a.r * 0.28
      const cx = m.left + m.width / 2
      const cy = m.top + m.height * 0.45
      const rx = m.width * 0.42
      const ry = m.height * 0.38
      const dx = cx - sx
      const dy = cy - sy
      const len = Math.hypot(dx, dy) || 1
      const nx = -dy / len
      const ny = dx / len
      const spread = Math.min(rx, ry) * 0.95
      const near = a.r * 0.06
      const pts = [
        [sx + nx * near, sy + ny * near],
        [cx + nx * spread, cy + ny * spread],
        [cx - nx * spread, cy - ny * spread],
        [sx - nx * near, sy - ny * near],
      ]
      svg.querySelector('polygon').setAttribute('points', pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '))
      const g = svg.querySelector('linearGradient')
      g.setAttribute('x1', sx.toFixed(1))
      g.setAttribute('y1', sy.toFixed(1))
      g.setAttribute('x2', cx.toFixed(1))
      g.setAttribute('y2', cy.toFixed(1))
      const pool = svg.querySelector('ellipse')
      pool.setAttribute('cx', cx.toFixed(1))
      pool.setAttribute('cy', cy.toFixed(1))
      pool.setAttribute('rx', rx.toFixed(1))
      pool.setAttribute('ry', ry.toFixed(1))
    }
    beamRaf = requestAnimationFrame(beamTick)

    const update = () => {
      frame = 0
      const s = sceneRef.current
      if (!s || !keys.length) return
      const y = window.scrollY
      let pose = keys[keys.length - 1].pose
      if (y <= keys[0].k) pose = keys[0].pose
      else {
        for (let i = 0; i < keys.length - 1; i++) {
          const a = keys[i]
          const b = keys[i + 1]
          if (y >= a.k && y <= b.k) {
            // A cut: hold the last pose until the next one applies
            if (b.snap) {
              pose = y >= b.k ? b.pose : a.pose
              break
            }
            const t = smooth((y - a.k) / Math.max(b.k - a.k, 1))
            pose = {}
            for (const p of Object.keys(a.pose)) pose[p] = lerp(a.pose[p], b.pose[p], t)
            break
          }
        }
      }
      s.setPose(pose)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const onResize = () => {
      measure()
      onScroll()
    }

    importScene(() => import('../three/droneScene.js')).then(({ mountDrone }) => {
      if (cancelled || !layerRef.current) return
      sceneRef.current = resilient(mountDrone, layerRef.current, {
        dark: document.documentElement.dataset.theme === 'dark',
        flight: true,
        modelUrl: '/models/quad-assembly.glb',
      })
      measure()
      update()
    })

    // Sections settle (images, lazy 3D) after mount — re-measure a few times
    const ro = new ResizeObserver(onResize)
    ro.observe(document.body)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      cancelAnimationFrame(beamRaf)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.setTheme(theme === 'dark')
  }, [theme])

  // Portalled to <body>: the page wrapper animates with a transform, which
  // would otherwise make this "fixed" layer scroll with the page.
  return createPortal(
    <>
      <svg className="drone-beam" ref={beamRef} aria-hidden="true" style={{ opacity: 0 }}>
        <defs>
          <linearGradient id="drone-beam-grad" gradientUnits="userSpaceOnUse">
            <stop offset="0" className="drone-beam-a" />
            <stop offset="0.55" className="drone-beam-b" />
            <stop offset="1" className="drone-beam-c" />
          </linearGradient>
          <filter id="drone-beam-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <radialGradient id="drone-beam-pool">
            <stop offset="0" className="drone-beam-pool-a" />
            <stop offset="1" className="drone-beam-pool-b" />
          </radialGradient>
        </defs>
        <polygon fill="url(#drone-beam-grad)" filter="url(#drone-beam-soft)" />
        <ellipse fill="url(#drone-beam-pool)" />
      </svg>
      <div className="flying-drone" ref={layerRef} aria-hidden="true" />
    </>,
    document.body
  )
}
