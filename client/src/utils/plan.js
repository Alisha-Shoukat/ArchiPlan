import { RATES, ROOMS, FURNITURE, isRoom } from '../constants';
export const make = (type, floor, x, y) => ({ ...[...ROOMS, ...FURNITURE].find((i) => i.type === type), id: crypto.randomUUID(), floor, x, y, notes: '' });
/** True when two rooms on the same floor share area (touching walls are allowed). */
export const overlaps = (a, list) => isRoom(a) && list.some((b) => b.id !== a.id && isRoom(b) && a.floor === b.floor &&
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d);
/** Room areas are summed, so overlapping rooms count twice until resolved. */
export function stats({ elements, plot, floors, tier }) {
  const rooms = elements.filter(isRoom).filter((e) => e.type !== 'Lawn');
  const perFloor = Array.from({ length: floors }, (_, f) => rooms.filter((r) => r.floor === f).reduce((s, r) => s + r.w * r.d, 0));
  const total = perFloor.reduce((a, b) => a + b, 0);
  return { rooms: rooms.length, perFloor, total, plotArea: plot.w * plot.d, cost: total * RATES[tier] };
}
const layout = (name, w, d, items) => ({ name, plot: { w, d }, floors: 1, tier: 'Standard', elements: items.map(([t, x, y]) => make(t, 0, x, y)) });
export const TEMPLATES = [
  () => layout('5 Marla Modern', 25, 45, [['Car Porch',0,0],['Drawing Room',11,18],['Kitchen',0,18],['Bedroom',0,30],['Bathroom',12,32]]),
  () => layout('10 Marla Luxury', 35, 65, [['Car Porch',0,0],['Lawn',12,0],['Drawing Room',14,10],['TV Lounge',0,24],['Kitchen',16,24],['Master Bedroom',0,40],['Bathroom',14,40]]),
  () => layout('Open Studio', 24, 26, [['TV Lounge',0,0],['Kitchen',0,14],['Bathroom',16,0],['L-Sofa',2,2],['King Bed',17,10]]),
];
