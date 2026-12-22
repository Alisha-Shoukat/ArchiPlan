import { useState } from 'react';
import { SCALE as S } from '../../constants';
import { overlaps } from '../../utils/plan';
export default function Canvas2D({ plan, floor, selected, onSelect, onChange, blueprint, svgRef }) {
  const [drag, setDrag] = useState(null); // preview only; history gets one entry on release
  const W = plan.plot.w * S, D = plan.plot.d * S;
  const move = (e) => {
    if (!drag) return;
    const dx = Math.round((e.clientX - drag.px) / S), dy = Math.round((e.clientY - drag.py) / S); // snap to 1 ft
    setDrag({ ...drag, el: { ...drag.start, x: drag.start.x + dx, y: drag.start.y + dy } });
  };
  const up = () => { if (drag && (drag.el.x !== drag.start.x || drag.el.y !== drag.start.y)) onChange(drag.el); setDrag(null); };
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" width={W} height={D} onPointerMove={move} onPointerUp={up} onPointerLeave={up} className="shrink-0 touch-none">
      <defs><pattern id="grid" width={S} height={S} patternUnits="userSpaceOnUse"><path d={`M${S} 0H0V${S}`} fill="none" stroke="#ffffff22" /></pattern></defs>
      <rect width={W} height={D} fill={blueprint ? '#0b3d91' : '#0f172a'} /><rect width={W} height={D} fill="url(#grid)" />
      {plan.elements.filter((e) => e.floor === floor).map((item) => {
        const e = drag?.el.id === item.id ? drag.el : item;
        return (
          <g key={e.id} onPointerDown={(ev) => { onSelect(e.id); setDrag({ start: item, el: item, px: ev.clientX, py: ev.clientY }); }} className="cursor-move">
            <rect x={e.x * S} y={e.y * S} width={e.w * S} height={e.d * S} fill={blueprint ? 'transparent' : e.color} fillOpacity=".65"
              stroke={overlaps(e, plan.elements) ? '#ef4444' : selected === e.id ? '#facc15' : '#fff'} strokeWidth={selected === e.id ? 3 : 1.5} />
            <text x={e.x * S + 4} y={e.y * S + 13} fontSize="10" fontFamily="sans-serif" fill="#fff">{e.label} {e.w}×{e.d}</text>
          </g>);
      })}
    </svg>);
}
