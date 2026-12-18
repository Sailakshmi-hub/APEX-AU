import { Link } from 'react-router-dom';
import { useApi } from '../../api/client';
import { Stat, Card, Badge, BarChart, LineChart } from '../../components/dashboard/DashParts';
import { State, Table } from './common';
import { fmt } from '../../data/payment';

export default function Overview({ role }) {
  const res = useApi('/stats');
  const s = res.data;
  if (!s) return <State {...res} />;
  const admin = role === 'admin';
  const stats = [
    ...(admin ? [['🙏', s.devotees, 'Devotees', 'devotees'], ['🧑‍💼', s.organizers, 'Organizers', 'organizers'], ['⏳', s.pendingOrganizers, 'Organizers awaiting approval', 'organizers']] : []),
    ['🛕', s.temples, 'Temples', admin ? 'temples' : 'my-temples'], ['📝', s.pendingTemples, 'Temples awaiting review', admin ? 'temples' : 'my-temples'],
    ['📋', s.bookings, 'Total bookings', admin ? 'bookings' : 'manage-bookings'], ['⚡', s.todayVisits, "Today's visits", admin ? 'bookings' : 'manage-bookings'],
    ['🗓️', s.upcoming, 'Upcoming', admin ? 'bookings' : 'manage-bookings'], ['💳', `₹${s.revenue}`, 'Paid (simulated)', admin ? 'payments' : 'reports'],
  ];
  return (
    <>
      <div className="dx-stats">{stats.map(([i, v, l, to]) => <Link key={l} to={`/${role}/${to}`}><Stat icon={i} value={v} label={l} /></Link>)}</div>
      <div className="dx-g2">
        <Card title="Bookings made, last 7 days"><BarChart data={s.daily} /></Card>
        <Card title="Bookings by month"><LineChart data={s.monthly} color="#6b1a1a" /></Card>
      </div>
      <Card title="Recent bookings">
        <Table head={['Booking ID', 'Temple', 'Visit', 'Amount', 'Status']} empty="No bookings yet."
          rows={s.recent.map((b) => <tr key={b.id}><td><b>{b.code}</b></td><td>{b.temple}</td><td>{b.date} {b.slot}</td><td>{fmt(b.total)}</td><td><Badge s={b.status} /></td></tr>)} />
      </Card>
    </>
  );
}
