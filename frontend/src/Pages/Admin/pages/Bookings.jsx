import React, { useEffect, useState } from 'react';
import { useBookingContext } from '../../../Context/Booking.jsx';
import { useAuth } from '../../../Context/AuthContext.jsx';

function StatusBadge({ status }) {
  return <span className={`admin-badge ${status||'pending'}`}>{status||'pending'}</span>;
}

export default function Bookings() {
  const { token } = useAuth();
  const { allBookings, getAllBookings, updateBookingStatus, deleteBooking } = useBookingContext();
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type:'', msg:'' });
  const [query, setQuery]   = useState('');
  const [status, setStatus] = useState('all');

  useEffect(() => {
    if (token) loadAll();
  }, [token]);

  const loadAll = async () => {
    if (!token) return;
    setLoading(true);
    try { await getAllBookings(); } catch { setAlert({type:'error',msg:'Failed to load bookings.'}); } finally { setLoading(false); }
  };

  const showAlert = (type, msg) => { setAlert({type,msg}); setTimeout(()=>setAlert({type:'',msg:''}),3000); };

  const handleStatus = async (id, s) => {
    try { await updateBookingStatus(id,s); showAlert('success',`Booking marked as ${s}.`); } catch { showAlert('error','Failed to update.'); }
  };

  const handleDelete = async id => {
    if (!confirm('Delete this booking?')) return;
    try { await deleteBooking(id); showAlert('success','Booking deleted.'); } catch { showAlert('error','Delete failed.'); }
  };

  const filtered = (allBookings||[]).filter(b => {
    const mQ = !query || [b.destinationTitle,b.user?.name,b.user?.email].join(' ').toLowerCase().includes(query.toLowerCase());
    const mS = status==='all' || b.status===status;
    return mQ && mS;
  });

  const fmt = s => s ? new Date(s).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—';

  return (
    <div>
      <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>

      {alert.msg && (
        <div className={`admin-alert ${alert.type}`}>
          {alert.type==='success' ? '✓' : '✗'} {alert.msg}
        </div>
      )}

      <div className="admin-filter-bar">
        <div className="admin-search">
          <svg className="admin-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input className="admin-search-input" placeholder="Search bookings…" value={query} onChange={e=>setQuery(e.target.value)}/>
        </div>
        <select className="admin-select" value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button className="admin-btn primary" onClick={loadAll}>Refresh</button>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-header">
          <div>
            <div className="admin-table-title">All Bookings</div>
            <div className="admin-table-sub">{filtered.length} reservation{filtered.length!==1?'s':''} found</div>
          </div>
        </div>

        {loading ? (
          <div className="admin-spinner">
            <div style={{width:36,height:36,border:'3px solid var(--border)',borderTopColor:'var(--accent)',borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 10px'}}/>
            Loading…
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty">
            <span className="admin-empty-icon">📅</span>No bookings found.
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th><th>Guest</th><th>Destination</th>
                  <th>Check In</th><th>Check Out</th><th>Guests</th>
                  <th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => (
                  <tr key={b.id}>
                    <td style={{color:'var(--text-muted)',fontSize:12}}>{i+1}</td>
                    <td>
                      <div style={{fontWeight:700,color:'var(--text-primary)'}}>{b.user?.name||'—'}</div>
                      <div style={{fontSize:11,color:'var(--text-muted)'}}>{b.user?.email||''}</div>
                    </td>
                    <td style={{fontWeight:600,maxWidth:160,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                      {b.destinationTitle||'—'}
                    </td>
                    <td style={{fontSize:13}}>{fmt(b.checkIn)}</td>
                    <td style={{fontSize:13}}>{fmt(b.checkOut)}</td>
                    <td style={{fontWeight:600}}>{b.guests||'—'}</td>
                    <td><StatusBadge status={b.status}/></td>
                    <td>
                      <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                        {b.status!=='confirmed' && (
                          <button className="admin-btn" style={{fontSize:11,padding:'5px 10px'}} onClick={()=>handleStatus(b.id,'confirmed')}>✓ Confirm</button>
                        )}
                        {b.status!=='cancelled' && (
                          <button className="admin-btn" style={{fontSize:11,padding:'5px 10px'}} onClick={()=>handleStatus(b.id,'cancelled')}>✗ Cancel</button>
                        )}
                        <button className="admin-btn danger" style={{fontSize:11,padding:'5px 10px'}} onClick={()=>handleDelete(b.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
