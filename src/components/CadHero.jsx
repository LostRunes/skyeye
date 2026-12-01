import { useEffect, useRef } from 'react'
import FrameDrone from './FrameDrone'

// Home hero (both themes): the photo-real drone assembling part by part, then
// hovering beside the headline (FrameDrone.jsx).
export default function CadHero() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const contentRef = useRef(null)
  const footRef = useRef(null)

  // Scroll: the copy fades and rises; the drone lifts out of frame
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = sectionRef.current
      if (!el) return
      const s = Math.min(Math.max(-el.getBoundingClientRect().top / (el.offsetHeight || 1), 0), 1)
      if (contentRef.current) {
        contentRef.current.style.opacity = String(Math.max(1 - s * 1.5, 0))
        contentRef.current.style.transform = `translate3d(0, ${(-s * 80).toFixed(1)}px, 0)`
      }
      if (footRef.current) footRef.current.style.opacity = String(Math.max(1 - s * 3, 0))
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
    <section className="cad-hero" ref={sectionRef}>
      <div className="cad-hero-grid" aria-hidden="true" />
      <div className="cad-hero-canvas" ref={canvasRef} aria-hidden="true">
        <FrameDrone />
      </div>

      <div className="container cad-hero-content" ref={contentRef}>
        <div className="vh-eyebrow">
          <span className="vh-eyebrow-dot" />
          <span>NOW BOOKING · SKY ADVERTISING FOR YOUR EVENT</span>
        </div>
        <h1 className="cad-hero-title">
          YOUR BRAND,
          <br />
          LIVE IN THE SKY.
        </h1>
        <p className="cad-hero-desc">
          Sky advertising with drone-flown LED and banner displays, swarm drone shows, drone services
          and training — from Bhubaneswar, Odisha.
        </p>
        <div className="vh-ctas">
          <a className="btn-request" href="#/contact" data-service="Skyvertising">
            Book sky advertising
            <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
          </a>
          <a className="btn-outline" href="#/?to=home-skyad">[ See it in the sky ]</a>
        </div>
      </div>

      <div className="cad-hero-foot" ref={footRef} aria-hidden="true">
        <span>[ LAT 20.2961° N · LON 85.8245° E ]</span>
        <span className="cad-hero-hint">[ FROM PARTS TO FLIGHT ]</span>
      </div>
    </section>
  )
}
