import { useLayoutEffect, useRef } from 'react'
import FrameDrone from './FrameDrone'

// Home hero (both themes): the photo-real drone, driven by scroll. The hero
// is pinned while you scroll through a tall track: the drone assembles part by
// part, then unfolds into flight (FrameDrone.jsx). Near the end the copy
// fades and the page carries on.
//
// Intro: at the top of the page (p = 0) the copy is shown big and centred.
// The copy is laid out in its final left-column position; each piece gets a
// translate + scale (origin top-left) so it appears centred, and that offset
// eases to zero over p 0 → INTRO_END while the drone fades in on the right.
// Phones and reduced motion skip the intro.
const INTRO_END = 0.15

export default function CadHero() {
  const trackRef = useRef(null)
  const heroRef = useRef(null)
  const contentRef = useRef(null)
  const footRef = useRef(null)
  const eyebrowRef = useRef(null)
  const titleRef = useRef(null)
  const descRef = useRef(null)
  const ctasRef = useRef(null)
  const progressRef = useRef(0)

  // Measured intro offsets: [{ el, dx, dy, s }] or null when disabled
  const introRef = useRef(null)
  const lastEaseRef = useRef(-1)

  useLayoutEffect(() => {
    let frame = 0
    const mqMobile = window.matchMedia('(max-width: 760px)')
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const parts = () => [eyebrowRef.current, titleRef.current, descRef.current, ctasRef.current]

    const measure = () => {
      const hero = heroRef.current
      const content = contentRef.current
      const els = parts()
      if (!hero || !content || els.some((e) => !e)) return
      lastEaseRef.current = -1
      if (mqMobile.matches || mqReduce.matches) {
        introRef.current = null
        els.forEach((e) => (e.style.transform = ''))
        return
      }
      // offset* ignore transforms, so no need to clear them first
      const heroW = hero.clientWidth
      const heroH = hero.clientHeight
      const cx = content.offsetLeft
      const cy = content.offsetTop
      const box = els.map((e) => ({
        el: e,
        x: cx + e.offsetLeft,
        y: cy + e.offsetTop,
        w: e.offsetWidth,
        h: e.offsetHeight,
      }))
      const [eb, ti, de, ct] = box
      const vw = window.innerWidth
      const curPx = parseFloat(getComputedStyle(ti.el).fontSize) || 60
      const targetPx = Math.min(Math.max(vw * 0.09, 56), 150)
      const gap1 = Math.max(ti.y - (eb.y + eb.h), 0) * 1.6
      const gap2 = Math.max(de.y - (ti.y + ti.h), 0) * 1.6
      const gap3 = Math.max(ct.y - (de.y + de.h), 0) * 1.2
      const sD = 1.1
      const sC = 1.06
      const rest = eb.h + gap1 + gap2 + de.h * sD + gap3 + ct.h * sC
      let sT = Math.min(targetPx / curPx, (heroW * 0.9) / ti.w, (heroH * 0.86 - rest) / ti.h)
      sT = Math.max(sT, 1)
      const scales = [1, sT, sD, sC]
      const gaps = [0, gap1, gap2, gap3]
      const total = rest + ti.h * sT
      let top = Math.max((heroH - total) / 2 - heroH * 0.02, 0)
      introRef.current = box.map((b, i) => {
        const s = scales[i]
        top += gaps[i]
        const tx = heroW / 2 - (b.w * s) / 2
        const out = { el: b.el, dx: tx - b.x, dy: top - b.y, s }
        top += b.h * s
        return out
      })
    }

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

      // Intro: big centred copy → left column
      const intro = introRef.current
      if (intro) {
        // ease-out: most of the move happens early, so the copy clears the
        // right side as the drone fades in (p 0 → 0.08)
        const t = Math.min(p / INTRO_END, 1)
        const e = (1 - t) ** 3
        if (Math.abs(e - lastEaseRef.current) > 1e-4) {
          lastEaseRef.current = e
          for (const it of intro) {
            it.el.style.transform =
              e === 0
                ? ''
                : `translate3d(${(it.dx * e).toFixed(2)}px, ${(it.dy * e).toFixed(2)}px, 0) scale(${(1 + (it.s - 1) * e).toFixed(4)})`
          }
        }
      }
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const onResize = () => {
      measure()
      onScroll()
    }
    measure()
    update()
    let alive = true
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => alive && onResize())
    }
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null
    if (ro && heroRef.current) ro.observe(heroRef.current)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    mqReduce.addEventListener?.('change', onResize)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      if (ro) ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      mqReduce.removeEventListener?.('change', onResize)
    }
  }, [])

  return (
    <div className="cad-hero-track" ref={trackRef}>
      <section className="cad-hero" ref={heroRef}>
        <div className="cad-hero-grid" aria-hidden="true" />
        <div className="cad-hero-canvas" aria-hidden="true">
          <FrameDrone progressRef={progressRef} />
        </div>

        <div className="container cad-hero-content" ref={contentRef}>
          <div className="vh-eyebrow" ref={eyebrowRef}>
            <span className="vh-eyebrow-dot" />
            <span>DRONES · SKY ADVERTISING · TRAINING · R&amp;D</span>
          </div>
          <h1 className="cad-hero-title" ref={titleRef}>
            DRONES THAT
            <br />
            WORK FOR YOU.
          </h1>
          <p className="cad-hero-desc" ref={descRef}>
            Sky advertising and swarm shows, drone services on the ground, hands-on training for
            schools, colleges and the forces, and drones we design and build ourselves — from
            Bhubaneswar, Odisha.
          </p>
          <div className="vh-ctas" ref={ctasRef}>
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
