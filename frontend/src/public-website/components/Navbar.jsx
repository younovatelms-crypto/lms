import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { selectIsAuthenticated, selectUserRole, selectCurrentUser, logout, logoutUser } from '../../features/auth/authSlice';
import GetStartedModal from './GetStartedModal';

const ROLE_REDIRECT = {
  admin: '/admin/dashboard',
  trainer: '/trainer/dashboard',
  trainee: '/trainee/dashboard',
  hr: '/hr/dashboard',
};

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const role = useAppSelector(selectUserRole);
  const user = useAppSelector(selectCurrentUser);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [getStartedOpen, setGetStartedOpen] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    dispatch(logout());
    await dispatch(logoutUser());
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/programs', label: 'AI Programs' },
    { to: '/workshops', label: 'AI Workshops' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <style>{CSS}</style>
      <nav className={`pw-nav${scrolled ? ' pw-nav--scrolled' : ''}`}>
        <div className="pw-nav-inner">
          {/* Logo */}
          <Link to="/" className="pw-logo">
            <span className="pw-logo-icon">Y</span>
            <span className="pw-logo-text">YouVA <span>OS</span></span>
          </Link>

          {/* Desktop Links */}
          <div className="pw-nav-links">
            {navLinks.map(l => (
              <Link key={l.to} to={l.to} className={`pw-nav-link${isActive(l.to) ? ' active' : ''}`}>
                {l.label}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="pw-nav-actions">
            {isAuthenticated ? (
              <div className="pw-user-menu" ref={userMenuRef}>
                <button className="pw-avatar-btn" onClick={() => setUserMenuOpen(v => !v)}>
                  <div className="pw-avatar">
                    {user?.profilePicture
                      ? <img src={user.profilePicture} alt="avatar" />
                      : <span>{(user?.name || 'U')[0].toUpperCase()}</span>
                    }
                  </div>
                  <span className="pw-avatar-name">{user?.name?.split(' ')[0]}</span>
                  <i className="ti ti-chevron-down" />
                </button>
                {userMenuOpen && (
                  <div className="pw-dropdown">
                    <div className="pw-dropdown-header">
                      <div className="pw-dropdown-name">{user?.name}</div>
                      <div className="pw-dropdown-role">{role}</div>
                    </div>
                    <button className="pw-dropdown-item" onClick={() => { navigate(ROLE_REDIRECT[role] || '/'); setUserMenuOpen(false); }}>
                      <i className="ti ti-layout-dashboard" /> Dashboard
                    </button>
                    <button className="pw-dropdown-item pw-dropdown-item--danger" onClick={handleLogout}>
                      <i className="ti ti-logout" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="pw-btn-ghost">Login</Link>
                <Link to="/signup" className="pw-btn-outline">Sign Up</Link>
                <button className="pw-btn-primary" onClick={() => setGetStartedOpen(true)}>
                  Get Started <i className="ti ti-arrow-right" />
                </button>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button className="pw-hamburger" onClick={() => setMobileOpen(v => !v)} aria-label="Toggle menu">
            <i className={`ti ${mobileOpen ? 'ti-x' : 'ti-menu-2'}`} />
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="pw-mobile-menu">
            {navLinks.map(l => (
              <Link key={l.to} to={l.to} className={`pw-mobile-link${isActive(l.to) ? ' active' : ''}`}>
                {l.label}
              </Link>
            ))}
            <div className="pw-mobile-actions">
              {isAuthenticated ? (
                <>
                  <button className="pw-btn-outline w-full" onClick={() => navigate(ROLE_REDIRECT[role] || '/')}>
                    <i className="ti ti-layout-dashboard" /> Dashboard
                  </button>
                  <button className="pw-btn-ghost w-full" onClick={handleLogout}>Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="pw-btn-ghost w-full">Login</Link>
                  <Link to="/signup" className="pw-btn-outline w-full">Sign Up</Link>
                  <button className="pw-btn-primary w-full" onClick={() => setGetStartedOpen(true)}>Get Started</button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <GetStartedModal open={getStartedOpen} onClose={() => setGetStartedOpen(false)} />
    </>
  );
}

const CSS = `
  .pw-nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
    background: rgba(255,255,255,0.85);
    backdrop-filter: blur(16px);
    border-bottom: 1px solid rgba(219,227,237,0.6);
    transition: box-shadow 0.3s, background 0.3s;
  }
  .pw-nav--scrolled {
    background: rgba(255,255,255,0.97);
    box-shadow: 0 2px 24px rgba(31,61,99,0.10);
  }
  .pw-nav-inner {
    max-width: 1200px; margin: 0 auto;
    padding: 0 24px;
    height: 68px;
    display: flex; align-items: center; gap: 32px;
  }
  .pw-logo {
    display: flex; align-items: center; gap: 10px;
    text-decoration: none; flex-shrink: 0;
  }
  .pw-logo-icon {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, #1f3d63, #3f7da0);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    color: #fff; font-weight: 800; font-size: 18px;
  }
  .pw-logo-text {
    font-size: 18px; font-weight: 800; color: #1f3d63; letter-spacing: -0.3px;
  }
  .pw-logo-text span { color: #3f7da0; }
  .pw-nav-links {
    display: flex; align-items: center; gap: 4px; flex: 1;
  }
  .pw-nav-link {
    padding: 8px 14px; border-radius: 8px;
    font-size: 14px; font-weight: 600; color: #536987;
    text-decoration: none; transition: color 0.2s, background 0.2s;
  }
  .pw-nav-link:hover, .pw-nav-link.active {
    color: #1f3d63; background: rgba(31,61,99,0.07);
  }
  .pw-nav-actions {
    display: flex; align-items: center; gap: 10px; flex-shrink: 0;
  }
  .pw-btn-ghost {
    padding: 8px 16px; border-radius: 8px;
    font-size: 14px; font-weight: 600; color: #1f3d63;
    background: none; border: none; cursor: pointer;
    text-decoration: none; display: inline-flex; align-items: center;
    transition: background 0.2s;
  }
  .pw-btn-ghost:hover { background: rgba(31,61,99,0.07); }
  .pw-btn-outline {
    padding: 8px 18px; border-radius: 8px;
    font-size: 14px; font-weight: 600; color: #1f3d63;
    background: none; border: 1.5px solid #1f3d63; cursor: pointer;
    text-decoration: none; display: inline-flex; align-items: center;
    transition: background 0.2s, color 0.2s;
  }
  .pw-btn-outline:hover { background: #1f3d63; color: #fff; }
  .pw-btn-primary {
    padding: 9px 20px; border-radius: 8px;
    font-size: 14px; font-weight: 700; color: #fff;
    background: linear-gradient(135deg, #1f3d63, #3f7da0);
    border: none; cursor: pointer;
    display: inline-flex; align-items: center; gap: 6px;
    transition: opacity 0.2s, transform 0.15s;
    text-decoration: none;
  }
  .pw-btn-primary:hover { opacity: 0.9; transform: translateY(-1px); }
  .pw-btn-primary .ti { font-size: 14px; }
  .pw-avatar-btn {
    display: flex; align-items: center; gap: 8px;
    background: none; border: none; cursor: pointer;
    padding: 6px 10px; border-radius: 10px;
    transition: background 0.2s;
  }
  .pw-avatar-btn:hover { background: rgba(31,61,99,0.07); }
  .pw-avatar {
    width: 34px; height: 34px; border-radius: 50%;
    background: linear-gradient(135deg, #1f3d63, #3f7da0);
    display: flex; align-items: center; justify-content: center;
    overflow: hidden; flex-shrink: 0;
  }
  .pw-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .pw-avatar span { color: #fff; font-weight: 700; font-size: 14px; }
  .pw-avatar-name { font-size: 14px; font-weight: 600; color: #1f3d63; }
  .pw-avatar-btn .ti { font-size: 13px; color: #536987; }
  .pw-user-menu { position: relative; }
  .pw-dropdown {
    position: absolute; top: calc(100% + 8px); right: 0;
    background: #fff; border: 1px solid #dbe3ed;
    border-radius: 12px; box-shadow: 0 8px 32px rgba(31,61,99,0.14);
    min-width: 200px; overflow: hidden; z-index: 100;
  }
  .pw-dropdown-header {
    padding: 14px 16px 10px; border-bottom: 1px solid #f0f4f8;
  }
  .pw-dropdown-name { font-size: 14px; font-weight: 700; color: #1f3d63; }
  .pw-dropdown-role { font-size: 12px; color: #536987; text-transform: capitalize; margin-top: 2px; }
  .pw-dropdown-item {
    width: 100%; padding: 11px 16px;
    display: flex; align-items: center; gap: 10px;
    font-size: 14px; font-weight: 500; color: #172033;
    background: none; border: none; cursor: pointer;
    transition: background 0.15s; text-align: left;
  }
  .pw-dropdown-item:hover { background: #f5f8fc; }
  .pw-dropdown-item .ti { font-size: 16px; color: #536987; }
  .pw-dropdown-item--danger { color: #e12e2a; }
  .pw-dropdown-item--danger .ti { color: #e12e2a; }
  .pw-hamburger {
    display: none; background: none; border: none; cursor: pointer;
    font-size: 22px; color: #1f3d63; padding: 6px; margin-left: auto;
  }
  .pw-mobile-menu {
    display: none; flex-direction: column;
    padding: 12px 24px 20px; border-top: 1px solid #f0f4f8;
    background: rgba(255,255,255,0.98);
  }
  .pw-mobile-link {
    padding: 12px 4px; font-size: 15px; font-weight: 600; color: #536987;
    text-decoration: none; border-bottom: 1px solid #f0f4f8;
    transition: color 0.2s;
  }
  .pw-mobile-link:hover, .pw-mobile-link.active { color: #1f3d63; }
  .pw-mobile-actions { display: flex; flex-direction: column; gap: 10px; margin-top: 16px; }
  .w-full { width: 100%; justify-content: center; }
  @media (max-width: 900px) {
    .pw-nav-links { display: none; }
    .pw-nav-actions { display: none; }
    .pw-hamburger { display: flex; }
    .pw-mobile-menu { display: flex; }
  }
`;
