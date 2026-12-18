import { useParams, Link, Navigate } from 'react-router-dom';
import { useApi } from '../api/client';
import State from '../components/State';
import { fmt } from '../data/payment';
import '../styles/Payment.css';

export default function PaymentResult({ kind }) {
  const { id } = useParams();
  const res = useApi(`/bookings/${id}`);
  const b = res.data;
  if (!b) return <State {...res} />;
  const t = b.temple, p = b.payments.at(-1);
  if (kind === 'success') {
    if (p?.status !== 'SUCCESS' || b.paymentStatus !== 'PAID') return <div className="container empty"><h2>No successful payment found</h2><Link className="btn btn-primary" to={`/payment/${id}`}>Go to payment</Link></div>;
    return (
      <div className="container result">
        <div className="res-icon ok">✓</div><h1>Payment Successful</h1>
        <p>Your darshan is confirmed. <b>(Simulated payment. No money was transferred.)</b></p>
        <dl className="res-table">
          <dt>Transaction ID</dt><dd>{p.txnId}</dd><dt>Amount paid</dt><dd>{fmt(p.amount)}</dd><dt>Payment date</dt><dd>{new Date(p.at).toLocaleString('en-IN')}</dd>
          <dt>Payment method</dt><dd>{p.method}</dd><dt>Booking ID</dt><dd>{b.code || b.id}</dd><dt>Temple</dt><dd>{t.name}</dd><dt>Visit</dt><dd>{b.date} at {b.slot}</dd>
        </dl>
        <Link className="btn btn-primary" to={`/ticket/${b.id}`}>View My Ticket</Link>
      </div>
    );
  }
  if (p?.status === 'SUCCESS') return <Navigate to={`/payment/success/${id}`} replace />;
  if (!p) return <Navigate to={`/payment/${id}`} replace />;
  const cancelled = p.status === 'CANCELLED';
  return (
    <div className="container result">
      <div className={'res-icon ' + (cancelled ? 'warn' : 'bad')}>{cancelled ? '!' : '✕'}</div>
      <h1>{cancelled ? 'Payment Cancelled' : 'Payment Failed'}</h1>
      <p>{p.reason || 'The payment could not be completed.'} No ticket has been generated and your booking details are saved.</p>
      <dl className="res-table"><dt>Booking ID</dt><dd>{b.code || b.id}</dd><dt>Temple</dt><dd>{t.name}</dd><dt>Amount due</dt><dd>{fmt(b.total)}</dd></dl>
      <div className="res-actions"><Link className="btn btn-primary" to={`/payment/${id}`}>Retry Payment</Link><Link className="btn btn-outline" to={`/book?resume=${id}`}>Return to Booking</Link></div>
    </div>
  );
}
