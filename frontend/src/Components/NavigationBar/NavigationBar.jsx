import { useEffect, useState } from 'react';
import './NavigationBar.css';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../Context/AuthContext.jsx';
import { useTheme } from '../../Context/ThemeContext.jsx';
import { getAvatarColor as getColor } from './navigationUtils.js';
import LanguageSwitcher from '../LanguageSwitcher/LanguageSwitcher.jsx';

const MoonIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>;
const SunIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>;
const CloseIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const MenuIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;

export default function NavigationBar() {
  const { t } = useTranslation();
  const { isLoggedIn, user, signOut } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const initial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();
  const isAdmin = user?.role === 'admin';
  const avatarColor = getColor(user?.name || user?.email || '');
  const NAV_LINKS = [
    { to: '/', label: t('nav.home'), icon: '' },
    { to: '/holidays', label: t('nav.holidays'), icon: '✈️' },
    { to: '/city-breaks', label: t('nav.cityBreaks'), icon: '️' },
    { to: '/destinations', label: t('nav.destinations'), icon: '️' },
    { to: '/map', label: t('nav.worldMap'), icon: '' },
    { to: '/budget', label: t('nav.budget'), icon: '' },
    { to: '/mood', label: t('nav.moodBoard'), icon: '' },
    { to: '/contact', label: t('nav.contact'), icon: '' },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen && !dropdownOpen) return;

    const handleOutsideClick = event => {
      if (menuOpen && !event.target.closest('.nav-mobile-menu') && !event.target.closest('.nav-hamburger')) setMenuOpen(false);
      if (dropdownOpen && !event.target.closest('.nav-user-btn')) setDropdownOpen(false);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [menuOpen, dropdownOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const navStyle = {
    '--nav-bg': scrolled
      ? (isDark ? 'rgba(10,10,22,0.97)' : 'rgba(255,255,255,0.97)')
      : (isDark ? 'linear-gradient(180deg,rgba(0,0,0,0.55) 0%,transparent 100%)' : 'linear-gradient(180deg,rgba(0,0,0,0.45) 0%,transparent 100%)'),
    '--nav-link-color': scrolled ? 'var(--nav-text)' : 'rgba(255,255,255,0.9)',
    '--nav-logo-color': scrolled ? 'var(--text-primary)' : '#fff',
    '--nav-icon-bg': scrolled ? 'var(--bg-card-2)' : 'rgba(255,255,255,0.14)',
    '--nav-icon-color': scrolled ? 'var(--text-primary)' : '#fff',
    '--nav-border-color': scrolled ? 'var(--border,rgba(0,0,0,0.1))' : 'rgba(255,255,255,0.22)',
    '--nav-border': scrolled ? '1px solid var(--nav-border-color)' : 'none',
    '--nav-shadow': scrolled ? '0 4px 24px rgba(0,0,0,0.1)' : 'none',
    '--nav-blur': scrolled ? 'blur(22px)' : 'none',
    '--avatar-color': avatarColor,
  };

  const dropdownItems = isAdmin
    ? [
        { icon: '⚡', label: t('nav.adminPanel'), path: '/admin' },
        { icon: '', label: t('nav.myDashboard'), path: '/dashboard' },
      ]
    : [
        { icon: '', label: t('nav.myDashboard'), path: '/dashboard' },
        { icon: '❤️', label: t('nav.savedTrips'), path: '/dashboard' },
      ];

  return (
    <>
      <nav className="site-nav" style={navStyle}>
        <div className="site-nav__inner">
          <button className="site-nav__brand" onClick={() => navigate('/')}>
            <div className="site-nav__brand-mark">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>
            </div>
            <span className="site-nav__brand-text">
              React<span className="site-nav__brand-accent">Travel</span>
            </span>
          </button>

          <div className="site-nav__links navbar-links">
            {NAV_LINKS.map(link => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className="site-nav__link">
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="site-nav__controls">
            <LanguageSwitcher />
            <button className="site-nav__icon-btn" onClick={toggleTheme}>
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>

            {!isLoggedIn ? (
              <button className="site-nav__signin navbar-links" onClick={() => navigate('/account')}>
                {t('nav.signIn')}
              </button>
            ) : (
              <div className="site-nav__user nav-user-btn navbar-links">
                <button className="site-nav__user-trigger" onClick={() => setDropdownOpen(value => !value)}>
                  <div className="site-nav__avatar site-nav__avatar--sm">{initial}</div>
                  <span className="site-nav__user-name">{user?.name?.split(' ')[0] || 'Account'}</span>
                  <svg className={`site-nav__chevron ${dropdownOpen ? 'is-open' : ''}`} width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--nav-icon-color)" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                </button>

                {dropdownOpen && (
                  <div className="site-nav__dropdown">
                    <div className="site-nav__dropdown-header">
                      <div className="site-nav__avatar site-nav__avatar--md">{initial}</div>
                      <div className="site-nav__dropdown-user">
                        <div className="site-nav__dropdown-name">{user?.name}</div>
                        <div className="site-nav__dropdown-email">{user?.email}</div>
                      </div>
                    </div>

                    {dropdownItems.map(item => (
                      <button key={item.label} className="site-nav__dropdown-item" onClick={() => { navigate(item.path); setDropdownOpen(false); }}>
                        <span>{item.icon}</span>
                        <span className="site-nav__dropdown-label">{item.label}</span>
                      </button>
                    ))}

                    <div className="site-nav__dropdown-divider" />

                    <button className="site-nav__dropdown-signout" onClick={() => { signOut(); navigate('/'); setDropdownOpen(false); }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                      <span className="site-nav__dropdown-signout-label">{t('nav.signOut')}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              className="site-nav__hamburger nav-hamburger mobile-menu-btn"
              onClick={() => setMenuOpen(value => !value)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </nav>

      {menuOpen && (
        <div className="site-nav__backdrop" onClick={() => setMenuOpen(false)} />
      )}

      {menuOpen && (
        <div className={`nav-mobile-menu ${isDark ? 'is-dark' : ''}`} style={{ '--avatar-color': avatarColor }}>
          <div className="nav-mobile-menu__links">
            {NAV_LINKS.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className="nav-mobile-menu__link"
                onClick={() => setMenuOpen(false)}
              >
                <span className="nav-mobile-menu__icon">{link.icon}</span>
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="nav-mobile-menu__divider" />

          <div className="nav-mobile-menu__auth">
            {!isLoggedIn ? (
              <button className="nav-mobile-menu__primary nav-mobile-menu__primary--large" onClick={() => { navigate('/account'); setMenuOpen(false); }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                {t('nav.signInRegister')}
              </button>
            ) : (
              <>
                <div className="nav-mobile-menu__user-card">
                  <div className="site-nav__avatar site-nav__avatar--lg">{initial}</div>
                  <div className="nav-mobile-menu__user-copy">
                    <div className="nav-mobile-menu__user-name">{user?.name}</div>
                    <div className="nav-mobile-menu__user-email">{user?.email}</div>
                  </div>
                </div>
                {isAdmin && (
                  <button className="nav-mobile-menu__primary" onClick={() => { navigate('/admin'); setMenuOpen(false); }}>
                    {t('nav.adminPanel')}
                  </button>
                )}
                <button className="nav-mobile-menu__secondary" onClick={() => { navigate('/dashboard'); setMenuOpen(false); }}>
                  {t('nav.myDashboard')}
                </button>
                <button className="nav-mobile-menu__danger" onClick={() => { signOut(); navigate('/'); setMenuOpen(false); }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                  {t('nav.signOut')}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
