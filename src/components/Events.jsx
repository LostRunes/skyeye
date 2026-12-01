import { useEffect, useRef } from 'react'
import { MUN_RECAP } from '../data/munRecap'
import './events/recap.css'

// Events page: events Sky Eye has been part of. Each past event is a recap
// section (what we did, photos, videos), and the page closes with a call to
// bring Sky Eye — and sky advertising — to the visitor's own event.

function Video({ v, featured = false }) {
  const ref = useRef(null)
  // Featured clip plays (muted) while on screen; the others on tap
  useEffect(() => {
    const el = ref.current
    if (!el || !featured || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [featured])
  return (
    <figure className={`evr-video${featured ? ' is-featured' : ''}${v.tall ? ' is-tall' : ''}`}>
      <video
        ref={ref}
        src={v.src}
        poster={v.poster}
        muted={featured}
        loop={featured}
        playsInline
        controls={!featured}
        preload={featured ? 'metadata' : 'none'}
        aria-label={v.title}
      />
      <figcaption>
        <span className="material-symbols-outlined" aria-hidden="true">
          videocam
        </span>
        {v.title}
      </figcaption>
    </figure>
  )
}

function Recap({ r }) {
  const [lead, ...more] = r.videos
  return (
    <article className="evr" id={`ev-${r.id}`} aria-labelledby={`evr-${r.id}`}>
      <div className="container">
        <div className="evr-head">
          <div className="evr-copy">
            <span className="evr-kicker">{r.kicker}</span>
            <h2 className="evr-title" id={`evr-${r.id}`}>
              {r.title}
            </h2>
            <span className="evr-role">
              <span className="material-symbols-outlined" aria-hidden="true">
                workspace_premium
              </span>
              {r.role}
            </span>
            <p className="evr-lede">{r.lede}</p>
            {r.body.map((p) => (
              <p key={p.slice(0, 20)} className="evr-p">
                {p}
              </p>
            ))}
            <ul className="evr-facts">
              {r.facts.map((f) => (
                <li key={f.label}>
                  <span className="material-symbols-outlined" aria-hidden="true">
                    {f.icon}
                  </span>
                  {f.label}
                </li>
              ))}
            </ul>
          </div>
          {lead && <Video v={lead} featured />}
        </div>

        {r.photos.length > 0 && (
          <div className="evr-gallery">
            {r.photos.map((p) => (
              <a key={p.src} className={`evr-photo${p.wide ? ' is-wide' : ''}`} href={p.full || p.src} target="_blank" rel="noreferrer noopener">
                <img src={p.src} alt={p.alt} loading="lazy" />
                <span className="evr-photo-cap">{p.alt}</span>
              </a>
            ))}
          </div>
        )}

        {more.length > 0 && (
          <div className="evr-videos">
            {more.map((v) => (
              <Video key={v.src} v={v} />
            ))}
          </div>
        )}

        <div className="evr-cta">
          <div>
            <span className="evr-kicker">SKY ADVERTISING</span>
            <h3>Want your brand in the sky at your next event?</h3>
            <p>Fests, launches, conferences and campaigns — we plan, permit and fly the whole show.</p>
          </div>
          <div className="evr-cta-actions">
            <a className="btn-request" href="#/contact" data-service="Skyvertising">
              Book sky advertising
              <span className="material-symbols-outlined" aria-hidden="true">
                arrow_forward
              </span>
            </a>
            <a className="evr-cta-more" href="#/services/skyvertising">
              How Skyvertising works →
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Events() {
  return (
    <section className="events" id="events" aria-labelledby="events-title">
      <div className="container events-intro">
        <span className="section-label">EVENTS</span>
        <h1 className="section-h2" id="events-title">WHERE YOU’VE SEEN SKY EYE.</h1>
        <p className="section-desc">
          Fests, conferences and campus events Sky Eye has been part of — as sponsors, with our
          stall, and with our drones in the sky.
        </p>
      </div>
      <Recap r={MUN_RECAP} />
    </section>
  )
}
