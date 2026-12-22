import jwt from 'jsonwebtoken';
export default function auth(req, res, next) {
  try {
    req.userId = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET).id;
    next();
  } catch { res.status(401).json({ message: 'Please sign in again' }); }
}
