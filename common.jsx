import { useState } from 'react';
import api, { errMsg } from '../../api/client';
export { default as State } from '../../components/State';
export const Msg = ({ m }) => (m ? <p className={m.ok ? 'dx-msg' : 'err'} role="status">{m.text}</p> : null);
// Runs a write request and reports the server's actual result.
export function useAction(after) {
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (method, url, body, text = 'Saved.') => {
    setBusy(true); setMsg(null);
    try { const { data } = await api({ method, url, data: body }); setMsg({ ok: true, text }); after?.(); return data; }
    catch (e) { setMsg({ ok: false, text: errMsg(e) }); return null; }
    finally { setBusy(false); }
  };
  return { msg, busy, run };
}
export const Table = ({ head, rows, empty = 'Nothing to show yet.' }) => (
  <div className="dx-scroll"><table className="dx-table"><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.length ? rows : <tr><td colSpan={head.length} className="dx-muted">{empty}</td></tr>}</tbody></table></div>
);
export const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1).toLowerCase();
export function downloadCsv(name, rows) {
  // Prefix formula characters so spreadsheet apps treat user text as text.
  const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
