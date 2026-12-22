export default function Inspector({ el, onChange }) {
  if (!el) return <p className="text-sm text-slate-400">Select an item on the 2D plan to edit it.</p>;
  const field = (key, label, type = 'number', min) => (
    <label className="block text-xs">{label}
      <input type={type} min={min} value={el[key]} onChange={(e) => {
        const v = type === 'number' ? Number(e.target.value) : e.target.value;
        if (type !== 'number' || v >= (min ?? -999)) onChange({ ...el, [key]: v });
      }} /></label>);
  return (<div className="space-y-2">
    {field('label', 'Label', 'text')}
    <div className="grid grid-cols-2 gap-2">{field('x', 'X (ft)')}{field('y', 'Y (ft)')}{field('w', 'Width', 'number', 1)}{field('d', 'Depth', 'number', 1)}{field('h', 'Height', 'number', 1)}{field('color', 'Colour', 'color')}</div>
    {field('notes', 'Notes', 'text')}
  </div>);
}
