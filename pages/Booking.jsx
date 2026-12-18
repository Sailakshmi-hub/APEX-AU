import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api, { useApi, errMsg } from '../api/client';
import State from '../components/State';
import { amounts, fmt, todayStr, addDays } from '../data/payment';
import BookingSummary from '../components/BookingSummary';
import '../styles/Booking.css';
import '../styles/Payment.css';

const blank = { name: '', age: '' };
const STEPS = ['Temple', 'Date & Time', 'Devotees', 'Summary'];

export default function Booking() {
  const [q] = useSearchParams();
  const id = q.get('resume');
  const temples = useApi('/temples');
  const settings = useApi('/settings');
  const resume = useApi(id ? `/bookings/${id}` : null);
  const failed = [temples, settings, resume].find((x) => x.error);
  if (failed) return <State {...failed} />;
  if (!temples.data || !settings.data || (id && !resume.data)) return <State loading />;
  const r = resume.data?.status === 'Pending' ? resume.data : null;
  return <BookingForm temples={temples.data} cfg={settings.data} resume={r} preset={q.get('temple') || ''} />;
}

function BookingForm({ temples, cfg, resume, preset }) {
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [f, setF] = useState(resume ? { temple: resume.temple.id, type: resume.type, date: resume.date, slot: resume.slot, count: resume.devotees.length } : { temple: preset, type: '', date: '', slot: '', count: 1 });
  const [devs, setDevs] = useState(resume ? resume.devotees.map((d) => ({ name: d.name, age: d.age })) : [{ ...blank }]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const t = temples.find((x) => x.id === f.temple);
  const ty = t?.types.find((x) => x.name === f.type && x.active);
  const avail = useApi(t && ty && f.date ? `/temples/${t.id}/availability?type=${encodeURIComponent(f.type)}&date=${f.date}` : null);
  const amt = amounts(ty?.price || 0, f.count, cfg.serviceRate);
  const today = todayStr();
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const setCount = (n) => { n = Math.max(1, Math.min(cfg.maxDevotees, n)); set('count', n); setDevs((d) => Array.from({ length: n }, (_, i) => d[i] || { ...blank })); };
  const setDev = (i, k, v) => setDevs((d) => d.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const next = () => {
    let m = '';
    if (step === 1 && (!f.temple || !f.type)) m = 'Select a temple and a darshan type.';
    if (step === 2 && (!f.date || !f.slot)) m = 'Choose a date and an available time slot.';
    if (step === 3 && devs.some((d) => d.name.trim().length < 2 || !(+d.age > 0 && +d.age < 121))) m = 'Enter a valid name and age for every devotee.';
    setErr(m);
    if (!m) setStep(step + 1);
  };
  // The server re-checks price, seats and slot. Paid bookings stay Pending until payment.
  const proceed = async () => {
    setBusy(true); setErr('');
    try {
      const { data } = await api.post('/bookings', { templeId: f.temple, type: f.type, date: f.date, slot: f.slot, devotees: devs, replaceId: resume?.id });
      nav(data.total ? `/payment/${data.id}` : `/ticket/${data.id}`);
    } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <div className="container booking">
      <h1>Book Darshan</h1>
      <ol className="stepper">{STEPS.map((s, i) => <li key={s} className={step > i + 1 ? 'done' : step === i + 1 ? 'on' : ''}><span>{step > i + 1 ? '✓' : i + 1}</span>{s}</li>)}</ol>
      <div className="b-grid">
        <div className="b-card">
          {step === 1 && (<>
            <div className="field"><label>Temple</label><select value={f.temple} onChange={(e) => setF((p) => ({ ...p, temple: e.target.value, type: '' }))}><option value="">Select a temple</option>{temples.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
            {t && <div className="field"><label>Darshan type</label><div className="opts">{t.types.filter((x) => x.active).map((x) => <button type="button" key={x.name} className={'opt' + (f.type === x.name ? ' sel' : '')} onClick={() => setF((p) => ({ ...p, type: x.name, slot: '' }))}><b>{x.name}</b><span>{x.price ? `₹${x.price}` : 'Free'}</span></button>)}</div></div>}
          </>)}
          {step === 2 && (<>
            <div className="field"><label>Visit date</label><input type="date" min={today} max={addDays(today, cfg.windowDays)} value={f.date} onChange={(e) => { set('date', e.target.value); set('slot', ''); }} /></div>
            <div className="field"><label>Time slot</label>{!f.date ? <small>Pick a date to see available slots.</small> : avail.error ? <small className="err">{avail.error}</small> : !avail.data ? <small>Checking availability…</small> : <div className="slots">{avail.data.map((x) => { const off = x.closed || x.passed || x.remaining + (resume && resume.temple.id === f.temple && resume.type === f.type && resume.date === f.date && resume.slot === x.slot ? resume.devotees.length : 0) < f.count; return <button type="button" key={x.slot} disabled={off} className={'slot' + (f.slot === x.slot ? ' sel' : '')} onClick={() => set('slot', x.slot)}>{x.slot}<em>{x.passed ? 'Passed' : x.closed ? 'Closed' : x.remaining ? `${x.remaining} left` : 'Full'}</em></button>; })}</div>}</div>
            <div className="field"><label>Number of devotees</label><div className="counter"><button type="button" onClick={() => setCount(f.count - 1)}>−</button><span>{f.count}</span><button type="button" onClick={() => setCount(f.count + 1)}>+</button></div></div>
          </>)}
          {step === 3 && devs.map((d, i) => (
            <div className="dev" key={i}><h4>Devotee {i + 1}</h4>
              <div className="row"><div className="field"><label>Full name</label><input value={d.name} onChange={(e) => setDev(i, 'name', e.target.value)} /></div>
                <div className="field sm"><label>Age</label><input type="number" value={d.age} onChange={(e) => setDev(i, 'age', e.target.value)} /></div></div></div>
          ))}
          {step === 4 && t && <><h3>Booking summary</h3><BookingSummary t={t} type={f.type} date={f.date} slot={f.slot} devotees={devs} {...amt} /></>}
          {err && <p className="err" role="alert">{err}</p>}
          <div className="b-actions">
            {step > 1 && <button className="btn btn-outline" onClick={() => { setErr(''); setStep(step - 1); }}>Back</button>}
            {step < 4 ? <button className="btn btn-primary" onClick={next}>Continue</button> : <button className="btn btn-primary" onClick={proceed} disabled={busy}>{amt.total ? 'Proceed to Payment' : 'Confirm Free Booking'}</button>}
          </div>
        </div>
        <aside className="b-card summary">
          <h3>Booking summary</h3>
          <dl>
            <dt>Temple</dt><dd>{t?.name || '—'}</dd><dt>Darshan</dt><dd>{f.type || '—'}</dd><dt>Date</dt><dd>{f.date || '—'}</dd><dt>Time</dt><dd>{f.slot || '—'}</dd><dt>Devotees</dt><dd>{f.count}</dd><dt>Service</dt><dd>{fmt(amt.service)}</dd>
          </dl>
          <div className="total"><span>Total</span><b>{fmt(amt.total)}</b></div>
        </aside>
      </div>
    </div>
  );
}
