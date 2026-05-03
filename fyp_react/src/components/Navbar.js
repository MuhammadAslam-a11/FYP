import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const links = [
    { path: '/', label: 'Home' },
    { path: '/detect', label: 'Detect', auth: true },
    { path: '/history', label: 'History', auth: true },
    { path: '/blogs', label: 'Blogs' },
    { path: '/feedback', label: 'Contact' },
    ...(user?.role === 'admin' ? [{ path: '/admin', label: 'Admin' }] : [])
  ].filter(link => !link.auth || user);

  const isActive = path => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      height: 68, padding: '0 34px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'rgba(5,10,15,0.92)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)'
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
        <div style={{
          width: 38, height: 38, borderRadius: 12,
          background: 'linear-gradient(135deg, var(--green), var(--green2))',
          color: '#03100d', display: 'grid', placeItems: 'center',
          fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: 18
        }}>S</div>
        <span style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: 20, letterSpacing: '-0.8px' }}>
          SafeURL<span style={{ color: 'var(--green)' }}>.</span>
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {links.map(link => (
          <Link key={link.path} to={link.path} style={{
            padding: '8px 15px', borderRadius: 10, fontSize: 14, fontWeight: 600,
            color: isActive(link.path) ? 'var(--green)' : 'var(--text2)',
            background: isActive(link.path) ? 'rgba(0,200,150,0.1)' : 'transparent',
            transition: 'all 0.2s ease'
          }}>{link.label}</Link>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {user ? (
          <>
            <span style={{
              fontSize: 13, color: 'var(--text2)', background: 'rgba(13,24,37,0.9)',
              padding: '7px 14px', borderRadius: 999, border: '1px solid var(--border)'
            }}>👤 {user.name}</span>
            <button className="btn btn-outline" onClick={handleLogout} style={{ padding: '8px 18px', fontSize: 13 }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login"><button className="btn btn-outline" style={{ padding: '8px 18px', fontSize: 13 }}>Login</button></Link>
            <Link to="/register"><button className="btn btn-primary" style={{ padding: '8px 18px', fontSize: 13 }}>Register</button></Link>
          </>
        )}
      </div>
    </nav>
  );
}
