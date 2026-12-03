import Plane from './Plane.jsx';

export default function Navbar({ user, page, onLogout }) {
  const link = (path, label) => (
    <a href={`#/${path}`} className={(page || '') === path ? 'active' : ''}>{label}</a>
  );
  return (
    <header className="nav">
      <a href="#/" className="brand">
        <Plane size={28} />
        <span>Reserve<b>Aero</b></span>
      </a>
      <nav>
        {link('', 'Flights')}
        {user && link('trips', 'My trips')}
        {user?.role === 'ADMIN' && link('admin', 'Admin')}
        {user ? (
          <button className="btn ghost" onClick={onLogout}>Log out ({user.name.split(' ')[0]})</button>
        ) : (
          <a href="#/login" className="btn small">Log in</a>
        )}
      </nav>
    </header>
  );
}
