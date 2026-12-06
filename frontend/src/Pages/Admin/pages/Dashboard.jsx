import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { get_destination_stats_service } from '../../../Services/Destinations.jsx';
import { get_users_stats_service } from '../../../Services/Users.jsx';
import { get_bookings_stats_service } from '../../../Services/Bookings.jsx';
import { get_messages_stats_service } from '../../../Services/Messages.jsx';
import { useAuth } from '../../../Context/AuthContext.jsx';
import { API_BASE_URL } from '../../../config/api';

const API = API_BASE_URL;

async function checkHealth(token) {
  const r = {};
  try { const t=Date.now(); const res=await fetch(`${API}/api/auth/me`,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(4000)}); r.api={ok:res.status!==500,latency:Date.now()-t,status:res.status}; } catch { r.api={ok:false}; }
  try { const res=await fetch(`${API}/api/destinations/published`,{signal:AbortSignal.timeout(4000)}); const d=await res.json(); r.db={ok:res.ok,count:Array.isArray(d)?d.length:0}; } catch { r.db={ok:false}; }
  try { const res=await fetch(`${API}/api/destinations/uploads/amsterdam-hotel1.jpg`,{method:'HEAD',signal:AbortSignal.timeout(3000)}); r.uploads={ok:res.ok||res.status===200}; } catch { r.uploads={ok:false}; }
  r.jwt={ok: r.api.status===200||r.api.status===401};
  return r;
}

const STAT_CARDS = [
  { key:'bookings', label:'Total Bookings', icon:'📅', color:'#6366f1', bg:'rgba(99,102,241,0.1)', link:'/admin/bookings' },
  { key:'users',    label:'Registered Users', icon:'👥', color:'#0ea5e9', bg:'rgba(14,165,233,0.1)', link:'/admin/users' },
  { key:'dests',    label:'Destinations', icon:'🗺', color:'#10b981', bg:'rgba(16,185,129,0.1)', link:'/admin/destinations' },
  { key:'messages', label:'New Messages', icon:'✉', color:'#f59e0b', bg:'rgba(245,158,11,0.1)', link:'/admin/messages' },
];

export default function Dashboard() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ bookings:null, users:null, dests:null, messages:null });
  const [recentBookings, setRecentBookings] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bk, us, de, ms] = await Promise.allSettled([
        get_bookings_stats_service(token),
        get_users_stats_service(token),
        get_destination_stats_service(token),
        get_messages_stats_service(token),
      ]);
      setStats({
        bookings: bk.status==='fulfilled' ? (bk.value.data?.total ?? bk.value.data?.length ?? '—') : '—',
        users:    us.status==='fulfilled' ? (us.value.data?.total ?? us.value.data?.length ?? '—') : '—',
        dests:    de.status==='fulfilled' ? (de.value.data?.total ?? de.value.data?.published ?? '—') : '—',
        messages: ms.status==='fulfilled' ? (ms.value.data?.newMessages ?? ms.value.data?.total ?? '—') : '—',
      });
      if (bk.status==='fulfilled' && Array.isArray(bk.value.data?.recent)) {
        setRecentBookings(bk.value.data.recent.slice(0,6));
      }
    } catch {}

    try {
      const h = await checkHealth(token);
      setHealth(h);
    } catch {}

    setLastRefresh(new Date().toLocaleTimeString());
    setLoading(false);
  }, [token]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setInterval(load, 60000); return ()=>clearInterval(t); }, [load]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const healthItems = [
    { key:'api',     label:'Backend API',     icon:'⚡' },
    { key:'db',      label:'Database',        icon:'🗄' },
    { key:'uploads', label:'Image Storage',   icon:'📸' },
    { key:'jwt',     label:'Authentication',  icon:'🔐' },
  ];

  const statusMap = { ok:'ok', error:'error' };
  const allOk = health && Object.values(health).every(h=>h.ok);

  return (
    <div>
      {/* Welcome banner */}
      <div style={{ background:'linear-gradient(135deg,#0f0f1e 0%,#1a1a3e 50%,#0f1340 100%)', borderRadius:20, padding:'28px 32px', marginBottom:28, position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-60, right:-60, width:200, height:200, borderRadius:'50%', background:'rgba(99,102,241,0.1)', pointerEvents:'none' }}/>
        <div style={{ position:'absolute', bottom:-40, right:80, width:120, height:120, borderRadius:'50%', background:'rgba(14,165,233,0.08)', pointerEvents:'none' }}/>
        <div className="rt-section-label" style={{ color:'rgba(255,255,255,0.5)', marginBottom:8 }}>Admin Panel</div>
        <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:'#fff', margin:'0 0 6px', letterSpacing:'-0.02em' }}>
          {greeting}, {user?.name?.split(' ')[0] || 'Admin'}
        </h2>
        <p style={{ color:'rgba(255,255,255,0.55)', fontSize:14, margin:0 }}>
          Here's an overview of your travel business right now.
          {lastRefresh && <span style={{ marginLeft:12, fontSize:12, color:'rgba(255,255,255,0.3)' }}>Last updated {lastRefresh}</span>}
        </p>
        <button onClick={load} style={{ position:'absolute', top:24, right:24, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.12)', color:'rgba(255,255,255,0.7)', padding:'8px 16px', borderRadius:10, fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
          Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div className="admin-stat-grid" style={{ marginBottom:28 }}>
        {STAT_CARDS.map(s => (
          <div key={s.key} className="admin-stat-card" onClick={() => navigate(s.link)}>
            <div className="admin-stat-icon" style={{ background:s.bg, color:s.color }}>{s.icon}</div>
            <div className="admin-stat-label">{s.label}</div>
            <div className="admin-stat-value">{loading ? '…' : (stats[s.key] ?? '—')}</div>
            <div className="admin-stat-change up">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
              Live data
            </div>
          </div>
        ))}
      </div>

      <div className="admin-grid-2">
        {/* System Status */}
        <div className="admin-table-card">
          <div className="admin-table-header">
            <div>
              <div className="admin-table-title">System Status</div>
              <div className="admin-table-sub">{health ? (allOk ? '✅ All systems operational' : '⚠️ Some services need attention') : 'Checking services…'}</div>
            </div>
            <button className="admin-btn" onClick={load}>Refresh</button>
          </div>
          <div style={{ padding:'16px 24px', display:'flex', flexDirection:'column', gap:14 }}>
            {healthItems.map(h => {
              const st = health?.[h.key];
              return (
                <div key={h.key} style={{ display:'flex', alignItems:'center', gap:14 }}>
                  <span style={{ fontSize:20 }}>{h.icon}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:700, color:'var(--text-primary)' }}>{h.label}</div>
                    {h.key==='api' && st?.latency && <div style={{ fontSize:11, color:'var(--text-muted)' }}>{st.latency}ms response time</div>}
                    {h.key==='db' && st?.count !== undefined && <div style={{ fontSize:11, color:'var(--text-muted)' }}>{st.count} destinations loaded</div>}
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <div className={`admin-status-dot ${!health ? 'warn' : st?.ok ? 'ok' : 'error'}`}/>
                    <span style={{ fontSize:12, fontWeight:600, color: !health ? '#f59e0b' : st?.ok ? '#10b981' : '#ef4444' }}>
                      {!health ? 'Checking…' : st?.ok ? 'Online' : 'Error'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="admin-table-card">
          <div className="admin-table-header">
            <div>
              <div className="admin-table-title">Quick Actions</div>
              <div className="admin-table-sub">Common tasks at a glance</div>
            </div>
          </div>
          <div style={{ padding:'16px 24px', display:'flex', flexDirection:'column', gap:10 }}>
            {[
              { icon:'📅', label:'Review Pending Bookings', link:'/admin/bookings', color:'#6366f1' },
              { icon:'🗺',  label:'Add New Destination',     link:'/admin/destinations', color:'#10b981' },
              { icon:'✉',  label:'Check New Messages',      link:'/admin/messages', color:'#f59e0b' },
              { icon:'👥', label:'Manage Users',            link:'/admin/users', color:'#0ea5e9' },
              { icon:'⚙', label:'System Settings',         link:'/admin/settings', color:'#8b5cf6' },
            ].map(a => (
              <button key={a.label} onClick={() => navigate(a.link)}
                style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', borderRadius:12, border:'1.5px solid var(--border)', background:'transparent', color:'var(--text-primary)', cursor:'pointer', textAlign:'left', transition:'all 0.18s', fontWeight:600, fontSize:13 }}
                onMouseEnter={e=>{ e.currentTarget.style.background='var(--bg-card-2)'; e.currentTarget.style.borderColor=a.color; }}
                onMouseLeave={e=>{ e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='var(--border)'; }}>
                <span style={{ fontSize:18, width:32, textAlign:'center' }}>{a.icon}</span>
                {a.label}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ marginLeft:'auto' }}><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="admin-table-card">
        <div className="admin-table-header">
          <div>
            <div className="admin-table-title">Recent Bookings</div>
            <div className="admin-table-sub">Latest customer reservations</div>
          </div>
          <button className="admin-btn primary" onClick={() => navigate('/admin/bookings')}>View All</button>
        </div>
        {loading ? (
          <div className="admin-spinner">
            <div style={{ width:36,height:36,border:'3px solid var(--border)',borderTopColor:'var(--accent)',borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 12px' }}/>
            Loading...
          </div>
        ) : recentBookings.length > 0 ? (
          <table className="admin-table">
            <thead><tr>
              <th>Guest</th><th>Destination</th><th>Check In</th><th>Guests</th><th>Status</th>
            </tr></thead>
            <tbody>{recentBookings.map(b => (
              <tr key={b.id}>
                <td style={{ fontWeight:600 }}>{b.user?.name || b.user?.email || '—'}</td>
                <td>{b.destinationTitle || '—'}</td>
                <td>{b.checkIn ? new Date(b.checkIn).toLocaleDateString('en-GB') : '—'}</td>
                <td>{b.guests || '—'}</td>
                <td><span className={`admin-badge ${b.status||'pending'}`}>{b.status||'pending'}</span></td>
              </tr>
            ))}</tbody>
          </table>
        ) : (
          <div className="admin-empty">
            <span className="admin-empty-icon">📅</span>
            <div>No bookings yet</div>
          </div>
        )}
      </div>
      <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
    </div>
  );
}
