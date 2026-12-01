import { useEffect, useRef } from 'react'
import './droneDemo.css'

// Stand-alone demo (?drone-demo): a 3D drone that lives above the whole page.
// In the pinned hero it hovers over "SKY EYE" and, as you scroll, tilts down
// to look at a glowing city map while a route lights up. Then it flies out
// and moves between the empty "slots" each section leaves for it, sizing
// itself to the space. Its camera follows the cursor.

const clamp01 = (v) => Math.min(Math.max(v, 0), 1)
const smooth = (t) => t * t * (3 - 2 * t)

export default function DroneDemo() {
  const layerRef = useRef(null)
  const heroRef = useRef(null)

  useEffect(() => {
    document.title = 'Sky Eye — drone demo'
    let scene = null
    let raf = 0
    let cancelled = false
    import('../three/demoDrone.js').then(({ mountDemoDrone }) => {
      if (cancelled || !layerRef.current) return
      scene = mountDemoDrone(layerRef.current)
      const update = () => {
        raf = requestAnimationFrame(update)
        const vh = window.innerHeight
        const mid = vh / 2
        // Hero progress (the hero is pinned for a while)
        const hero = heroRef.current.getBoundingClientRect()
        const hp = clamp01(-hero.top / Math.max(hero.height - vh, 1))
        const look = smooth(clamp01(hp / 0.5))
        const mapOn = look * (1 - smooth(clamp01((hp - 0.72) / 0.26)))
        // Slots: fly between the two whose centres bracket the screen's centre
        const slots = [...document.querySelectorAll('[data-drone-slot]')].map((el) => {
          const r = el.getBoundingClientRect()
          const fill = Number(el.dataset.droneSlot) || 0.9
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: Math.min(r.width, r.height) * fill }
        })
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
        // Hold position in each slot for a while, travel between them quickly
        const kk = smooth(clamp01((k - 0.3) / 0.4))
        const lerp = (p, q) => p + (q - p) * kk
        // While travelling, keep the drone on screen
        const y = Math.min(Math.max(lerp(a.y, b.y), vh * 0.18), vh * 0.82)
        scene.set({ x: lerp(a.x, b.x), y, size: lerp(a.size, b.size), look, mapOn })
      }
      update()
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      scene?.dispose()
    }
  }, [])

  return (
    <div className="dd">
      <div className="dd-layer" ref={layerRef} aria-hidden="true" />

      <header className="dd-nav">
        <a href="/" className="dd-brand">
          SKY EYE <span>TECHNOLOGY</span>
        </a>
        <span className="dd-tag">Demo · 3D drone</span>
      </header>

      {/* Pinned hero */}
      <section className="dd-hero" ref={heroRef}>
        <div className="dd-hero-stage">
          <h1 className="dd-word" aria-label="Sky Eye">
            SKY&nbsp;EYE
          </h1>
          <div className="dd-hero-slot" data-drone-slot="0.95" />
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
          <div className="dd-slot" data-drone-slot="0.85" />
        </div>
      </section>

      <section className="dd-sec">
        <div className="dd-wrap dd-split dd-split--flip">
          <div className="dd-slot" data-drone-slot="0.85" />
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
            <div className="dd-slot dd-slot--small" data-drone-slot="0.95" />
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
          <div className="dd-slot" data-drone-slot="0.7" />
          <div className="dd-copy">
            <span className="dd-kicker">04 · TRAINING</span>
            <h2>Learn to build it. Then fly it.</h2>
            <p>Hands-on drone and AI courses for schools, colleges, professionals and the forces.</p>
          </div>
        </div>
      </section>

      <section className="dd-sec dd-end">
        <div className="dd-wrap dd-center">
          <div className="dd-slot dd-slot--end" data-drone-slot="0.9" />
          <h2>Let’s fly something.</h2>
          <a className="dd-btn" href="/#/contact">
            Talk to Sky Eye →
          </a>
        </div>
      </section>
    </div>
  )
}
