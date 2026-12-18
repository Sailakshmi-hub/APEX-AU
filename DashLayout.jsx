import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/Auth';
import '../../styles/Dashboard.css';
import '../../styles/OrganizerDashboard.css';
import '../../styles/AdminDashboard.css';

const ROLES = {
  organizer: { label: 'Temple Organizer', nav: [['dashboard', '🏠', 'Overview'], ['my-temples', '🛕', 'My Temples'], ['add-temple', '➕', 'Add Temple'], ['manage-darshan', '🎫', 'Manage Darshan'], ['manage-bookings', '📋', 'Manage Bookings'], ['booking-history', '🕘', 'Booking History'], ['reports', '📊', 'Reports'], ['profile', '👤', 'Profile']] },
  admin: { label: 'Administrator', nav: [['dashboard', '🏠', 'Overview'], ['devotees', '🙏', 'Manage Devotees'], ['organizers', '🧑‍💼', 'Manage Organizers'], ['temples', '🛕', 'Manage Temples'], ['bookings', '📋', 'Manage Bookings'], ['payments', '💳', 'Payment Records'], ['reports', '📊', 'Reports and Analytics'], ['settings', '⚙️', 'Platform Settings'], ['profile', '👤', 'Admin Profile']] },
};

export default function DashLayout({ role }) {
  const cfg = ROLES[role], nav = useNavigate(), { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const out = async () => { if (await logout()) nav('/', { replace: true }); };
  const waiting = role === 'organizer' && !user.approved && !pathname.endsWith('/profile');
  return (
    <div className={`dx dx-${role}`}>
      <aside className={'dx-side' + (open ? ' open' : '')}>
        <div className="dx-brand"><span className="logo-mark">ॐ</span><div>Darshan<b>Ease</b><small>{cfg.label}</small></div></div>
        <nav>
          {cfg.nav.map(([slug, icon, label]) => <NavLink key={slug} to={`/${role}/${slug}`}><span>{icon}</span>{label}</NavLink>)}
          <button className="dx-logout" onClick={out}><span>🚪</span>Logout</button>
        </nav>
      </aside>
      {open && <div className="dx-scrim" onClick={() => setOpen(false)} />}
      <div className="dx-main">
        <header className="dx-top">
          <button className="dx-burger" onClick={() => setOpen(!open)} aria-label="Toggle menu">☰</button>
          <div className="dx-hello"><h1>Welcome, {user.name.split(' ')[0]}</h1><p>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
          <div className="dx-tools"><Link className="btn btn-outline sm" to="/">Public site</Link></div>
        </header>
        <main className="dx-content">
          {waiting ? <div className="dx-card dx-ph"><h2>{user.rejected ? 'Registration rejected' : 'Awaiting admin approval'}</h2><p>{user.rejected ? 'An administrator did not approve this organizer account.' : 'You can manage temples once an administrator approves your account. Refresh this page after approval.'}</p></div> : <Outlet key={pathname} />}
        </main>
      </div>
    </div>
  );
}
