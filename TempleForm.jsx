import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useApi } from '../../api/client';
import { Card } from '../../components/dashboard/DashParts';
import { State, Msg, useAction } from './common';

const DEFAULTS = ['06:00 AM', '08:00 AM', '10:00 AM', '12:00 PM', '04:00 PM', '06:00 PM'];
const newType = () => ({ name: '', price: 0, capacity: 50, active: true });

// Darshan types and daily time slots; shared with Manage Darshan.
export function DarshanFields({ types, setTypes, slots, setSlots }) {
  const [time, setTime] = useState('');
  const set = (i, k, v) => setTypes(types.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const addSlot = () => {
    if (!time) return;
    const [h, m] = time.split(':').map(Number);
    const s = `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    if (!slots.includes(s)) setSlots([...slots, s]);
    setTime('');
  };
  return (
    <>
      <h3>Darshan types</h3>
      <div className="dx-inline dx-muted"><span>Name</span><span>Price (₹)</span><span>Seats per slot</span><span>Active</span><span /></div>
      {types.map((x, i) => (
        <div className="dx-inline" key={i}>
          <input aria-label="Type name" value={x.name} onChange={(e) => set(i, 'name', e.target.value)} />
          <input aria-label="Price" type="number" min="0" value={x.price} onChange={(e) => set(i, 'price', e.target.value)} />
          <input aria-label="Capacity" type="number" min="1" value={x.capacity} onChange={(e) => set(i, 'capacity', e.target.value)} />
          <input aria-label="Active" type="checkbox" checked={x.active !== false} onChange={(e) => set(i, 'active', e.target.checked)} />
          <button type="button" className="btn btn-outline sm" onClick={() => setTypes(types.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      <div><button type="button" className="btn btn-outline sm" onClick={() => setTypes([...types, newType()])}>+ Add type</button></div>
      <h3>Daily time slots</h3>
      <div className="dx-btns">{slots.map((s) => <button type="button" key={s} className="btn btn-outline sm" title="Remove slot" onClick={() => setSlots(slots.filter((x) => x !== s))}>{s} ✕</button>)}</div>
      <div className="dx-btns"><input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="New slot time" /><button type="button" className="btn btn-outline sm" onClick={addSlot}>+ Add slot</button></div>
    </>
  );
}

export default function TempleForm({ role }) {
  const { id } = useParams();
  const res = useApi(id ? '/temples/manage' : null);
  if (!id) return <Form role={role} />;
  if (!res.data) return <State {...res} />;
  const t = res.data.find((x) => x.id === id);
  return t ? <Form role={role} temple={t} /> : <div className="dx-card">Temple not found.</div>;
}

function Form({ role, temple }) {
  const nav = useNavigate();
  const { msg, busy, run } = useAction();
  const [f, setF] = useState(() => ({ name: '', city: '', state: '', img: '', desc: '', timings: '', ...temple, tips: (temple?.tips || []).join('\n') }));
  const [types, setTypes] = useState(temple?.types || [newType()]);
  const [slots, setSlots] = useState(temple?.slots || DEFAULTS);
  const back = role === 'admin' ? '/admin/temples' : '/organizer/my-temples';
  const submit = async (e) => {
    e.preventDefault();
    const { name, city, state, img, desc, timings } = f;
    const body = { name, city, state, img, desc, timings, tips: f.tips.split('\n'), types, slots };
    const r = await run(temple ? 'put' : 'post', temple ? `/temples/${temple.id}` : '/temples', body);
    if (r) nav(back);
  };
  const field = (k, label, props) => <div className="field"><label htmlFor={k}>{label}</label><input id={k} value={f[k] || ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...props} /></div>;
  const area = (k, label) => <div className="field"><label htmlFor={k}>{label}</label><textarea id={k} rows="4" value={f[k] || ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>;
  return (
    <Card title={temple ? `Edit ${temple.name}` : 'Add Temple'} action={<Link className="btn btn-outline sm" to={back}>Cancel</Link>}>
      <form className="dx-form" onSubmit={submit}>
        {!temple && <p className="dx-muted">New temples become public after an administrator approves them.</p>}
        {field('name', 'Temple name', { required: true })}{field('city', 'City', { required: true })}{field('state', 'State', { required: true })}
        {field('timings', 'Timings', { placeholder: '5:00 AM – 9:00 PM' })}{field('img', 'Image URL (https://… or /images/…)')}
        {area('desc', 'Description')}{area('tips', 'Instructions for devotees (one per line)')}
        <DarshanFields types={types} setTypes={setTypes} slots={slots} setSlots={setSlots} />
        <Msg m={msg} />
        <div><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : temple ? 'Save changes' : 'Submit temple'}</button></div>
      </form>
    </Card>
  );
}
