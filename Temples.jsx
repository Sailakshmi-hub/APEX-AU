import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../../api/client';
import Img from '../../components/Img';
import { Card, Badge } from '../../components/dashboard/DashParts';
import { State, Table, Msg, useAction, cap } from './common';

export default function Temples({ role }) {
  const res = useApi('/temples/manage');
  const { msg, busy, run } = useAction(res.reload);
  const [q, setQ] = useState('');
  const [st, setSt] = useState('All');
  if (!res.data) return <State {...res} />;
  const admin = role === 'admin';
  const list = res.data.filter((t) => (st === 'All' || t.status === st) && `${t.name} ${t.city} ${t.organizer?.name || ''}`.toLowerCase().includes(q.toLowerCase()));
  const put = (t, body, text) => run('put', `/temples/${t.id}`, body, text);
  const remove = async (t) => {
    if (!window.confirm(`Delete "${t.name}"? A temple with bookings is deactivated instead.`)) return;
    const r = await run('delete', `/temples/${t.id}`, undefined, 'Done.');
    if (r?.deactivated) window.alert('This temple has bookings, so it was deactivated instead of deleted.');
  };
  return (
    <Card title={admin ? 'All temples' : 'My temples'} action={!admin && <Link className="btn btn-primary sm" to="/organizer/add-temple">+ Add Temple</Link>}>
      <Msg m={msg} />
      <div className="dx-filters"><input placeholder="Search temple, city or organizer…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={st} onChange={(e) => setSt(e.target.value)}>{['All', 'pending', 'approved', 'rejected'].map((x) => <option key={x} value={x}>{cap(x)}</option>)}</select></div>
      <Table head={['Temple', 'Organizer', 'Darshan types', 'Review', 'Visibility', 'Actions']} empty="No temples found."
        rows={list.map((t) => (
          <tr key={t.id}>
            <td><div className="dx-tcell"><Img src={t.img} alt="" className="dx-thumb" /><div><b>{t.name}</b><br /><span className="dx-muted">{t.city}, {t.state}</span></div></div></td>
            <td>{t.organizer?.name || 'Platform'}</td>
            <td>{t.types.map((x) => `${x.name} (${x.price ? '₹' + x.price : 'Free'})`).join(', ')}</td>
            <td><Badge s={cap(t.status)} /></td><td><Badge s={t.active ? 'Active' : 'Inactive'} /></td>
            <td><div className="dx-btns">
              {admin && t.status !== 'approved' && <button className="btn btn-primary sm" disabled={busy} onClick={() => put(t, { status: 'approved' }, 'Temple approved.')}>Approve</button>}
              {admin && t.status !== 'rejected' && <button className="btn btn-outline sm" disabled={busy} onClick={() => put(t, { status: 'rejected' }, 'Temple rejected.')}>Reject</button>}
              <Link className="btn btn-outline sm" to={`/${role}/temples/${t.id}/edit`}>Edit</Link>
              <button className="btn btn-outline sm" disabled={busy} onClick={() => put(t, { active: !t.active }, t.active ? 'Temple deactivated.' : 'Temple activated.')}>{t.active ? 'Deactivate' : 'Activate'}</button>
              <button className="btn btn-outline sm" disabled={busy} onClick={() => remove(t)}>Delete</button>
            </div></td>
          </tr>
        ))} />
    </Card>
  );
}
