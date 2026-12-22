export const SCALE = 12; // SVG pixels per foot
// PKR per covered sq ft. Placeholder figures: replace with local contractor quotes.
export const RATES = { Standard: 4500, Premium: 6500, Luxury: 9500 };
const item = (type, w, d, h, color) => ({ type, label: type, w, d, h, color });
export const ROOMS = [item('Master Bedroom',14,16,10,'#8b5e3c'), item('Bedroom',12,12,10,'#a9744f'), item('Kitchen',10,12,10,'#cbd5e1'), item('TV Lounge',16,14,10,'#d6d3d1'), item('Drawing Room',14,14,10,'#e7e5e4'), item('Bathroom',6,8,10,'#7dd3fc'), item('Dining Area',10,12,10,'#c4a484'), item('Car Porch',12,18,10,'#64748b'), item('Lawn',20,10,1,'#4d7c0f'), item('Home Office',10,10,10,'#92704f')];
export const FURNITURE = [item('King Bed',6,7,2,'#be123c'), item('L-Sofa',8,6,3,'#4338ca'), item('Dining Table',6,4,2.5,'#78350f'), item('Kitchen Island',6,3,3,'#f8fafc'), item('Sedan',6,15,5,'#dc2626')];
export const isRoom = (e) => ROOMS.some((r) => r.type === e.type);
