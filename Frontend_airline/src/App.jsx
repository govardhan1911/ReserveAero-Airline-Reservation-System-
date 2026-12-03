import { useCallback, useEffect, useState } from 'react';
import { session } from './api.js';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Seats from './pages/Seats.jsx';
import Login from './pages/Login.jsx';
import Trips from './pages/Trips.jsx';
import Admin from './pages/Admin.jsx';

const readRoute = () => window.location.hash.slice(1) || '/';
export const go = (path) => { window.location.hash = path; };

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [user, setUser] = useState(session.get);
  // Kept here so results are still there after visiting another page.
  const [search, setSearch] = useState(null);

  const logout = useCallback(() => {
    session.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    const onHash = () => { setRoute(readRoute()); window.scrollTo(0, 0); };
    const onExpired = () => { logout(); go('/login'); };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('session-expired', onExpired);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('session-expired', onExpired);
    };
  }, [logout]);

  const login = (data) => {
    session.set(data);
    setUser(data);
  };

  const [, page, param] = route.split('/');
  let view;
  if (page === 'seats') view = <Seats flightId={param} user={user} />;
  else if (page === 'login') view = <Login onLogin={login} next={param} />;
  else if (page === 'trips') view = user ? <Trips /> : <Login onLogin={login} next="trips" />;
  else if (page === 'admin' && user?.role === 'ADMIN') view = <Admin />;
  else view = <Home search={search} setSearch={setSearch} />;

  return (
    <>
      <Navbar user={user} page={page} onLogout={() => { logout(); go('/'); }} />
      <main key={route} className="page">{view}</main>
      <footer>---------- ReserveAero ----------</footer>
    </>
  );
}
