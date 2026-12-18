import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, homeFor } from '../context/Auth';
import '../styles/Auth.css';

export default function AuthForm({ signup }) {
  const nav = useNavigate();
  const loc = useLocation();
  const from = loc.state?.from;
  const auth = useAuth();
  const notice = loc.state?.notice;
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', role: 'devotee', organization: '', phone: '' });
  const [errs, setErrs] = useState({});
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const x = {};
    if (signup && f.name.trim().length < 2) x.name = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter a valid email address.';
    if (signup && f.role === 'organizer' && f.organization.trim().length < 2) x.organization = 'Enter your organization name.';
    if (f.password.length < 6) x.password = 'Password must be at least 6 characters.';
    if (signup && f.confirm !== f.password) x.confirm = 'Passwords do not match.';
    setErrs(x); setFormErr('');
    if (Object.keys(x).length) return;
    setBusy(true);
    try {
      const r = await (signup ? auth.signup(f) : auth.login(f));
      if (r.error) return setFormErr(r.error);
      // Return to the requested page only if this role can open it.
      const ok = from && (r.user.role === 'devotee' ? !/^\/(admin|organizer)/.test(from) : from.startsWith(`/${r.user.role}`));
      nav(ok ? from : homeFor(r.user), { replace: true });
    } catch (err) { setFormErr(err.message || 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  };
  const field = (k, label, type = 'text') => (
    <div className="field"><label htmlFor={k}>{label}</label><input id={k} type={type} value={f[k]} onChange={on(k)} className={errs[k] ? 'bad' : ''} />{errs[k] && <small className="err">{errs[k]}</small>}</div>
  );
  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-side"><h2>{signup ? 'Begin your journey' : 'Welcome back'}</h2><p>{signup ? 'Create an account to book darshan and keep every ticket in one place.' : 'Log in to see your bookings and tickets.'}</p></div>
        <form className="auth-form" onSubmit={submit} noValidate>
          <h3>{signup ? 'Create account' : 'Login'}</h3>
          {notice && <p className="auth-notice" role="status">{notice}</p>}
          {signup && <div className="field"><label htmlFor="role">Register as</label><select id="role" value={f.role} onChange={on('role')}><option value="devotee">Devotee</option><option value="organizer">Temple organizer (needs admin approval)</option></select></div>}
          {signup && field('name', 'Full name')}
          {signup && f.role === 'organizer' && field('organization', 'Organization name')}
          {field('email', 'Email', 'email')}
          {field('password', 'Password', 'password')}
          {signup && field('confirm', 'Confirm password', 'password')}
          {formErr && <p className="err" role="alert">{formErr}</p>}
          <button className="btn btn-primary full" type="submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Login'}</button>
          <p className="alt">{signup ? <>Already registered? <Link to="/login">Login</Link></> : <>New here? <Link to="/signup">Create an account</Link></>}</p>
        </form>
      </div>
    </section>
  );
}
