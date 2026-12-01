import { ik } from '../cdn'
import './founders.css'

// About page: the founders, flying at KIIT MUN 2026.
// TODO: confirm the names and titles with the team (taken from the contact
// list) — the photo doesn't say who is on the left and who is on the right,
// so the names aren't tied to positions.
const FOUNDERS = ['Jagannath Tripathy', 'Shreyas Mishra']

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
          <figcaption>On the controls at KIIT MUN 2026</figcaption>
        </figure>
        <div className="founders-copy">
          <span className="section-label">OUR FOUNDERS</span>
          <h2 className="section-h2" id="founders-title">
            STILL ON
            <br />
            THE CONTROLS.
          </h2>
          <p className="section-desc">
            Sky Eye Technology was founded in Bhubaneswar by two drone pilots and builders who still
            fly with the team — at events, on client sites and in the classroom.
          </p>
          <ul className="founders-names">
            {FOUNDERS.map((n) => (
              <li key={n}>
                <strong>{n}</strong>
                <span>Founder</span>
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
