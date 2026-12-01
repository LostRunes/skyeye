import { brochureCrop, CLIPS, SKYAD, ik, photo } from '../cdn'
import { useEffect, useRef, useState } from 'react'
import HoverVideo from './HoverVideo'
import Scramble from './Scramble'

// Replays a counter each time the element scrolls into view, so the
// jumbled-text headings decode as each service block arrives.
function useInView(ref) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setN((v) => v + 1), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return n
}

function ServiceHeading({ kicker, title, hostRef }) {
  const seen = useInView(hostRef)
  return (
    <>
      <h3 className="hs-name">
        <Scramble text={kicker} replay={seen} hover hoverRef={hostRef} duration={900} />
      </h3>
      <p className="hs-title hs-title--sub">
        <Scramble text={title} replay={seen} duration={1100} />
      </p>
    </>
  )
}

function ServiceBlock({ b, i }) {
  const ref = useRef(null)
  return (
    <article ref={ref} className={`hs-block${i % 2 ? ' hs-block--flip' : ''}`}>
        <a className="hs-media" href={b.page} aria-label={`${b.kicker} — full page`}>
          <HoverVideo img={b.img} video={b.video} alt={b.alt} trigger=".hs-block" />
          <span className="hs-num">{b.num}</span>
        </a>
        <div className="hs-body">
          <ServiceHeading kicker={b.kicker} title={b.title} hostRef={ref} />
          <p className="hs-text">{b.text}</p>
          <ul className="hs-chips">
            {b.chips.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="hs-actions">
            <a className="btn-request btn-request--sm" href="#/contact" data-service={b.service}>
              Request this service
            </a>
            <a className="hs-more" href={b.page}>
              View full page →
            </a>
          </div>
        </div>
    </article>
  )
}

// Home-page summary of the two services (training has its own section). Each block gives the gist and
// links through to its full page.
const BLOCKS = [
  {
    num: '01',
    kicker: 'SKYVERTISING',
    title: 'Your brand in the sky.',
    text: 'Advertising that takes your brand beyond traditional media — banners and LED displays flown above events, launches and public gatherings, day or night.',
    chips: ['Banner Towing', 'Skywriting', 'Aerial Advertising', 'Drone Advertising', 'Sky Displays'],
    img: SKYAD.img('w-1100,h-760,fo-auto,q-80'),
    alt: SKYAD.alt,
    video: CLIPS.skyvertising,
    page: '#/services/skyvertising',
    service: 'Skyvertising',
  },
  {
    num: '02',
    kicker: 'SWARM DRONES',
    title: 'Hundreds of drones. One show.',
    text: 'Lit drones flown together in formation — light shows, shapes and brand logos drawn across the night sky for events and launches.',
    chips: ['Drone light shows', 'Logos in the sky', 'Formations', 'Events & launches'],
    img: ik('services/swarm-drones.jpg', 'w-1100,h-760,fo-auto,q-78'),
    alt: 'A swarm of lit drones flying in formation against the night sky',
    page: '#/services/swarm-drones',
    service: 'Swarm Drones',
  },
  {
    num: '03',
    kicker: 'DRONE AS A SERVICE',
    title: 'All the drone. None of the hassle.',
    text: 'The outcome without owning a drone. We bring the aircraft, the crew, the planning and the permissions — and hand over the finished work.',
    chips: ['Agricultural spraying', 'Mapping & survey', 'Thermal inspection', 'Construction monitoring', 'Aerial photo & video', 'Surveillance support'],
    img: photo('agri', 141, 'w-1100,h-760,fo-auto,q-78'),
    alt: 'Spraying drone flying low over a wheat field',
    video: CLIPS.mapping, // no usable spraying clip yet: shows the AI road survey
    page: '#/services/drone-as-a-service',
    service: 'Drone as a Service',
  },
]

export default function HomeServices() {
  return (
    <section className="home-services" id="home-services">
      <div className="container py-2xl">
        <div className="home-services-head">
          <div>
            <span className="section-label">02 / OUR SERVICES</span>
            <h2 className="section-h2">THREE WAYS WE FLY FOR YOU.</h2>
          </div>
          <p className="section-desc">
            On your brand and on your site. Each service has its own page with the full details.
          </p>
        </div>

        <div className="home-services-list">
          {BLOCKS.map((b, i) => (
            <ServiceBlock key={b.num} b={b} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
