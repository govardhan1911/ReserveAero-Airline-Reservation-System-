import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { code, day, money, time } from '../format.js';
import BoardingPass from '../components/BoardingPass.jsx';

const MAX = 6;
// Seats chosen before logging in, so they are still selected afterwards.
const drafts = {};

export default function Seats({ flightId, user }) {
  const [map, setMap] = useState(null);
  const [picked, setPicked] = useState(() => drafts[flightId] || []); // [{ seatNumber, name }]
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState(null);

  const load = useCallback(
    () => api.seats(flightId).then((data) => {
      setMap(data);
      // Drop any chosen seat that someone else has taken meanwhile.
      setPicked((list) => list.filter((p) => !data.takenSeats.includes(p.seatNumber)));
    }),
    [flightId],
  );

  useEffect(() => { load().catch((e) => setError(e.message)); }, [load]);

  if (booked) {
    return (
      <section className="container success">
        <div className="tick">✓</div>
        <h2>Booking confirmed</h2>
        <BoardingPass booking={booked} />
        <a className="btn" href="#/trips">View my trips</a>
      </section>
    );
  }
  if (!map) return <section className="container"><p className={error ? 'alert' : 'muted'}>{error || 'Loading cabin…'}</p></section>;

  const { flight, takenSeats, businessRows, seatsPerRow } = map;
  const letters = 'ABCDEF'.slice(0, seatsPerRow).split('');
  const rows = Array.from({ length: flight.totalSeats / seatsPerRow }, (_, i) => i + 1);
  const priceOf = (seat) => (parseInt(seat, 10) <= businessRows ? flight.businessPrice : flight.price);
  const total = picked.reduce((sum, p) => sum + priceOf(p.seatNumber), 0);

  const toggle = (seatNumber) => {
    setError('');
    if (picked.some((p) => p.seatNumber === seatNumber)) {
      setPicked(picked.filter((p) => p.seatNumber !== seatNumber));
    } else if (picked.length >= MAX) {
      setError(`You can book up to ${MAX} seats at once.`);
    } else {
      setPicked([...picked, { seatNumber, name: picked.length === 0 && user ? user.name : '' }]);
    }
  };

  const rename = (seatNumber, name) =>
    setPicked(picked.map((p) => (p.seatNumber === seatNumber ? { ...p, name } : p)));

  const logInFirst = () => {
    drafts[flightId] = picked;
    window.location.hash = `/login/seats-${flightId}`;
  };

  async function confirm(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      setBooked(await api.book({ flightId: flight.id, passengers: picked }));
      delete drafts[flightId];
    } catch (err) {
      setError(err.message);
      load().catch(() => {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container">
      <a href="#/" className="back">← Back to results</a>
      <h2>{code(flight.origin)} → {code(flight.destination)} · {flight.flightNumber}</h2>
      <p className="muted">{day(flight.departureTime)}, {time(flight.departureTime)}</p>

      <div className="booking">
        <div className="cabin">
          <div className="legend">
            <span><i className="seat business" /> Business {money(flight.businessPrice)}</span>
            <span><i className="seat" /> Economy {money(flight.price)}</span>
            <span><i className="seat selected" /> Yours</span>
            <span><i className="seat taken" /> Taken</span>
          </div>
          <div className="fuselage">
            {rows.map((row) => (
              <div className="row" key={row} style={{ animationDelay: `${row * 45}ms` }}>
                {letters.map((letter, i) => {
                  const id = `${row}${letter}`;
                  const taken = takenSeats.includes(id);
                  const selected = picked.some((p) => p.seatNumber === id);
                  return (
                    <span key={id} className="seat-slot">
                      {i === 3 && <span className="aisle">{row}</span>}
                      <button
                        type="button"
                        className={['seat', row <= businessRows && 'business', taken && 'taken', selected && 'selected']
                          .filter(Boolean).join(' ')}
                        disabled={taken}
                        aria-pressed={selected}
                        aria-label={`Seat ${id}${taken ? ', taken' : ''}`}
                        onClick={() => toggle(id)}
                      >
                        {letter}
                      </button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <form className="card summary" onSubmit={confirm}>
          <h3>Passengers</h3>
          {picked.length === 0 && <p className="muted">Tap a seat on the map to begin.</p>}
          {picked.map((p) => (
            <label className="passenger" key={p.seatNumber}>
              Seat {p.seatNumber} · {money(priceOf(p.seatNumber))}
              <input required maxLength={80} pattern=".*\S.*" placeholder="Passenger full name"
                value={p.name} onChange={(e) => rename(p.seatNumber, e.target.value)} />
            </label>
          ))}
          <div className="total"><span>Total</span><strong key={total}>{money(total)}</strong></div>
          {error && <p className="alert" role="alert">{error}</p>}
          {user ? (
            <button key="confirm" className="btn block" disabled={!picked.length || busy}>
              {busy ? 'Booking…' : 'Confirm booking'}
            </button>
          ) : (
            <button key="login" type="button" className="btn block" disabled={!picked.length} onClick={logInFirst}>
              Log in to book
            </button>
          )}
          <p className="muted small-print">Demo only. No payment is taken.</p>
        </form>
      </div>
    </section>
  );
}
