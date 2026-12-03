import { useState } from 'react';
import { api } from '../api.js';
import Plane from '../components/Plane.jsx';

export default function Login({ onLogin, next }) {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = isNew
        ? await api.register(form)
        : await api.login({ email: form.email, password: form.password });
      onLogin(data);
      // "seats-12" means go back to the seat map of flight 12
      const target = next ? `/${next.replace('-', '/')}` : '/';
      if (window.location.hash !== `#${target}`) window.location.hash = target;
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section className="auth">
      <form className="card" onSubmit={submit}>
        <div className="auth-icon"><Plane size={40} /></div>
        <h2>{isNew ? 'Create your account' : 'Welcome aboard'}</h2>
        {isNew && (
          <label>Full name<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
        )}
        <label>Email<input type="email" required value={form.email} onChange={set('email')} autoComplete="email" /></label>
        <label>Password
          <input type="password" required minLength={isNew ? 8 : undefined} value={form.password}
            onChange={set('password')} autoComplete={isNew ? 'new-password' : 'current-password'} />
        </label>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn block" disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Sign up' : 'Log in'}</button>
        <button type="button" className="link" onClick={() => { setIsNew(!isNew); setError(''); }}>
          {isNew ? 'Already registered? Log in' : 'New here? Create an account'}
        </button>
      </form>
    </section>
  );
}
