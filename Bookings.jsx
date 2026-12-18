import { useState } from 'react';
import { useApi } from '../../api/client';
import { Card, Badge } from '../../components/dashboard/DashParts';
import { fmt, todayStr } from '../../data/payment';
import { State, Table, Msg, useAction, downloadCsv, cap } from './common';

// mode: 'manage' (open bookings), 'history' (finished), 'all' (admin)
export default function Bookings({ mode }) {
  const res = useApi('/bookings/manage');
  const { msg, busy, run } = useAction(res.reload);
  const tabs = mode === 'manage' ? ['All', 'Pending', 'Upcoming'] : mode === 'history' ? ['All', 'Completed', 'Cancelled'] : ['All', 'Pending', 'Upcoming', 'Completed', 'Cancelled'];
  const [st, setSt] = useState('All');
  const [q, setQ] = useState('');
  const [date, setDate] = useState('');
  if (!res.data) return <State {...res} />;
  const list = res.data.filter((b) => (st === 'All' ? tabs.includes(b.status) : b.status === st) && (!date || b.date === date)
    && `${b.code} ${b.user?.name} ${b.user?.email} ${b.temple?.name} ${b.devotees.map((d) => d.name).join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  const act = (b, what, text) => { if (what === 'cancel' && !window.confirm(`Cancel booking ${b.code || b.id}?`)) return; run('post', `/bookings/${b.id}/${what}`, undefined, text); };
  const csv = () => downloadCsv('bookings.csv', [['Booking ID', 'Account', 'Email', 'Temple', 'Type', 'Date', 'Slot', 'Devotees', 'Amount', 'Payment', 'Status'],
    ...list.map((b) => [b.code || b.id, b.user?.name, b.user?.email, b.temple?.name, b.type, b.date, b.slot, b.devotees.map((d) => `${d.name} (${d.age})`).join('; '), b.total, b.paymentStatus, b.status])]);
  return (
    <Card title={mode === 'history' ? 'Booking history' : 'Manage bookings'} action={<button className="btn btn-outline sm" onClick={csv} disabled={!list.length}>Export CSV</button>}>
      <Msg m={msg} />
      <div className="dx-filters"><input placeholder="Search ID, devotee, email or temple…" value={q} onChange={(e) => setQ(e.target.value)} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Visit date" />
        <select value={st} onChange={(e) => setSt(e.target.value)}>{tabs.map((x) => <option key={x}>{x}</option>)}</select></div>
      <Table head={['Booking ID', 'Account', 'Temple', 'Visit', 'Devotees', 'Amount', 'Status', 'Actions']} empty="No bookings found."
        rows={list.map((b) => (
          <tr key={b.id}><td><b>{b.code || b.id}</b></td><td>{b.user?.name || '—'}<br /><span className="dx-muted">{b.user?.email}</span></td>
            <td>{b.temple?.name || '—'}<br /><span className="dx-muted">{b.type}</span></td><td>{b.date}<br />{b.slot}</td>
            <td>{b.devotees.map((d) => `${d.name} (${d.age})`).join(', ')}</td><td>{fmt(b.total)}<br /><span className="dx-muted">{cap(b.paymentStatus)}</span></td><td><Badge s={b.status} /></td>
            <td><div className="dx-btns">
              {b.status === 'Upcoming' && b.date === todayStr() && <button className="btn btn-primary sm" disabled={busy} onClick={() => act(b, 'complete', 'Checked in.')}>Check in</button>}
              {['Pending', 'Upcoming'].includes(b.status) && b.date >= todayStr() && <button className="btn btn-outline sm" disabled={busy} onClick={() => act(b, 'cancel', 'Booking cancelled.')}>Cancel</button>}
            </div></td></tr>
        ))} />
    </Card>
  );
}
