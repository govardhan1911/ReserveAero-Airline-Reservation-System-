import { useEffect, useState } from 'react';
import { api } from '../api.js';
import BoardingPass from '../components/BoardingPass.jsx';

export default function Trips() {
  const [trips, setTrips] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.myBookings().then(setTrips).catch((e) => setError(e.message)); }, []);

  async function cancel(booking) {
    if (!window.confirm(`Cancel booking ${booking.pnr}?`)) return;
    setError('');
    try {
      const updated = await api.cancel(booking.id);
      setTrips((list) => list.map((t) => (t.id === updated.id ? updated : t)));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section className="container">
      <h2>My trips</h2>
      {error && <p className="alert" role="alert">{error}</p>}
      {!trips && !error && <p className="muted">Loading…</p>}
      {trips?.length === 0 && <p className="muted">No bookings yet. <a href="#/">Find a flight</a></p>}
      {trips?.map((t) => <BoardingPass key={t.id} booking={t} onCancel={cancel} />)}
    </section>
  );
}
