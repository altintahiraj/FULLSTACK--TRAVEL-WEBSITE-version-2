import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../../../Context/AuthContext.jsx';
import {
  get_all_destinations_service, getImageUrl,
  delete_destination_service, update_destination_service, create_destination_service,
} from '../../../Services/Destinations.jsx';

const LBL = { display:'block', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:1, color:'var(--text-muted)', marginBottom:6 };
const INP = { width:'100%', padding:'10px 14px', borderRadius:10, border:'1.5px solid var(--border)', background:'var(--input-bg,var(--bg-card-2))', color:'var(--text-primary)', fontSize:13, boxSizing:'border-box', fontFamily:'inherit' };
const CONTINENTS = [
  {value:'europe',label:'Europe'},{value:'asia',label:'Asia'},{value:'africa',label:'Africa'},
  {value:'americas',label:'Americas'},{value:'oceania',label:'Oceania'},{value:'middleeast',label:'Middle East'},
];

function ImageUploadZone({ currentImage, imageFile, setImageFile, editId }) {
  const inputRef = useRef();
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState(null);
  const existingUrl = editId && currentImage ? getImageUrl(currentImage) : null;
  const displaySrc  = preview || existingUrl;

  const handleFile = file => {
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) { alert('Image must be under 5MB'); return; }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const clearImage = e => {
    e.stopPropagation();
    setImageFile(null); setPreview(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div style={{ marginBottom:16 }}>
      <label style={LBL}>📷 Destination Photo</label>
      <div
        onDragOver={e=>{e.preventDefault();setDrag(true);}}
        onDragLeave={()=>setDrag(false)}
        onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files?.[0]);}}
        onClick={()=>inputRef.current?.click()}
        style={{ borderRadius:14, overflow:'hidden', cursor:'pointer', border:`2px dashed ${drag?'#6366f1':'var(--border,#e2e8f0)'}`, background:drag?'rgba(99,102,241,0.05)':'var(--bg-card-2,#f8fafc)', transition:'all 0.2s', minHeight: displaySrc ? 0 : 150 }}>
        {displaySrc ? (
          <div style={{position:'relative'}}>
            <img src={displaySrc} alt="preview" style={{width:'100%',height:180,objectFit:'cover',display:'block'}} />
            <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0)',display:'flex',alignItems:'center',justifyContent:'center',transition:'background 0.25s'}}
              onMouseEnter={e=>{e.currentTarget.style.background='rgba(0,0,0,0.5)';}}
              onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,0,0,0)';}}>
            </div>
            <div style={{position:'absolute',top:8,right:8,display:'flex',gap:6}}>
              <button type="button" onClick={e=>{e.stopPropagation();inputRef.current?.click();}}
                style={{background:'rgba(255,255,255,0.92)',border:'none',borderRadius:8,padding:'5px 11px',fontSize:11,fontWeight:700,cursor:'pointer',color:'#374151'}}>
                🔄 Change
              </button>
              <button type="button" onClick={clearImage}
                style={{background:'rgba(239,68,68,0.9)',border:'none',borderRadius:8,padding:'5px 11px',fontSize:11,fontWeight:700,cursor:'pointer',color:'#fff'}}>
                ✕
              </button>
            </div>
            {imageFile && (
              <div style={{position:'absolute',bottom:8,left:8,background:'#10b981',color:'#fff',fontSize:10,fontWeight:700,padding:'3px 9px',borderRadius:6}}>
                ✓ New photo ready
              </div>
            )}
          </div>
        ) : (
          <div style={{padding:'28px 20px',textAlign:'center'}}>
            <div style={{fontSize:36,marginBottom:10}}>📸</div>
            <div style={{fontSize:13,fontWeight:700,color:'var(--text-secondary)',marginBottom:6}}>Click or drag & drop to upload</div>
            <div style={{fontSize:11,color:'var(--text-muted)'}}>JPG, PNG, WebP — max 5MB</div>
            <div style={{marginTop:12,display:'inline-flex',alignItems:'center',gap:6,padding:'7px 16px',borderRadius:10,background:'var(--accent,#6366f1)',color:'#fff',fontSize:12,fontWeight:700}}>
              📁 Browse Files
            </div>
          </div>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" style={{display:'none'}} onChange={e=>handleFile(e.target.files?.[0])} />
    </div>
  );
}

export default function Destinations() {
  const { token }  = useAuth();
  const [dests,    setDests]    = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [alert,    setAlert]    = useState({type:'',msg:''});
  const [query,    setQuery]    = useState('');
  const [cont,     setCont]     = useState('all');
  const [editId,   setEditId]   = useState(null);
  const [form,     setForm]     = useState({});
  const [imgFile,  setImgFile]  = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving,   setSaving]   = useState(false);
  const formRef = useRef(null);

  useEffect(()=>{ loadDests(); },[]);

  const loadDests = async () => {
    setLoading(true);
    try { const r = await get_all_destinations_service(token); setDests(r.data||[]); }
    catch { showAlrt('error','Failed to load destinations.'); }
    finally { setLoading(false); }
  };

  const showAlrt = (type,msg) => { setAlert({type,msg}); setTimeout(()=>setAlert({type:'',msg:''}),4000); };

  const handleToggleStatus = async d => {
    try {
      const ns = d.status==='published'?'draft':'published';
      await update_destination_service(d.id,{...d,status:ns},null,token);
      setDests(ds=>ds.map(x=>x.id===d.id?{...x,status:ns}:x));
      showAlrt('success',`"${d.title}" is now ${ns}.`);
    } catch { showAlrt('error','Update failed.'); }
  };

  const handleDelete = async id => {
    const d = dests.find(x=>x.id===id);
    if (!confirm(`Delete "${d?.title}"? This cannot be undone.`)) return;
    try { await delete_destination_service(id,token); setDests(ds=>ds.filter(x=>x.id!==id)); showAlrt('success','Deleted.'); }
    catch { showAlrt('error','Delete failed.'); }
  };

  const startEdit = d => {
    setForm({...d}); setEditId(d.id); setImgFile(null); setShowForm(true);
    setTimeout(()=>formRef.current?.scrollIntoView({behavior:'smooth',block:'start'}),50);
  };
  const startNew = () => {
    setForm({title:'',location:'',continent:'europe',nights:7,priceFrom:'£999',rating:'',description:'',highlights:'',status:'draft',featured:false});
    setEditId(null); setImgFile(null); setShowForm(true);
    setTimeout(()=>formRef.current?.scrollIntoView({behavior:'smooth',block:'start'}),50);
  };
  const cancelForm = () => { setShowForm(false); setImgFile(null); };

  const handleSave = async e => {
    e.preventDefault(); setSaving(true);
    try {
      if (editId) { await update_destination_service(editId,form,imgFile,token); showAlrt('success',`✅ "${form.title}" updated.`); }
      else        { await create_destination_service(form,imgFile,token);         showAlrt('success',`✅ "${form.title}" created.`); }
      cancelForm(); loadDests();
    } catch(err) { showAlrt('error', err?.response?.data?.message||'Save failed.'); }
    finally { setSaving(false); }
  };

  const fld = (key,val) => setForm(p=>({...p,[key]:val}));
  const filtered = dests.filter(d=>{
    const mQ = !query||[d.title,d.location].join(' ').toLowerCase().includes(query.toLowerCase());
    const mC = cont==='all'||d.continent===cont;
    return mQ&&mC;
  });

  return (
    <div>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        .dest-inp:focus{border-color:#6366f1!important;box-shadow:0 0 0 3px rgba(99,102,241,0.1);outline:none;}
        @media(max-width:768px){.dest-form-grid{grid-template-columns:1fr!important;}.dest-fields-grid{grid-template-columns:1fr!important;}}
        @media(max-width:600px){.dest-stats-grid{grid-template-columns:1fr!important;}}
      `}</style>

      {alert.msg && (
        <div className={`admin-alert ${alert.type}`} style={{marginBottom:16}}>
          {alert.type==='success'?'✅':'⚠️'} {alert.msg}
        </div>
      )}

      {/* Stats */}
      <div className="dest-stats-grid" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,marginBottom:24}}>
        {[
          {label:'Total Packages',value:dests.length,                                   icon:'🗺', color:'#6366f1',bg:'rgba(99,102,241,0.1)'},
          {label:'Published',     value:dests.filter(d=>d.status==='published').length, icon:'✅', color:'#10b981',bg:'rgba(16,185,129,0.1)'},
          {label:'Featured',      value:dests.filter(d=>d.featured).length,             icon:'⭐', color:'#f59e0b',bg:'rgba(245,158,11,0.1)'},
        ].map(s=>(
          <div key={s.label} className="admin-stat-card">
            <div className="admin-stat-icon" style={{background:s.bg,color:s.color,fontSize:20}}>{s.icon}</div>
            <div className="admin-stat-label">{s.label}</div>
            <div className="admin-stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="admin-filter-bar">
        <div className="admin-search">
          <svg className="admin-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="admin-search-input" placeholder="Search destinations…" value={query} onChange={e=>setQuery(e.target.value)}/>
        </div>
        <select className="admin-select" value={cont} onChange={e=>setCont(e.target.value)}>
          <option value="all">All Continents</option>
          {CONTINENTS.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <button className="admin-btn primary" onClick={startNew}>+ Add</button>
        <button className="admin-btn" onClick={loadDests}>↺ Refresh</button>
      </div>

      {/* Form */}
      {showForm && (
        <div ref={formRef} style={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:18,padding:'20px',marginBottom:24,boxShadow:'0 4px 24px rgba(0,0,0,0.08)'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:20,flexWrap:'wrap',gap:12}}>
            <div>
              <div style={{fontSize:17,fontWeight:800,color:'var(--text-primary)'}}>{editId?'✏️ Edit Destination':'➕ Add New Destination'}</div>
              <div style={{fontSize:12,color:'var(--text-muted)',marginTop:3}}>{editId?'Update package details':'Create a new travel package'}</div>
            </div>
            <button className="admin-btn" onClick={cancelForm}>✕ Cancel</button>
          </div>

          <form onSubmit={handleSave}>
            <div className="dest-form-grid" style={{display:'grid',gridTemplateColumns:'260px 1fr',gap:20,marginBottom:20}}>
              {/* LEFT */}
              <div>
                <ImageUploadZone currentImage={form.image} imageFile={imgFile} setImageFile={setImgFile} editId={editId}/>
                <div style={{display:'grid',gridTemplateColumns:'1fr auto',gap:10,alignItems:'flex-end'}}>
                  <div>
                    <label style={LBL}>Status</label>
                    <select value={form.status||'draft'} onChange={e=>fld('status',e.target.value)} style={INP} className="dest-inp">
                      <option value="published">✅ Published</option>
                      <option value="draft">📝 Draft</option>
                    </select>
                  </div>
                  <label style={{display:'flex',alignItems:'center',gap:6,fontSize:13,fontWeight:600,color:'var(--text-primary)',cursor:'pointer',paddingBottom:10,whiteSpace:'nowrap'}}>
                    <input type="checkbox" checked={!!form.featured} onChange={e=>fld('featured',e.target.checked)} style={{width:15,height:15,accentColor:'#f59e0b'}}/>
                    ⭐ Featured
                  </label>
                </div>
              </div>

              {/* RIGHT */}
              <div style={{display:'flex',flexDirection:'column',gap:12}}>
                <div className="dest-fields-grid" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                  <div style={{gridColumn:'1/-1'}}>
                    <label style={LBL}>Title *</label>
                    <input type="text" className="dest-inp" placeholder="e.g. Maldives Luxury Resort" required value={form.title||''} onChange={e=>fld('title',e.target.value)} style={{...INP,fontSize:14}}/>
                  </div>
                  <div style={{gridColumn:'1/-1'}}>
                    <label style={LBL}>Location *</label>
                    <input type="text" className="dest-inp" placeholder="e.g. Asia, Maldives" required value={form.location||''} onChange={e=>fld('location',e.target.value)} style={INP}/>
                  </div>
                  <div>
                    <label style={LBL}>Continent</label>
                    <select value={form.continent||'europe'} onChange={e=>fld('continent',e.target.value)} style={INP} className="dest-inp">
                      {CONTINENTS.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={LBL}>Nights</label>
                    <input type="number" className="dest-inp" min="1" max="30" placeholder="7" value={form.nights||''} onChange={e=>fld('nights',e.target.value)} style={INP}/>
                  </div>
                  <div>
                    <label style={LBL}>Price From</label>
                    <input type="text" className="dest-inp" placeholder="£999" value={form.priceFrom||''} onChange={e=>fld('priceFrom',e.target.value)} style={INP}/>
                  </div>
                  <div>
                    <label style={LBL}>Rating</label>
                    <input type="text" className="dest-inp" placeholder="4.8" value={form.rating||''} onChange={e=>fld('rating',e.target.value)} style={INP}/>
                  </div>
                </div>
                <div>
                  <label style={LBL}>Description</label>
                  <textarea className="dest-inp" rows={3} placeholder="Describe this destination…" value={form.description||''} onChange={e=>fld('description',e.target.value)} style={{...INP,resize:'vertical',lineHeight:1.6}}/>
                </div>
                <div>
                  <label style={LBL}>Highlights (comma-separated)</label>
                  <input type="text" className="dest-inp" placeholder="Private beach, Luxury villas…" value={form.highlights||''} onChange={e=>fld('highlights',e.target.value)} style={INP}/>
                </div>
              </div>
            </div>

            <div style={{display:'flex',justifyContent:'flex-end',gap:10,paddingTop:14,borderTop:'1px solid var(--border)',flexWrap:'wrap'}}>
              <button type="button" className="admin-btn" onClick={cancelForm}>Cancel</button>
              <button type="submit" className="admin-btn primary" disabled={saving} style={{minWidth:160,display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>
                {saving
                  ? <><div style={{width:14,height:14,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff',borderRadius:'50%',animation:'spin 0.7s linear infinite'}}/>Saving…</>
                  : <>{editId?'✅ Update':'➕ Create'}</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="admin-table-card">
        <div className="admin-table-header">
          <div>
            <div className="admin-table-title">All Destinations</div>
            <div className="admin-table-sub">{filtered.length} package{filtered.length!==1?'s':''}</div>
          </div>
        </div>
        {loading ? (
          <div className="admin-spinner">
            <div style={{width:36,height:36,border:'3px solid var(--border)',borderTopColor:'var(--accent)',borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 10px'}}/>
            Loading…
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty"><span className="admin-empty-icon">🗺</span>No destinations found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Destination</th><th>Location</th><th>Nights</th>
                  <th>Price</th><th>Rating</th><th>Status</th><th>Featured</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(d=>(
                  <tr key={d.id}>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:10}}>
                        {getImageUrl(d.image)
                          ? <img src={getImageUrl(d.image)} alt={d.title} style={{width:44,height:44,borderRadius:10,objectFit:'cover',flexShrink:0}} onError={e=>{e.target.style.display='none';}}/>
                          : <div style={{width:44,height:44,borderRadius:10,background:'linear-gradient(135deg,#6366f1,#0ea5e9)',flexShrink:0}}/>
                        }
                        <div>
                          <div style={{fontWeight:700,color:'var(--text-primary)',maxWidth:140,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{d.title}</div>
                          {d.highlights&&<div style={{fontSize:10,color:'var(--text-muted)',maxWidth:138,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{d.highlights}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{fontSize:13,color:'var(--text-secondary)'}}>{d.location}</td>
                    <td style={{fontWeight:600,textAlign:'center'}}>{d.nights}</td>
                    <td style={{fontWeight:700,color:'var(--accent)'}}>{d.priceFrom}</td>
                    <td style={{textAlign:'center'}}>{d.rating?<span style={{fontSize:12,fontWeight:700}}>⭐ {d.rating}</span>:<span style={{color:'var(--text-muted)',fontSize:12}}>—</span>}</td>
                    <td>
                      <button style={{background:'none',border:'none',cursor:'pointer',padding:0}} onClick={()=>handleToggleStatus(d)}>
                        <span className={`admin-badge ${d.status}`}>{d.status}</span>
                      </button>
                    </td>
                    <td style={{textAlign:'center'}}>{d.featured?<span className="admin-badge published">⭐ Yes</span>:<span style={{color:'var(--text-muted)',fontSize:12}}>No</span>}</td>
                    <td>
                      <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                        <button className="admin-btn" style={{fontSize:11,padding:'5px 10px'}} onClick={()=>startEdit(d)}>✏️ Edit</button>
                        <button className="admin-btn danger" style={{fontSize:11,padding:'5px 10px'}} onClick={()=>handleDelete(d.id)}>🗑 Del</button>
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
