import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../hooks/useTheme'
import { importScene, resilient } from '../three/resilient'
import { SKYAD, ik, photo } from '../cdn'

// About Us opener: the drone assembles itself as you scroll — exploded
// blueprint first, then each part flies into place with a spec callout,
// then it lifts off. Rendered live in 3D (src/three/assemblyScene.js).
const STEPS = [
  {
    key: 'intro',
    at: 0,
    kicker: '01 / ABOUT US',
    title: ['HOW A DRONE', 'COMES TOGETHER.'],
    text: 'Every multirotor is a handful of systems working as one. Scroll to build a quadcopter, part by part — the same way students do in our workshops.',
  },
  {
    key: 'airframe',
    at: 0.08,
    kicker: 'PART 01 · AIRFRAME',
    title: ['FRAME & FLIGHT ELECTRONICS'],
    text: 'Top and bottom plates form the core. Between them sit the flight controller, power module, GPS and receiver — the drone’s brain and senses.',
    chips: ['Flight controller', 'GPS', 'Power module'],
  },
  {
    key: 'arms',
    at: 0.24,
    kicker: 'PART 02 · ARMS',
    title: ['ARMS & SPEED CONTROLLERS'],
    text: 'Four arms bolt to the frame. On each one, an electronic speed controller turns the flight controller’s commands into motor power.',
    chips: ['4 arms', 'ESCs'],
  },
  {
    key: 'motors',
    at: 0.4,
    kicker: 'PART 03 · PROPULSION',
    title: ['MOTORS & LANDING GEAR'],
    text: 'A brushless motor at the end of each arm, with landing legs underneath to protect the electronics on take-off and touch-down.',
    chips: ['Brushless motors', 'Landing gear'],
  },
  {
    key: 'props',
    at: 0.56,
    kicker: 'PART 04 · PROPELLERS',
    title: ['PROPELLERS'],
    text: 'Two pairs spinning in opposite directions. Speeding up one pair over the other is how a quadcopter turns, climbs and holds still.',
    chips: ['Counter-rotating pairs'],
  },
  {
    key: 'camera',
    at: 0.7,
    kicker: 'PART 05 · PAYLOAD',
    title: ['GIMBAL CAMERA'],
    text: 'A stabilised gimbal keeps the camera level while the drone moves — the payload behind mapping, inspection and aerial filming.',
    chips: ['Stabilised gimbal', 'Camera mount'],
  },
  {
    key: 'flight',
    at: 0.84,
    kicker: 'READY TO FLY',
    title: ['ASSEMBLED.', 'READY TO FLY.'],
    text: 'Want to build one yourself? Our drone courses take you from your first assembly to advanced builds and FPV flying.',
    chips: ['Drone Explorer', 'UAV Masterclass', 'FPV Flight Academy'],
    link: { href: '#/training', label: 'Explore drone courses →' },
  },
]

// Home page: the same build, but the left side walks through what the drone
// does for clients — one service per part, each with a real photo — and
// hands over to the services section below. Beat timings match the build.
const SERVICE_STEPS = [
  {
    key: 'intro',
    at: 0,
    kicker: '02 / WHAT WE DO',
    title: ['ONE DRONE.', 'MANY JOBS.'],
    text: 'Scroll as it comes together, part by part — and see what it flies for you.',
  },
  {
    key: 'skyad',
    at: 0.08,
    kicker: 'SERVICE 01',
    title: ['SKY ADVERTISING'],
    name: 'Sky advertising',
    text: 'Your brand on LED and banner displays, flown above events, launches and campaigns.',
    img: SKYAD.img('w-900,h-506,fo-auto,q-78'),
  },
  {
    key: 'swarm',
    at: 0.24,
    kicker: 'SERVICE 02',
    title: ['SWARM DRONE SHOWS'],
    name: 'Swarm shows',
    text: 'Lit drones in formation, drawing logos, shapes and stories across the night sky.',
    img: ik('services/swarm-drones.jpg', 'w-900,h-506,fo-auto,q-78'),
  },
  {
    key: 'agri',
    at: 0.4,
    kicker: 'SERVICE 03',
    title: ['CROP SPRAYING'],
    name: 'Crop spraying',
    text: 'Precise, even spraying over whole fields — less chemical, less labour, done in hours.',
    img: photo('agri', 141, 'w-900,h-506,fo-auto,q-78'),
  },
  {
    key: 'aerial',
    at: 0.56,
    kicker: 'SERVICE 04',
    title: ['AERIAL PHOTO & VIDEO'],
    name: 'Aerial filming',
    text: 'Cinematic aerials of events, weddings, campuses and construction sites, shot by our own crew.',
    img: photo('aerial', 625, 'w-900,h-506,fo-auto,q-78'),
  },
  {
    key: 'training',
    at: 0.7,
    kicker: 'SERVICE 05',
    title: ['DRONE TRAINING'],
    name: 'Training',
    text: 'Hands-on drone courses for schools, colleges, the police and the forces.',
    img: photo('govt', 569, 'w-900,h-506,fo-auto,q-78'),
  },
  {
    key: 'flight',
    at: 0.84,
    kicker: 'READY TO FLY',
    title: ['ASSEMBLED.', 'AT YOUR SERVICE.'],
    text: 'Pick what you need — every service, in detail, just below.',
    link: { href: '#/?to=home-services', label: 'See our services ↓' },
  },
]

// `more` (home page only) adds a link through to the full About page.
export default function DroneAssembly({ more, variant }) {
  const services = variant === 'services'
  const steps = services ? SERVICE_STEPS : STEPS
  const list = steps.filter((s) => /^(PART|SERVICE) /.test(s.kicker))
  const { theme } = useTheme()
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const [p, setP] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    let cancelled = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || sceneRef.current) return
        io.disconnect()
        importScene(() => import('../three/assemblyScene.js'))
          .then(({ mountAssembly }) => {
            if (cancelled || !canvasRef.current) return
            sceneRef.current = resilient(mountAssembly, canvasRef.current, {
              dark: document.documentElement.dataset.theme === 'dark',
              exit: services ? 'down' : 'up',
            })
          })
          .catch(() => setFailed(true))
      },
      { rootMargin: '200px' }
    )
    io.observe(el)
    return () => {
      cancelled = true
      io.disconnect()
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.setTheme(theme === 'dark')
  }, [theme])

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = sectionRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const v = total > 0 ? Math.min(Math.max(-r.top / total, 0), 1) : 0
      sceneRef.current?.setProgress(v)
      setP(v)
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

  const step = steps.reduce((cur, s, i) => (p >= s.at ? i : cur), 0)
  const built = list.filter((s) => p >= s.at + 0.12).length

  return (
    <section className={`assembly${services ? ' assembly--services' : ''}`} ref={sectionRef} aria-label={services ? 'What Sky Eye does — services, alongside a drone being built' : 'About Sky Eye Technology — drone assembly'}>
      <div className="assembly-stage">
        <div className="assembly-grid" aria-hidden="true" />
        <div className="assembly-canvas" ref={canvasRef} aria-hidden="true" />
        {failed && <p className="drone3d-fallback">3D view unavailable on this device.</p>}

        <div className="assembly-hud" aria-hidden="true">
          <span>{services ? '[ WHAT WE DO ]' : '[ QUADCOPTER BUILD ]'}</span>
          <span>
            [ {String(built).padStart(2, '0')} / {String(list.length).padStart(2, '0')} {services ? 'SERVICES' : 'PARTS'} ]
          </span>
        </div>

        <div className="assembly-copy">
          {steps.map((s, i) => (
            <div key={s.key} className={`assembly-beat${i === step ? ' is-on' : ''}`} aria-hidden={i !== step}>
              <span className="section-label">{s.kicker}</span>
              <h2 className="assembly-title">
                {s.title.map((line, j) => (
                  <span key={line}>
                    {line}
                    {j < s.title.length - 1 && <br />}
                  </span>
                ))}
              </h2>
              {s.img && <img className="assembly-photo" src={s.img} alt="" loading="lazy" />}
              <p className="assembly-text">{s.text}</p>
              {more && s.key === 'intro' && (
                <a className="hs-more assembly-link" href={more}>
                  More about us →
                </a>
              )}
              {s.link && (
                <a className="hs-more assembly-link" href={s.link.href}>
                  {s.link.label}
                </a>
              )}
              {s.chips && (
                <ul className="assembly-chips">
                  {s.chips.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <ol className="assembly-parts" aria-label="Build progress">
          {list.map((s, i) => (
            <li key={s.key} className={i < built ? 'is-done' : i === built && p > 0.05 ? 'is-now' : ''}>
              <span className="assembly-part-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="assembly-part-name">{s.name || s.title[0]}</span>
            </li>
          ))}
        </ol>

        <div className="assembly-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${p})` }} />
        </div>
      </div>
    </section>
  )
}
