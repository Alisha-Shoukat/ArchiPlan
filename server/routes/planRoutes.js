import { Router } from 'express';
import auth from '../middleware/authMiddleware.js';
import * as c from '../controllers/planController.js';
const r = Router().use(auth);
r.route('/').get(c.list).post(c.create);
r.route('/:id').get(c.get).put(c.update).delete(c.remove);
export default r;
