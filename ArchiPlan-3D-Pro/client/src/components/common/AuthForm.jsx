import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
export default function AuthForm({ mode, title }) {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), go = useNavigate();
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const { token } = await api(`/auth/${mode}`, 'POST', Object.fromEntries(new FormData(e.target)));
      localStorage.setItem('token', token); go('/');
    } catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="glass mx-auto mt-24 w-80 space-y-3">
      <h1 className="text-xl font-semibold">{title}</h1>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required />
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <button disabled={busy}>{title}</button>
      <Link className="block text-sm underline" to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create an account' : 'I already have an account'}</Link>
    </form>);
}
