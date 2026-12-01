import { useState } from 'react'
import { CONTACTS, brochureCrop, ik } from '../cdn'
import { takePendingService } from '../router'
import { REACH_PATTERN, REACH_TITLE, SOURCE, reachFields, useLeadForm } from '../lib/zohoLead'
import { LeadError, LeadSent } from './LeadStatus'

const SERVICES = ['Skyvertising', 'Swarm Drones', 'Drone as a Service', 'Something else']

// Service requests go to Zoho CRM as Leads (Lead Source "Website - Service").
// WhatsApp stays as a second way to send the same enquiry.
export default function Contact() {
  const lead = useLeadForm()
  // "Request this service" buttons across the site carry a data-service, so
  // the form arrives with the right service already picked.
  const [form, setForm] = useState(() => ({
    first: '',
    last: '',
    reach: '',
    service: takePendingService() || SERVICES[0],
    message: '',
  }))
  const options = SERVICES.includes(form.service) ? SERVICES : [form.service, ...SERVICES]

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const body = () =>
    `Name: ${`${form.first} ${form.last}`.trim()}\nContact: ${form.reach}\nService: ${form.service}\n\n${form.message}`

  const submit = (e) => {
    e.preventDefault()
    lead.send({
      firstName: form.first,
      lastName: form.last,
      ...reachFields(form.reach),
      description: `SERVICE REQUEST — ${form.service}\n\n${form.message}`,
      source: SOURCE.service,
    })
  }

  const sendWhatsApp = (e) => {
    if (!e.currentTarget.form?.reportValidity()) return
    window.open(`${CONTACTS.whatsapp}&text=${encodeURIComponent(body())}`, '_blank', 'noopener')
  }

  return (
    <section className="section-cta" id="contact">
      <div className="container py-2xl">
        <div className="cta-grid">
          <div className="cta-left contact-left">
            <span className="section-label">CONTACT US</span>
            <h2 className="cta-h2">
              WHAT ARE
              <br />
              WE BUILDING
              <br />
              NEXT?
            </h2>
            <p className="section-desc contact-lede">
              Skyvertising for your event, a course for your institution, a drone on your site — or
              something we haven't flown yet. Tell us what you need.
            </p>

            <p className="te-alt">
              Enquiring about training or a course?{' '}
              <a href="#/training?to=training-enquiry">Use the training enquiry form →</a>
            </p>

            <div className="contact-cards">
              {CONTACTS.people.map((p) => (
                <a key={p.tel} className="contact-card" href={`tel:${p.tel}`}>
                  <span className="contact-card-label">CALL{p.role ? ` · ${p.role.toUpperCase()}` : ''}</span>
                  <span className="contact-card-name">{p.name}</span>
                  <span className="contact-card-value">{p.phone}</span>
                </a>
              ))}
              <a className="contact-card" href={`mailto:${CONTACTS.email}`}>
                <span className="contact-card-label">EMAIL</span>
                <span className="contact-card-value contact-card-email">{CONTACTS.email}</span>
              </a>
              <a className="contact-card" href={CONTACTS.whatsapp} target="_blank" rel="noreferrer noopener">
                <span className="contact-card-label">WHATSAPP</span>
                <span className="contact-card-value">Message us →</span>
              </a>
            </div>
          </div>

          <div className="cta-right">
            <form className="contact-form" onSubmit={submit}>
              <div className="contact-form-media" aria-hidden="true">
                <img src={ik('mun2026/big-drone-01.jpg', 'w-900,h-360,fo-auto,q-80')} alt="" loading="lazy" />
              </div>
              {lead.status === 'sent' ? (
                <LeadSent
                  className="contact-form-body"
                  text={`We’ve got your ${form.service} request. The Sky Eye team will call or email you within a day.`}
                  onReset={() => {
                    setForm((f) => ({ ...f, message: '' }))
                    lead.reset()
                  }}
                />
              ) : (
              <div className="contact-form-body">
                <div className="form-panel-head">
                  <span className="contact-form-title">SEND AN ENQUIRY</span>
                  <h3 className="form-panel-title">Request a service</h3>
                  <p className="form-panel-note">Tell us what you need. The Sky Eye team will call or email you within a day.</p>
                </div>
                <div className="te-row">
                  <label className="field">
                    <span>First name</span>
                    <input required value={form.first} onChange={set('first')} autoComplete="given-name" />
                  </label>
                  <label className="field">
                    <span>Last name</span>
                    <input value={form.last} onChange={set('last')} autoComplete="family-name" />
                  </label>
                </div>
                <label className="field">
                  <span>Phone or email</span>
                  <input required value={form.reach} onChange={set('reach')} autoComplete="on" pattern={REACH_PATTERN} title={REACH_TITLE} />
                </label>
                <label className="field">
                  <span>Service</span>
                  <select value={form.service} onChange={set('service')}>
                    {options.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Message</span>
                  <textarea required rows={4} value={form.message} onChange={set('message')} placeholder="Event date, location, group size…" />
                </label>
                {lead.status === 'error' && <LeadError whatsappHref={`${CONTACTS.whatsapp}&text=${encodeURIComponent(body())}`} />}
                <div className="contact-form-actions">
                  <button type="submit" className="btn-request" disabled={lead.status === 'sending'}>
                    {lead.status === 'sending' ? 'Sending…' : 'Send request'}
                  </button>
                  <button type="button" className="btn-outline" onClick={sendWhatsApp}>
                    [ Send on WhatsApp ]
                  </button>
                </div>
              </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
