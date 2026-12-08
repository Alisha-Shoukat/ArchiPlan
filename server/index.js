import 'dotenv/config'
import 'express-async-errors'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
const { Schema, model } = mongoose

const User = model('User', new Schema({
  name: String, email: { type: String, unique: true, lowercase: true }, password: String }, { timestamps: true }))

const Element = new Schema({ id: String, type: String, label: String, x: Number, y: Number, w: Number, d: Number,
  h: Number, rot: Number, floor: String, wall: String, notes: String }, { _id: false })
const Plan = model('Plan', new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  name: String, plot: { w: Number, d: Number }, tier: { type: String, default: 'Standard' },
  floors: [{ name: String, elements: [Element] }] }, { timestamps: true }))

const sign = u => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
const auth = (req, res, next) => {
  try { req.uid = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET).id; next() }
  catch { res.status(401).json({ error: 'Please sign in again' }) }
}
const app = express()
app.use(cors(), express.json({ limit: '5mb' }))

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body
  if (!email || !password || password.length < 6) return res.status(400).json({ error: 'Email and a 6+ character password are required' })
  if (await User.findOne({ email })) return res.status(409).json({ error: 'Email already registered' })
  const u = await User.create({ name, email, password: await bcrypt.hash(password, 10) })
  res.json({ token: sign(u), user: { id: u._id, name: u.name, email: u.email } })
})
app.post('/api/auth/login', async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() })
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) return res.status(401).json({ error: 'Wrong email or password' })
  res.json({ token: sign(u), user: { id: u._id, name: u.name, email: u.email } })
})
app.get('/api/auth/me', auth, async (req, res) => res.json(await User.findById(req.uid).select('-password')))

const plans = express.Router().use(auth)
plans.get('/', async (req, res) => res.json(await Plan.find({ owner: req.uid }).sort('-updatedAt')))
plans.post('/', async (req, res) => res.json(await Plan.create({ ...req.body, owner: req.uid })))
plans.get('/:id', async (req, res) => {
  const p = await Plan.findOne({ _id: req.params.id, owner: req.uid }); p ? res.json(p) : res.status(404).json({ error: 'Not found' }) })
plans.put('/:id', async (req, res) => {
  const { name, plot, tier, floors } = req.body
  const p = await Plan.findOneAndUpdate({ _id: req.params.id, owner: req.uid }, { name, plot, tier, floors }, { new: true })
  p ? res.json(p) : res.status(404).json({ error: 'Not found' }) })
plans.post('/:id/duplicate', async (req, res) => {
  const p = await Plan.findOne({ _id: req.params.id, owner: req.uid }).lean()
  if (!p) return res.status(404).json({ error: 'Not found' })
  delete p._id; delete p.createdAt; delete p.updatedAt
  res.json(await Plan.create({ ...p, name: p.name + ' (copy)' })) })
plans.delete('/:id', async (req, res) => { await Plan.deleteOne({ _id: req.params.id, owner: req.uid }); res.json({ ok: true }) })
app.use('/api/plans', plans)

app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: err.message }) })
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('ArchiPlan API ready')))
  .catch(e => { console.error('MongoDB connection failed:', e.message); process.exit(1) })