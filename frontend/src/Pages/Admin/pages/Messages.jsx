import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../Context/AuthContext.jsx';
import { get_all_messages_service, update_message_status_service, delete_message_service } from '../../../Services/Messages.jsx';

export default function Messages() {
  const { token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [alert, setAlert] = useState({type:'',msg:''});

  useEffect(() => {
    if (token) loadMessages();
  }, [token]);

  const loadMessages = async () => {
    if (!token) return;
    setLoading(true);
    try { const r = await get_all_messages_service(token); setMessages(r.data||[]); }
    catch { setAlert({type:'error',msg:'Failed to load messages.'}); }
    finally { setLoading(false); }
  };

  const showAlert = (type,msg) => { setAlert({type,msg}); setTimeout(()=>setAlert({type:'',msg:''}),3000); };

  const updateStatus = async (id, status) => {
    try {
      await update_message_status_service(id, status, token);
      setMessages(m=>m.map(x=>x.id===id?{...x,status}:x));
      if (selected?.id===id) setSelected(s=>({...s,status}));
      showAlert('success',`Message marked as ${status}.`);
    } catch { showAlert('error','Update failed.'); }
  };

  const deleteMsg = async id => {
    if (!confirm('Delete this message?')) return;
    try {
      await delete_message_service(id, token);
      setMessages(m=>m.filter(x=>x.id!==id));
      if (selected?.id===id) setSelected(null);
      showAlert('success','Message deleted.');
    } catch { showAlert('error','Delete failed.'); }
  };

  const filtered = messages.filter(m => {
    const mF = filter==='all' || m.status===filter;
    const mQ = !query || [m.name,m.email,m.subject].join(' ').toLowerCase().includes(query.toLowerCase());
    return mF && mQ;
  });

  const fmt = s => s ? new Date(s).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—';

  const statusMap = { new:{ icon:'🔵', label:'New' }, read:{ icon:'👁', label:'Read' }, replied:{ icon:'✅', label:'Replied' } };

  return (
    <div>
      {alert.msg && <div className={`admin-alert ${alert.type}`}>{alert.type==='success'?'✓':'✗'} {alert.msg}</div>}

      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,marginBottom:24}}>
        {[
          { label:'Total Messages', value:messages.length, icon:'✉', color:'#6366f1', bg:'rgba(99,102,241,0.1)' },
          { label:'New / Unread',   value:messages.filter(m=>m.status==='new').length, icon:'🔵', color:'#f59e0b', bg:'rgba(245,158,11,0.1)' },
          { label:'Replied',        value:messages.filter(m=>m.status==='replied').length, icon:'✅', color:'#10b981', bg:'rgba(16,185,129,0.1)' },
        ].map(s=>(
          <div key={s.label} className="admin-stat-card">
            <div className="admin-stat-icon" style={{background:s.bg,color:s.color}}>{s.icon}</div>
            <div className="admin-stat-label">{s.label}</div>
            <div className="admin-stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{display:'grid',gridTemplateColumns: selected ? '1fr 1fr' : '1fr',gap:24}}>
        {/* List */}
        <div>
          <div className="admin-filter-bar">
            <div className="admin-search" style={{flex:1}}>
              <svg className="admin-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input className="admin-search-input" placeholder="Search messages…" value={query} onChange={e=>setQuery(e.target.value)}/>
            </div>
            <select className="admin-select" value={filter} onChange={e=>setFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="new">New</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
            </select>
            <button className="admin-btn primary" onClick={loadMessages}>Refresh</button>
          </div>

          <div className="admin-table-card">
            <div className="admin-table-header">
              <div><div className="admin-table-title">Messages</div><div className="admin-table-sub">{filtered.length} message{filtered.length!==1?'s':''}</div></div>
            </div>
            {loading ? <div className="admin-spinner"><div style={{width:36,height:36,border:'3px solid var(--border)',borderTopColor:'var(--accent)',borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 10px'}}/>Loading…</div>
            : filtered.length===0 ? <div className="admin-empty"><span className="admin-empty-icon">✉</span>No messages.</div>
            : (
              <div className="admin-activity-list">
                {filtered.map(m=>(
                  <div key={m.id} className="admin-activity-item" style={{cursor:'pointer',background:selected?.id===m.id?'var(--bg-card-2)':'transparent'}}
                    onClick={()=>{ setSelected(m); if(m.status==='new') updateStatus(m.id,'read'); }}>
                    <div className={`admin-status-dot ${m.status==='new'?'ok':m.status==='replied'?'ok':'warn'}`}/>
                    <div style={{flex:1,overflow:'hidden'}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                        <div style={{fontWeight:700,fontSize:13,color:'var(--text-primary)'}}>{m.name}</div>
                        <span className={`admin-badge ${m.status}`}>{m.status}</span>
                      </div>
                      <div style={{fontSize:12,color:'var(--text-secondary)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{m.subject}</div>
                      <div style={{fontSize:11,color:'var(--text-muted)',marginTop:2}}>{fmt(m.createdAt)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Detail */}
        {selected && (
          <div className="admin-table-card" style={{height:'fit-content'}}>
            <div className="admin-table-header">
              <div><div className="admin-table-title">Message Detail</div></div>
              <button className="admin-btn" onClick={()=>setSelected(null)}>✕ Close</button>
            </div>
            <div style={{padding:'20px 24px'}}>
              <div style={{marginBottom:20}}>
                <div style={{fontSize:11,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:1,marginBottom:4}}>From</div>
                <div style={{fontWeight:700,color:'var(--text-primary)'}}>{selected.name}</div>
                <div style={{fontSize:13,color:'var(--text-secondary)'}}>{selected.email}</div>
              </div>
              <div style={{marginBottom:20}}>
                <div style={{fontSize:11,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:1,marginBottom:4}}>Subject</div>
                <div style={{fontWeight:600,color:'var(--text-primary)'}}>{selected.subject}</div>
              </div>
              <div style={{marginBottom:20}}>
                <div style={{fontSize:11,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:1,marginBottom:8}}>Message</div>
                <div style={{background:'var(--bg-card-2)',borderRadius:12,padding:16,fontSize:14,color:'var(--text-primary)',lineHeight:1.7,border:'1px solid var(--border)'}}>{selected.message}</div>
              </div>
              <div style={{fontSize:11,color:'var(--text-muted)',marginBottom:20}}>Received: {fmt(selected.createdAt)}</div>
              <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                {selected.status!=='replied' && <button className="admin-btn primary" onClick={()=>updateStatus(selected.id,'replied')}>✅ Mark Replied</button>}
                {selected.status!=='read'    && <button className="admin-btn" onClick={()=>updateStatus(selected.id,'read')}>👁 Mark Read</button>}
                <button className="admin-btn danger" onClick={()=>deleteMsg(selected.id)}>Delete</button>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
    </div>
  );
}
