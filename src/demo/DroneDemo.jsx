import { useEffect, useRef } from 'react'
import { CDN } from '../cdn'
import { useImageSequence } from '../hooks/useImageSequence'
import './droneDemo.css'

// Stand-alone demo (?drone-demo), built from the real drone footage so it
// looks exactly like the video:
// - Hero: "SKY EYE" with the drone over it. Scrolling scrubs the clip: the
//   drone hovers, then the city map and route light up beneath it.
// - Then the drone (a still from the same footage) flies out of the hero and
//   moves into the space each section leaves for it, sized to that space,
//   banking as it travels and turning towards the cursor.
// The page background matches the footage's dark studio backdrop, whose
// feathered edges melt into it.

const FLIGHT = { key: 'flight', folder: `${CDN}/frames`, count: 57 }
const HOVER = `${CDN}/frames/frame_0001.webp`
const clamp01 = (v) => Math.min(Math.max(v, 0), 1)
const smooth = (t) => t * t * (3 - 2 * t)
const damp = (c, t, l, dt) => c + (t - c) * (1 - Math.exp(-l * dt))

export default function DroneDemo() {
  const heroRef = useRef(null)
  const canvasRef = useRef(null)
  const slotRef = useRef(null)
  const spriteRef = useRef(null)
  const { images } = useImageSequence([FLIGHT], true)

  useEffect(() => {
    document.title = 'Sky Eye — drone demo'
  }, [])

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const cur = { x: innerWidth / 2, y: innerHeight / 2, w: 600, vx: 0 }
    const pointer = { x: innerWidth / 2, y: innerHeight / 2 }
    const onMove = (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    const nearest = (arr, i) => {
      for (let d = 0; d < arr.length; d++) {
        if (arr[i - d]) return arr[i - d]
        if (arr[i + d]) return arr[i + d]
      }
      return null
    }

    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const vw = innerWidth
      const vh = innerHeight
      const hero = heroRef.current.getBoundingClientRect()
      const hp = clamp01(-hero.top / Math.max(hero.height - vh, 1))

      // 1. Hero: scrub the footage into the hero slot
      const canvas = canvasRef.current
      const slot = slotRef.current.getBoundingClientRect()
      const handoff = smooth(clamp01((hp - 0.82) / 0.16)) // footage → flying drone
      if (canvas) {
        const dpr = Math.min(devicePixelRatio || 1, 2)
        const W = Math.round(vw * dpr)
        const H = Math.round(vh * dpr)
        if (canvas.width !== W || canvas.height !== H) {
          canvas.width = W
          canvas.height = H
        }
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, W, H)
        const img = nearest(images.flight, Math.round(clamp01(hp / 0.78) * (FLIGHT.count - 1)))
        if (img && handoff < 1) {
          const s = Math.min(slot.width / img.naturalWidth, slot.height / img.naturalHeight) * dpr
          const dw = img.naturalWidth * s
          const dh = img.naturalHeight * s
          ctx.globalAlpha = 1 - handoff
          ctx.drawImage(img, (slot.left + slot.width / 2) * dpr - dw / 2, (slot.top + slot.height / 2) * dpr - dh / 2, dw, dh)
          ctx.globalAlpha = 1
        }
      }

      // 2. Flying drone: travel between the slots around the screen's centre
      const slots = [...document.querySelectorAll('[data-drone-slot]')].map((el) => {
        const r = el.getBoundingClientRect()
        const fill = Number(el.dataset.droneSlot) || 0.95
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: Math.min(r.width, (r.height * 16) / 9) * fill }
      })
      const mid = vh / 2
      let a = slots[0]
      let b = slots[0]
      let k = 0
      for (let i = 0; i < slots.length - 1; i++) {
        if (slots[i].y <= mid && slots[i + 1].y >= mid) {
          a = slots[i]
          b = slots[i + 1]
          k = (mid - a.y) / Math.max(b.y - a.y, 1)
          break
        }
        if (i === slots.length - 2 && slots[i + 1].y < mid) a = b = slots[i + 1]
      }
      const kk = smooth(clamp01((k - 0.3) / 0.4))
      const lerp = (p, q) => p + (q - p) * kk
      const tx = lerp(a.x, b.x)
      const ty = Math.min(Math.max(lerp(a.y, b.y), vh * 0.2), vh * 0.8)
      const tw = lerp(a.w, b.w)
      const px = cur.x
      cur.x = damp(cur.x, tx, 4.5, dt)
      cur.y = damp(cur.y, ty, 4.5, dt)
      cur.w = damp(cur.w, tw, 4, dt)
      cur.vx = damp(cur.vx, (cur.x - px) / Math.max(dt, 1e-3), 6, dt)

      const sprite = spriteRef.current
      if (sprite) {
        const t = now / 1000
        const h = (cur.w * 9) / 16
        const side = (cur.x - vw / 2) / (vw / 2)
        // turn towards the cursor (and the content), bank into the move
        const ax = Math.max(-1, Math.min(1, (pointer.x - cur.x) / (vw * 0.4)))
        const ay = Math.max(-1, Math.min(1, (pointer.y - cur.y) / (vh * 0.4)))
        const yaw = ax * 22 - side * 10 + Math.sin(t * 0.5) * 4
        const pitch = -ay * 12
        const roll = Math.max(-18, Math.min(18, -cur.vx / 60))
        const bob = Math.sin(t * 1.7) * h * 0.025
        sprite.style.width = `${cur.w}px`
        sprite.style.transform = `translate3d(${cur.x - cur.w / 2}px, ${cur.y - h / 2 + bob}px, 0) perspective(900px) rotateY(${yaw}deg) rotateX(${pitch}deg) rotateZ(${roll}deg)`
        sprite.style.opacity = String(handoff)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [images])

  return (
    <div className="dd">
      <canvas className="dd-footage" ref={canvasRef} aria-hidden="true" />
      <img className="dd-sprite" ref={spriteRef} src={HOVER} alt="" aria-hidden="true" />

      <header className="dd-nav">
        <a href="/" className="dd-brand">
          SKY EYE <span>TECHNOLOGY</span>
        </a>
        <span className="dd-tag">Demo · drone</span>
      </header>

      <section className="dd-hero" ref={heroRef}>
        <div className="dd-hero-stage">
          <h1 className="dd-word" aria-label="Sky Eye">
            SKY&nbsp;EYE
          </h1>
          <div className="dd-hero-slot" ref={slotRef} data-drone-slot="0.55" />
          <p className="dd-hero-sub">Drones that work for you · scroll</p>
        </div>
      </section>

      <section className="dd-sec">
        <div className="dd-wrap dd-split">
          <div className="dd-copy">
            <span className="dd-kicker">01 · SKY ADVERTISING</span>
            <h2>Your brand, live in the sky.</h2>
            <p>LED and banner displays flown by our drones above events, launches and campaigns — planned, permitted and flown by our own crew.</p>
          </div>
          <div className="dd-slot" data-drone-slot="1" />
        </div>
      </section>

      <section className="dd-sec">
        <div className="dd-wrap dd-split dd-split--flip">
          <div className="dd-slot" data-drone-slot="1" />
          <div className="dd-copy">
            <span className="dd-kicker">02 · SWARM DRONES</span>
            <h2>One show. Hundreds of drones.</h2>
            <p>Lit drones flown in formation to draw logos, shapes and stories across the night sky.</p>
          </div>
        </div>
      </section>

      <section className="dd-sec">
        <div className="dd-wrap">
          <div className="dd-head">
            <div className="dd-copy">
              <span className="dd-kicker">03 · DRONE AS A SERVICE</span>
              <h2>All the drone. None of the hassle.</h2>
            </div>
            <div className="dd-slot dd-slot--small" data-drone-slot="1" />
          </div>
          <div className="dd-cards">
            {['Crop spraying', 'Mapping & survey', 'Inspection', 'Aerial filming'].map((c) => (
              <div key={c} className="dd-card">
                <strong>{c}</strong>
                <span>Flown by our crew, delivered as finished work.</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dd-sec">
        <div className="dd-wrap dd-split dd-split--flip">
          <div className="dd-slot" data-drone-slot="0.8" />
          <div className="dd-copy">
            <span className="dd-kicker">04 · TRAINING</span>
            <h2>Learn to build it. Then fly it.</h2>
            <p>Hands-on drone and AI courses for schools, colleges, professionals and the forces.</p>
          </div>
        </div>
      </section>

      <section className="dd-sec dd-end">
        <div className="dd-wrap dd-center">
          <div className="dd-slot dd-slot--end" data-drone-slot="1" />
          <h2>Let’s fly something.</h2>
          <a className="dd-btn" href="/#/contact">
            Talk to Sky Eye →
          </a>
        </div>
      </section>
    </div>
  )
}
