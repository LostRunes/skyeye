import { brochureCrop, CLIPS, ik, photo } from '../cdn'
import HoverVideo from './HoverVideo'

const services = [
  {
    num: '01',
    href: '#/services/skyvertising',
    title: 'SKYVERTISING',
    desc: 'Advertising in the sky — banner towing, skywriting, drone advertising and illuminated sky displays for events, launches and campaigns.',
    img: brochureCrop('led-net-city', 'w-480,h-300,fo-auto'),
    alt: 'Heavy-lift drone carrying an LED net banner over a city skyline at night',
    video: CLIPS.skyvertising,
  },
  {
    num: '02',
    href: '#/services/swarm-drones',
    title: 'SWARM DRONES',
    desc: 'Many drones flown as one — light shows, formations and brand logos drawn across the night sky for events and launches.',
    img: ik('services/swarm-drones.jpg', 'w-480,h-300,fo-auto'),
    alt: 'A swarm of lit drones flying in formation against the night sky',
  },
  {
    num: '03',
    href: '#/services/drone-as-a-service',
    title: 'DRONE AS A SERVICE',
    desc: 'The outcome without owning a drone — spraying, mapping, inspection, filming, surveillance support and more, flown by our crew.',
    img: photo('agri', 141, 'w-480,h-300,fo-auto'),
    alt: 'Spraying drone flying low over a wheat field',
    video: CLIPS.mapping,
  },
]

export default function ServicesIntro() {
  return (
    <section className="section-what">
      <div className="container section-what-inner">
        <div className="section-header">
          <span className="section-label">OUR SERVICES</span>
          <h2 className="section-h2">THREE WAYS WE FLY FOR YOU.</h2>
          <p className="section-desc">
            Sky Eye Technology puts drones to work on your brand and on your site. Pick a service to
            see what it covers — training has its own section.
          </p>
        </div>

        <div className="category-list">
          {services.map((s) => (
            <a key={s.num} className="category-item" href={s.href}>
              <div className="category-grid">
                <div className="cat-num-title">
                  <span className="cat-num">{s.num}</span>
                  <h3 className="cat-title">{s.title}</h3>
                </div>
                <div className="cat-desc">
                  <p className="cat-desc-text">{s.desc}</p>
                </div>
                <div className="cat-img-wrap">
                  <div className="cat-img-box">
                    <HoverVideo img={s.img} video={s.video} alt={s.alt} trigger=".category-item" />
                  </div>
                </div>
                <div className="cat-arrow">
                  <span className="cat-arrow-icon">
                    <span className="cat-arrow-text">View details</span>
                    <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
