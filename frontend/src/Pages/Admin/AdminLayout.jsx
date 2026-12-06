import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext.jsx';
import { useTheme } from '../../Context/ThemeContext.jsx';
import './admin.css';

const avatarColors = ['#6366f1','#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6'];
const getColor = (s='') => avatarColors[s.charCodeAt(0)%avatarColors.length]||'#6366f1';

const SunIcon    = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>;
const MoonIcon   = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>;
const LogoutIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
const EyeIcon    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
const MenuIcon   = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
const CloseIcon  = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;

const NAV = [
  { to:'/admin',              end:true,  icon:'📊', label:'Dashboard',    desc:'Overview & stats' },
  { to:'/admin/bookings',     end:false, icon:'📅', label:'Bookings',     desc:'Reservations' },
  { to:'/admin/destinations', end:false, icon:'🗺️',  label:'Destinations', desc:'Edit packages' },
  { to:'/admin/messages',     end:false, icon:'✉️',  label:'Messages',     desc:'Enquiries' },
  { to:'/admin/users',        end:false, icon:'👥', label:'Users',        desc:'Accounts' },
  { to:'/admin/settings',     end:false, icon:'⚙️', label:'Settings',     desc:'Config' },
];

const PAGE_TITLES = {
  '/admin':              { title:'Dashboard',    sub:'Overview of your travel business' },
  '/admin/bookings':     { title:'Bookings',     sub:'Manage all customer reservations' },
  '/admin/destinations': { title:'Destinations', sub:'Edit and manage travel packages' },
  '/admin/messages':     { title:'Messages',     sub:'Customer enquiries and contact forms' },
  '/admin/users':        { title:'Users',        sub:'Manage registered accounts' },
  '/admin/settings':     { title:'Settings',     sub:'System configuration and preferences' },
};

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initial     = (user?.name || user?.email || 'A').charAt(0).toUpperCase();
  const avatarColor = getColor(user?.name || user?.email || '');
  const page        = PAGE_TITLES[location.pathname] || { title:'Admin', sub:'' };

  const handleLogout = () => { signOut(); navigate('/'); };
  const closeSidebar = () => setSidebarOpen(false);

  const SidebarContent = () => (
    <>
      {/* Brand */}
      <div className="admin-brand">
        <div className="admin-brand-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>
        </div>
        <div>
          <div className="admin-brand-title">ReactTravel</div>
          <div className="admin-brand-subtitle">Admin Panel</div>
        </div>
      </div>

      <div className="admin-nav-section">Main Menu</div>

      <nav className="admin-nav">
        {NAV.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end}
            className={({ isActive }) => `admin-nav-item ${isActive?'active':''}`}
            onClick={closeSidebar}>
            <div className="admin-nav-icon">{item.icon}</div>
            <div>
              <div className="admin-nav-copy-title">{item.label}</div>
              <div className="admin-nav-copy-desc">{item.desc}</div>
            </div>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="admin-sidebar-footer">
        <div className="admin-userline">
          <div className="admin-avatar dynamic" style={{ '--avatar-color': avatarColor }}>
            {initial}
          </div>
          <div className="admin-user-meta">
            <div className="admin-user-name">{user?.name || user?.email || 'Admin'}</div>
            <div className="admin-user-role">{user?.role || 'admin'}</div>
          </div>
        </div>
        <div className="admin-footer-btns">
          <button className="admin-footer-btn" onClick={toggleTheme}>
            {isDark ? <SunIcon/> : <MoonIcon/>}{isDark ? 'Light' : 'Dark'}
          </button>
          <button className="admin-footer-btn" onClick={() => { navigate('/'); closeSidebar(); }}>
            <EyeIcon/> Website
          </button>
          <button className="admin-footer-btn danger full" onClick={handleLogout}>
            <LogoutIcon/> Sign Out
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="admin-shell">

      {/* ── DESKTOP SIDEBAR ── */}
      <aside className="admin-sidebar admin-sidebar-desktop">
        <SidebarContent/>
      </aside>

      {/* ── MOBILE SIDEBAR BACKDROP ── */}
      {sidebarOpen && (
        <div className="admin-mobile-backdrop" onClick={closeSidebar} />
      )}

      {/* ── MOBILE SIDEBAR DRAWER ── */}
      <aside className={`admin-sidebar admin-sidebar-mobile ${sidebarOpen?'open':''}`}>
        <SidebarContent/>
      </aside>

      {/* ── MAIN AREA ── */}
      <main className="admin-main">

        {/* Top bar */}
        <header className="admin-topbar">
          {/* Mobile hamburger */}
          <button className="admin-mobile-toggle" onClick={() => setSidebarOpen(v=>!v)}>
            <MenuIcon/>
          </button>

          <div className="admin-topbar-left">
            <h1>{page.title}</h1>
            <p>{page.sub}</p>
          </div>

          <div className="admin-topbar-actions">
            <button className="admin-topbar-btn" onClick={() => navigate('/dashboard')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              <span className="btn-label-hide">My Dashboard</span>
            </button>
            <button className="admin-topbar-btn primary" onClick={() => navigate('/admin/bookings')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span className="btn-label-hide">Bookings</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="admin-content">
          <Outlet/>
        </div>
      </main>
    </div>
  );
}
