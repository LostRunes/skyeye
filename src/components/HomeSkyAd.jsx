import { useEffect, useRef } from 'react'
import { SKYAD } from '../cdn'
import { BannerStage } from './SkyBanner3D'
import HoverVideo from './HoverVideo'
import { ik } from '../cdn'
import { MUN_RECAP } from '../data/munRecap'
import './homeSkyAd.css'

// Home page, right under the hero: sky advertising as the headline service —
// a real clip of our sky advertising, photos from KIIT MUN 2026 and a direct
// "Book sky advertising" button (contact form → Zoho CRM lead).

// Real stills from our KIIT MUN 2026 footage; hover (or scroll past on a phone) plays the clip
const TILES = [
  { name: 'tile-a', alt: 'The drone-flown LED banner playing an ad above the crowd at KIIT MUN 2026' },
  { name: 'tile-b', alt: 'The LED banner showing event footage, front-on, as people watch' },
  { name: 'tile-c', alt: 'The banner showing the Sky Eye logo and “Contact us” in the night sky' },
  { name: 'tile-d', alt: 'Our drone flying a client’s ad high in the night sky' },
]

const FORMATS = [
  { icon: 'grid_on', title: 'LED net banners', desc: 'Bright, animated displays readable from far away at night.' },
  { icon: 'flag', title: 'Printed banners', desc: 'Your artwork towed across the sky by day.' },
  { icon: 'scatter_plot', title: 'Swarm drone shows', desc: 'Logos and shapes drawn by many lit drones.' },
  { icon: 'videocam', title: 'Filmed for social', desc: 'Footage of every flight for your campaign.' },
]

export default function HomeSkyAd() {
  const videoRef = useRef(null)
  const lead = MUN_RECAP.videos.find((v) => v.src.includes('skyad-03')) || { src: SKYAD.video, poster: SKYAD.poster, title: 'Our LED banner flown over the crowd at KIIT MUN' }

  useEffect(() => {
    const el = videoRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section className="hsa" id="home-skyad" aria-labelledby="hsa-title">
      <div className="container">
        <div className="hsa-head">
          <div>
            <span className="hsa-kicker">SKY ADVERTISING · OUR SIGNATURE SERVICE</span>
            <h2 className="hsa-title" id="hsa-title">
              THE AD PEOPLE
              <br />
              LOOK UP FOR.
            </h2>
          </div>
          <BannerStage className="hsa-banner" />
          <div className="hsa-intro">
            <p>
              We fly your brand above events, launches and campaigns — LED and banner displays carried by our drones,
              planned, permitted and flown by our own crew.
            </p>
            <a className="hsa-proof" href="#/events?to=ev-kiit-mun">
              <span className="material-symbols-outlined" aria-hidden="true">
                verified
              </span>
              Flown live at KIIT MUN 2026, where we were associate sponsor →
            </a>
          </div>
        </div>

        <div className="hsa-main">
          <figure className="hsa-video">
            <video ref={videoRef} src={lead.src} poster={lead.poster} muted loop playsInline preload="metadata" aria-label={lead.title} />
            <figcaption>
              <span className="hsa-live" aria-hidden="true" />
              {lead.title}
            </figcaption>
          </figure>
          <ul className="hsa-formats">
            {FORMATS.map((f) => (
              <li key={f.title}>
                <span className="material-symbols-outlined" aria-hidden="true">
                  {f.icon}
                </span>
                <div>
                  <strong>{f.title}</strong>
                  <span>{f.desc}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="hsa-photos">
          {TILES.map((t) => (
            <figure key={t.name} className="hsa-tile">
              <HoverVideo
                img={ik(`mun2026/video/${t.name}.jpg`, 'w-700,q-82')}
                video={ik(`mun2026/video/${t.name}.mp4`, 'orig-true')}
                alt={t.alt}
                trigger=".hsa-tile"
              />
              <span className="hsa-tile-play" aria-hidden="true">
                <span className="material-symbols-outlined">play_arrow</span>
              </span>
            </figure>
          ))}
        </div>

        <div className="hsa-actions">
          <a className="btn-request" href="#/contact" data-service="Skyvertising">
            Book sky advertising
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_forward
            </span>
          </a>
          <a className="hsa-more" href="#/services/skyvertising">
            See how Skyvertising works →
          </a>
        </div>
      </div>
    </section>
  )
}
