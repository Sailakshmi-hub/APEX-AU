import { Link } from 'react-router-dom';
import Img from './Img';
export default function TempleCard({ t }) {
  return (
    <article className="t-card">
      <Img src={t.img} alt={t.name} className="t-img" />
      <div className="t-body">
        <span className="chip">{t.state}</span>
        <h3>{t.name}</h3>
        <p className="loc">📍 {t.city}, {t.state}</p>
        <p className="desc">{t.desc}</p>
        <div className="types">{t.types.filter((x) => x.active).map((x) => <span key={x.name} className="chip gold">{x.name}</span>)}</div>
        <div className="t-actions">
          <Link className="btn btn-outline sm" to={`/temples/${t.id}`}>View Details</Link>
          <Link className="btn btn-primary sm" to={`/book?temple=${t.id}`}>Book Now</Link>
        </div>
      </div>
    </article>
  );
}
