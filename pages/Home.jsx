import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import TempleCard from '../components/TempleCard';
import { useApi } from '../api/client';
import State from '../components/State';
import '../styles/Home.css';

const steps = [['Find a temple', 'Search by name, city or state.'], ['Pick darshan & slot', 'Choose the darshan type, date and time.'], ['Add devotees', 'Enter details for everyone in your group.'], ['Get your e-ticket', 'Show the digital ticket at the entrance.']];
const why = [['⏱️', 'Skip the queue', 'Reserve a time slot and avoid hours of waiting.'], ['🎫', 'Instant e-tickets', 'Digital tickets with a booking ID, ready to download.'], ['🛕', 'Trusted temples', 'Major temples across India in one place.'], ['🔁', 'Easy cancellation', 'Manage or cancel bookings from your dashboard.']];

export default function Home() {
  const [q, setQ] = useState('');
  const temples = useApi('/temples');
  const nav = useNavigate();
  const { hash } = useLocation();
  useEffect(() => { if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 50); }, [hash]);
  return (
    <>
      <section className="hero">
        <div className="container hero-in">
          <p className="hero-tag">Temple darshan booking across India</p>
          <h1>Your Divine Journey, Without the Wait.</h1>
          <p className="hero-sub">Book darshan slots at Tirumala, Srisailam, Srikalahasti and more, and receive your digital ticket instantly.</p>
          <SearchBar value={q} onChange={setQ} onSubmit={() => nav(`/temples?q=${encodeURIComponent(q)}`)} />
        </div>
      </section>
      <section className="section container">
        <h2 className="section-title">Popular Temples</h2>
        {!temples.data ? <State {...temples} /> : temples.data.length ? <div className="grid">{temples.data.slice(0, 3).map((t) => <TempleCard key={t.id} t={t} />)}</div> : <p className="center">No temples are listed yet.</p>}
        <div className="center"><Link to="/temples" className="btn btn-outline">View all temples</Link></div>
      </section>
      <section className="section alt" id="how">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="steps">{steps.map(([h, p], i) => <div className="step" key={h}><span className="num">{i + 1}</span><h3>{h}</h3><p>{p}</p></div>)}</div>
        </div>
      </section>
      <section className="section container">
        <h2 className="section-title">Why Choose DarshanEase</h2>
        <div className="why">{why.map(([i, h, p]) => <div className="why-item" key={h}><span>{i}</span><div><h3>{h}</h3><p>{p}</p></div></div>)}</div>
      </section>
    </>
  );
}
