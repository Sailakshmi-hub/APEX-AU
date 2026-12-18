import { useApi } from '../../api/client';
import { Card, BarChart, LineChart, Donut } from '../../components/dashboard/DashParts';
import { State, Table, downloadCsv } from './common';

const COLORS = ['#e8751a', '#6b1a1a', '#c9a227', '#9bbf8a', '#2456a6', '#8a5a9e', '#4f8f8b', '#b03a2e'];
const paint = (list) => list.map((d, i) => ({ ...d, color: COLORS[i % COLORS.length] }));

export default function Reports({ role }) {
  const res = useApi('/stats');
  const s = res.data;
  if (!s) return <State {...res} />;
  const csv = () => downloadCsv('temple-report.csv', [['Temple', 'Active bookings', 'Paid amount (simulated)'], ...s.byTemple.map((t) => [t.label, t.value, t.revenue])]);
  return (
    <>
      <p className="dx-muted">{s.bookings} bookings · {s.visitors} visitors (excluding cancelled) · ₹{s.revenue} paid (simulated)</p>
      <div className="dx-g2">
        <Card title="Bookings by status">{s.byStatus.length ? <Donut data={paint(s.byStatus)} /> : <p className="dx-muted">No bookings yet.</p>}</Card>
        <Card title="Bookings by darshan type">{s.byType.length ? <Donut data={paint(s.byType)} /> : <p className="dx-muted">No bookings yet.</p>}</Card>
        <Card title="Bookings by month"><LineChart data={s.monthly} /></Card>
        <Card title="Bookings made, last 7 days"><BarChart data={s.daily} /></Card>
        {role === 'admin' && <><Card title="Devotee registrations"><BarChart data={s.devoteeTrend} /></Card><Card title="Organizer registrations"><BarChart data={s.organizerTrend} color="#6b1a1a" /></Card></>}
      </div>
      <Card title="By temple" action={<button className="btn btn-outline sm" onClick={csv} disabled={!s.byTemple.length}>Export CSV</button>}>
        <Table head={['Temple', 'Active bookings', 'Paid (simulated)']} rows={s.byTemple.map((t, i) => <tr key={i}><td>{t.label}</td><td>{t.value}</td><td>₹{t.revenue}</td></tr>)} />
      </Card>
    </>
  );
}
