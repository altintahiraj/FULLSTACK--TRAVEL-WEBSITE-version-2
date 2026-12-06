import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { get_published_destinations_service, getImageUrl } from '../../Services/Destinations.jsx';
import { useRevealAll } from '../../hooks/useScrollReveal.js';
import BookingModal from '../../Components/BookingModal/BookingModal.jsx';
import { useSavedTrips } from '../../Context/SavedTripsContext.jsx';
import './CityBreaks.css';

const IC = {
  Map:    () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  Star:   () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  Arrow:  () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>,
  Night:  () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>,
  ChevL:  () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>,
  ChevR:  () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>,
  Plane:  () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>,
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

/* ── Auto-scrolling city cards carousel ── */
function CityCarousel({ items }) {
  const [idx, setIdx] = useState(0);
  const [booking, setBooking] = useState(null);
  const { toggle, isSaved } = useSavedTrips();
  const navigate = useNavigate();
  const viewportRef = useRef(null);
  const perPage = usePerPage();
  const max = Math.max(0, items.length - perPage);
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

  useEffect(() => { setIdx(i => Math.min(i, Math.max(0, items.length - perPage))); }, [perPage, items.length]);

  useEffect(() => {
    if (!items.length) return;
    const t = setInterval(() => setIdx(i => i >= max ? 0 : i + 1), 4500);
    return () => clearInterval(t);
  }, [items.length, max]);

  const gap   = 16;
  const cw    = vpWidth > 0 ? (vpWidth - gap * (perPage - 1)) / perPage : 300;
  const offset = -(idx * (cw + gap));

  return (
    <div className="cb-carousel-wrap">
      <button className={`cb-carousel-btn prev ${idx===0?'disabled':''}`} onClick={()=>idx>0&&setIdx(i=>i-1)}><IC.ChevL/></button>
      <div className="cb-carousel-viewport" ref={viewportRef}>
        <div className="cb-carousel-track" style={{ transform:`translateX(${offset}px)`, transition:'transform 0.55s cubic-bezier(0.16,1,0.3,1)', gap:`${gap}px` }}>
          {items.map(d => {
            const img = getImageUrl(d.image);
            return (
              <div key={d.id} className="cb-card" onClick={()=>navigate(`/destinations/view/${d.id}`)} style={{ flex:`0 0 ${cw}px`, width:`${cw}px`, cursor:'pointer', position:'relative' }}>
                <div className="cb-card-img" style={{backgroundImage: img?`url(${img})`:'linear-gradient(135deg,#6366f1,#0ea5e9)'}}>
                  <div className="cb-card-img-overlay"/>
                  {d.featured && <div className="cb-badge-top" style={{background:'linear-gradient(135deg,#f59e0b,#f97316)'}}>★ Featured</div>}
                  {/* Favourite button */}
                  <button onClick={e=>{e.stopPropagation();toggle({key:`dest:${d.id}`,title:d.title,location:d.location,priceFrom:d.priceFrom,nights:d.nights,image:getImageUrl(d.image),type:'destination'});}}
                    style={{position:'absolute',top:12,right:12,width:34,height:34,borderRadius:'50%',background:isSaved(`dest:${d.id}`)?'rgba(239,68,68,0.9)':'rgba(255,255,255,0.22)',backdropFilter:'blur(8px)',border:'1.5px solid rgba(255,255,255,0.4)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',zIndex:5,transition:'all 0.2s'}}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill={isSaved(`dest:${d.id}`)?"#fff":"none"} stroke="#fff" strokeWidth="2.2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
                  </button>
                  <div className="cb-card-location"><IC.Map/> {d.location}</div>
                  <div className="cb-card-price">From {d.priceFrom}</div>
                </div>
                <div className="cb-card-body">
                  <h3 className="cb-card-title">{d.title}</h3>
                  <div className="cb-card-meta">
                    <span className="cb-nights"><IC.Night/> {d.nights} nights</span>
                    {d.rating && <span className="cb-rating"><IC.Star/> {d.rating}</span>}
                  </div>
                  <div style={{display:'flex',gap:8}}>
                    <button className="cb-book-btn" style={{flex:1,fontSize:12}} onClick={e=>{e.stopPropagation();navigate(`/destinations/view/${d.id}`);}}>View Details</button>
                    <button className="cb-book-btn" style={{flex:1,fontSize:12,background:'linear-gradient(135deg,#6366f1,#0ea5e9)'}} onClick={e=>{e.stopPropagation();setBooking(d);}}>Book Now <IC.Arrow/></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <button className={`cb-carousel-btn next ${idx>=max?'disabled':''}`} onClick={()=>idx<max&&setIdx(i=>i+1)}><IC.ChevR/></button>
      <div className="cb-dots">
        {Array.from({length:max+1}).map((_,i)=><button key={i} className={`cb-dot ${i===idx?'active':''}`} onClick={()=>setIdx(i)}/>)}
      </div>
      {booking && <BookingModal destination={booking} onClose={()=>setBooking(null)}/>}
    </div>
  );
}

/* ── Full-bleed city hero (non-parallax for individual cities) ── */
function CityHero({ city, image, tagline, nights, from }) {
  return (
    <div className="cb-city-hero parallax-hero" style={{backgroundImage:`url(${image})`}}>
      <div className="cb-city-hero-overlay"/>
      <div className="cb-city-hero-content">
        <div className="rt-section-label reveal" style={{color:'rgba(255,255,255,0.7)'}}>City Break</div>
        <h2 className="cb-city-hero-title reveal">{city}</h2>
        <p className="cb-city-hero-tagline reveal">{tagline}</p>
        <div className="cb-city-hero-badges reveal">
          <span className="cb-badge"><IC.Night/> From {nights} nights</span>
          <span className="cb-badge" style={{background:'rgba(99,102,241,0.7)'}}>From {from}</span>
        </div>
      </div>
    </div>
  );
}

/* ── What's Included strip ── */
function IncludesStrip() {
  const items = [
    { icon:'✈', label:'Return Flights',    sub:'Direct & connecting' },
    { icon:'🏨', label:'Hotel',             sub:'3, 4 & 5 star' },
    { icon:'🚕', label:'Airport Transfers', sub:'Door to door' },
    { icon:'🎫', label:'City Pass',         sub:'Top attractions' },
    { icon:'🍽', label:'Breakfast',         sub:'Daily included' },
    { icon:'📞', label:'24/7 Support',      sub:'Always available' },
  ];
  return (
    <div className="cb-includes-strip">
      <div className="rt-container">
        <div className="cb-includes-grid">
          {items.map((it,i)=>(
            <div key={it.label} className={`cb-include-item reveal reveal-d${(i%4)+1}`}>
              <span className="cb-include-icon">{it.icon}</span>
              <div>
                <div className="cb-include-label">{it.label}</div>
                <div className="cb-include-sub">{it.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CityBreaks() {
  const navigate = useNavigate();
  const [dests, setDests] = useState([]);
  const [loading, setLoading] = useState(true);
  useRevealAll();

  useEffect(() => {
    get_published_destinations_service().then(r=>setDests(r.data||[])).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  /* Filter city break destinations — use Europe for city breaks */
  const cityBreaks = dests.filter(d => d.continent === 'europe');
  const amsterdam  = dests.filter(d => d.location?.toLowerCase().includes('amsterdam'));
  const london     = dests.filter(d => d.location?.toLowerCase().includes('london'));
  const paris      = dests.filter(d => d.location?.toLowerCase().includes('paris') || d.location?.toLowerCase().includes('france'));
  const all        = cityBreaks;

  const cities = [
    { name:'Amsterdam', img:'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=1400&q=80', desc:'Charming canals, world-class museums and vibrant nightlife in the heart of Europe.', nights:'2-4', from:'£299' },
    { name:'London',    img:'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1400&q=80', desc:'Iconic landmarks, theatre, shopping and incredible food in a city that never stops.', nights:'2-3', from:'£249' },
    { name:'Paris',     img:'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1400&q=80', desc:'The Eiffel Tower, Louvre, Champs-Élysées and the finest cuisine in the world.', nights:'3-5', from:'£349' },
    { name:'Rome',      img:'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1400&q=80', desc:'The Colosseum, Vatican City, breathtaking piazzas and authentic Italian cuisine.', nights:'3-5', from:'£329' },
    { name:'Barcelona', img:'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=1400&q=80', desc:'Gaudí architecture, beaches, tapas and vibrant street life along Las Ramblas.', nights:'3-4', from:'£319' },
    { name:'Prague',    img:'https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=1400&q=80', desc:'Fairy-tale castle, cobblestone streets and some of the world\'s best craft beer.', nights:'3-4', from:'£279' },
  ];

  return (
    <div className="cb-page page-enter">

      {/* ── HERO ── */}
      <div className="cb-hero parallax-hero" style={{backgroundImage:'url(https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=1920&q=85)'}}>
        <div className="cb-hero-overlay"/>
        <div className="cb-hero-content">
          <div className="rt-section-label reveal" style={{color:'rgba(255,255,255,0.75)'}}>
            <span style={{display:'inline-block',width:32,height:1,background:'rgba(255,255,255,0.5)',marginRight:10,verticalAlign:'middle'}}/>
            European City Breaks
          </div>
          <h1 className="cb-hero-title reveal reveal-d1">
            Discover Europe's<br/>
            <em style={{fontStyle:'italic',color:'rgba(255,255,255,0.82)'}}>Most Iconic Cities</em>
          </h1>
          <p className="cb-hero-sub reveal reveal-d2">
            Short breaks packed with culture, cuisine and unforgettable memories.<br/>Amsterdam · London · Paris · Rome · Barcelona · Prague
          </p>
          <div className="cb-hero-actions reveal reveal-d3">
            <button className="btn-glow btn-glow-primary" onClick={()=>navigate('/destinations')}>
              <IC.Plane/> Browse City Breaks
            </button>
            <button className="btn-glow btn-glow-outline" onClick={()=>navigate('/contact')}>
              Get a Quote
            </button>
          </div>
        </div>
      </div>

      {/* ── WHAT'S INCLUDED ── */}
      <IncludesStrip/>

      {/* ── CITY GRID ── */}
      <section className="rt-section rt-section-alt">
        <div className="rt-container">
          <div className="rt-section-header reveal">
            <div className="rt-section-label">Where to Go</div>
            <h2 className="rt-section-title">Choose Your City</h2>
            <p className="rt-section-subtitle">Six incredible European cities, hand-picked for their culture, charm and unforgettable experiences.</p>
          </div>
          <div className="cb-city-grid">
            {cities.map((c,i)=>(
              <div key={c.name} className={`cb-city-tile ${i===0||i===3?'cb-city-large':''} reveal reveal-d${(i%4)+1}`}
                style={{backgroundImage:`url(${c.img})`, backgroundSize:'cover', backgroundPosition:'center', cursor:'pointer'}}
                onClick={()=>navigate('/destinations')}>
                <div className="cb-city-tile-overlay"/>
                <div className="cb-city-tile-content">
                  <h3 className="cb-city-tile-name">{c.name}</h3>
                  <p className="cb-city-tile-desc">{c.desc}</p>
                  <div className="cb-city-tile-meta">
                    <span><IC.Night/> {c.nights} nights</span>
                    <span>from {c.from}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AMSTERDAM CAROUSEL ── */}
      <section className="rt-section">
        <CityHero city="Amsterdam" image="https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=1400&q=80"
          tagline="Canal cruises, Rijksmuseum, tulip fields and world-class nightlife" nights="2" from="£299"/>
        <div className="rt-container" style={{marginTop:48}}>
          <div className="cb-section-hdr reveal">
            <div><div className="rt-section-label">Netherlands</div><h2 className="rt-section-title" style={{marginBottom:0}}>Amsterdam Hotels</h2></div>
            <button className="cb-view-all" onClick={()=>navigate('/destinations')}>View All <IC.Arrow/></button>
          </div>
          {loading ? <CBShimmer/> : (amsterdam.length ? <CityCarousel items={amsterdam}/> : <CityCarousel items={cityBreaks.slice(0,6)}/>)}
        </div>
      </section>

      {/* ── LONDON CAROUSEL ── */}
      <section className="rt-section rt-section-alt">
        <CityHero city="London" image="https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1400&q=80"
          tagline="Buckingham Palace, the West End, iconic pubs and world-class dining" nights="2" from="£249"/>
        <div className="rt-container" style={{marginTop:48}}>
          <div className="cb-section-hdr reveal">
            <div><div className="rt-section-label">United Kingdom</div><h2 className="rt-section-title" style={{marginBottom:0}}>London Hotels</h2></div>
            <button className="cb-view-all" onClick={()=>navigate('/destinations')}>View All <IC.Arrow/></button>
          </div>
          {loading ? <CBShimmer/> : (london.length ? <CityCarousel items={london}/> : <CityCarousel items={cityBreaks.slice(0,6)}/>)}
        </div>
      </section>

      {/* ── WHY CITY BREAKS ── */}
      <section className="rt-section">
        <div className="rt-container">
          <div className="rt-section-header reveal">
            <div className="rt-section-label">Why Choose Us</div>
            <h2 className="rt-section-title">The ReactTravel City Break Promise</h2>
          </div>
          <div className="cb-promise-grid">
            {[
              { icon:'🏆', title:'Best Price Guarantee', text:'We price-match any like-for-like city break package. Found it cheaper? We\'ll beat it.' },
              { icon:'🔒', title:'ATOL Protected',       text:'All our city break packages are fully ATOL protected for your complete financial security.' },
              { icon:'🌟', title:'Hand-Picked Hotels',   text:'Every hotel is personally inspected and rated by our team for quality, location and value.' },
              { icon:'📱', title:'24/7 Support',         text:'Our dedicated support team is available around the clock via phone, chat and email.' },
            ].map((p,i)=>(
              <div key={p.title} className={`cb-promise-card reveal reveal-d${i+1}`}>
                <span className="cb-promise-icon">{p.icon}</span>
                <h3 className="cb-promise-title">{p.title}</h3>
                <p className="cb-promise-text">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PARIS CAROUSEL ── */}
      <section className="rt-section rt-section-alt">
        <CityHero city="Paris" image="https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1400&q=80"
          tagline="The Eiffel Tower, Louvre, Montmartre and the finest food in the world" nights="3" from="£349"/>
        <div className="rt-container" style={{marginTop:48}}>
          <div className="cb-section-hdr reveal">
            <div><div className="rt-section-label">France</div><h2 className="rt-section-title" style={{marginBottom:0}}>Paris Hotels</h2></div>
            <button className="cb-view-all" onClick={()=>navigate('/destinations')}>View All <IC.Arrow/></button>
          </div>
          {loading ? <CBShimmer/> : (paris.length ? <CityCarousel items={paris}/> : <CityCarousel items={cityBreaks.slice(0,6)}/>)}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cb-cta parallax-hero" style={{backgroundImage:'url(https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1600&q=80)'}}>
        <div className="cb-cta-overlay"/>
        <div className="cb-cta-content reveal">
          <div className="rt-section-label" style={{color:'rgba(255,255,255,0.7)'}}>Plan Your City Break</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(2rem,5vw,3.5rem)',color:'#fff',fontWeight:900,letterSpacing:'-0.02em',marginBottom:16}}>
            Ready to Explore a New City?
          </h2>
          <p style={{color:'rgba(255,255,255,0.8)',fontSize:17,maxWidth:500,margin:'0 auto 36px',lineHeight:1.7}}>
            Tell us your favourite city and we'll create the perfect short break — flights, hotel and activities all included.
          </p>
          <div style={{display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap'}}>
            <button className="btn-glow btn-glow-primary" onClick={()=>navigate('/contact')}>Plan My City Break</button>
            <button className="btn-glow btn-glow-outline" onClick={()=>navigate('/destinations')}>Browse All Packages</button>
          </div>
        </div>
      </section>
    </div>
  );
}

function CBShimmer() {
  return (
    <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:24}}>
      {[1,2,3].map(i=><div key={i} style={{background:'var(--bg-card)',borderRadius:20,height:320,border:'1px solid var(--border)',animation:'shimmer 1.5s ease-in-out infinite'}}/>)}
      <style>{'@keyframes shimmer{0%,100%{opacity:1}50%{opacity:0.5}}'}</style>
    </div>
  );
}
