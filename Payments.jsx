import { useState } from 'react';
import { useApi } from '../../api/client';
import { Card, Badge } from '../../components/dashboard/DashParts';
import { State, Table, downloadCsv, cap } from './common';

export default function Payments() {
  const res = useApi('/payments');
  const [q, setQ] = useState('');
  if (!res.data) return <State {...res} />;
  const list = res.data.filter((p) => `${p.code} ${p.devotee} ${p.temple} ${p.txnId || ''} ${p.status}`.toLowerCase().includes(q.toLowerCase()));
  const csv = () => downloadCsv('payments-simulated.csv', [['Date', 'Booking ID', 'Devotee', 'Temple', 'Method', 'Amount', 'Status', 'Transaction'], ...list.map((p) => [p.at, p.code, p.devotee, p.temple, p.method, p.amount, p.status, p.txnId])]);
  return (
    <Card title="Payment records" action={<button className="btn btn-outline sm" onClick={csv} disabled={!list.length}>Export CSV</button>}>
      <p className="dx-muted">All payments are simulated. No money has moved.</p>
      <div className="dx-filters"><input placeholder="Search booking, devotee, temple or status…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <Table head={['Date', 'Booking ID', 'Devotee', 'Temple', 'Method', 'Amount', 'Status', 'Transaction']} empty="No payment attempts yet."
        rows={list.map((p) => <tr key={p.id}><td>{new Date(p.at).toLocaleString('en-IN')}</td><td><b>{p.code}</b></td><td>{p.devotee}</td><td>{p.temple}</td><td>{p.method}</td><td>₹{p.amount}</td><td><Badge s={cap(p.status)} /></td><td>{p.txnId || '—'}</td></tr>)} />
    </Card>
  );
}
