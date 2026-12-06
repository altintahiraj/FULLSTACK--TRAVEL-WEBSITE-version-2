import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../Context/AuthContext.jsx';
import { get_all_users_service, delete_user_service } from '../../../Services/Users.jsx';

export default function Users() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [alert, setAlert] = useState({type:'',msg:''});

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    setLoading(true);
    try { const r = await get_all_users_service(token); setUsers(r.data||[]); }
    catch { setAlert({type:'error',msg:'Failed to load users.'}); }
    finally { setLoading(false); }
  };

  const showAlert = (type,msg) => { setAlert({type,msg}); setTimeout(()=>setAlert({type:'',msg:''}),3000); };

  const handleDelete = async (id, email) => {
    if (!confirm(`Delete user ${email}? This cannot be undone.`)) return;
    try { await delete_user_service(id,token); setUsers(u=>u.filter(x=>x.id!==id)); showAlert('success','User deleted.'); }
    catch { showAlert('error','Delete failed.'); }
  };

  const filtered = users.filter(u => {
    const mQ = !query || [u.name,u.email].join(' ').toLowerCase().includes(query.toLowerCase());
    const mR = roleFilter==='all' || u.role===roleFilter;
    return mQ && mR;
  });

  const fmt = s => s ? new Date(s).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—';
  const avatarColors=['#6366f1','#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6'];
  const getColor = s => avatarColors[(s||'').charCodeAt(0)%avatarColors.length]||'#6366f1';

  return (
    <div>
      {alert.msg && <div className={`admin-alert ${alert.type}`}>{alert.type==='success'?'✓':'✗'} {alert.msg}</div>}

      {/* Stats row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginBottom:24 }}>
        {[
          { label:'Total Users', value:users.length, icon:'👥', color:'#6366f1', bg:'rgba(99,102,241,0.1)' },
          { label:'Admins',      value:users.filter(u=>u.role==='admin').length, icon:'⭐', color:'#f59e0b', bg:'rgba(245,158,11,0.1)' },
          { label:'Members',     value:users.filter(u=>u.role!=='admin').length, icon:'✈', color:'#10b981', bg:'rgba(16,185,129,0.1)' },
        ].map(s=>(
          <div key={s.label} className="admin-stat-card">
            <div className="admin-stat-icon" style={{background:s.bg,color:s.color}}>{s.icon}</div>
            <div className="admin-stat-label">{s.label}</div>
            <div className="admin-stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search">
          <svg className="admin-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="admin-search-input" placeholder="Search users…" value={query} onChange={e=>setQuery(e.target.value)}/>
        </div>
        <select className="admin-select" value={roleFilter} onChange={e=>setRoleFilter(e.target.value)}>
          <option value="all">All Roles</option>
          <option value="user">Users</option>
          <option value="admin">Admins</option>
        </select>
        <button className="admin-btn primary" onClick={loadUsers}>Refresh</button>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-header">
          <div><div className="admin-table-title">All Users</div><div className="admin-table-sub">{filtered.length} account{filtered.length!==1?'s':''}</div></div>
        </div>
        {loading ? (
          <div className="admin-spinner"><div style={{width:36,height:36,border:'3px solid var(--border)',borderTopColor:'var(--accent)',borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 10px'}}/>Loading…</div>
        ) : filtered.length===0 ? (
          <div className="admin-empty"><span className="admin-empty-icon">👥</span>No users found.</div>
        ) : (
          <div className="admin-table-wrap"><table className="admin-table">
            <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>{filtered.map(u=>(
              <tr key={u.id}>
                <td>
                  <div style={{display:'flex',alignItems:'center',gap:10}}>
                    <div style={{width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${getColor(u.name||u.email)},${getColor(u.name||u.email)}99)`,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:800,fontSize:13,flexShrink:0}}>
                      {(u.name||u.email||'?').charAt(0).toUpperCase()}
                    </div>
                    <div style={{fontWeight:700,color:'var(--text-primary)'}}>{u.name||'—'}</div>
                  </div>
                </td>
                <td style={{color:'var(--text-secondary)',fontSize:13}}>{u.email}</td>
                <td><span className={`admin-badge ${u.role}`}>{u.role}</span></td>
                <td style={{fontSize:12,color:'var(--text-muted)'}}>{fmt(u.createdAt)}</td>
                <td>
                  {u.role!=='admin' && (
                    <button className="admin-btn danger" style={{fontSize:11,padding:'5px 10px'}} onClick={()=>handleDelete(u.id,u.email)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}</tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
}
