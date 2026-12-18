import { useParams, Link } from 'react-router-dom';
import { useApi } from '../api/client';
import State from '../components/State';
import Img from '../components/Img';
import '../styles/TempleDetails.css';

export default function TempleDetails() {
  const { id } = useParams();
  const res = useApi(`/temples/${encodeURIComponent(id)}`);
  const t = res.data;
  if (!t) return <State {...res} />;
  return (
    <>
      <div className="banner"><Img src={t.img} alt={t.name} className="banner-img" /><div className="banner-txt container"><h1>{t.name}</h1><p>📍 {t.city}, {t.state}</p></div></div>
      <div className="container detail-grid">
        <div>
          <h2>About the temple</h2><p>{t.desc}</p>
          <h2>Darshan timings</h2><p className="time">🕒 {t.timings} (daily)</p>
          {t.tips?.length > 0 && <><h2>Important instructions</h2><ul className="tips">{t.tips.map((x) => <li key={x}>{x}</li>)}</ul></>}
        </div>
        <aside className="side">
          <h3>Ticket information</h3>
          <table><tbody>{t.types.filter((x) => x.active).map((x) => <tr key={x.name}><td>{x.name}</td><td>{x.price ? `₹${x.price} / person` : 'Free'}</td></tr>)}</tbody></table>
          <Link className="btn btn-primary full" to={`/book?temple=${t.id}`}>Book Darshan</Link>
          <Link className="btn btn-outline full" to="/temples">Back to temples</Link>
        </aside>
      </div>
    </>
  );
}
