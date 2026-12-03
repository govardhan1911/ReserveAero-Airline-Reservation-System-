import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { isoDate } from '../format.js';
import FlightCard from '../components/FlightCard.jsx';
import Plane from '../components/Plane.jsx';

export default function Home({ search, setSearch }) {
  const [cities, setCities] = useState([]);
  const [form, setForm] = useState(search?.form || { origin: 'Mumbai', destination: 'Delhi', date: isoDate(1) });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { api.cities().then(setCities).catch((e) => setError(e.message)); }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const swap = () => setForm({ ...form, origin: form.destination, destination: form.origin });

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (form.origin === form.destination) return setError('Choose two different cities.');
    setLoading(true);
    try {
      setSearch({ form, flights: await api.search(form) });
    } catch (err) {
      setError(err.message);
      setSearch(null);
    } finally {
      setLoading(false);
    }
  }

  const options = [...new Set([...cities, form.origin, form.destination])];

  return (
    <>
      <section className="hero">
        <div className="cloud c1" /><div className="cloud c2" /><div className="cloud c3" />
        <div className="flyer"><span className="trail" /><Plane size={72} /></div>
        <h1>Your next journey<br /><span>starts in the clouds</span></h1>
        <p>Search flights, pick your seat and get your boarding pass in minutes.</p>
      </section>

      <form className="card search" onSubmit={submit}>
        <label>From
          <select value={form.origin} onChange={set('origin')}>
            {options.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <button type="button" className="swap" onClick={swap} aria-label="Swap cities">⇄</button>
        <label>To
          <select value={form.destination} onChange={set('destination')}>
            {options.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Date
          <input type="date" required min={isoDate()} value={form.date} onChange={set('date')} />
        </label>
        <button className="btn" disabled={loading}>{loading ? 'Searching…' : 'Search flights'}</button>
      </form>

      <section className="container">
        {error && <p className="alert" role="alert">{error}</p>}
        {loading && <div className="loader"><Plane size={32} /></div>}
        {!loading && search && (
          <>
            <h2>{search.form.origin} → {search.form.destination}</h2>
            {search.flights.length === 0 && <p className="muted">No flights on this date. Try another day.</p>}
            {search.flights.map((f, i) => <FlightCard key={f.id} flight={f} index={i} />)}
          </>
        )}
        {!loading && !search && (
          <div className="features">
            {[['🔍', 'Search', 'Find flights by city and date.'],
              ['💺', 'Choose a seat', 'See live availability on the cabin map.'],
              ['🎫', 'Fly', 'Keep every boarding pass in My trips.']].map(([icon, title, text], i) => (
              <div className="card feature" key={title} style={{ animationDelay: `${i * 120}ms` }}>
                <span>{icon}</span><h3>{title}</h3><p>{text}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
