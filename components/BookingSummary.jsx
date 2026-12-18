import { fmt } from '../data/payment';
export default function BookingSummary({ t, type, date, slot, devotees, subtotal, service, total }) {
  return (
    <div className="sum-box">
      <h4>{t.name}</h4>
      <p className="loc">📍 {t.city}, {t.state}</p>
      <dl>
        <dt>Darshan</dt><dd>{type}</dd><dt>Visit date</dt><dd>{date}</dd><dt>Time slot</dt><dd>{slot}</dd><dt>Devotees</dt><dd>{devotees.length}</dd>
      </dl>
      <ul className="sum-devs">{devotees.map((d, i) => <li key={i}>{i + 1}. {d.name} <span>(Age {d.age})</span></li>)}</ul>
      <div className="sum-rows">
        <div><span>Ticket price</span><span>{fmt(subtotal)}</span></div>
        <div><span>Service charge</span><span>{fmt(service)}</span></div>
        <div className="grand"><span>Total payable</span><b>{fmt(total)}</b></div>
      </div>
    </div>
  );
}
