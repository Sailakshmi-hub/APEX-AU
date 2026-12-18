import { useState } from 'react';
import { useAuth } from '../../context/Auth';
import { Card } from '../../components/dashboard/DashParts';
import { Msg, useAction } from './common';
import '../../styles/Dashboard.css';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', organization: user.organization || '' });
  const [p, setP] = useState({ current: '', password: '', confirm: '' });
  const me = useAction();
  const pw = useAction();
  const save = async (e) => { e.preventDefault(); const r = await me.run('put', '/auth/me', f, 'Profile updated.'); if (r) setUser(r); };
  const change = async (e) => {
    e.preventDefault();
    if (p.password !== p.confirm) return window.alert('New passwords do not match.');
    if (await pw.run('put', '/auth/password', p, 'Password changed.')) setP({ current: '', password: '', confirm: '' });
  };
  const input = (obj, set, k, label, type = 'text') => <div className="field"><label htmlFor={k}>{label}</label><input id={k} type={type} value={obj[k]} onChange={(e) => set({ ...obj, [k]: e.target.value })} /></div>;
  return (
    <>
      <Card title="My profile">
        <form className="dx-form" onSubmit={save}>
          <p className="dx-muted">{user.email} · {user.role}</p>
          {input(f, setF, 'name', 'Full name')}{input(f, setF, 'phone', 'Phone')}{user.role === 'organizer' && input(f, setF, 'organization', 'Organization')}
          <Msg m={me.msg} /><div><button className="btn btn-primary" disabled={me.busy}>Save profile</button></div>
        </form>
      </Card>
      <Card title="Change password">
        <form className="dx-form" onSubmit={change}>
          {input(p, setP, 'current', 'Current password', 'password')}{input(p, setP, 'password', 'New password', 'password')}{input(p, setP, 'confirm', 'Confirm new password', 'password')}
          <Msg m={pw.msg} /><div><button className="btn btn-primary" disabled={pw.busy}>Change password</button></div>
        </form>
      </Card>
    </>
  );
}
