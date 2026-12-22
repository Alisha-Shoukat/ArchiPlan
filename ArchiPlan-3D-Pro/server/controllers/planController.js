import Plan from '../models/Plan.js';
// Every query is scoped to the owner so users cannot reach each other's plans.
const mine = (req) => ({ _id: req.params.id, owner: req.userId });
const clean = ({ name, plot, floors, tier, elements }) => ({ name, plot, floors, tier, elements });
const found = (res, doc) => doc ? res.json(doc) : res.status(404).json({ message: 'Plan not found' });

export const list = async (req, res) => res.json(await Plan.find({ owner: req.userId }).sort('-updatedAt'));
export const get = async (req, res) => found(res, await Plan.findOne(mine(req)));
export const create = async (req, res) => res.status(201).json(await Plan.create({ ...clean(req.body), owner: req.userId }));
export const update = async (req, res) => found(res, await Plan.findOneAndUpdate(mine(req), clean(req.body), { new: true, runValidators: true }));
export const remove = async (req, res) => found(res, await Plan.findOneAndDelete(mine(req)));
