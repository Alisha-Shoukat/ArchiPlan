import mongoose from 'mongoose';
const n = { type: Number, required: true };
const element = new mongoose.Schema({ id: String, type: String, label: String, notes: String, color: String,
  floor: n, x: n, y: n, w: { ...n, min: 1 }, d: { ...n, min: 1 }, h: { ...n, min: 0.5 } }, { _id: false });
export default mongoose.model('Plan', new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  plot: { w: n, d: n }, floors: { type: Number, default: 1 }, tier: { type: String, default: 'Standard' },
  elements: [element],
}, { timestamps: true }));
