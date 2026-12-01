import { useEffect, useRef, useState } from 'react'
import { clip, ik, photo, poster } from '../cdn'
import HoverVideo from './HoverVideo'

const HERO_IMG = photo('agri', 134, 'w-1400,q-75')
const mun = (n, tr = 'w-1200,h-900,fo-auto,q-80') => ik(`mun2026/${n}`, tr)
const munVid = (n) => ik(`mun2026/video/${n}.mp4`, 'orig-true')

// The "live feed" panel: a carousel of our own footage — sky advertising at
// KIIT MUN 2026 first, then the drones in the field. Auto-advances, pauses on
// hover; videos play while their slide is showing.
const SLIDES = [
  { kind: 'video', src: munVid('aerial-lead'), poster: mun('video/aerial-lead.jpg'), title: 'SKY ADVERTISING · KIIT MUN 2026', alt: 'Drone footage of our LED banner glowing above the crowd at KIIT MUN 2026' },
  { kind: 'image', src: photo('govt', 569, 'w-1200,h-900,fo-auto,q-78'), title: 'DEFENCE & POLICE TRAINING', alt: 'Sky Eye drone training for government and security forces' },
  { kind: 'video', src: clip('rnd-flight'), poster: poster('rnd-flight'), title: 'R&D · TEST FLIGHT', alt: 'A Sky Eye-built drone on a test flight' },
  { kind: 'image', src: mun('big-drone-01.jpg'), title: 'BANNER FLIGHT · DAYTIME', alt: 'The heavy-lift drone flying a banner against a blue sky' },
  { kind: 'image', src: photo('edu', 344, 'w-1200,h-900,fo-auto,q-78'), title: 'SCHOOL & COLLEGE WORKSHOPS', alt: 'Students at a Sky Eye drone workshop' },
  { kind: 'video', src: clip('agri-spray-1'), poster: poster('agri-spray-1'), title: 'AGRICULTURE · CROP SPRAYING', alt: 'Spraying drone working over a field' },
  { kind: 'image', src: photo('labs', 590, 'w-1200,h-900,fo-auto,q-78'), title: 'DRONE LABS', alt: 'Drone frames, motors and props on a Sky Eye lab bench' },
  { kind: 'video', src: clip('fpv-resort'), poster: poster('fpv-resort'), title: 'FPV · AERIAL FILMING', alt: 'FPV drone footage flown by Sky Eye' },
  { kind: 'hover', src: HERO_IMG, video: clip('agri-spray-2'), title: 'AERIAL SYSTEM · FIELD TEST', alt: 'Sky Eye spraying drone flying low over a flowering mustard field' },
]
const HOLD = 6000

function FeedSlide({ s, active }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (active) {
      v.currentTime = 0
      v.play().catch(() => {})
    } else v.pause()
  }, [active])
  return (
    <div className={`feed-slide${active ? ' is-on' : ''}`} aria-hidden={!active}>
      {s.kind === 'hover' ? (
        <HoverVideo img={s.src} video={s.video} alt={s.alt} trigger=".feed-carousel" />
      ) : s.kind === 'video' ? (
        <video ref={ref} src={active ? s.src : undefined} poster={s.poster} muted loop playsInline preload="none" aria-label={s.alt} />
      ) : (
        <img src={s.src} alt={s.alt} loading="lazy" />
      )}
    </div>
  )
}

export default function Hero() {
  const [i, setI] = useState(0)
  const go = (d) => setI((n) => (n + d + SLIDES.length) % SLIDES.length)
  // Keeps sliding on its own; a click just restarts the timer
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const t = setTimeout(() => go(1), HOLD)
    return () => clearTimeout(t)
  }, [i])
  return (
    <section className="section-hero" id="overview">
      <div className="container hero-inner">
        <div className="hero-grid">
          {/* Left Column */}
          <div className="hero-left">
            <div>
              <div className="hero-eyebrow">
                <span className="hero-eyebrow-dot" />
                <span>SKY EYE TECHNOLOGY · BHUBANESWAR · INDIA</span>
              </div>

              <h2 className="hero-h1">
                UNFOLDING<br />THE UNFILTERED.
              </h2>

              <p className="hero-desc">
                We put drones, robotics and intelligent technology to work — advertising in the sky, drone services on the ground, and hands-on courses that teach people to build it themselves.
              </p>
            </div>

            {/* CTAs */}
            <div className="hero-ctas">
              <a className="btn-primary" href="#/services/drone-as-a-service">[ Drone as a Service ]</a>
              <a className="btn-request btn-request--sm" href="#/contact">Request a service</a>
            </div>

            {/* Quick Metrics */}
            <div className="hero-metrics">
              <div>
                <p className="metric-label">CORE LAB</p>
                <p className="metric-value">BHUBANESWAR</p>
              </div>
              <div>
                <p className="metric-label">SERVICES</p>
                <p className="metric-value">SKYVERTISING · DaaS</p>
              </div>
              <div>
                <p className="metric-label">LIVE COURSES</p>
                <p className="metric-value">AI · DATA · DRONES</p>
              </div>
            </div>
          </div>

          {/* Right Column — Video Frame */}
          <div className="hero-right">
            <div className="hero-video-frame">
              <div
                className="hero-video-canvas feed-carousel"
                role="region"
                aria-roledescription="carousel"
                aria-label="Our drones at work"
              >
                {SLIDES.map((s, k) => (
                  <FeedSlide key={s.title} s={s} active={k === i} />
                ))}

                {/* HUD Overlay */}
                <div className="hud-overlay">
                  <div className="hud-top">
                    <span className="hud-rec">REC ● [LIVE FEED {String(i + 1).padStart(2, '0')}]</span>
                  </div>
                  <div className="hud-bottom">
                    <span className="hud-fps">FPS: 59.94 · 4K RAW</span>
                    <div className="hud-corner" />
                  </div>
                </div>

                {/* Crosshair */}
                <div className="hud-crosshair">
                  <span className="material-symbols-outlined" style={{ fontSize: '36px' }}>
                    filter_center_focus
                  </span>
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="hero-video-bar">
                <div className="hero-video-bar-left">
                  <span className="bar-dot" />
                  <span className="bar-title">{SLIDES[i].title}</span>
                </div>
                <span className="bar-coords">[LAT 20.2961° N, LON 85.8245° E]</span>
              </div>
            </div>
            {/* Controls sit under the frame, not over the footage */}
            <div className="feed-controls">
              <button type="button" className="feed-arrow" aria-label="Previous" onClick={() => go(-1)}>
                <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
              </button>
              <div className="feed-dots">
                {SLIDES.map((s, k) => (
                  <button key={s.title} type="button" className={k === i ? 'is-on' : ''} aria-label={`Show ${s.title.toLowerCase()}`} onClick={() => setI(k)} />
                ))}
              </div>
              <button type="button" className="feed-arrow" aria-label="Next" onClick={() => go(1)}>
                <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
