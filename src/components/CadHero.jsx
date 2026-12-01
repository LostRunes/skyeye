import { useEffect, useRef } from 'react'
import FrameDrone from './FrameDrone'

// Home hero (both themes): the photo-real drone, driven by scroll. The hero
// is pinned while you scroll through a tall track: the drone assembles part by
// part, then unfolds into flight (FrameDrone.jsx). Near the end the copy
// fades and the page carries on.
export default function CadHero() {
  const trackRef = useRef(null)
  const contentRef = useRef(null)
  const footRef = useRef(null)
  const progressRef = useRef(0)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = trackRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const total = Math.max(r.height - window.innerHeight, 1)
      const p = Math.min(Math.max(-r.top / total, 0), 1)
      progressRef.current = p
      // Copy stays put until the very end, then fades and rises
      const out = Math.min(Math.max((p - 0.86) / 0.14, 0), 1)
      if (contentRef.current) {
        contentRef.current.style.opacity = String(1 - out)
        contentRef.current.style.transform = `translate3d(0, ${(-out * 60).toFixed(1)}px, 0)`
      }
      if (footRef.current) footRef.current.style.opacity = String(Math.max(1 - p * 4, 0))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="cad-hero-track" ref={trackRef}>
      <section className="cad-hero">
        <div className="cad-hero-grid" aria-hidden="true" />
        <div className="cad-hero-canvas" aria-hidden="true">
          <FrameDrone progressRef={progressRef} />
        </div>

        <div className="container cad-hero-content" ref={contentRef}>
          <div className="vh-eyebrow">
            <span className="vh-eyebrow-dot" />
            <span>DRONES · SKY ADVERTISING · TRAINING · R&amp;D</span>
          </div>
          <h1 className="cad-hero-title">
            DRONES THAT
            <br />
            WORK FOR YOU.
          </h1>
          <p className="cad-hero-desc">
            Sky advertising and swarm shows, drone services on the ground, hands-on training for
            schools, colleges and the forces, and drones we design and build ourselves — from
            Bhubaneswar, Odisha.
          </p>
          <div className="vh-ctas">
            <a className="btn-request" href="#/services">
              Explore our services
              <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
            </a>
            <a className="btn-outline" href="#/contact">[ Talk to us ]</a>
          </div>
        </div>

        <div className="cad-hero-foot" ref={footRef} aria-hidden="true">
          <span>[ LAT 20.2961° N · LON 85.8245° E ]</span>
          <span className="cad-hero-hint">[ SCROLL · FROM PARTS TO FLIGHT ]</span>
        </div>
      </section>
    </div>
  )
}
