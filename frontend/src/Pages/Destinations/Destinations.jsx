import React, { useState, useEffect } from 'react';
import './Destinations.css';
import { useNavigate } from 'react-router-dom';
import { useRevealAll } from '../../hooks/useScrollReveal.js';
import { get_published_destinations_service, getImageUrl } from '../../Services/Destinations.jsx';
import { useSavedTrips } from '../../Context/SavedTripsContext.jsx';
import BookingModal from '../../Components/BookingModal/BookingModal.jsx';

const continents = [
  { id:'all',    label:'All Destinations', icon:'🌍' },
  { id:'europe', label:'Europe',           icon:'🗼' },
  { id:'asia',   label:'Asia',             icon:'🏯' },
  { id:'africa', label:'Africa',           icon:'🌅' },
];

const HeartIcon = ({ filled }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill={filled?'#ef4444':'none'} stroke={filled?'#ef4444':'#fff'} strokeWidth="2.2">
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
  </svg>
);

export default function Destinations() {
  const navigate = useNavigate();
  const { toggle, isSaved } = useSavedTrips();
  const [dests,   setDests]   = useState([]);
  const [filter,  setFilter]  = useState('all');
  const [search,  setSearch]  = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [bookingDest, setBookingDest] = useState(null);
  useRevealAll();

  useEffect(() => {
    get_published_destinations_service()
      .then(r => setDests(r.data || []))
      .catch(error => {
        console.error('Failed to fetch published destinations', error);
        setLoadError(true);
      })
      .finally(()=>setLoading(false));
  }, []);

  const filtered = dests.filter(d => {
    const matchCont   = filter==='all' || d.continent===filter;
    const matchSearch = !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.location.toLowerCase().includes(search.toLowerCase());
    return matchCont && matchSearch;
  });

  const handleFav = (e, d) => {
    e.stopPropagation();
    toggle({ key:`dest:${d.id}`, title:d.title, location:d.location, priceFrom:d.priceFrom, nights:d.nights, image:getImageUrl(d.image), type:'destination' });
  };

  const handleBook = (e, d) => {
    e.stopPropagation();
    setBookingDest(d);
  };

  return (
    <div style={{ background:'var(--bg)', minHeight:'100vh' }} className="page-enter">

      {/* ── Hero ── */}
      <div className="parallax-hero" style={{ backgroundImage:'url(https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600&q=80)', minHeight:420, display:'flex', alignItems:'flex-end', paddingTop:68, position:'relative' }}>
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom,rgba(0,0,0,0.35),rgba(0,0,0,0.72))' }}/>
        <div style={{ position:'relative', zIndex:1, maxWidth:1280, margin:'0 auto', width:'100%', padding:'40px 24px 70px' }}>
          <div className="rt-section-label reveal" style={{ color:'rgba(255,255,255,0.65)' }}>Explore the World</div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'clamp(2.2rem,6vw,4rem)', fontWeight:900, color:'#fff', marginBottom:16, letterSpacing:'-0.02em', lineHeight:1.1 }} className="reveal">
            Beautiful Destinations Await
          </h1>
          <p style={{ color:'rgba(255,255,255,0.75)', fontSize:17, maxWidth:540 }} className="reveal">
            From the ancient pyramids of Egypt to the pristine beaches of Bali — discover your perfect holiday.
          </p>
        </div>
      </div>

      {/* ── Search & Filter ── */}
      <div style={{ background:'var(--bg-card)', borderBottom:'1px solid var(--border)', position:'sticky', top:68, zIndex:100, backdropFilter:'blur(12px)' }}>
        <div style={{ maxWidth:1280, margin:'0 auto', padding:'16px 24px', display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
          <div style={{ position:'relative', flex:1, minWidth:200 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)' }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search destinations..." className="rt-input" style={{ paddingLeft:42 }} />
          </div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {continents.map(c=>(
              <button key={c.id} onClick={()=>setFilter(c.id)}
                style={{ border:`1.5px solid ${filter===c.id?'var(--accent)':'var(--border)'}`, padding:'8px 18px', borderRadius:50, background:filter===c.id?'var(--accent)':'transparent', color:filter===c.id?'#fff':'var(--text-secondary)', fontSize:13, fontWeight:600, cursor:'pointer', transition:'all 0.2s' }}>
                {c.icon} {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Grid ── */}
      <div style={{ maxWidth:1280, margin:'0 auto', padding:'50px 24px 80px' }}>
        {loading ? (
          <div style={{ textAlign:'center', padding:80 }}>
            <div style={{ width:48, height:48, border:'3px solid var(--border)', borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 16px' }}/>
            <div style={{ color:'var(--text-muted)', fontWeight:600 }}>Loading destinations...</div>
          </div>
        ) : loadError ? (
          <div role="alert" style={{ textAlign:'center', padding:80, color:'var(--text-muted)' }}>
            <div style={{ fontSize:20, fontWeight:700, color:'var(--text-primary)', marginBottom:8 }}>Could not load destinations</div>
            <div>Check your connection to the server and try again.</div>
          </div>
        ) : filtered.length===0 ? (
          <div style={{ textAlign:'center', padding:80, color:'var(--text-muted)' }}>
            <div style={{ fontSize:48, marginBottom:16 }}>🌍</div>
            <div style={{ fontSize:20, fontWeight:700, color:'var(--text-primary)', marginBottom:8 }}>No destinations found</div>
            <div>Try a different search or filter.</div>
          </div>
        ) : (
          <>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:32 }}>
              <div style={{ color:'var(--text-muted)', fontSize:14 }}>
                Showing <strong style={{ color:'var(--text-primary)' }}>{filtered.length}</strong> destinations
              </div>
              <div style={{ fontSize:13, color:'var(--text-muted)' }}>Click any card to explore details</div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', gap:28 }}>
              {filtered.map((d, i) => {
                const imgUrl = getImageUrl(d.image);
                const saved  = isSaved(`dest:${d.id}`);
                return (
                  <div key={d.id} className={`rt-card reveal reveal-d${(i%4)+1} dest-card-hover`}
                    style={{ cursor:'pointer', position:'relative' }}
                    onClick={() => navigate(`/destinations/view/${d.id}`)}>

                    {/* Image */}
                    <div style={{ height:240, backgroundImage:`url(${imgUrl})`, backgroundSize:'cover', backgroundPosition:'center', position:'relative', overflow:'hidden' }}>
                      <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top,rgba(0,0,0,0.6) 0%,transparent 50%)' }}/>

                      {/* Region badge */}
                      <div style={{ position:'absolute', top:14, left:14, background:'rgba(0,0,0,0.55)', backdropFilter:'blur(8px)', color:'rgba(255,255,255,0.9)', fontSize:10, fontWeight:700, letterSpacing:2, padding:'4px 10px', borderRadius:20 }}>
                        {d.continent?.toUpperCase()}
                      </div>

                      {/* Featured badge */}
                      {d.featured && (
                        <div style={{ position:'absolute', top:14, right:52, background:'linear-gradient(135deg,#f59e0b,#f97316)', color:'#fff', fontSize:11, fontWeight:700, padding:'4px 10px', borderRadius:20 }}>
                          ★ Featured
                        </div>
                      )}

                      {/* Favourite button */}
                      <button onClick={e=>handleFav(e,d)}
                        style={{ position:'absolute', top:12, right:12, width:36, height:36, borderRadius:'50%', background: saved ? 'rgba(239,68,68,0.9)' : 'rgba(255,255,255,0.22)', backdropFilter:'blur(8px)', border: saved ? 'none' : '1.5px solid rgba(255,255,255,0.4)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s', zIndex:5 }}
                        title={saved ? 'Remove from wishlist' : 'Save to wishlist'}>
                        <HeartIcon filled={saved}/>
                      </button>

                      <div style={{ position:'absolute', bottom:16, left:16, right:16 }}>
                        <div style={{ color:'#fff', fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:20, marginBottom:4 }}>{d.title}</div>
                        <div style={{ color:'rgba(255,255,255,0.7)', fontSize:13 }}>📍 {d.location}</div>
                      </div>
                    </div>

                    {/* Bottom */}
                    <div style={{ padding:'18px 20px' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                        <div style={{ color:'var(--text-secondary)', fontSize:13 }}>🌙 {d.nights} nights · {d.highlights?.split(',')[0]}</div>
                        <div style={{ color:'var(--accent)', fontWeight:800, fontSize:17 }}>From {d.priceFrom}</div>
                      </div>
                      <div style={{ display:'flex', gap:8 }}>
                        <button onClick={e=>{ e.stopPropagation(); navigate(`/destinations/view/${d.id}`); }}
                          style={{ flex:1, padding:'9px 0', borderRadius:10, border:'1.5px solid var(--border)', background:'transparent', color:'var(--text-secondary)', fontWeight:700, fontSize:12, cursor:'pointer', transition:'all 0.2s' }}>
                          View Details
                        </button>
                        <button onClick={e=>handleBook(e,d)}
                          style={{ flex:1, padding:'9px 0', borderRadius:10, background:'linear-gradient(135deg,#6366f1,#0ea5e9)', border:'none', color:'#fff', fontWeight:700, fontSize:12, cursor:'pointer', transition:'all 0.2s', boxShadow:'0 3px 12px rgba(99,102,241,0.3)' }}>
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {bookingDest && <BookingModal destination={bookingDest} onClose={()=>setBookingDest(null)} />}

      <style>{`
        @keyframes spin { to { transform:rotate(360deg); } }
        .dest-card-hover { transition:transform 0.3s, box-shadow 0.3s; }
        .dest-card-hover:hover { transform:translateY(-6px); box-shadow:0 16px 48px rgba(0,0,0,0.14); }
      `}</style>
    </div>
  );
}
