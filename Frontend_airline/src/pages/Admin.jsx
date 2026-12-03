import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { day, money, time } from '../format.js';

const EMPTY = {
  flightNumber: '', origin: '', destination: '', departureTime: '', arrivalTime: '', price: '', totalSeats: 60,
};
const FIELDS = [
  ['flightNumber', 'Flight no.', { maxLength: 10 }],
  ['origin', 'Origin', {}],
  ['destination', 'Destination', {}],
  ['departureTime', 'Departure', { type: 'datetime-local' }],
  ['arrivalTime', 'Arrival', { type: 'datetime-local' }],
  ['price', 'Economy fare (₹)', { type: 'number', min: 1, step: '0.01' }],
  ['totalSeats', 'Seats (multiple of 6)', { type: 'number', min: 24, max: 300, step: 6 }],
];

export default function Admin() {
  const [tab, setTab] = useState('flights');
  const [flights, setFlights] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    const [f, b] = await Promise.all([api.adminFlights(), api.adminBookings()]);
    setFlights(f);
    setBookings(b);
  }, []);

  const fail = (e) => setMessage({ ok: false, text: e.message });
  useEffect(() => { load().catch(fail); }, [load]);

  const reset = () => { setForm(EMPTY); setEditing(null); };

  async function save(e) {
    e.preventDefault();
    try {
      await api.saveFlight(editing, { ...form, price: Number(form.price), totalSeats: Number(form.totalSeats) });
      setMessage({ ok: true, text: editing ? 'Flight updated' : 'Flight added' });
      reset();
      await load();
    } catch (err) { fail(err); }
  }

  async function remove(f) {
    if (!window.confirm(`Delete ${f.flightNumber} on ${day(f.departureTime)}?`)) return;
    try {
      await api.deleteFlight(f.id);
      setMessage({ ok: true, text: 'Flight deleted' });
      await load();
    } catch (err) { fail(err); }
  }

  function edit(f) {
    setEditing(f.id);
    // datetime-local inputs want yyyy-mm-ddThh:mm
    setForm({
      ...Object.fromEntries(FIELDS.map(([k]) => [k, f[k]])),
      departureTime: f.departureTime.slice(0, 16),
      arrivalTime: f.arrivalTime.slice(0, 16),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const confirmed = bookings.filter((b) => b.status === 'CONFIRMED');
  const stats = [
    ['Upcoming flights', flights.length],
    ['Confirmed bookings', confirmed.length],
    ['Revenue', money(confirmed.reduce((s, b) => s + b.totalPrice, 0))],
  ];

  return (
    <section className="container wide">
      <h2>Control tower</h2>
      <div className="stats">
        {stats.map(([label, value]) => (
          <div className="card stat" key={label}><small>{label}</small><h3>{value}</h3></div>
        ))}
      </div>

      <div className="tabs">
        <button className={tab === 'flights' ? 'active' : ''} onClick={() => setTab('flights')}>Flights</button>
        <button className={tab === 'bookings' ? 'active' : ''} onClick={() => setTab('bookings')}>Bookings</button>
      </div>
      {message && <p className={message.ok ? 'alert ok' : 'alert'} role="status">{message.text}</p>}

      {tab === 'flights' ? (
        <>
          <form className="card admin-form" onSubmit={save}>
            {FIELDS.map(([key, label, props]) => (
              <label key={key}>{label}
                <input required {...props} value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </label>
            ))}
            <div className="actions">
              <button className="btn">{editing ? 'Save changes' : 'Add flight'}</button>
              {editing && <button type="button" className="btn ghost" onClick={reset}>Cancel edit</button>}
            </div>
          </form>
          <div className="card table-wrap">
            <table>
              <thead><tr><th>Flight</th><th>Route</th><th>Departure</th><th>Fare</th><th>Seats free</th><th /></tr></thead>
              <tbody>
                {flights.map((f) => (
                  <tr key={f.id}>
                    <td><b>{f.flightNumber}</b></td>
                    <td>{f.origin} → {f.destination}</td>
                    <td>{day(f.departureTime)}, {time(f.departureTime)}</td>
                    <td>{money(f.price)}</td>
                    <td>{f.availableSeats}/{f.totalSeats}</td>
                    <td>
                      <button className="link" onClick={() => edit(f)}>Edit</button>
                      <button className="link danger" onClick={() => remove(f)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>PNR</th><th>User</th><th>Flight</th><th>Seats</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td><b>{b.pnr}</b></td>
                  <td>{b.bookedBy}</td>
                  <td>{b.flight.flightNumber}, {day(b.flight.departureTime)}</td>
                  <td>{b.passengers.map((p) => p.seatNumber).join(', ')}</td>
                  <td>{money(b.totalPrice)}</td>
                  <td>{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
