import { useState } from 'react';
import api, { useApi, errMsg } from '../api/client';
import State from '../components/State';
import { Link } from 'react-router-dom';
import '../styles/MyBookings.css';

const TABS = ['Pending', 'Upcoming', 'Completed', 'Cancelled'];

export default function MyBookings() {
  const res = useApi('/bookings');
  const [tab, setTab] = useState('Upcoming');
  const [err, setErr] = useState('');
  if (!res.data) return <State {...res} />;
  const all = res.data;
  const list = all.filter((b) => b.status === tab);
  const cancel = async (b) => {
    if (!window.confirm(b.paymentStatus === 'PAID' ? 'Cancel this booking? A simulated refund will be recorded.' : 'Cancel this booking?')) return;
    setErr('');
    try { await api.post(`/bookings/${b.id}/cancel`); } catch (e) { setErr(errMsg(e)); }
    res.reload();
  };
  return (
    <>
      <section className="page-head"><div className="container"><h1>My Bookings</h1><p>Your darshan tickets in one place.</p></div></section>
      <div className="container">
        {err && <p className="err" role="alert">{err}</p>}
        <div className="tabs">{TABS.map((x) => <button key={x} className={tab === x ? 'on' : ''} onClick={() => setTab(x)}>{x} ({all.filter((b) => b.status === x).length})</button>)}</div>
        {list.length === 0 ? <div className="empty"><h3>No {tab.toLowerCase()} bookings</h3><Link className="btn btn-primary" to="/temples">Book a darshan</Link></div> :
          list.map((b) => {
            const t = b.temple;
            return (
              <article className="bk" key={b.id}>
                <img src={t?.img} alt="" onError={(e) => (e.target.style.display = 'none')} />
                <div className="bk-info">
                  <span className={'status ' + b.status}>{b.status}</span>
                  <h3>{t?.name}</h3>
                  <p>📍 {t?.city}, {t?.state}</p>
                  <p>🗓 {b.date} at {b.slot} · {b.type} · {b.devotees.length} devotee(s)</p>
                  <p className="id">Booking ID: {b.code || b.id}{b.paymentStatus === 'REFUNDED' && ' · Refunded (simulated)'}</p>
                </div>
                <div className="bk-act">
                  {b.status === 'Pending' ? <Link className="btn btn-primary sm" to={`/payment/${b.id}`}>Pay now</Link> : <Link className="btn btn-primary sm" to={`/ticket/${b.id}`}>View Ticket</Link>}
                  {['Pending', 'Upcoming'].includes(b.status) && <button className="btn btn-outline sm" onClick={() => cancel(b)}>Cancel Booking</button>}
                </div>
              </article>
            );
          })}
      </div>
    </>
  );
}
