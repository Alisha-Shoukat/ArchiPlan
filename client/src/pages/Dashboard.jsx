import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { TEMPLATES, stats } from '../utils/plan';
export default function Dashboard() {
  const [plans, setPlans] = useState(null), [q, setQ] = useState(''), [error, setError] = useState(''), go = useNavigate();
  const run = (fn) => fn().catch((e) => setError(e.message));
  const load = () => run(async () => setPlans(await api('/plans')));
  useEffect(() => { load(); }, []);
  const create = (p) => run(async () => go(`/editor/${(await api('/plans', 'POST', p))._id}`));
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <header className="flex justify-between"><h1 className="text-2xl font-semibold">ArchiPlan 3D Pro</h1>
        <button onClick={() => { localStorage.removeItem('token'); go('/login'); }}>Sign out</button></header>
      <div className="flex flex-wrap gap-2">{TEMPLATES.map((t) => <button key={t().name} onClick={() => create(t())}>New {t().name}</button>)}</div>
      <input placeholder="Search plans" value={q} onChange={(e) => setQ(e.target.value)} />
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!plans ? !error && <p>Loading…</p> : !plans.length && <p>No plans yet. Start from a template above.</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {plans?.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).map((p) => { const s = stats(p); return (
          <article key={p._id} className="glass space-y-2">
            <Link to={`/editor/${p._id}`} className="font-semibold underline">{p.name}</Link>
            <p className="text-sm">{s.rooms} rooms, {s.total} sq ft covered, plot {p.plot.w}×{p.plot.d} ft</p>
            <p className="text-xs text-slate-400">Edited {new Date(p.updatedAt).toLocaleString()}</p>
            <div className="flex gap-2"><button onClick={() => create({ ...p, name: p.name + ' copy' })}>Duplicate</button>
              <button onClick={() => confirm(`Delete ${p.name}?`) && run(async () => { await api(`/plans/${p._id}`, 'DELETE'); await load(); })}>Delete</button></div>
          </article>); })}
      </div>
    </main>);
}
