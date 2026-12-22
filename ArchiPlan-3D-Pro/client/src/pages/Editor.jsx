import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useHistory } from '../hooks/useHistory';
import { ROOMS, FURNITURE, RATES } from '../constants';
import { make, stats, overlaps } from '../utils/plan';
import Canvas2D from '../components/canvas/Canvas2D';
import Viewport3D from '../components/viewport3d/Viewport3D';
import Inspector from '../components/inspector/Inspector';

const download = (href, name) => Object.assign(document.createElement('a'), { href, download: name }).click();

export default function Editor() {
  const { id } = useParams();
  const { plan, load, commit, undo, redo } = useHistory();
  const [sel, setSel] = useState(null), [floor, setFloor] = useState(0), [view, setView] = useState('split');
  const [opt, setOpt] = useState({ stacked: false, wire: false, blueprint: false }), [hour, setHour] = useState(10), [msg, setMsg] = useState('');
  const svg = useRef(), gl = useRef();
  useEffect(() => { api(`/plans/${id}`).then(load).catch((e) => setMsg(e.message)); }, [id, load]);

  const el = plan?.elements.find((e) => e.id === sel && e.floor === floor);
  const setEls = (elements) => commit({ ...plan, elements });
  const change = (n) => setEls(plan.elements.map((e) => (e.id === n.id ? n : e)));
  const add = (item) => { setEls([...plan.elements, item]); setSel(item.id); };
  const dup = () => el && add({ ...el, id: crypto.randomUUID(), x: el.x + 1, y: el.y + 1 });
  const del = () => el && setEls(plan.elements.filter((e) => e !== el));
  const rotate = () => el && change({ ...el, w: el.d, d: el.w });
  const save = () => api(`/plans/${id}`, 'PUT', plan).then(() => setMsg('Saved')).catch((e) => setMsg(e.message));

  useEffect(() => {
    const onKey = (e) => {
      if (!plan || e.target.matches('input,select')) return; // keep native typing shortcuts
      const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
      const nudge = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
      const action = mod ? { z: undo, y: redo, d: dup, s: save }[k] : k === 'delete' ? del
        : nudge && el ? () => change({ ...el, x: el.x + nudge[0], y: el.y + nudge[1] }) : null;
      if (action) { e.preventDefault(); action(); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  if (!plan) return <p className="p-8">{msg || 'Loading…'} <Link to="/" className="underline">Dashboard</Link></p>;
  const s = stats(plan);
  const png2d = () => {
    const img = new Image(), c = document.createElement('canvas');
    img.onload = () => { c.width = img.width * 3; c.height = img.height * 3; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); download(c.toDataURL(), 'plan.png'); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg.current));
  };
  const picker = (title, list) => (
    <select value="" aria-label={title} onChange={(e) => add(make(e.target.value, floor, 1, 1))}>
      <option value="" disabled>{title}</option>{list.map((i) => <option key={i.type}>{i.type}</option>)}</select>);
  const toggle = (k, label) => <button aria-pressed={opt[k]} className={opt[k] ? 'bg-sky-800' : ''} onClick={() => setOpt({ ...opt, [k]: !opt[k] })}>{label}</button>;

  return (
    <div className="flex min-h-screen flex-col gap-2 p-2 lg:h-screen">
      <nav className="glass flex flex-wrap items-center gap-2">
        <Link to="/" className="underline">Dashboard</Link><b>{plan.name}</b>
        {['2d', 'split', '3d'].map((v) => <button key={v} className={view === v ? 'bg-sky-800' : ''} onClick={() => setView(v)}>{v.toUpperCase()}</button>)}
        {toggle('blueprint', 'Blueprint')}{toggle('wire', 'Wireframe')}{toggle('stacked', 'All floors')}
        <button onClick={undo}>Undo</button><button onClick={redo}>Redo</button>
        <button onClick={save}>Save</button>
        {view !== '3d' && <button onClick={png2d}>2D PNG</button>}
        {view !== '2d' && <button onClick={() => download(gl.current.toDataURL(), 'view-3d.png')}>3D PNG</button>}
        <span role="status" className="text-sm text-sky-300">{msg}</span>
      </nav>
      <div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
        <aside className="glass space-y-2 lg:w-44">
          {picker('Add room', ROOMS)}{picker('Add furniture', FURNITURE)}
          <select aria-label="Floor" value={floor} onChange={(e) => setFloor(+e.target.value)}>
            {s.perFloor.map((_, i) => <option key={i} value={i}>Floor {i === 0 ? 'G' : i}</option>)}</select>
          <button onClick={() => { commit({ ...plan, floors: plan.floors + 1 }); setFloor(plan.floors); }}>Add floor</button>
          <label className="block text-xs">Sun time {hour}:00<input type="range" min="6" max="18" value={hour} onChange={(e) => setHour(+e.target.value)} /></label>
          <button disabled={!el} onClick={rotate}>Rotate 90°</button><button disabled={!el} onClick={dup}>Duplicate</button><button disabled={!el} onClick={del}>Delete</button>
        </aside>
        {view !== '3d' && <section className="glass min-h-96 flex-1 overflow-auto"><Canvas2D plan={plan} floor={floor} selected={sel} onSelect={setSel} onChange={change} blueprint={opt.blueprint} svgRef={svg} /></section>}
        {view !== '2d' && <section className="min-h-96 flex-1"><Viewport3D plan={plan} floor={floor} hour={hour} {...opt} canvasRef={gl} /></section>}
        <aside className="glass space-y-3 overflow-auto lg:w-60">
          <Inspector el={el} onChange={change} />
          {el && overlaps(el, plan.elements) && <p className="text-sm text-red-400">This room overlaps another.</p>}
          <hr className="border-slate-700" />
          {['w', 'd'].map((k) => <label key={k} className="block text-xs">Plot {k === 'w' ? 'width' : 'depth'} (ft)
            <input type="number" min="10" value={plan.plot[k]} onChange={(e) => +e.target.value > 0 && commit({ ...plan, plot: { ...plan.plot, [k]: +e.target.value } })} /></label>)}
          <select aria-label="Finish tier" value={plan.tier} onChange={(e) => commit({ ...plan, tier: e.target.value })}>{Object.keys(RATES).map((t) => <option key={t}>{t}</option>)}</select>
          <p className="text-sm">Plot: {s.plotArea} sq ft<br />Covered: {s.total} sq ft</p>
          {s.perFloor.map((a, i) => <p key={i} className="text-xs">Floor {i || 'G'}: {Math.round((a / s.plotArea) * 100)}% of plot</p>)}
          <p className="text-lg font-semibold">PKR {s.cost.toLocaleString()}</p>
        </aside>
      </div>
    </div>);
}
