import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { get_destination_service, get_published_destinations_service, getImageUrl } from '../../Services/Destinations.jsx';
import { useSavedTrips } from '../../Context/SavedTripsContext.jsx';
import { useRevealAll } from '../../hooks/useScrollReveal.js';
import BookingModal from '../../Components/BookingModal/BookingModal.jsx';
import WeatherCalendar from '../../Components/WeatherCalendar/WeatherCalendar';
import './DestinationPage.css';

const Ico = {
  Heart: ({ f }) => <svg width="20" height="20" viewBox="0 0 24 24" fill={f?'#ef4444':'none'} stroke={f?'#ef4444':'currentColor'} strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>,
  Star:  () => <svg width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  Map:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  Check: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  Arrow: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>,
};

const GALLERY_EXTRAS = [
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80',
  'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=800&q=80',
];

function RelatedCard({ dest, onBook, onFav, isFav }) {
  const navigate = useNavigate();
  const img = getImageUrl(dest.image);
  return (
    <div className="dp-related-card" onClick={() => navigate(`/destinations/view/${dest.id}`)}>
      <div className="dp-related-img" style={{ '--image': img ? `url(${img})` : 'linear-gradient(135deg,#6366f1,#0ea5e9)' }}>
        <div className="dp-related-overlay"/>
        <button className="dp-related-fav" onClick={e=>{e.stopPropagation();onFav(dest);}}>
          <Ico.Heart f={isFav}/>
        </button>
        <div className="dp-related-price">From {dest.priceFrom}</div>
      </div>
      <div className="dp-related-body">
        <div className="dp-related-title">{dest.title}</div>
        <div className="dp-related-loc"><Ico.Map/> {dest.location}</div>
        <button className="dp-related-book" onClick={e=>{e.stopPropagation();onBook(dest);}}>
          Book Now <Ico.Arrow/>
        </button>
      </div>
    </div>
  );
}

export default function DestinationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toggle, isSaved } = useSavedTrips();
  const [dest, setDest]       = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingDest, setBookingDest] = useState(null);
  const [activeImg, setActiveImg]   = useState(0);
  useRevealAll();

  useEffect(() => {
    setLoading(true);
    setActiveImg(0);
    Promise.all([
      get_destination_service(id),
      get_published_destinations_service(),
    ]).then(([dr, allr]) => {
      setDest(dr.data);
      const all = allr.data || [];
      setRelated(all.filter(d => d.id !== Number(id) && d.continent === dr.data?.continent).slice(0, 3));
    }).catch(() => {}).finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [id]);

  const tripKey = `dest:${id}`;
  const saved   = isSaved(tripKey);

  const handleFav = (d) => toggle({
    key: `dest:${d.id}`, title: d.title, location: d.location,
    priceFrom: d.priceFrom, nights: d.nights, image: getImageUrl(d.image), type: 'destination',
  });

  const highlights = dest?.highlights
    ? (typeof dest.highlights === 'string' ? dest.highlights.split(',').map(h => h.trim()) : dest.highlights)
    : [];

  const gallery = dest ? [getImageUrl(dest.image), ...GALLERY_EXTRAS].filter(Boolean) : [];

  if (loading) return (
    <div className="dp-state">
      <div className="dp-state-inner">
        <div className="dp-spinner" />
        <div className="dp-state-text">Loading...</div>
      </div>
    </div>
  );

  if (!dest) return (
    <div className="dp-state dp-state--not-found">
      <div style={{ fontSize:52 }}>🌍</div>
      <h2 className="dp-not-found-title">Destination Not Found</h2>
      <button className="dp-not-found-btn" onClick={() => navigate('/destinations')}>
        Browse Destinations
      </button>
    </div>
  );

  return (
    <div className="dp-page page-enter">

      <div className="dp-breadcrumb">
        <div className="rt-container dp-breadcrumb-inner">
          <div className="dp-breadcrumb-list">
            <span className="dp-breadcrumb-link" onClick={() => navigate('/')}>Home</span>
            <span style={{ color:'var(--text-muted)', margin:'0 4px' }}>›</span>
            <span className="dp-breadcrumb-link" onClick={() => navigate('/destinations')}>Destinations</span>
            <span style={{ color:'var(--text-muted)', margin:'0 4px' }}>›</span>
            <span className="dp-breadcrumb-current">{dest.title}</span>
          </div>
          <button className="dp-back-btn" onClick={() => navigate(-1)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            Back
          </button>
        </div>
      </div>

      <div className="dp-hero">
        <div className="dp-hero-main" style={{ '--image': `url(${gallery[activeImg]})` }}>
          <div className="dp-hero-overlay"/>
          <div className="dp-hero-badges">
            <span className="dp-badge-cont">{dest.continent?.toUpperCase()}</span>
            {dest.featured && <span className="dp-badge-feat">★ Featured</span>}
          </div>
        </div>
        <div className="dp-hero-thumbs">
          {gallery.map((img, i) => (
            <div key={i} className={`dp-thumb ${i===activeImg?'active':''}`}
              style={{ '--image': `url(${img})` }}
              onClick={() => setActiveImg(i)} />
          ))}
        </div>
      </div>

      <div className="rt-container dp-content">
        <div className="dp-grid">

          {/* ── Left ── */}
          <div className="dp-left">

            <div className="dp-title-row reveal">
              <div>
                <h1 className="dp-title">{dest.title}</h1>
                <div className="dp-location"><Ico.Map/> {dest.location}</div>
              </div>
              <button className={`dp-fav-btn ${saved?'saved':''}`} onClick={() => handleFav(dest)}>
                <Ico.Heart f={saved}/> {saved?'Saved':'Save'}
              </button>
            </div>

            <div className="dp-meta-row reveal">
              <div className="dp-meta-pill">🌙 {dest.nights} Nights</div>
              {dest.rating && <div className="dp-meta-pill dp-meta-rating"><Ico.Star/> {dest.rating}</div>}
              <div className="dp-meta-pill dp-meta-price">From {dest.priceFrom}</div>
              <div className="dp-meta-pill dp-meta-continent">{dest.continent}</div>
            </div>

            {dest.description && (
              <div className="dp-section reveal">
                <h3 className="dp-section-title">About This Destination</h3>
                <p className="dp-description">{dest.description}</p>
              </div>
            )}

            {highlights.length > 0 && (
              <div className="dp-section reveal">
                <h3 className="dp-section-title">What's Included</h3>
                <div className="dp-highlights">
                  {highlights.map((h,i) => (
                    <div key={i} className="dp-highlight-item"><Ico.Check/> {h}</div>
                  ))}
                </div>
              </div>
            )}

            {dest?.continent && (
              <WeatherCalendar continent={dest.continent} />
            )}

            <div className="dp-section reveal">
              <h3 className="dp-section-title">Why Choose This Trip?</h3>
              <div className="dp-why-grid">
                {[
                  {icon:'✈️', title:'Direct Flights', sub:'From major UK airports'},
                  {icon:'🏨', title:'Premium Hotel',  sub:'Hand-picked accommodation'},
                  {icon:'🎫', title:'All Inclusive',  sub:'No hidden extras'},
                  {icon:'📞', title:'24/7 Support',   sub:'Always here for you'},
                ].map(w => (
                  <div key={w.title} className="dp-why-card">
                    <span className="dp-why-icon">{w.icon}</span>
                    <div>
                      <div className="dp-why-title">{w.title}</div>
                      <div className="dp-why-sub">{w.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="dp-section reveal">
              <h3 className="dp-section-title">Booking Policy</h3>
              <div className="dp-policy">
                {[
                  '✅ Free cancellation up to 48 hours before travel',
                  '✅ ATOL Protected — your money is always safe',
                  '✅ Price match guarantee — found it cheaper? We\'ll beat it',
                  '✅ Secure card payment — PCI DSS compliant',
                  '✅ Instant booking confirmation by email',
                ].map((p,i) => <div key={i} className="dp-policy-item">{p}</div>)}
              </div>
            </div>
          </div>

          {/* ── Right (sticky booking card) ── */}
          <div className="dp-right">
            <div className="dp-booking-card reveal">
              <div className="dp-booking-price">
                <div className="dp-booking-kicker">Starting from</div>
                <div className="dp-booking-price-value">{dest.priceFrom}</div>
                <div className="dp-booking-note">per person · {dest.nights} nights</div>
              </div>

              <div className="dp-booking-includes">
                {['Return flights','Hotel accommodation','Airport transfers','All taxes & fees'].map(inc => (
                  <div key={inc} className="dp-booking-include-row"><Ico.Check/> {inc}</div>
                ))}
              </div>

              <button className="dp-book-main-btn" onClick={() => setBookingDest(dest)}>
                Book Now — {dest.priceFrom}
              </button>

              <button className={`dp-fav-main-btn ${saved?'saved':''}`} onClick={() => handleFav(dest)}>
                <Ico.Heart f={saved}/> {saved ? 'Saved to Wishlist ✓' : 'Save to Wishlist'}
              </button>

              <div className="dp-booking-trust">
                <span>🔒 Secure</span><span>✈ ATOL</span><span>📞 24/7</span>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="dp-related-section reveal">
            <div className="rt-section-label">You Might Also Like</div>
            <h2 className="rt-section-title">Similar Destinations</h2>
            <div className="dp-related-grid">
              {related.map(d => (
                <RelatedCard key={d.id} dest={d}
                  onBook={setBookingDest}
                  onFav={handleFav}
                  isFav={isSaved(`dest:${d.id}`)} />
              ))}
            </div>
          </div>
        )}
      </div>

      {bookingDest && <BookingModal destination={bookingDest} onClose={() => setBookingDest(null)}/>}
    </div>
  );
}
