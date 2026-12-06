import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HeroSection from '../../Components/HeroSection/HeroSection.jsx';
import { get_published_destinations_service, getImageUrl } from '../../Services/Destinations.jsx';
import { useRevealAll } from '../../hooks/useScrollReveal.js';
import './Home.css';

const Icon = {
  Map: () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  Calendar: () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Star: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  Arrow: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>,
  Globe: () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>,
  Shield: () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  Heart: () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>,
  Award: () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>,
  Plane: () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21 4 19.5 2.5S18 2 16.5 3.5L13 7 4.8 5.2l-1.4 1.4 7 3-3 3-3-1-1 1 3 2 2 3 1-1-1-3 3-3 3 7z"/></svg>,
};

function AnimatedNumber({ target, suffix = '' }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const animated = useRef(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !animated.current) {
        animated.current = true;
        let start = 0;
        const step = target / 60;
        const timer = setInterval(() => {
          start = Math.min(start + step, target);
          setVal(Math.floor(start));
          if (start >= target) clearInterval(timer);
        }, 25);
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

function DestCard({ dest, onClick, t }) {
  const img = getImageUrl(dest.image);
  return (
    <div className="rt-dest-card reveal" onClick={onClick}>
      <div className="rt-dest-img" style={{ backgroundImage: img ? `url(${img})` : 'linear-gradient(135deg,#6366f1,#0ea5e9)' }}>
        <div className="rt-dest-img-overlay" />
        <div className="rt-dest-continent">{dest.continent?.toUpperCase()}</div>
        {dest.featured && <div className="rt-dest-featured-badge">★ {t('home.featured')}</div>}
      </div>
      <div className="rt-dest-body">
        <div className="rt-dest-title">{dest.title}</div>
        <div className="rt-dest-location">
          <Icon.Map /> {dest.location}
        </div>
        <div className="rt-dest-footer">
          <div className="rt-dest-nights">{dest.nights} {t('home.nights')}</div>
          <div className="rt-dest-price">{t('home.from')} {dest.priceFrom}</div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [destinations, setDestinations] = useState([]);
  const [activeContinent, setActiveContinent] = useState('all');

  useRevealAll();

  useEffect(() => {
    get_published_destinations_service()
      .then(r => setDestinations(r.data || []))
      .catch(() => {});
  }, []);

  const continents = ['all', 'europe', 'asia', 'africa'];
  const filtered = activeContinent === 'all' ? destinations.slice(0, 9) :
    destinations.filter(d => d.continent === activeContinent).slice(0, 9);
  const featured = destinations.filter(d => d.featured).slice(0, 3);

  return (
    <div className="rt-home page-enter">
      <HeroSection />

      <div className="rt-marquee-strip">
        {[1, 2].map(k => (
          <div key={k} className="rt-marquee-track" style={{ animationDelay: k === 2 ? '-17s' : '0s' }}>
            {[
              { num: 25, suf: '+', label: 'Destinations' },
              { num: 12000, suf: '+', label: 'Happy Travellers' },
              { num: 15, suf: 'yrs', label: 'Experience' },
              { num: 98, suf: '%', label: 'Satisfaction Rate' },
              { num: 50, suf: '+', label: 'Expert Guides' },
              { num: 3, suf: '', label: 'Continents' },
            ].map((s, i) => (
              <div key={i} className="rt-marquee-item">
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 800, color: 'var(--accent)', lineHeight: 1 }}>
                    {s.num}{s.suf}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', letterSpacing: 2, textTransform: 'uppercase', marginTop: 4 }}>{s.label}</div>
                </div>
                <div className="rt-marquee-divider" />
              </div>
            ))}
          </div>
        ))}
      </div>

      <section className="rt-section rt-section-alt glow-bg">
        <div className="rt-container">
          <div className="rt-section-header reveal">
            <div className="rt-section-label">{t('home.whyTitle')}</div>
            <h2 className="rt-section-title">{t('home.whyTitle')}</h2>
            <p className="rt-section-subtitle">{t('home.whySubtitle')}</p>
          </div>

          <div className="rt-features-grid">
            {[
              { Icon: Icon.Globe,  title: 'Global Reach',       text: 'From European city breaks to exotic Asian retreats — we cover every corner of the globe with curated experiences.' },
              { Icon: Icon.Shield, title: 'Book with Confidence', text: 'ATOL-protected holidays, 24/7 support and complete price transparency. Your peace of mind is our priority.' },
              { Icon: Icon.Heart,  title: 'Tailored for You',   text: 'Every itinerary is hand-crafted around your preferences, budget and travel style. No cookie-cutter packages here.' },
              { Icon: Icon.Award,  title: 'Award-Winning',      text: 'Recognised by Travel Weekly and Which? Magazine as one of the UK\'s top independent travel operators.' },
            ].map((f, i) => (
              <div key={f.title} className={`rt-feature-card reveal reveal-d${i + 1}`}>
                <div className="rt-feature-icon">
                  <f.Icon />
                </div>
                <h3 className="rt-feature-title">{f.title}</h3>
                <p className="rt-feature-text">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="rt-section">
          <div className="rt-container">
            <div className="rt-section-header reveal">
              <div className="rt-section-label">{t('home.featured')}</div>
              <h2 className="rt-section-title">{t('home.featuredTitle')}</h2>
              <p className="rt-section-subtitle">{t('home.featuredSubtitle')}</p>
            </div>
            <div className="rt-featured-grid">
              {featured.map((d, i) => (
                <div key={d.id} className={`rt-featured-card ${i === 0 ? 'rt-featured-large' : ''} reveal reveal-d${i+1}`}
                  style={{ backgroundImage: `url(${getImageUrl(d.image)})`, cursor:'pointer' }}
                  onClick={() => navigate(`/destinations/view/${d.id}`)}>
                  <div className="rt-featured-overlay" />
                  <div className="rt-featured-content">
                    <div className="rt-featured-label">{d.continent?.toUpperCase()}</div>
                    <div className="rt-featured-title">{d.title}</div>
                    <div className="rt-featured-sub">{d.location} · {d.nights} {t('home.nights')}</div>
                    <div className="rt-featured-price">{t('home.from')} {d.priceFrom}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="rt-section rt-section-alt">
        <div className="rt-container">
          <div className="rt-section-header reveal">
            <div className="rt-section-label">{t('home.allDestinations')}</div>
            <h2 className="rt-section-title">{t('home.allDestinations')}</h2>
            <p className="rt-section-subtitle">{t('home.heroSubtitle')}</p>
          </div>

          <div className="rt-continent-tabs reveal">
            {continents.map(c => (
              <button key={c} className={`rt-continent-tab ${activeContinent === c ? 'active' : ''}`}
                onClick={() => setActiveContinent(c)}>
                {c === 'all' ? t('home.allDestinations') : c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>

          <div className="rt-dest-grid">
            {filtered.map((d, i) => (
              <DestCard key={d.id} dest={d} t={t}
                onClick={() => navigate(`/destinations/view/${d.id}`)} />
            ))}
          </div>

          <div className="text-center mt-5 reveal">
            <button className="btn-glow btn-glow-primary" onClick={() => navigate('/destinations')}>
              <Icon.Globe /> {t('home.viewAll')}
            </button>
          </div>
        </div>
      </section>

      <section className="rt-parallax-cta parallax-hero"
        style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1600&q=80)' }}>
        <div className="rt-parallax-overlay" />
        <div className="rt-parallax-content reveal">
          <div className="rt-section-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Your Journey Starts Here</div>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(2rem,5vw,4rem)', color: '#fff', fontWeight: 900, marginBottom: 20, letterSpacing: '-0.02em' }}>
            Ready to See the World?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 18, maxWidth: 500, margin: '0 auto 36px', lineHeight: 1.7 }}>
            Talk to one of our travel experts today and let us build your dream holiday from scratch.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-glow btn-glow-primary" onClick={() => navigate('/contact')}>
              <Icon.Plane /> Plan My Trip
            </button>
            <button className="btn-glow btn-glow-outline" onClick={() => navigate('/destinations')}>
              <Icon.Globe /> Browse Destinations
            </button>
          </div>
        </div>
      </section>

      <section className="rt-section rt-section-alt">
        <div className="rt-container">
          <div className="rt-section-header reveal">
            <div className="rt-section-label">{t('home.styleLabel')}</div>
            <h2 className="rt-section-title">{t('home.styleTitle')}</h2>
          </div>
          <div className="rt-holiday-types">
            {[
              { label: t('home.cityBreaks'), img: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=400&q=80', link: '/city-breaks' },
              { label: t('home.beachSun'), img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80', link: '/holidays' },
              { label: t('home.adventure'), img: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=400&q=80', link: '/holidays' },
              { label: t('home.luxuryEscapes'), img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80', link: '/holidays' },
              { label: t('home.familyHolidays'), img: 'https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=400&q=80', link: '/holidays' },
              { label: t('home.allInclusive'), img: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&q=80', link: '/holidays' },
            ].map((t, i) => (
              <button key={t.label} className={`rt-holiday-type reveal reveal-d${(i % 4) + 1}`}
                style={{ backgroundImage: `url(${t.img})` }}
                onClick={() => navigate(t.link)}>
                <div className="rt-holiday-type-overlay" />
                <span className="rt-holiday-type-label">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
