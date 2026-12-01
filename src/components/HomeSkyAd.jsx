import { useEffect, useRef } from 'react'
import { brochureCrop, clip, poster } from '../cdn'
import { MUN_RECAP } from '../data/munRecap'
import './homeSkyAd.css'

// Home page, right under the hero: sky advertising as the headline service —
// a real clip of our sky advertising, photos from KIIT MUN 2026 and a direct
// "Book sky advertising" button (contact form → Zoho CRM lead).
const FALLBACK_PHOTOS = [
  { src: brochureCrop('led-tower', 'w-700,h-520,fo-auto,q-78'), alt: 'LED banner flown beside a lit residential tower at night' },
  { src: brochureCrop('sky-is-live', 'w-700,h-520,fo-auto,q-78'), alt: 'Drone flying a “Sky is live” LED banner above a crowd' },
  { src: brochureCrop('flag-flight', 'w-700,h-520,fo-auto,q-78'), alt: 'Drone carrying a flag banner across the sky' },
  { src: brochureCrop('your-ad-here-led', 'w-700,h-520,fo-auto,q-78'), alt: 'LED banner reading “Your ad here” flown at night' },
]

const FORMATS = [
  { icon: 'grid_on', title: 'LED net banners', desc: 'Bright, animated displays readable from far away at night.' },
  { icon: 'flag', title: 'Printed banners', desc: 'Your artwork towed across the sky by day.' },
  { icon: 'scatter_plot', title: 'Swarm drone shows', desc: 'Logos and shapes drawn by many lit drones.' },
  { icon: 'videocam', title: 'Filmed for social', desc: 'Footage of every flight for your campaign.' },
]

export default function HomeSkyAd() {
  const videoRef = useRef(null)
  const lead = MUN_RECAP.videos[0] || { src: clip('led-net-city-live'), poster: poster('led-net-city-live'), title: 'Sky Eye LED banner flown over the city at night' }
  const photos = (MUN_RECAP.photos.filter((p) => p.skyad).length >= 4 ? MUN_RECAP.photos.filter((p) => p.skyad) : FALLBACK_PHOTOS).slice(0, 4)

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
          {photos.map((p) => (
            <figure key={p.src}>
              <img src={p.src} alt={p.alt} loading="lazy" />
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
