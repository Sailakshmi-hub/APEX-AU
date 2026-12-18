import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { useApi } from '../api/client';
import State from '../components/State';
import '../styles/DigitalTicket.css';
import '../styles/Payment.css';

export default function DigitalTicket() {
  const { id } = useParams();
  const res = useApi(`/bookings/${id}`);
  const b = res.data;
  const t = b?.temple;
  const code = b?.code || id;
  const [qr, setQr] = useState('');
  const paid = !!b && ['PAID', 'FREE', 'REFUNDED'].includes(b.paymentStatus);
  useEffect(() => { if (paid) QRCode.toDataURL(`DARSHANEASE:${code}`, { width: 300, margin: 1 }).then(setQr).catch(() => setQr('')); }, [code, paid]);
  if (!b) return <State {...res} />;
  if (!paid) return <div className="container empty"><h2>Payment required</h2><p>A ticket is issued only after a successful payment.</p><Link className="btn btn-primary" to={`/payment/${b.id}`}>Complete payment</Link></div>;
  const payLabel = b.paymentStatus === 'FREE' ? 'FREE (no payment required)' : b.paymentStatus === 'REFUNDED' ? 'REFUNDED (simulated)' : 'PAID (simulated)';
  const txn = b.payments.find((p) => p.status === 'SUCCESS')?.txnId;
  const download = () => {
    const txt = ['DARSHANEASE – DIGITAL TICKET', '============================', `Booking ID : ${code}`, `Temple     : ${t.name}, ${t.city}`, `Darshan    : ${b.type}`, `Date/Time  : ${b.date} at ${b.slot}`, `Status     : ${b.status}`, `Payment    : ${payLabel}${txn ? ' (Txn ' + txn + ')' : ''}`, `Amount     : ${b.total ? '₹' + b.total : 'Free'}`, 'Devotees:', ...b.devotees.map((d, i) => `  ${i + 1}. ${d.name} (${d.age})`)].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' }));
    a.download = `DarshanEase-${code}.txt`; a.click(); URL.revokeObjectURL(a.href);
  };
  return (
    <div className="container ticket-wrap">
      {b.status === 'Cancelled' && <p className="err cancel-note">This booking has been cancelled. This ticket is no longer valid.</p>}
      <div className="ticket">
        <div className="tk-head"><div className="logo light"><span className="logo-mark">ॐ</span>Darshan<b>Ease</b></div><span className={'status ' + b.status}>{b.status}</span></div>
        <div className="tk-body">
          <div className="tk-main">
            <h2>{t.name}</h2><p className="loc">📍 {t.city}, {t.state}</p>
            <dl>
              <div><dt>Booking ID</dt><dd>{code}</dd></div><div><dt>Darshan type</dt><dd>{b.type}</dd></div>
              <div><dt>Date</dt><dd>{b.date}</dd></div><div><dt>Time</dt><dd>{b.slot}</dd></div>
              <div><dt>Amount</dt><dd>{b.total ? `₹${b.total}` : 'Free'}</dd></div><div><dt>Payment status</dt><dd className="paid">{payLabel}</dd></div>
              {txn && <div><dt>Transaction ID</dt><dd>{txn}</dd></div>}
            </dl>
            <h4>Devotees</h4><ul>{b.devotees.map((d, i) => <li key={i}>{d.name} <span>(Age {d.age})</span></li>)}</ul>
          </div>
          <div className="tk-qr">{b.status === 'Cancelled' ? <strong className="void">VOID</strong> : qr ? <img className="qr-img" src={qr} width="150" height="150" alt={`QR code for booking ${code}`} /> : <div className="qr-img" />}<small>Scan at entrance</small></div>
        </div>
      </div>
      <div className="tk-actions"><button className="btn btn-primary" onClick={download}>Download Ticket</button><button className="btn btn-outline" onClick={() => window.print()}>Print Ticket</button><Link className="btn btn-outline" to="/bookings">Back to My Bookings</Link></div>
    </div>
  );
}
