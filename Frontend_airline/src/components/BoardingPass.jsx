import Plane from './Plane.jsx';
import { code, day, money, time } from '../format.js';

export default function BoardingPass({ booking: b, onCancel }) {
  const f = b.flight;
  const cancelled = b.status === 'CANCELLED';
  const upcoming = new Date(f.departureTime) > new Date();
  return (
    <article className={`pass ${cancelled ? 'cancelled' : ''}`}>
      <div className="pass-main">
        <div className="pass-head">
          <span><Plane size={18} /> NimbusAir · {f.flightNumber}</span>
          <span>{b.status}</span>
        </div>
        <div className="pass-route">
          <div><h2>{code(f.origin)}</h2><p>{f.origin}</p></div>
          <Plane size={34} className="pass-plane" />
          <div><h2>{code(f.destination)}</h2><p>{f.destination}</p></div>
        </div>
        <p className="muted">{day(f.departureTime)} · departs {time(f.departureTime)} · arrives {time(f.arrivalTime)}</p>
        <ul>
          {b.passengers.map((p) => <li key={p.seatNumber}>{p.name}<b>{p.seatNumber}</b></li>)}
        </ul>
      </div>
      <div className="pass-stub">
        <small>PNR</small>
        <h3>{b.pnr}</h3>
        <small>Total</small>
        <h3>{money(b.totalPrice)}</h3>
        {onCancel && !cancelled && upcoming && (
          <button className="btn ghost danger" onClick={() => onCancel(b)}>Cancel</button>
        )}
      </div>
    </article>
  );
}
