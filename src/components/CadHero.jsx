import { useLayoutEffect, useRef } from 'react'
import FrameDrone from './FrameDrone'

// Home hero (both themes): the photo-real drone, driven by scroll. The hero
// is pinned while you scroll through a tall track: the drone assembles part by
// part, then unfolds into flight (FrameDrone.jsx). Near the end the copy
// fades and the page carries on.
//
// Intro: at the top of the page (p = 0) only the brand shows, big and
// centred: "SKY EYE / TECHNOLOGY". Scrolling slides and shrinks it into the
// headline's spot in the left column, where it cross-fades into the
// informative copy (eyebrow, headline, description, buttons) while the drone
// fades in on the right. The brand is laid out exactly on top of the headline;
// a translate + scale (origin top-left) puts it in the centre at p = 0 and
// eases to zero over p 0 -> INTRO_END. Reduced motion skips the intro.
const INTRO_END = 0.18
const clamp01 = (v) => Math.min(Math.max(v, 0), 1)
const ramp = (t, a, b) => clamp01((t - a) / (b - a))

// One justified line of the brand: each letter is its own box, spread edge to
// edge, and rises in on load one after another (--i sets the delay).
function BrandLine({ text, className, from }) {
  return (
    <span className={`cad-brand-line ${className}`}>
      {[...text].map((ch, i) =>
        ch === ' ' ? null : (
          <span
            key={i}
            className={text[i - 1] === ' ' ? 'cad-brand-ch cad-brand-word' : 'cad-brand-ch'}
            style={{ '--i': from + i }}
          >
            {ch}
          </span>
        ),
      )}
    </span>
  )
}

export default function CadHero() {
  const trackRef = useRef(null)
  const heroRef = useRef(null)
  const contentRef = useRef(null)
  const footRef = useRef(null)
  const brandRef = useRef(null)
  const eyebrowRef = useRef(null)
  const titleRef = useRef(null)
  const descRef = useRef(null)
  const ctasRef = useRef(null)
  const progressRef = useRef(0)

  // Measured brand offset { dx, dy, s } or null when the intro is disabled
  const introRef = useRef(null)
  const lastTRef = useRef(-1)

  useLayoutEffect(() => {
    let frame = 0
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const others = () => [eyebrowRef.current, descRef.current, ctasRef.current]

    const measure = () => {
      const hero = heroRef.current
      const content = contentRef.current
      const brand = brandRef.current
      const title = titleRef.current
      if (!hero || !content || !brand || !title) return
      lastTRef.current = -1
      if (mqReduce.matches) {
        introRef.current = null
        brand.style.display = 'none'
          ;[title, ...others()].forEach((e) => e && ((e.style.opacity = ''), (e.style.transform = '')))
        return
      }
      brand.style.display = ''
      // the brand sits exactly on the headline (offsets ignore transforms)
      const x = title.offsetLeft
      const y = title.offsetTop
      brand.style.left = `${x}px`
      brand.style.top = `${y}px`
      // measure at the headline's size...
      brand.style.fontSize = ''
      const bw = brand.offsetWidth
      const bh = brand.offsetHeight
      const heroW = hero.clientWidth
      const heroH = hero.clientHeight
      const s = Math.max(Math.min((heroW * 0.88) / bw, (heroH * 0.62) / bh, 4), 1)
      // ...then lay it out at the big size and shrink it into the headline.
      // Shrinking a big layout stays sharp; scaling a small one up blurs.
      const px = parseFloat(getComputedStyle(title).fontSize) || 60
      brand.style.fontSize = `${(px * s).toFixed(2)}px`
      // hero centre, in the content box's coordinates
      const cx = heroW / 2 - content.offsetLeft
      const cy = heroH / 2 - content.offsetTop
      introRef.current = { dx: cx - (bw * s) / 2 - x, dy: cy - (bh * s) / 2 - y, s }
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

      // Intro: big centred brand -> left column -> informative copy
      const intro = introRef.current
      if (intro) {
        const t = Math.min(p / INTRO_END, 1)
        if (Math.abs(t - lastTRef.current) > 1e-4) {
          lastTRef.current = t
          const k = (1 - t) ** 3 // ease-out: most of the move happens early
          const brand = brandRef.current
          // laid out big (scale 1 = centred size), shrinks to 1/s on the headline
          const sc = 1 / intro.s + (1 - 1 / intro.s) * k
          brand.style.transform = `translate3d(${(intro.dx * k).toFixed(2)}px, ${(intro.dy * k).toFixed(2)}px, 0) scale(${sc.toFixed(4)})`
          // the brand turns into the headline once it has arrived
          const out = ramp(t, 0.5, 0.68)
          brand.style.opacity = String(1 - out)
          brand.style.visibility = out >= 1 ? 'hidden' : ''
          titleRef.current.style.opacity = String(ramp(t, 0.64, 0.86))
          others().forEach((e, i) => {
            const v = ramp(t, 0.62 + i * 0.07, 0.9 + i * 0.03)
            e.style.opacity = String(v)
            e.style.transform = v >= 1 ? '' : `translate3d(${((1 - v) * 36).toFixed(1)}px, 0, 0)`
          })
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
          <div className="cad-hero-title cad-hero-brand" ref={brandRef} aria-hidden="true">
            <span className="cad-brand-kicker">
              <i /> DRONE SOLUTIONS · BHUBANESWAR, ODISHA
            </span>
            <BrandLine text="SKY EYE" className="cad-brand-l1" from={0} />
            <BrandLine text="TECHNOLOGY" className="cad-brand-l2" from={7} />
            <span className="cad-brand-rule" />
            <span className="cad-brand-caption">
              {['DRONES', '·', 'SKY ADVERTISING', '·', 'TRAINING', '·', 'R&D'].map((w, i) => (
                <span key={i}>{w}</span>
              ))}
            </span>
          </div>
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
            schools, colleges and the forces, and drones we design and build ourselves.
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
