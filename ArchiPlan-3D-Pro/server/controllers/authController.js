import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
const send = (res, user) => res.json({ token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' }) });
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };

export async function register(req, res) {
  const { email, password } = req.body;
  if (!/^\S+@\S+\.\S+$/.test(email) || String(password).length < 8) fail(400, 'Enter a valid email and a password of 8+ characters');
  if (await User.exists({ email: String(email).toLowerCase() })) fail(409, 'That email is already registered');
  send(res, await User.create({ email, password: await bcrypt.hash(password, 10) }));
}
export async function login(req, res) {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password))) fail(401, 'Wrong email or password');
  send(res, user);
}
