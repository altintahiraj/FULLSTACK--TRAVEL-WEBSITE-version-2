import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import InnerHero from '../../Components/InnerHero/InnerHero.jsx';
import { useRevealAll } from '../../hooks/useScrollReveal.js';
import { send_message_service } from '../../Services/Messages.jsx';
import './contact.css';

const CONTACTS = [
  {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>,
    label: 'Visit Us',
    value: '123 Travel Street, London EC1A 1BB',
    sub: 'Monday-Friday, 9:00-18:00',
  },
  {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 010 1.18a2 2 0 012-.22h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 8a16 16 0 006.29 6.29l.38-.38a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" /></svg>,
    label: 'Call Us',
    value: '+44 800 123 456',
    sub: 'Freephone - 24/7 Emergency Line',
  },
  {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>,
    label: 'Email Us',
    value: 'hello@reacttravel.com',
    sub: 'We reply within 2 business hours',
  },
  {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
    label: 'Opening Hours',
    value: 'Mon-Sat 9:00-18:00',
    sub: 'Sunday 10:00-16:00',
  },
];

const FAQ = [
  {
    q: 'How far in advance should I book my holiday?',
    a: 'We recommend booking at least 3-6 months in advance for peak season travel, and 6-12 months for long-haul destinations. Early booking often secures the best prices and availability.',
  },
  {
    q: 'Are your holidays ATOL protected?',
    a: 'Yes - all our package holidays are fully ATOL protected by the Civil Aviation Authority, giving you complete financial security if anything goes wrong.',
  },
  {
    q: 'Can you arrange group bookings for 10+ people?',
    a: 'Absolutely. We specialise in groups of all sizes and can negotiate exclusive rates, arrange private transfers and build bespoke itineraries for corporate and leisure groups.',
  },
  {
    q: 'What is your cancellation and refund policy?',
    a: 'Cancellation terms vary by supplier and destination. Our team will explain the exact terms before you book, and we offer travel insurance options to protect your investment.',
  },
  {
    q: 'Do you offer tailor-made holidays?',
    a: "Yes - every itinerary we build is completely bespoke. Tell us your dream, your budget and your travel style, and we'll create something extraordinary just for you.",
  },
];

const SUBJECTS = [
  'Booking Enquiry',
  'Holiday Quote',
  'Group Booking',
  'Cancellation Request',
  'Special Requirements',
  'Complaint',
  'General Question',
  'Other',
];

function FaqItem({ q, a, idx }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`contact-faq-item reveal reveal-d${(idx % 3) + 1}`}>
      <button className="contact-faq-button" onClick={() => setOpen((value) => !value)}>
        <span className="contact-faq-question">{q}</span>
        <svg className={`contact-faq-icon ${open ? 'open' : ''}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <div className={`contact-faq-answer ${open ? 'open' : ''}`}>
        <p>{a}</p>
      </div>
    </div>
  );
}

export default function Contact() {
  const { t } = useTranslation();
  useRevealAll();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [loading, setLoading] = useState(false);
  const HERO_SLIDES = [
    {
      image: 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1920&q=90',
      label: "WE'RE HERE TO HELP",
      title: t('contact.heroTitle'),
      subtitle: t('contact.heroSubtitle'),
      accent: '#6366f1',
    },
    {
      image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920&q=90',
      label: 'EXPERT ADVICE - NO OBLIGATION',
      title: t('contact.heroTitle2'),
      subtitle: t('contact.heroSubtitle2'),
      accent: '#0ea5e9',
    },
  ];
  const FORM_FIELDS = [
    { name: 'name', label: t('contact.name'), type: 'text', placeholder: t('contact.name') },
    { name: 'email', label: t('contact.email'), type: 'email', placeholder: t('contact.email') },
  ];

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus({ type: '', msg: '' });

    try {
      await send_message_service(form);
      setStatus({ type: 'success', msg: t('contact.success') });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setStatus({ type: 'error', msg: t('contact.error') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page page-enter">
      <div className="contact-hero-offset">
        <InnerHero slides={HERO_SLIDES} height="60vh" minHeight={440} />
      </div>

      <section className="rt-section">
        <div className="rt-container">
          <div className="contact-grid">
            <div className="reveal-left">
              <div className="rt-section-label">How to Reach Us</div>
              <h2 className="contact-heading">We'd Love to<br />Hear From You</h2>
              <p className="contact-copy">
                Whether you have a question, need a quote or want to plan something completely bespoke - our team is ready.
              </p>

              {CONTACTS.map((contact) => (
                <div className="contact-info-item" key={contact.label}>
                  <div className="contact-info-icon">{contact.icon}</div>
                  <div>
                    <div className="contact-info-label">{contact.label}</div>
                    <div className="contact-info-value">{contact.value}</div>
                    <div className="contact-info-sub">{contact.sub}</div>
                  </div>
                </div>
              ))}

              <div className="contact-map-section">
                <div className="rt-section-label contact-label-spaced">Find Our Office</div>
                <div className="contact-map-wrap">
                  <iframe
                    title="React Travel Office - London"
                    src="https://maps.google.com/maps?q=EC1A+1BB+London+UK&t=m&z=14&ie=UTF8&iwloc=&output=embed"
                    width="100%"
                    height="260"
                    className="contact-map-frame"
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className="contact-map-link-wrap">
                  <a className="contact-map-link" href="https://maps.google.com/?q=EC1A+1BB+London+UK" target="_blank" rel="noopener noreferrer">
                    Open in Google Maps
                  </a>
                </div>
              </div>
            </div>

            <div className="reveal-right">
              <div className="contact-form-card">
                <div className="rt-section-label contact-form-label">Send a Message</div>
                <h3 className="contact-form-title">Tell Us About Your Dream Trip</h3>

                {status.msg && (
                  <div className={`contact-status ${status.type}`}>
                    <span className="contact-status-icon">{status.type === 'success' ? 'OK' : '!'}</span>
                    {status.msg}
                  </div>
                )}

                <form className="contact-form" onSubmit={submit}>
                  <div className="contact-fields-row">
                    {FORM_FIELDS.map((field) => (
                      <div key={field.name}>
                        <label className="contact-field-label">{field.label}</label>
                        <input
                          type={field.type}
                          name={field.name}
                          value={form[field.name]}
                          onChange={handleChange}
                          placeholder={field.placeholder}
                          required
                          className="rt-input"
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="contact-field-label">{t('contact.subject')}</label>
                    <select name="subject" value={form.subject} onChange={handleChange} required className="rt-input contact-select">
                      <option value="">{t('contact.subject')}</option>
                      {SUBJECTS.map((subject) => (
                        <option key={subject}>{subject}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="contact-field-label">{t('contact.message')}</label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      placeholder={t('contact.message')}
                      required
                      minLength={10}
                      className="rt-input contact-textarea"
                      rows={5}
                    />
                  </div>

                  <button type="submit" className="contact-submit-button btn-glow btn-glow-primary" disabled={loading}>
                    {loading ? (
                      <>
                        <div className="contact-spinner" />
                        {t('contact.sending')}
                      </>
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                        {t('contact.send')}
                      </>
                    )}
                  </button>

                  <p className="contact-privacy">
                    By submitting you agree to our Privacy Policy. We never share your details with third parties.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rt-section rt-section-alt">
        <div className="contact-faq-wrap">
          <div className="rt-section-header reveal">
            <div className="rt-section-label">FAQ</div>
            <h2 className="rt-section-title">Frequently Asked Questions</h2>
            <p className="rt-section-subtitle">Everything you need to know before you book.</p>
          </div>
          {FAQ.map((item, index) => (
            <FaqItem key={item.q} q={item.q} a={item.a} idx={index} />
          ))}
        </div>
      </section>
    </div>
  );
}
