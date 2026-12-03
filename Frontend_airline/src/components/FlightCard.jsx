import Plane from './Plane.jsx';
import { code, duration, money, time } from '../format.js';

export default function FlightCard({ flight: f, index }) {
  const soldOut = f.availableSeats === 0;
  return (
    <article className="card flight" style={{ animationDelay: `${index * 90}ms` }}>
      <div className="flight-no">
        <strong>{f.flightNumber}</strong>
        <span className={f.availableSeats < 10 ? 'badge warn' : 'badge'}>
          {soldOut ? 'Sold out' : `${f.availableSeats} seats left`}
        </span>
      </div>
      <div className="leg">
        <div><h3>{time(f.departureTime)}</h3><p>{code(f.origin)} · {f.origin}</p></div>
        <div className="path">
          <small>{duration(f.departureTime, f.arrivalTime)}</small>
          <div className="line"><Plane size={22} className="mini-plane" /></div>
          <small>Non-stop</small>
        </div>
        <div><h3>{time(f.arrivalTime)}</h3><p>{code(f.destination)} · {f.destination}</p></div>
      </div>
      <div className="fare">
        <h3>{money(f.price)}</h3>
        {soldOut
          ? <button className="btn" disabled>Full</button>
          : <a className="btn" href={`#/seats/${f.id}`}>Select seats</a>}
      </div>
    </article>
  );
}
