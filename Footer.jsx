import { Link } from 'react-router-dom';
import { useApi } from '../api/client';
export default function Footer() {
  const { data: cfg } = useApi('/settings');
  return (
    <footer className="footer">
      <div className="container foot-grid">
        <div><div className="logo light"><span className="logo-mark">ॐ</span>Darshan<b>Ease</b></div><p>Hassle-free temple darshan booking for devotees across India. Online payments are currently simulated.</p></div>
        <div><h4>Explore</h4><Link to="/temples">Temples</Link><Link to="/bookings">My Bookings</Link><Link to="/#how">How It Works</Link></div>
        <div><h4>Account</h4><Link to="/login">Login</Link><Link to="/signup">Sign up</Link></div>
        <div><h4>Contact</h4>{cfg?.supportEmail && <p>{cfg.supportEmail}</p>}<p>Nellore, Andhra Pradesh</p></div>
      </div>
      <div className="copy">© {new Date().getFullYear()} DarshanEase.</div>
    </footer>
  );
}
