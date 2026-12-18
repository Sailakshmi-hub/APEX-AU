import { useState, useRef } from 'react';
import { useNavigate, useParams, Link, Navigate } from 'react-router-dom';
import api, { useApi, errMsg } from '../api/client';
import State from '../components/State';
import { BANKS, luhn, fmt } from '../data/payment';
import BookingSummary from '../components/BookingSummary';
import '../styles/Payment.css';

const METHODS = [['upi', '📱', 'UPI'], ['card', '💳', 'Card'], ['netbanking', '🏦', 'Net Banking'], ['wallet', '👛', 'Wallet']];
const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'Other UPI apps'];
const WALLETS = ['PhonePe Wallet', 'Paytm Wallet'];
const noCard = { name: '', number: '', expiry: '', cvv: '' };

export default function Payment() {
  const { id } = useParams();
  const res = useApi(`/bookings/${id}`);
  return res.data ? <PayForm b={res.data} /> : <State {...res} />;
}

function PayForm({ b }) {
  const { id } = b;
  const nav = useNavigate();
  const t = b.temple;
  const [method, setMethod] = useState('upi');
  const [upiApp, setUpiApp] = useState(UPI_APPS[0]);
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState(noCard);
  const [bank, setBank] = useState('');
  const [wallet, setWallet] = useState(WALLETS[0]);
  const [outcome, setOutcome] = useState('success');
  const [err, setErr] = useState('');
  const [processing, setProcessing] = useState(false);
  const lock = useRef(false);

  if (b.status !== 'Pending' && !['PAID', 'FREE'].includes(b.paymentStatus)) return <div className="container empty"><h2>This booking is {b.status.toLowerCase()}</h2><p>Unpaid bookings expire after a while. Please book again.</p><Link className="btn btn-primary" to="/temples">Browse temples</Link></div>;
  if (['PAID', 'FREE'].includes(b.paymentStatus)) return <Navigate to={`/ticket/${id}`} replace />;

  const cd = (k) => (e) => {
    let v = e.target.value;
    if (k === 'number') v = v.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
    if (k === 'expiry') { v = v.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); }
    if (k === 'cvv') v = v.replace(/\D/g, '').slice(0, 4);
    setCard({ ...card, [k]: v });
  };
  const validate = () => {
    if (method === 'upi' && !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) return 'Enter a valid UPI ID, for example name@upi.';
    if (method === 'card') {
      const n = card.number.replace(/\s/g, '');
      if (card.name.trim().length < 2) return 'Enter the cardholder name.';
      if (!/^\d{13,19}$/.test(n) || !luhn(n)) return 'Enter a valid card number.';
      const m = card.expiry.match(/^(\d{2})\/(\d{2})$/);
      if (!m || +m[1] < 1 || +m[1] > 12) return 'Enter the expiry date as MM/YY.';
      if (new Date(2000 + +m[2], +m[1], 1) <= new Date()) return 'This card has expired.';
      if (!/^\d{3,4}$/.test(card.cvv)) return 'Enter a valid CVV.';
    }
    if (method === 'netbanking' && !bank) return 'Select your bank.';
    return '';
  };
  const label = method === 'upi' ? `UPI – ${upiApp}` : method === 'card' ? 'Debit/Credit Card' : method === 'netbanking' ? `Net Banking – ${bank}` : wallet;

  const pay = async () => {
    if (lock.current) return; // blocks duplicate submissions
    const m = validate();
    setErr(m);
    if (m) return;
    lock.current = true; setProcessing(true);
    try {
      // Only the method label is sent. Card number, CVV and UPI ID never leave the browser.
      const { data } = await api.post(`/bookings/${id}/pay`, { method: label, outcome });
      setCard(noCard);
      nav(data.paymentStatus === 'PAID' ? `/payment/success/${id}` : `/payment/failed/${id}`);
    } catch (e) {
      setErr(errMsg(e));
      lock.current = false; setProcessing(false);
    }
  };

  return (
    <div className="container pay-page">
      <h1>Complete Your Payment</h1>
      <div className="demo-banner"><b>SIMULATED PAYMENT.</b> No payment gateway is connected and no money moves, so don't enter real card details. Test card: 4111 1111 1111 1111, any future expiry, any CVV.</div>
      <div className="pay-grid">
        <div className="b-card">
          <div className="m-tabs" role="tablist">{METHODS.map(([k, i, n]) => <button key={k} role="tab" aria-selected={method === k} className={'m-tab' + (method === k ? ' on' : '')} onClick={() => { setMethod(k); setErr(''); }}><span>{i}</span>{n}</button>)}</div>
          {method === 'upi' && (<>
            <div className="app-chips">{UPI_APPS.map((a) => <button type="button" key={a} className={'chipbtn' + (upiApp === a ? ' sel' : '')} onClick={() => setUpiApp(a)}>{a}</button>)}</div>
            <div className="field"><label htmlFor="upi">UPI ID</label><input id="upi" placeholder="yourname@upi" value={upiId} onChange={(e) => setUpiId(e.target.value)} /></div>
          </>)}
          {method === 'card' && (<>
            <div className="field"><label htmlFor="cn">Cardholder name</label><input id="cn" autoComplete="off" value={card.name} onChange={cd('name')} /></div>
            <div className="field"><label htmlFor="cnum">Card number</label><input id="cnum" inputMode="numeric" autoComplete="off" placeholder="1234 5678 9012 3456" value={card.number} onChange={cd('number')} /></div>
            <div className="row"><div className="field"><label htmlFor="cex">Expiry (MM/YY)</label><input id="cex" placeholder="MM/YY" autoComplete="off" value={card.expiry} onChange={cd('expiry')} /></div>
              <div className="field sm"><label htmlFor="cvv">CVV</label><input id="cvv" type="password" inputMode="numeric" autoComplete="off" value={card.cvv} onChange={cd('cvv')} /></div></div>
          </>)}
          {method === 'netbanking' && <div className="field"><label htmlFor="bank">Select bank</label><select id="bank" value={bank} onChange={(e) => setBank(e.target.value)}><option value="">Choose your bank</option>{BANKS.map((x) => <option key={x}>{x}</option>)}</select></div>}
          {method === 'wallet' && <div className="opts">{WALLETS.map((w) => <button type="button" key={w} className={'opt' + (wallet === w ? ' sel' : '')} onClick={() => setWallet(w)}><b>{w}</b><span>{wallet === w ? '✓' : ''}</span></button>)}</div>}
          <fieldset className="demo-panel"><legend>Simulated outcome</legend>
              {[['success', 'Payment succeeds'], ['failed', 'Payment fails'], ['cancelled', 'Payment cancelled']].map(([k, l]) => <label key={k}><input type="radio" name="o" checked={outcome === k} onChange={() => setOutcome(k)} /> {l}</label>)}
            </fieldset>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn btn-primary full" onClick={pay} disabled={processing}>{method === 'netbanking' ? 'Continue to payment' : `Pay ${fmt(b.total)} Now`}</button>
          <p className="secure">Card details are never sent or saved.</p>
        </div>
        <aside className="b-card summary">
          <h3>Booking summary</h3>
          <BookingSummary t={t} type={b.type} date={b.date} slot={b.slot} devotees={b.devotees} subtotal={b.subtotal} service={b.service} total={b.total} />
          <Link className="back-link" to={`/book?resume=${b.id}`}>← Edit booking</Link>
        </aside>
      </div>
      {processing && <div className="overlay" role="alert" aria-live="assertive"><div><div className="spinner" /><h3>Processing your payment…</h3><p>Please don't refresh or close this page.</p></div></div>}
    </div>
  );
}
