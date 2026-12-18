import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import TempleCard from '../components/TempleCard';
import { useApi } from '../api/client';
import State from '../components/State';
import '../styles/ExploreTemples.css';

export default function ExploreTemples() {
  const [params] = useSearchParams();
  const res = useApi('/temples');
  const temples = res.data || [];
  const [q, setQ] = useState(params.get('q') || '');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const states = [...new Set(temples.map((t) => t.state))];
  const cities = [...new Set(temples.filter((t) => !state || t.state === state).map((t) => t.city))];
  const list = useMemo(() => temples.filter((t) => {
    const s = `${t.name} ${t.city} ${t.state}`.toLowerCase();
    return s.includes(q.toLowerCase()) && (!state || t.state === state) && (!city || t.city === city);
  }), [res.data, q, state, city]);
  const reset = () => { setQ(''); setState(''); setCity(''); };
  if (!res.data) return <State {...res} />;
  return (
    <>
      <section className="page-head"><div className="container"><h1>Explore Temples</h1><p>Find a temple and reserve your darshan.</p></div></section>
      <div className="container">
        <div className="filters">
          <SearchBar value={q} onChange={setQ} />
          <select value={state} onChange={(e) => { setState(e.target.value); setCity(''); }} aria-label="State"><option value="">All states</option>{states.map((s) => <option key={s}>{s}</option>)}</select>
          <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="City"><option value="">All cities</option>{cities.map((c) => <option key={c}>{c}</option>)}</select>
          <button className="btn btn-outline" onClick={reset}>Reset</button>
        </div>
        <p className="count">{list.length} temple{list.length !== 1 && 's'} found</p>
        {list.length ? <div className="grid">{list.map((t) => <TempleCard key={t.id} t={t} />)}</div>
          : <div className="empty"><h3>No temples match your search</h3><p>Try a different name or clear the filters.</p><button className="btn btn-primary" onClick={reset}>Clear filters</button></div>}
      </div>
    </>
  );
}
