import { ik } from '../cdn'
import './founders.css'

// About page: the founders, on the controls.
// The photo doesn't say who is on the left and who is on the right, so the
// names aren't tied to positions. TODO: Jayesh's surname.
const FOUNDERS = [
  { name: 'Jagannath Tripathy', phone: '+91 84550 41474', tel: '+918455041474' },
  { name: 'Jayesh', phone: '+91 93135 75148', tel: '+919313575148' },
]

export default function Founders() {
  return (
    <section className="founders" id="founders" aria-labelledby="founders-title">
      <div className="container founders-grid">
        <figure className="founders-photo">
          <img
            src={ik('site/founders.jpg', 'w-1200,h-1350,fo-auto,q-82')}
            alt="Sky Eye Technology's two founders flying drones side by side at night, in Sky Eye shirts"
            loading="lazy"
          />
          <figcaption>Our founders, on the controls</figcaption>
        </figure>
        <div className="founders-copy">
          <span className="section-label">OUR FOUNDERS</span>
          <h2 className="section-h2" id="founders-title">
            STILL ON
            <br />
            THE CONTROLS.
          </h2>
          <p className="section-desc">
            Sky Eye Technology is led by its two founders, who still fly with the team — at events,
            on client sites and in the classroom.
          </p>
          <ul className="founders-names">
            {FOUNDERS.map((f) => (
              <li key={f.name}>
                <strong>{f.name}</strong>
                <span>Founder</span>
                <a href={`tel:${f.tel}`}>{f.phone}</a>
              </li>
            ))}
          </ul>
          <a className="btn-request" href="#/contact">
            Talk to the founders
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_forward
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
