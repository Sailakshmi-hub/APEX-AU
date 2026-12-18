import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../../api/client';
import { Card } from '../../components/dashboard/DashParts';
import { todayStr } from '../../data/payment';
import { State, Table, Msg, useAction } from './common';
import { DarshanFields } from './TempleForm';

export default function Darshan() {
  const res = useApi('/temples/manage');
  const [id, setId] = useState('');
  if (!res.data) return <State {...res} />;
  if (!res.data.length) return <div className="dx-card dx-ph"><h2>No temples yet</h2><Link className="btn btn-primary" to="/organizer/add-temple">Add your first temple</Link></div>;
  const t = res.data.find((x) => x.id === id) || res.data[0];
  return (
    <>
      <div className="dx-filters"><select value={t.id} onChange={(e) => setId(e.target.value)} aria-label="Temple">{res.data.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
      <Config key={t.id} t={t} reload={res.reload} />
      <Availability key={'a' + t.id} t={t} />
    </>
  );
}

function Config({ t, reload }) {
  const [types, setTypes] = useState(t.types);
  const [slots, setSlots] = useState(t.slots);
  const { msg, busy, run } = useAction(reload);
  return (
    <Card title="Darshan types and slot times">
      <div className="dx-form"><DarshanFields types={types} setTypes={setTypes} slots={slots} setSlots={setSlots} /><Msg m={msg} />
        <div><button className="btn btn-primary" disabled={busy} onClick={() => run('put', `/temples/${t.id}`, { types, slots })}>Save configuration</button></div></div>
    </Card>
  );
}

function Availability({ t }) {
  const active = t.types.filter((x) => x.active);
  const [type, setType] = useState(active[0]?.name || '');
  const [date, setDate] = useState(todayStr());
  const chosen = active.some((x) => x.name === type) ? type : active[0]?.name;
  const visible = t.status === 'approved' && t.active;
  const res = useApi(visible && chosen && date ? `/temples/${t.id}/availability?type=${encodeURIComponent(chosen)}&date=${date}` : null);
  const { msg, busy, run } = useAction(res.reload);
  const save = (slot, capacity, closed) => run('put', `/temples/${t.id}/availability`, { type: chosen, date, slot, capacity, closed }, 'Slot updated.');
  return (
    <Card title="Slot availability by date">
      {!visible ? <p className="dx-muted">Available after the temple is approved and active.</p> : <>
        <div className="dx-filters"><select value={chosen} onChange={(e) => setType(e.target.value)}>{active.map((x) => <option key={x.name}>{x.name}</option>)}</select><input type="date" min={todayStr()} value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <p className="dx-muted">Closing a slot stops new bookings; existing bookings stay until cancelled.</p>
        <Msg m={msg} />
        {!res.data ? <State {...res} /> : <Table head={['Slot', 'Booked', 'Capacity', 'Remaining', 'Actions']}
          rows={res.data.map((s) => <SlotRow key={`${date}${chosen}${s.slot}${s.capacity}`} s={s} busy={busy} save={save} />)} />}
      </>}
    </Card>
  );
}

function SlotRow({ s, busy, save }) {
  const [cap, setCap] = useState(s.capacity);
  return (
    <tr><td><b>{s.slot}</b>{s.closed && ' (closed)'}{s.passed && ' (passed)'}</td><td>{s.booked}</td>
      <td><input type="number" min="0" value={cap} onChange={(e) => setCap(e.target.value)} style={{ width: 90 }} aria-label={`Capacity ${s.slot}`} /></td><td>{s.remaining}</td>
      <td><div className="dx-btns"><button className="btn btn-outline sm" disabled={busy} onClick={() => save(s.slot, Number(cap), s.closed)}>Save capacity</button>
        <button className="btn btn-outline sm" disabled={busy} onClick={() => save(s.slot, s.capacity, !s.closed)}>{s.closed ? 'Reopen' : 'Close'}</button></div></td></tr>
  );
}
