import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiHome, FiList, FiMessageSquare, FiClock, FiUser, FiTrendingUp, FiLogOut, FiMoon, FiSun, FiMenu, FiX, FiShield } from 'react-icons/fi';

const navItems = [
  { to: '/dashboard',      icon: <FiHome />,          label: 'Dashboard' },
  { to: '/questions',      icon: <FiList />,          label: 'Generate Questions' },
  { to: '/mock-interview', icon: <FiMessageSquare />,  label: 'Mock Interview' },
  { to: '/history',        icon: <FiClock />,          label: 'Interview History' },
  { to: '/skill-gap',      icon: <FiTrendingUp />,     label: 'Skill Gap' },
  { to: '/profile',        icon: <FiUser />,           label: 'Profile' },
];

export default function Layout({ darkMode, toggleDark }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const linkStyle = ({ isActive }) => ({
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '9px 14px', borderRadius: '8px', fontSize: '14px', fontWeight: '500',
    color: isActive ? 'var(--primary)' : 'var(--text2)',
    background: isActive ? 'var(--primary-light)' : 'transparent',
    transition: 'all .15s',
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: '230px', flexShrink: 0, background: 'var(--bg2)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', padding: '1.25rem 1rem',
        position: 'fixed', top: 0, left: open ? 0 : '-230px', height: '100vh', zIndex: 100,
        transition: 'left .25s',
      }} className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 16 }}>IP</div>
          <span style={{ fontWeight: 700, fontSize: 15 }}>InterviewPrep AI</span>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {navItems.map(n => <NavLink key={n.to} to={n.to} style={linkStyle}>{n.icon}{n.label}</NavLink>)}
          {user?.role === 'admin' && (
            <NavLink to="/admin" style={linkStyle}><FiShield />Admin Panel</NavLink>
          )}
        </nav>
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 700, fontSize: 13 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>{user?.targetJobRole || 'Candidate'}</div>
            </div>
          </div>
          <button onClick={toggleDark} className="btn btn-secondary" style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
            {darkMode ? <FiSun /> : <FiMoon />} {darkMode ? 'Light' : 'Dark'} Mode
          </button>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--danger)' }}>
            <FiLogOut /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, marginLeft: '230px', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <header style={{ padding: '12px 1.5rem', background: 'var(--bg2)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 50 }}>
          <button onClick={() => setOpen(!open)} style={{ background: 'none', border: 'none', fontSize: 20, color: 'var(--text2)', display: 'none' }} className="menu-btn">
            {open ? <FiX /> : <FiMenu />}
          </button>
          <span style={{ fontSize: 14, color: 'var(--text2)' }}>MCA Final Year Project — AI Interview Assistant</span>
        </header>
        <main style={{ flex: 1, padding: '1.5rem', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar { left: ${open ? '0' : '-230px'} !important; }
          .menu-btn { display: block !important; }
          main { margin-left: 0 !important; }
          div[style*="margin-left: 230px"] { margin-left: 0 !important; }
        }
      `}</style>
    </div>
  );
}
