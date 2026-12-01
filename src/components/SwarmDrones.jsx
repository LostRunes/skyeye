import { ik } from '../cdn'
import './events/recap.css'

// Swarm drones — many drones flown as one: light shows, shapes and brand logos
// drawn in the night sky. The hero image is a licensed stock photo until we
// have footage of our own swarm. Licence CC BY-SA 4.0: keep the credit line.
export const SWARM_IMG = (tr = 'w-1600,q-78') => ik('services/swarm-drones.jpg', tr)

const USES = [
  { icon: 'celebration', title: 'Drone light shows', desc: 'Hundreds of lit drones choreographed to music for festivals, openings and celebrations.' },
  { icon: 'campaign', title: 'Brand logos in the sky', desc: 'Your logo, product or message drawn in light, high above the crowd — the advert people film and share.' },
  { icon: 'auto_awesome', title: 'Shapes & storytelling', desc: 'Animated formations that morph from one shape to the next to tell a story across the sky.' },
  { icon: 'event', title: 'Events & launches', desc: 'College fests, conferences, product launches, weddings and public events, day or night.' },
]

const STEPS = [
  { n: '01', title: 'Share the idea', desc: 'The event, the venue, the date and what you want to see in the sky.' },
  { n: '02', title: 'We design the show', desc: 'Formations, timing and music, plus site checks and permissions.' },
  { n: '03', title: 'Rehearse & fly', desc: 'Our crew sets up, tests and flies the show on the night.' },
  { n: '04', title: 'Shared everywhere', desc: 'Footage of the show for your social media and campaign.' },
]

export default function SwarmDrones() {
  return (
    <section className="section-daas section-swarm" id="swarm-drones">
      <div className="container py-2xl">
        <div className="daas-lead">
          <div>
            <span className="section-label">SERVICES / 03 · SWARM DRONES</span>
            <h2 className="section-h2">
              ONE SHOW.
              <br />
              HUNDREDS OF DRONES.
            </h2>
          </div>
          <div className="daas-lead-copy">
            <p className="section-desc">
              A drone swarm is a fleet of drones flown together as one — lit, synchronised and
              moving in formation to draw shapes, logos and messages across the night sky.
            </p>
            <p className="section-desc">
              Sky Eye plans, programs and flies swarm shows for events, launches and campaigns,
              and pairs them with our Skyvertising displays for a complete sky show.
            </p>
            <a className="btn-request" href="#/contact" data-service="Swarm Drones">
              Book a swarm show
              <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
            </a>
          </div>
        </div>

        <figure className="swarm-hero">
          <img src={SWARM_IMG()} alt="Hundreds of lit drones forming a bridge shape in the night sky during a drone light show" loading="lazy" />
          <figcaption className="swarm-credit">
            A drone light show (illustration). Photo:{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Brunei_Fireworks_%26_Drone_Light_Show_2024_70.jpg" target="_blank" rel="noreferrer noopener">
              Pangalau / Wikimedia Commons
            </a>
            ,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer noopener">
              CC BY-SA 4.0
            </a>
          </figcaption>
        </figure>

        <div className="daas-included">
          {USES.map((x) => (
            <div key={x.title} className="daas-included-item">
              <span className="material-symbols-outlined sky-icon" aria-hidden="true">{x.icon}</span>
              <h3>{x.title}</h3>
              <p>{x.desc}</p>
            </div>
          ))}
        </div>

        <div className="sky-block">
          <div className="sky-block-head">
            <span className="sky-kicker">HOW IT WORKS</span>
            <h3 className="sky-h3">From idea to a sky full of drones.</h3>
          </div>
          <ol className="daas-steps">
            {STEPS.map((s) => (
              <li key={s.n}>
                <span className="daas-step-num">{s.n}</span>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
