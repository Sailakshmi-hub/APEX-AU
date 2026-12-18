export const Stat = ({ icon, value, label }) => <div className="dx-stat"><span className="dx-ico">{icon}</span><div><b>{value}</b><small>{label}</small></div></div>;
export const Card = ({ title, action, children, className = '' }) => <section className={'dx-card ' + className}><div className="dx-card-h"><h2>{title}</h2>{action}</div>{children}</section>;
export const Badge = ({ s }) => <span className={'dx-badge ' + String(s).toLowerCase().replace(/\s+/g, '-')}>{s}</span>;
export const Modal = ({ title, onClose, children }) => (
  <div className="dx-modal-bg" onClick={onClose}><div className="dx-modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}><button className="dx-x" onClick={onClose} aria-label="Close">✕</button><h3>{title}</h3>{children}</div></div>
);
const W = 400, H = 180, P = 28;
const grid = [0, 0.5, 1].map((g) => <line key={g} x1={P} x2={W - P} y1={H - P - (H - P * 2) * g} y2={H - P - (H - P * 2) * g} stroke="#ecdcc3" strokeDasharray="3 3" />);
export function BarChart({ data, color = '#e8751a' }) {
  const max = Math.max(...data.map((d) => d.value), 1), bw = (W - P * 2) / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="dx-chart" role="img" aria-label="Bar chart">{grid}
      {data.map((d, i) => { const h = (H - P * 2) * d.value / max, x = P + i * bw + bw * 0.18; return <g key={d.label + i}><rect x={x} y={H - P - h} width={bw * 0.64} height={h} rx="5" fill={color}><title>{`${d.label}: ${d.value}`}</title></rect><text x={x + bw * 0.32} y={H - P - h - 5} textAnchor="middle" fontSize="10" fill="#6b1a1a">{d.value}</text><text x={x + bw * 0.32} y={H - 9} textAnchor="middle" fontSize="10" fill="#7a6a5f">{d.label}</text></g>; })}
    </svg>
  );
}
export function LineChart({ data, color = '#e8751a' }) {
  const max = Math.max(...data.map((d) => d.value), 1), n = data.length;
  const pts = data.map((d, i) => [P + i * (W - P * 2) / Math.max(n - 1, 1), H - P - (H - P * 2) * d.value / max]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="dx-chart" role="img" aria-label="Line chart">{grid}
      <path d={`${line} L${pts[n - 1][0]} ${H - P} L${pts[0][0]} ${H - P} Z`} fill={color} opacity=".12" />
      <path d={line} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" />
      {pts.map((p, i) => <g key={i}><circle cx={p[0]} cy={p[1]} r="4.5" fill="#fff" stroke={color} strokeWidth="2.5"><title>{`${data[i].label}: ${data[i].value}`}</title></circle><text x={p[0]} y={H - 9} textAnchor="middle" fontSize="10" fill="#7a6a5f">{data[i].label}</text></g>)}
    </svg>
  );
}
export function Donut({ data, unit = 'bookings' }) {
  const total = data.reduce((a, d) => a + d.value, 0) || 1, R = 54, C = 2 * Math.PI * R; let off = 0;
  return (
    <div className="dx-donut">
      <svg viewBox="0 0 140 140" role="img" aria-label="Distribution chart"><g transform="rotate(-90 70 70)"><circle cx="70" cy="70" r={R} fill="none" stroke="#f3e6cf" strokeWidth="22" />
        {data.map((d) => { const len = C * d.value / total; const el = <circle key={d.label} cx="70" cy="70" r={R} fill="none" stroke={d.color} strokeWidth="22" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off}><title>{`${d.label}: ${d.value}`}</title></circle>; off += len; return el; })}</g>
        <text x="70" y="68" textAnchor="middle" fontSize="20" fontWeight="600" fill="#6b1a1a">{total}</text><text x="70" y="84" textAnchor="middle" fontSize="9" fill="#7a6a5f">{unit}</text></svg>
      <ul>{data.map((d) => <li key={d.label}><i style={{ background: d.color }} />{d.label} <b>{Math.round(d.value * 100 / total)}%</b></li>)}</ul>
    </div>
  );
}
