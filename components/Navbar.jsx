import { useState, useEffect } from 'react';
import { useAuth, homeFor } from '../context/Auth';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import '../styles/Navbar.css';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout: signOut } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();
  useEffect(() => setOpen(false), [loc]);
  const logout = async () => { if (await signOut()) nav('/'); };
  return (
    <header className="navbar">
      <div className="container nav-in">
        <Link to="/" className="logo"><span className="logo-mark">ॐ</span>Darshan<b>Ease</b></Link>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
        <nav className={open ? 'links open' : 'links'}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/temples">Explore Temples</NavLink>
          <Link to="/#how">How It Works</Link>
          {user && user.role !== 'devotee' ? <NavLink to={homeFor(user)}>Dashboard</NavLink> : <NavLink to="/bookings">My Bookings</NavLink>}
          {user?.role === 'devotee' && <NavLink to="/profile">Profile</NavLink>}
          <div className="auth">
            {user ? (<><span className="hi">Namaste, {user.name.split(' ')[0]}</span><button className="btn btn-outline sm" onClick={logout}>Logout</button></>)
              : (<><Link className="btn btn-outline sm" to="/login">Login</Link><Link className="btn btn-primary sm" to="/signup">Sign up</Link></>)}
          </div>
        </nav>
      </div>
    </header>
  );
}
