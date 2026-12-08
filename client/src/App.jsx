import { useState, useEffect, useRef, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { T, FLOORS, RATE, TEMPLATES, mk } from './data.js'

const tok = () => localStorage.getItem('ap_token')
const api = async (path, method = 'GET', body) => {
  const r = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok() }, body: body && JSON.stringify(body) })
  const text = await r.text()
  if (!text.trim()) throw new Error(`Server returned an empty response (HTTP ${r.status}). Check that the API server is running and connected to MongoDB.`)

  let j
  try { j = JSON.parse(text) }
  catch { throw new Error(`Server returned an invalid response (HTTP ${r.status}). Check that the request is reaching the API server.`) }

  if (!r.ok) throw new Error(j.error || `Request failed (HTTP ${r.status})`)
  return j
}
const rooms = f => f.elements.filter(e => T[e.type].room)
const area = p => p.floors.reduce((s, f) => s + rooms(f).reduce((a, r) => a + r.w * r.d, 0), 0)
const S = 14 // px per foot

export default function App() {
  const [authed, setAuthed] = useState(!!tok()); const [plan, setPlan] = useState(null)
  if (!authed) return <Auth onDone={() => setAuthed(true)} />
  if (plan) return <Editor init={plan} onExit={() => setPlan(null)} />
  return <Dashboard open={setPlan} logout={() => { localStorage.removeItem('ap_token'); setAuthed(false) }} />
}

function Auth({ onDone }) {
  const [reg, setReg] = useState(false), [f, setF] = useState({ name: '', email: '', password: '' }), [err, setErr] = useState('')
  const go = async e => { e.preventDefault(); try { const r = await api(reg ? '/auth/register' : '/auth/login', 'POST', f); localStorage.setItem('ap_token', r.token); onDone() } catch (x) { setErr(x.message) } }
  return <div className="min-h-screen grid place-items-center" style={{ backgroundImage: 'linear-gradient(#0e1a2e 1px,transparent 1px),linear-gradient(90deg,#0e1a2e 1px,transparent 1px)', backgroundSize: '28px 28px' }}>
    <form onSubmit={go} className="glass p-8 w-80 space-y-3">
      <h1 className="text-2xl font-semibold text-cyan-300">ArchiPlan 3D Pro</h1>
      <p className="text-sm text-slate-400">{reg ? 'Create your architect workspace' : 'Sign in to your projects'}</p>
      {reg && <input className="inp" placeholder="Full name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />}
      <input className="inp" type="email" placeholder="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
      <input className="inp" type="password" placeholder="Password (6+ characters)" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
      {err && <p className="text-red-400 text-sm">{err}</p>}
      <button className="btn w-full on py-2">{reg ? 'Create account' : 'Sign in'}</button>
      <button type="button" className="text-sm text-cyan-400" onClick={() => setReg(!reg)}>{reg ? 'I already have an account' : 'Create an account'}</button>
    </form></div>
}

function Dashboard({ open, logout }) {
  const [list, setList] = useState([]), [q, setQ] = useState('')
  const load = () => api('/plans').then(setList).catch(() => {})
  useEffect(() => { load() }, [])
  const fromTpl = async n => open(await api('/plans', 'POST', { name: n, ...TEMPLATES[n] }))
  const blank = async () => open(await api('/plans', 'POST', { name: 'Untitled plan', plot: { w: 30, d: 50 }, tier: 'Standard', floors: [{ name: 'Ground Floor', elements: [] }] }))
  const shown = list.filter(p => p.name.toLowerCase().includes(q.toLowerCase()))
  return <div className="p-6 max-w-6xl mx-auto">
    <header className="flex items-center gap-3 mb-6"><h1 className="text-xl font-semibold text-cyan-300 flex-1">ArchiPlan 3D Pro</h1>
      <input className="inp !w-56" placeholder="Search projects" value={q} onChange={e => setQ(e.target.value)} />
      <button className="btn on" onClick={blank}>New blank plan</button><button className="btn" onClick={logout}>Sign out</button></header>
    <h2 className="mb-2 text-slate-400 text-sm">Start from a 3D template</h2>
    <div className="grid sm:grid-cols-3 gap-3 mb-8">{Object.keys(TEMPLATES).map(n => <button key={n} onClick={() => fromTpl(n)} className="glass p-4 text-left hover:border-cyan-400">
      <div className="font-semibold text-slate-100">{n}</div><div className="text-xs text-slate-400 mt-1">{TEMPLATES[n].plot.w}×{TEMPLATES[n].plot.d} ft plot · {TEMPLATES[n].floors.length} floor(s) · {TEMPLATES[n].tier}</div></button>)}</div>
    {!shown.length && <p className="text-slate-500">No projects yet. Pick a template above to open it in 3D.</p>}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{shown.map(p => <div key={p._id} className="glass p-4">
      <div className="font-semibold text-slate-100 truncate">{p.name}</div>
      <div className="text-xs text-slate-400 mt-2 font-mono leading-5">{p.floors.reduce((s, f) => s + rooms(f).length, 0)} rooms · {area(p)} sq ft covered<br />Plot {p.plot.w}×{p.plot.d} ft · {p.floors.length} floor(s)<br />Edited {new Date(p.updatedAt).toLocaleString()}</div>
      <div className="flex gap-2 mt-3"><button className="btn on" onClick={() => open(p)}>Open</button>
        <button className="btn" onClick={async () => { await api(`/plans/${p._id}/duplicate`, 'POST'); load() }}>Duplicate</button>
        <button className="btn" onClick={async () => { if (confirm('Delete this project?')) { await api('/plans/' + p._id, 'DELETE'); load() } }}>Delete</button></div></div>)}</div></div>
}

function Editor({ init, onExit }) {
  const [plan, setPlan] = useState(init), [fi, setFi] = useState(0), [sel, setSel] = useState(null)
  const [view, setView] = useState('split'), [cam, setCam] = useState('iso'), [sun, setSun] = useState(14)
  const [wire, setWire] = useState(false), [cut, setCut] = useState(false), [stack, setStack] = useState(false), [status, setStatus] = useState('')
  const undo = useRef([]), redo = useRef([]), svg = useRef(), gl = useRef(), drag = useRef(null)
  const floor = plan.floors[fi], el = floor.elements.find(e => e.id === sel)
  const snap = () => { undo.current.push(JSON.stringify(plan)); redo.current = [] }
  const setEls = fn => setPlan(p => ({ ...p, floors: p.floors.map((f, i) => i === fi ? { ...f, elements: fn(f.elements) } : f) }))
  const patch = (id, o) => setEls(es => es.map(e => e.id === id ? { ...e, ...o } : e))
  const clash = useMemo(() => new Set(rooms(floor).flatMap(a => rooms(floor).filter(b => a !== b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d).map(() => a.id))), [floor])

  const add = type => { snap(); const e = mk(type, 0, 0); setEls(es => [...es, e]); setSel(e.id) }
  const addFloor = () => { snap(); setPlan(p => ({ ...p, floors: [...p.floors, { name: p.floors.length === 1 ? 'First Floor' : `Floor ${p.floors.length}`, elements: [] }] })); setFi(plan.floors.length) }
  const doUndo = () => { const s = undo.current.pop(); if (s) { redo.current.push(JSON.stringify(plan)); setPlan(JSON.parse(s)) } }
  const doRedo = () => { const s = redo.current.pop(); if (s) { undo.current.push(JSON.stringify(plan)); setPlan(JSON.parse(s)) } }
  const save = async () => { try { await api('/plans/' + plan._id, 'PUT', plan); setStatus('Saved') } catch (x) { setStatus(x.message) } setTimeout(() => setStatus(''), 2000) }

  useEffect(() => {
    const kd = e => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      const k = e.key.toLowerCase()
      if (e.ctrlKey && k === 'z') { e.preventDefault(); doUndo() } else if (e.ctrlKey && k === 'y') { e.preventDefault(); doRedo() }
      else if (e.ctrlKey && k === 'd' && el) { e.preventDefault(); snap(); const c = { ...el, id: 'e' + Date.now(), x: el.x + 2, y: el.y + 2 }; setEls(es => [...es, c]); setSel(c.id) }
      else if (k === 'delete' && el) { snap(); setEls(es => es.filter(x => x.id !== sel)); setSel(null) }
      else if (k.startsWith('arrow') && el) { e.preventDefault(); snap(); patch(sel, { x: el.x + (k === 'arrowright') - (k === 'arrowleft'), y: el.y + (k === 'arrowdown') - (k === 'arrowup') }) }
    }
    window.addEventListener('keydown', kd); return () => window.removeEventListener('keydown', kd)
  })

  const pt = e => { const r = svg.current.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S] }
  const down = (e, el, mode) => { e.stopPropagation(); setSel(el.id); snap(); const [px, py] = pt(e); drag.current = { id: el.id, mode, ox: px - el.x, oy: py - el.y }; e.currentTarget.setPointerCapture?.(e.pointerId) }
  const move = e => { const g = drag.current; if (!g) return; const [px, py] = pt(e), r = Math.round
    if (g.mode === 'move') patch(g.id, { x: Math.max(0, r(px - g.ox)), y: Math.max(0, r(py - g.oy)) })
    else { const c = floor.elements.find(x => x.id === g.id); patch(g.id, { w: Math.max(1, r(px - c.x)), d: Math.max(1, r(py - c.y)) }) } }

  const dl = (url, name) => { const a = document.createElement('a'); a.href = url; a.download = name; a.click() }
  const png3d = () => dl(gl.current.domElement.toDataURL('image/png'), plan.name + '-3d.png')
  const png2d = () => { const W = plan.plot.w * S, H = plan.plot.d * S, s = new XMLSerializer().serializeToString(svg.current), im = new Image()
    im.onload = () => { const c = document.createElement('canvas'); c.width = W * 3; c.height = H * 3; const x = c.getContext('2d'); x.scale(3, 3); x.fillStyle = '#0a2a5e'; x.fillRect(0, 0, W, H); x.drawImage(im, 0, 0, W, H); dl(c.toDataURL('image/png'), plan.name + '-blueprint.png') }
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) }

  const cover = rooms(floor).reduce((a, r) => a + r.w * r.d, 0), plotA = plan.plot.w * plan.plot.d, total = area(plan)
  const fmt = n => 'PKR ' + Math.round(n).toLocaleString()

  return <div className="h-screen flex flex-col">
    <div className="glass m-2 p-2 flex flex-wrap gap-2 items-center">
      <button className="btn" onClick={async () => { await save(); onExit() }}>Back</button>
      <input className="inp !w-48" value={plan.name} onChange={e => setPlan({ ...plan, name: e.target.value })} />
      {['2d', 'split', '3d'].map(v => <button key={v} className={'btn ' + (view === v ? 'on' : '')} onClick={() => setView(v)}>{v === 'split' ? 'Split' : v.toUpperCase()}</button>)}
      <span className="w-px h-5 bg-slate-700" />
      {[['iso', 'Dollhouse'], ['top', 'Top-down'], ['walk', 'Walkthrough']].map(([k, n]) => <button key={k} className={'btn ' + (cam === k ? 'on' : '')} onClick={() => setCam(k)}>{n}</button>)}
      <button className={'btn ' + (wire ? 'on' : '')} onClick={() => setWire(!wire)}>Blueprint</button>
      <button className={'btn ' + (cut ? 'on' : '')} onClick={() => setCut(!cut)}>Cutaway</button>
      <button className={'btn ' + (stack ? 'on' : '')} onClick={() => setStack(!stack)}>Stack floors</button>
      <label className="text-xs flex items-center gap-1">Sun {sun}:00<input type="range" min="6" max="19" value={sun} onChange={e => setSun(+e.target.value)} /></label>
      <span className="flex-1" /><span className="text-xs text-cyan-300">{status}</span>
      <button className="btn" onClick={doUndo}>Undo</button><button className="btn" onClick={doRedo}>Redo</button>
      <button className="btn" onClick={png2d}>2D PNG</button><button className="btn" onClick={png3d}>3D PNG</button><button className="btn on" onClick={save}>Save</button>
    </div>
    <div className="flex-1 flex gap-2 mx-2 mb-2 min-h-0">
      <aside className="glass w-44 p-2 overflow-y-auto text-sm shrink-0">
        <div className="text-slate-400 mb-1">Floors</div>
        {plan.floors.map((f, i) => <button key={i} className={'btn w-full mb-1 ' + (i === fi ? 'on' : '')} onClick={() => { setFi(i); setSel(null) }}>{f.name}</button>)}
        <button className="btn w-full mb-3" onClick={addFloor}>+ Add floor</button>
        {[['Rooms & zones', Object.keys(T).filter(k => T[k].room)], ['Openings', ['door', 'window', 'stairs']], ['Furniture', ['kingbed', 'sofa', 'table', 'island', 'car']]].map(([h, ks]) => <div key={h}>
          <div className="text-slate-400 my-1">{h}</div>{ks.map(k => <button key={k} className="btn w-full mb-1 text-left" onClick={() => add(k)}><span className="inline-block w-2 h-2 mr-2 rounded-sm" style={{ background: T[k].c }} />{T[k].n}</button>)}</div>)}
      </aside>
      <main className="flex-1 flex gap-2 min-w-0">
        {view !== '3d' && <div className="glass flex-1 overflow-auto p-2 min-w-0">
          <svg ref={svg} xmlns="http://www.w3.org/2000/svg" width={plan.plot.w * S} height={plan.plot.d * S} onPointerMove={move} onPointerUp={() => drag.current = null} onPointerDown={() => setSel(null)} style={{ background: '#0a2a5e', touchAction: 'none' }}>
            <defs><pattern id="g" width={S} height={S} patternUnits="userSpaceOnUse"><path d={`M${S} 0H0V${S}`} fill="none" stroke="#2c5aa0" strokeWidth=".5" /></pattern></defs>
            <rect width="100%" height="100%" fill="url(#g)" />
            {floor.elements.map(e => { const bad = clash.has(e.id), on = e.id === sel
              return <g key={e.id} onPointerDown={ev => down(ev, e, 'move')} style={{ cursor: 'move' }}>
                <rect x={e.x * S} y={e.y * S} width={e.w * S} height={e.d * S} fill={T[e.type].c} fillOpacity={T[e.type].room ? .25 : .7} stroke={bad ? '#f87171' : on ? '#22d3ee' : '#e0f2fe'} strokeWidth={on || bad ? 2.5 : 1.5} />
                <text x={(e.x + e.w / 2) * S} y={(e.y + e.d / 2) * S} fill="#e0f2fe" fontSize="10" textAnchor="middle" pointerEvents="none">{e.label}{T[e.type].room ? ` ${e.w}×${e.d}` : ''}</text>
                {on && <rect x={(e.x + e.w) * S - 5} y={(e.y + e.d) * S - 5} width="10" height="10" fill="#22d3ee" style={{ cursor: 'nwse-resize' }} onPointerDown={ev => down(ev, e, 'resize')} />}</g> })}
          </svg></div>}
        {view !== '2d' && <div className="glass flex-1 overflow-hidden min-w-0">
          <Canvas key={cam} shadows orthographic={cam === 'top'} gl={{ preserveDrawingBuffer: true }} onCreated={s => gl.current = s.gl}
            camera={cam === 'top' ? { position: [plan.plot.w / 2, 100, plan.plot.d / 2], zoom: 10 } : cam === 'walk' ? { position: [plan.plot.w / 2, 5.5, plan.plot.d - 2], fov: 70 } : { position: [plan.plot.w * 1.4, plan.plot.w * 1.1, plan.plot.d * 1.5], fov: 45 }}>
            <color attach="background" args={[wire ? '#06142e' : '#0b1220']} />
            <ambientLight intensity={.45} />
            <directionalLight castShadow intensity={Math.max(.2, Math.sin((sun - 6) / 13 * Math.PI) * 2)} position={[plan.plot.w / 2 + Math.cos((sun - 6) / 13 * Math.PI) * -60, Math.sin((sun - 6) / 13 * Math.PI) * 70 + 5, 40]} shadow-mapSize={[2048, 2048]} shadow-camera-left={-80} shadow-camera-right={80} shadow-camera-top={80} shadow-camera-bottom={-80} />
            <mesh rotation-x={-Math.PI / 2} position={[plan.plot.w / 2, -.05, plan.plot.d / 2]} receiveShadow><planeGeometry args={[plan.plot.w, plan.plot.d]} /><meshStandardMaterial color={wire ? '#0a2a5e' : '#1b2a1b'} /></mesh>
            {plan.floors.map((f, i) => (stack || i === fi) && <group key={i}>{f.elements.map(e => <Mesh3D key={e.id} e={e} y0={stack ? i * 11 : 0} wire={wire} cut={cut} />)}</group>)}
            {cam === 'walk' ? <OrbitControls target={[plan.plot.w / 2, 5.5, plan.plot.d - 2.01]} enableZoom={false} enablePan={false} /> : <OrbitControls target={[plan.plot.w / 2, 0, plan.plot.d / 2]} enableRotate={cam !== 'top'} />}
          </Canvas></div>}
      </main>
      <aside className="glass w-64 p-3 overflow-y-auto text-sm shrink-0 space-y-2">
        {el ? <>
          <div className="text-slate-400">Inspector</div>
          <input className="inp" value={el.label} onChange={e => patch(el.id, { label: e.target.value })} />
          <div className="grid grid-cols-2 gap-1">{[['x', 'X (ft)'], ['y', 'Y (ft)'], ['w', 'Width'], ['d', 'Depth'], ['h', 'Height']].map(([k, n]) => <label key={k} className="text-xs">{n}<input className="inp" type="number" value={el[k]} onChange={e => patch(el.id, { [k]: +e.target.value })} /></label>)}</div>
          <button className="btn w-full" onClick={() => { snap(); patch(el.id, { w: el.d, d: el.w, rot: ((el.rot || 0) + 90) % 360 }) }}>Rotate 90°</button>
          {T[el.type].room && <>
            <label className="text-xs">Floor material<select className="inp" value={el.floor} onChange={e => patch(el.id, { floor: e.target.value })}>{Object.keys(FLOORS).map(f => <option key={f}>{f}</option>)}</select></label>
            <label className="text-xs">Wall color<input type="color" className="inp !p-0 h-8" value={el.wall || '#d9d4c7'} onChange={e => patch(el.id, { wall: e.target.value })} /></label></>}
          <textarea className="inp" rows="3" placeholder="Architect notes" value={el.notes || ''} onChange={e => patch(el.id, { notes: e.target.value })} />
          {clash.has(el.id) && <p className="text-red-400 text-xs">This room overlaps another room.</p>}
        </> : <p className="text-slate-500">Select an element to edit it. Shortcuts: Ctrl+Z/Y, Ctrl+D, Del, arrows nudge 1 ft.</p>}
        <hr className="border-slate-700" />
        <div className="text-slate-400">Plot & cost</div>
        <div className="grid grid-cols-2 gap-1"><label className="text-xs">Plot W<input className="inp" type="number" value={plan.plot.w} onChange={e => setPlan({ ...plan, plot: { ...plan.plot, w: +e.target.value } })} /></label><label className="text-xs">Plot D<input className="inp" type="number" value={plan.plot.d} onChange={e => setPlan({ ...plan, plot: { ...plan.plot, d: +e.target.value } })} /></label></div>
        <div className="font-mono text-xs leading-5">Plot footprint {plotA} sq ft<br />{floor.name} covered {cover} sq ft ({plotA ? Math.round(cover / plotA * 100) : 0}%)<br />Total covered {total} sq ft</div>
        <div className="flex gap-1">{Object.keys(RATE).map(t => <button key={t} className={'btn flex-1 ' + (plan.tier === t ? 'on' : '')} onClick={() => setPlan({ ...plan, tier: t })}>{t}</button>)}</div>
        <div className="text-lg text-cyan-300 font-semibold">{fmt(total * RATE[plan.tier])}</div>
        <div className="text-xs text-slate-500">Estimate at PKR {RATE[plan.tier].toLocaleString()}/sq ft covered. Adjust RATE in data.js.</div>
      </aside>
    </div></div>
}

function Mesh3D({ e, y0, wire, cut }) {
  const t = T[e.type], col = wire ? '#38bdf8' : e.wall || '#d9d4c7'
  if (t.room) { const H = e.h || 10, th = .5, walls = [[0, -e.d / 2, e.w, th], [0, e.d / 2, e.w, th], [-e.w / 2, 0, th, e.d], [e.w / 2, 0, th, e.d]]
    return <group position={[e.x + e.w / 2, y0, e.y + e.d / 2]}>
      <mesh position={[0, .05, 0]} receiveShadow><boxGeometry args={[e.w, .1, e.d]} /><meshStandardMaterial color={wire ? t.c : FLOORS[e.floor]} wireframe={wire} /></mesh>
      {walls.map((w, i) => !(cut && i === 1) && <mesh key={i} position={[w[0], H / 2, w[1]]} castShadow receiveShadow><boxGeometry args={[w[2], H, w[3]]} /><meshStandardMaterial color={col} wireframe={wire} /></mesh>)}</group> }
  const h = e.h || t.h, base = [e.x + e.w / 2, y0 + (t.y0 || 0), e.y + e.d / 2]
  if (e.type === 'stairs') return <group position={[base[0], y0, base[2]]}>{Array.from({ length: 12 }, (_, i) => <mesh key={i} castShadow position={[0, (i + .5) * h / 24 + 0, e.d / 2 - (i + .5) * e.d / 12]}><boxGeometry args={[e.w, (i + 1) * h / 12, e.d / 12]} /><meshStandardMaterial color={wire ? '#38bdf8' : t.c} wireframe={wire} /></mesh>)}</group>
  return <mesh castShadow position={[base[0], base[1] + h / 2, base[2]]}><boxGeometry args={[e.w, h, e.d]} /><meshStandardMaterial color={wire ? '#38bdf8' : t.c} wireframe={wire} transparent={e.type === 'window'} opacity={e.type === 'window' ? .5 : 1} /></mesh>
}
