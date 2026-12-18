import { useState } from 'react';
import { useApi } from '../../api/client';
import { Card, Badge } from '../../components/dashboard/DashParts';
import { State, Table, Msg, useAction } from './common';

export default function Users({ role }) {
  const res = useApi(`/users?role=${role}`);
  const { msg, busy, run } = useAction(res.reload);
  const [q, setQ] = useState('');
  if (!res.data) return <State {...res} />;
  const org = role === 'organizer';
  const list = res.data.filter((u) => `${u.name} ${u.email} ${u.organization || ''}`.toLowerCase().includes(q.toLowerCase()));
  const put = (u, body, text) => run('put', `/users/${u.id}`, body, text);
  return (
    <Card title={org ? 'Organizers' : 'Devotees'}>
      <Msg m={msg} />
      <div className="dx-filters"><input placeholder="Search name, email or organization…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <Table head={['Name', 'Contact', org ? 'Organization' : 'Bookings', org ? 'Temples' : 'Registered', ...(org ? ['Approval'] : []), 'Account', 'Actions']} empty="No accounts found."
        rows={list.map((u) => (
          <tr key={u.id}><td><b>{u.name}</b></td><td>{u.email}<br /><span className="dx-muted">{u.phone}</span></td>
            <td>{org ? u.organization : u.bookings}</td><td>{org ? u.temples : new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
            {org && <td><Badge s={u.approved ? 'Approved' : u.rejected ? 'Rejected' : 'Pending'} /></td>}
            <td><Badge s={u.active ? 'Active' : 'Inactive'} /></td>
            <td><div className="dx-btns">
              {org && !u.approved && <button className="btn btn-primary sm" disabled={busy} onClick={() => put(u, { approval: 'approve' }, 'Organizer approved.')}>Approve</button>}
              {org && !u.rejected && <button className="btn btn-outline sm" disabled={busy} onClick={() => put(u, { approval: 'reject' }, u.approved ? 'Approval revoked.' : 'Organizer rejected.')}>{u.approved ? 'Revoke' : 'Reject'}</button>}
              <button className="btn btn-outline sm" disabled={busy} onClick={() => put(u, { active: !u.active }, u.active ? 'Account deactivated.' : 'Account activated.')}>{u.active ? 'Deactivate' : 'Activate'}</button>
            </div></td></tr>
        ))} />
    </Card>
  );
}
