import { useState } from 'react';
import { useApi } from '../../api/client';
import { Card } from '../../components/dashboard/DashParts';
import { State, Msg, useAction } from './common';

const NUMBERS = [['serviceRate', 'Service charge (%)', 0, 25], ['maxDevotees', 'Maximum devotees per booking', 1, 20], ['windowDays', 'Days ahead that can be booked', 1, 365], ['holdMinutes', 'Minutes an unpaid booking holds seats', 5, 1440]];

export default function Settings() {
  const res = useApi('/settings');
  return res.data ? <Form initial={res.data} /> : <State {...res} />;
}
function Form({ initial }) {
  const [f, setF] = useState(initial);
  const { msg, busy, run } = useAction();
  return (
    <Card title="Platform settings">
      <form className="dx-form" onSubmit={(e) => { e.preventDefault(); run('put', '/settings', f, 'Settings saved.'); }}>
        {NUMBERS.map(([k, label, min, max]) => <div className="field" key={k}><label htmlFor={k}>{label}</label><input id={k} type="number" min={min} max={max} required value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value === '' ? '' : Number(e.target.value) })} /></div>)}
        <div className="field"><label htmlFor="sm">Support email (shown in the footer)</label><input id="sm" type="email" value={f.supportEmail} onChange={(e) => setF({ ...f, supportEmail: e.target.value })} /></div>
        <label><input type="checkbox" checked={f.organizerSignup} onChange={(e) => setF({ ...f, organizerSignup: e.target.checked })} /> Allow new organizer registrations</label>
        <Msg m={msg} /><div><button className="btn btn-primary" disabled={busy}>Save settings</button></div>
      </form>
    </Card>
  );
}
