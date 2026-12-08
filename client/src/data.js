export const T = {
  master: { n: 'Master Bedroom', room: 1, w: 14, d: 16, c: '#5b7fd6' }, bed: { n: 'Bedroom', room: 1, w: 12, d: 12, c: '#6d9ccf' },
  kitchen: { n: 'Kitchen', room: 1, w: 10, d: 12, c: '#d6a35b' }, lounge: { n: 'TV Lounge', room: 1, w: 14, d: 16, c: '#7fb08a' },
  drawing: { n: 'Drawing Room', room: 1, w: 14, d: 14, c: '#a78bd6' }, bath: { n: 'Bathroom', room: 1, w: 6, d: 8, c: '#5bc4c4' },
  dining: { n: 'Dining Area', room: 1, w: 12, d: 12, c: '#d68b8b' }, garage: { n: 'Car Porch/Garage', room: 1, w: 12, d: 20, c: '#8a94a6' },
  terrace: { n: 'Terrace/Lawn', room: 1, w: 20, d: 12, c: '#5fa84f' }, office: { n: 'Home Office', room: 1, w: 10, d: 10, c: '#c9b458' },
  door: { n: 'Door', w: 3, d: 1, h: 7, c: '#8b5a2b' }, window: { n: 'Window', w: 4, d: 1, h: 4, c: '#7dd3fc', y0: 3 },
  stairs: { n: 'Staircase', w: 4, d: 10, h: 10, c: '#9ca3af' }, kingbed: { n: 'King Bed', w: 6.5, d: 7, h: 2, c: '#e5e7eb' },
  sofa: { n: 'L-Sofa Set', w: 9, d: 6, h: 2.5, c: '#b45309' }, table: { n: 'Dining Table', w: 6, d: 3.5, h: 2.5, c: '#92400e' },
  island: { n: 'Kitchen Island', w: 6, d: 3, h: 3, c: '#475569' }, car: { n: 'Sedan Slot', w: 6, d: 15, h: 4.5, c: '#dc2626' } }
export const FLOORS = { hardwood: '#a9744f', marble: '#e7e5e4', tile: '#94a3b8', grass: '#4d7c3a' }
export const RATE = { Standard: 3500, Premium: 5000, Luxury: 7500 } // PKR / sq ft, edit to taste
let k = 0
const mk = (type, x, y, o = {}) => ({ id: 'e' + Date.now() + (k++), type, x, y, w: T[type].w, d: T[type].d, h: T[type].room ? 10 : T[type].h,
  rot: 0, label: T[type].n, floor: type === 'terrace' ? 'grass' : type === 'master' || type === 'bed' ? 'hardwood' : 'tile', wall: '', notes: '', ...o })
export { mk }
export const TEMPLATES = {
  '5 Marla Modern Double-Unit': { plot: { w: 25, d: 45 }, tier: 'Standard', floors: [
    { name: 'Ground Floor', elements: [mk('garage', 0, 0, { w: 12, d: 15 }), mk('lounge', 0, 15, { w: 14, d: 15 }), mk('kitchen', 14, 15, { w: 11, d: 10 }), mk('bed', 0, 30, { w: 12, d: 15 }), mk('bath', 12, 30, { w: 6, d: 8 }), mk('stairs', 18, 0, { w: 4, d: 10 }), mk('door', 5, 14.5)] },
    { name: 'First Floor', elements: [mk('master', 0, 0, { w: 14, d: 15 }), mk('bed', 0, 30, { w: 12, d: 15 }), mk('bath', 14, 0, { w: 6, d: 8 }), mk('lounge', 0, 15, { w: 14, d: 15 })] }] },
  '10 Marla Luxury Residence': { plot: { w: 35, d: 65 }, tier: 'Luxury', floors: [
    { name: 'Ground Floor', elements: [mk('garage', 0, 0, { w: 16, d: 20 }), mk('drawing', 0, 20, { w: 16, d: 16 }), mk('dining', 16, 20, { w: 14, d: 14 }), mk('kitchen', 16, 34, { w: 14, d: 12 }), mk('lounge', 0, 36, { w: 16, d: 18 }), mk('office', 16, 46, { w: 12, d: 12 }), mk('terrace', 0, 54, { w: 35, d: 11 }), mk('island', 18, 36), mk('table', 18, 24)] },
    { name: 'First Floor', elements: [mk('master', 0, 0, { w: 16, d: 18 }), mk('bed', 16, 0, { w: 14, d: 14 }), mk('bed', 0, 18, { w: 14, d: 14 }), mk('bath', 16, 14, { w: 7, d: 9 }), mk('kingbed', 4, 4)] }] },
  'Open Studio Apartment': { plot: { w: 24, d: 30 }, tier: 'Premium', floors: [
    { name: 'Ground Floor', elements: [mk('lounge', 0, 0, { w: 24, d: 18 }), mk('kitchen', 0, 18, { w: 14, d: 12 }), mk('bath', 14, 18, { w: 8, d: 8 }), mk('kingbed', 14, 4), mk('sofa', 3, 8), mk('door', 10, 29.5), mk('window', 12, -.5)] }] } }
