import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { get_published_destinations_service, getImageUrl } from '../../Services/Destinations.jsx';
import { useRevealAll } from '../../hooks/useScrollReveal.js';
import BookingModal from '../../Components/BookingModal/BookingModal.jsx';
import { useSavedTrips } from '../../Context/SavedTripsContext.jsx';
import './Holidays.css';

const IC = {
  Plane:  () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>,
  Map:    () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  Star:   () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  Arrow:  () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>,
  Cal:    () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Moon:   () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>,
  ChevL:  () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>,
  ChevR:  () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>,
};

/* ── usePerPage: responsive cards per screen ── */
function getPerPage() {
  if (typeof window === 'undefined') return 3;
  const w = window.innerWidth;
  if (w < 480)  return 1;
  if (w < 768)  return 1;
  if (w < 1024) return 2;
  return 3;
}
function usePerPage() {
  const [perPage, setPerPage] = useState(getPerPage);
  useEffect(() => {
    const update = () => setPerPage(getPerPage());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return perPage;
}

/* ── Smooth Carousel ── */
function SmoothCarousel({ items }) {
  const navigate = useNavigate();
  const { toggle, isSaved } = useSavedTrips();
  const [idx, setIdx] = useState(0);
  const [bookingDest, setBookingDest] = useState(null);
  const viewportRef = useRef(null);
  const perPage = usePerPage();
  const maxIdx = Math.max(0, items.length - perPage);
  const [vpWidth, setVpWidth] = useState(0);

  // Measure viewport on mount + resize
  useLayoutEffect(() => {
    const measure = () => {
      if (viewportRef.current) setVpWidth(viewportRef.current.offsetWidth);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Reset idx when perPage changes
  useEffect(() => { setIdx(i => Math.min(i, Math.max(0, items.length - perPage))); }, [perPage, items.length]);

  useEffect(() => {
    if (!items.length) return;
    const t = setInterval(() => setIdx(i => (i >= maxIdx ? 0 : i + 1)), 4500);
    return () => clearInterval(t);
  }, [items.length, maxIdx]);

  const gap = 16;
  const cardW  = vpWidth > 0 ? (vpWidth - gap * (perPage - 1)) / perPage : 300;
  const offset = -(idx * (cardW + gap));

  return (
    <div className="hl-carousel-wrap">
      <button className={`hl-carousel-btn prev ${idx === 0 ? 'disabled' : ''}`} onClick={() => idx > 0 && setIdx(i=>i-1)}><IC.ChevL /></button>
      <div className="hl-carousel-viewport" ref={viewportRef}>
        <div className="hl-carousel-track" style={{ transform:`translateX(${offset}px)`, transition:'transform 0.55s cubic-bezier(0.16,1,0.3,1)', gap:`${gap}px` }}>
          {items.map(d => {
            const img = getImageUrl(d.image);
            return (
              <div key={d.id} className="hl-dest-card" onClick={() => navigate(`/destinations/view/${d.id}`)} style={{ flex:`0 0 ${cardW}px`, width:`${cardW}px` }}>
                <div className="hl-dest-img" style={{ backgroundImage: img ? `url(${img})` : undefined }}>
                  <div className="hl-dest-img-overlay" />
                  {d.featured && <div className="hl-badge-featured">★ Featured</div>}
                  <div className="hl-badge-continent">{d.continent?.toUpperCase()}</div>
                  <div className="hl-dest-price-overlay">From {d.priceFrom}</div>
                </div>
                <div className="hl-dest-body">
                  <h3 className="hl-dest-title">{d.title}</h3>
                  <div className="hl-dest-loc"><IC.Map /> {d.location}</div>
                  <div className="hl-dest-meta">
                    <span><IC.Moon /> {d.nights} nights</span>
                    {d.rating && <span className="hl-rating"><IC.Star /> {d.rating}</span>}
                  </div>
                  <button className="hl-book-btn" onClick={() => setBookingDest(d)}>
                    Book Now <IC.Arrow />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <button className={`hl-carousel-btn next ${idx >= maxIdx ? 'disabled' : ''}`} onClick={() => idx < maxIdx && setIdx(i=>i+1)}><IC.ChevR /></button>
      <div className="hl-carousel-dots">
        {Array.from({length: maxIdx+1}).map((_,i) => (
          <button key={i} className={`hl-dot ${i===idx?'active':''}`} onClick={() => setIdx(i)} />
        ))}
      </div>
      {bookingDest && <BookingModal destination={bookingDest} onClose={() => setBookingDest(null)} />}
    </div>
  );
}

/* ── Parallax Section Banner ── */
function SectionBanner({ image, label, title, subtitle }) {
  return (
    <div className="hl-section-banner parallax-hero" style={{ backgroundImage:`url(${image})` }}>
      <div className="hl-section-banner-overlay" />
      <div className="hl-section-banner-content">
        <div className="rt-section-label" style={{ color:'rgba(255,255,255,0.7)' }}>{label}</div>
        <h2 className="hl-section-banner-title reveal">{title}</h2>
        <p className="hl-section-banner-sub">{subtitle}</p>
      </div>
    </div>
  );
}

export default function Holidays() {
  const navigate = useNavigate();
  const { toggle, isSaved } = useSavedTrips();
  const [dests, setDests] = useState([]);
  const [loading, setLoading] = useState(true);
  useRevealAll();

  useEffect(() => {
    get_published_destinations_service().then(r => setDests(r.data || [])).catch(()=>{}).finally(() => setLoading(false));
  }, []);

  const europe = dests.filter(d => d.continent === 'europe');
  const asia   = dests.filter(d => d.continent === 'asia');
  const africa = dests.filter(d => d.continent === 'africa');

  const types = [
    { icon:'🏖', title:'Beach & Sun', sub:'Turquoise waters & white sand', color:'#0ea5e9' },
    { icon:'🏙', title:'City Breaks', sub:'Culture, cuisine & nightlife',  color:'#6366f1' },
    { icon:'🧭', title:'Adventure',   sub:'Trekking, safaris & beyond',   color:'#10b981' },
    { icon:'⭐', title:'Luxury',      sub:'5-star resorts & VIP service', color:'#f59e0b' },
    { icon:'👨‍👩‍👧‍👦', title:'Family',  sub:'Fun for every age group',     color:'#ec4899' },
    { icon:'🎭', title:'Culture',     sub:'History, arts & local life',   color:'#8b5cf6' },
  ];

  const deals = [
    { badge:'EARLY BIRD',  title:'Book 6 Months Ahead', sub:'Save up to 30%',      img:'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=700&q=80' },
    { badge:'LAST MINUTE', title:'Last Minute Deals',   sub:'Spontaneous savings', img:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80' },
    { badge:'GROUP',       title:'Group Discounts',     sub:'10+ people exclusive', img:'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80' },
  ];

  const testimonials = [
    { name:'Sarah M.', loc:'London', stars:5, text:'Absolutely incredible trip to Bali. Everything was perfectly organised. Will definitely book again!' },
    { name:'James K.', loc:'Manchester', stars:5, text:'Our Paris city break was magical. The hotel was stunning and the team so helpful throughout.' },
    { name:'Aisha R.', loc:'Birmingham', stars:5, text:'The Maldives package was worth every penny. Pure paradise — thank you ReactTravel!' },
  ];

  return (
    <div className="hl-page page-enter">

      {/* ── HERO ── */}
      <div className="hl-hero parallax-hero" style={{ backgroundImage:'url(https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=85)' }}>
        <div className="hl-hero-overlay" />
        <div className="hl-hero-content">
          <div className="rt-section-label reveal" style={{ color:'rgba(255,255,255,0.75)' }}>
            <span style={{ display:'inline-block',width:32,height:1,background:'rgba(255,255,255,0.5)',marginRight:10,verticalAlign:'middle'}}/>
            Holiday Packages 2025
          </div>
          <h1 className="hl-hero-title reveal reveal-d1">
            Your Perfect Holiday<br/>
            <em style={{ fontStyle:'italic', color:'rgba(255,255,255,0.82)' }}>Starts Here</em>
          </h1>
          <p className="hl-hero-sub reveal reveal-d2">
            Hand-crafted holidays across Europe, Asia &amp; Africa.<br/>ATOL protected · All-inclusive options · 24/7 expert support
          </p>
          <div className="hl-hero-actions reveal reveal-d3">
            <button className="btn-glow btn-glow-primary" onClick={() => navigate('/destinations')}>
              <IC.Plane /> Explore Destinations
            </button>
            <button className="btn-glow btn-glow-outline" onClick={() => navigate('/contact')}>
              <IC.Cal /> Get a Quote
            </button>
          </div>
          <div className="hl-hero-stats reveal reveal-d4">
            {[['25+','Destinations'],['12K+','Travellers'],['98%','Satisfaction'],['24/7','Support']].map(([n,l])=>(
              <div key={l} className="hl-hero-stat"><strong>{n}</strong><span>{l}</span></div>
            ))}
          </div>
        </div>
        <div className="hl-scroll-arrow">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
        </div>
      </div>

      {/* ── HOLIDAY TYPES ── */}
      <section className="rt-section rt-section-alt">
        <div className="rt-container">
          <div className="rt-section-header reveal">
            <div className="rt-section-label">Browse by Style</div>
            <h2 className="rt-section-title">Find Your Perfect Holiday</h2>
            <p className="rt-section-subtitle">Whether you dream of white sand beaches, vibrant city culture or wild safari adventures — we have it all.</p>
          </div>
          <div className="hl-types-grid">
            {types.map((t,i) => (
              <button key={t.title} className={`hl-type-card reveal reveal-d${(i%4)+1}`}
                style={{ '--type-color': t.color }}
                onClick={() => navigate('/destinations')}>
                <span className="hl-type-icon">{t.icon}</span>
                <h3 className="hl-type-title">{t.title}</h3>
                <p className="hl-type-sub">{t.sub}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── EUROPE ── */}
      <section className="rt-section">
        <SectionBanner image="https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1400&q=80"
          label="Paris · London · Amsterdam · Rome" title="European Escapes"
          subtitle="Iconic cities, timeless culture and unforgettable memories across Europe" />
        <div className="rt-container" style={{ marginTop:48 }}>
          <div className="hl-section-header-inline reveal">
            <div><div className="rt-section-label">Our Collection</div><h2 className="rt-section-title" style={{marginBottom:0}}>European Holidays</h2></div>
            <button className="hl-view-all" onClick={()=>navigate('/destinations')}>View All <IC.Arrow /></button>
          </div>
          {loading ? <Shimmer /> : europe.length ? <SmoothCarousel items={europe} /> : <Empty />}
        </div>
      </section>

      {/* ── DEALS ── */}
      <section className="hl-deals-section rt-section-alt">
        <div className="rt-container">
          <div className="rt-section-header reveal">
            <div className="rt-section-label">Limited Time Offers</div>
            <h2 className="rt-section-title">Special Deals &amp; Savings</h2>
          </div>
          <div className="hl-deals-grid">
            {deals.map((d,i) => (
              <div key={d.title} className="hl-deal-card" style={{backgroundImage:`url(${d.img})`}}>
                <div className="hl-deal-overlay" />
                <div className="hl-deal-content">
                  <span className="hl-deal-badge">{d.badge}</span>
                  <h3 className="hl-deal-title">{d.title}</h3>
                  <p className="hl-deal-sub">{d.sub}</p>
                  <button className="btn-glow btn-glow-outline hl-enquire-btn" onClick={()=>navigate('/contact')}>Enquire Now</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ASIA ── */}
      <section className="rt-section">
        <SectionBanner image="https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1400&q=80"
          label="Bali · Thailand · Maldives · Malaysia" title="Asian Paradise"
          subtitle="Sacred temples, pristine beaches and the warmth of South-East Asian hospitality" />
        <div className="rt-container" style={{ marginTop:48 }}>
          <div className="hl-section-header-inline reveal">
            <div><div className="rt-section-label">Tropical &amp; Exotic</div><h2 className="rt-section-title" style={{marginBottom:0}}>Asian Holidays</h2></div>
            <button className="hl-view-all" onClick={()=>navigate('/destinations')}>View All <IC.Arrow /></button>
          </div>
          {loading ? <Shimmer /> : asia.length ? <SmoothCarousel items={asia} /> : <Empty />}
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="rt-section rt-section-alt">
        <div className="rt-container">
          <div className="rt-section-header reveal">
            <div className="rt-section-label">Real Reviews</div>
            <h2 className="rt-section-title">What Our Guests Say</h2>
            <p className="rt-section-subtitle">Over 12,000 happy travellers trust ReactTravel. Here's what some of them had to say.</p>
          </div>
          <div className="hl-testimonials">
            {testimonials.map((t,i) => (
              <div key={t.name} className={`hl-testimonial reveal reveal-d${i+1}`}>
                <div className="hl-stars">{Array(t.stars).fill(0).map((_,j)=><IC.Star key={j}/>)}</div>
                <p className="hl-testimonial-text">"{t.text}"</p>
                <div className="hl-testimonial-author">
                  <div className="hl-testimonial-avatar">{t.name[0]}</div>
                  <div className="hl-deal-location">
                    <strong>{t.name}</strong>
                    <div className="hl-deal-location-sub">{t.loc}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AFRICA ── */}
      <section className="rt-section">
        <SectionBanner image="https://images.unsplash.com/photo-1548013146-72479768bada?w=1400&q=80"
          label="Egypt · Morocco · Sahara Desert" title="African Adventure"
          subtitle="Ancient wonders, endless deserts and vibrant North African culture" />
        <div className="rt-container" style={{ marginTop:48 }}>
          <div className="hl-section-header-inline reveal">
            <div><div className="rt-section-label">Exotic &amp; Authentic</div><h2 className="rt-section-title" style={{marginBottom:0}}>African Holidays</h2></div>
            <button className="hl-view-all" onClick={()=>navigate('/destinations')}>View All <IC.Arrow /></button>
          </div>
          {loading ? <Shimmer /> : africa.length ? <SmoothCarousel items={africa} /> : <Empty />}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="hl-cta-section parallax-hero">
        <div className="hl-cta-overlay" />
        <div className="hl-cta-content reveal">
          <div className="rt-section-label hl-section-label-light">Start Planning Today</div>
          <h2 className="hl-cta-title">Ready for Your Next Adventure?</h2>
          <p className="hl-cta-subtitle">Talk to our experts and get a tailor-made holiday package — any budget, any destination, any date.</p>
          <div className="hl-cta-buttons">
            <button className="btn-glow btn-glow-primary" onClick={()=>navigate('/contact')}><IC.Cal/> Plan My Holiday</button>
            <button className="btn-glow btn-glow-outline" onClick={()=>navigate('/destinations')}><IC.Plane/> Browse Destinations</button>
          </div>
        </div>
      </section>
    </div>
  );
}

function Shimmer() {
  return (
    <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:24}}>
      {[1,2,3].map(i=><div key={i} style={{background:'var(--bg-card)',borderRadius:20,height:340,border:'1px solid var(--border)',animation:'shimmer 1.5s ease-in-out infinite'}}/>)}
      <style>{'@keyframes shimmer{0%,100%{opacity:1}50%{opacity:0.5}}'}</style>
    </div>
  );
}
function Empty() { return <div style={{textAlign:'center',padding:'60px 0',color:'var(--text-muted)'}}>No destinations available yet.</div>; }
