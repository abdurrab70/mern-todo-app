import mongoose from 'mongoose';
import Todo from '../models/Todo.js';
import Counter from '../models/Counter.js';
import { asyncHandler, HttpError } from '../utils/errors.js';
import { escapeRegex, serialFromNumber } from '../utils/security.js';
import { priorities, statuses } from '../validators/todo.js';
const owned = req => { if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400,'Invalid todo identifier.'); return { _id: req.params.id, userId: req.user._id }; };
const fail404 = todo => { if (!todo) throw new HttpError(404,'Todo not found.'); return todo; };
export const list = asyncHandler(async (req,res) => {
 const { search = '', priority = '', status = '', sort = 'newest' } = req.query;
 if (![search,priority,status,sort].every(x => typeof x === 'string') || search.length > 200 || (priority && !priorities.includes(priority)) || (status && !statuses.includes(status)) || !['newest','oldest'].includes(sort)) throw new HttpError(400,'Invalid filter.');
 const page = Math.max(1, Number.parseInt(req.query.page,10) || 1), limit = Math.min(50,Math.max(1,Number.parseInt(req.query.limit,10) || 10));
 if (page > 100000) throw new HttpError(400,'Page out of range.');
 const filter = { userId: req.user._id, isDeleted: { $ne: true } };
 if (priority) filter.priority = priority; if (status) filter.status = status;
 if (search.trim()) { const text = escapeRegex(search.trim()); filter.$or = [{ title: { $regex: text, $options: 'i' } }, { description: { $regex: text, $options: 'i' } }, { serialId: { $regex: text, $options: 'i' } }]; }
 const direction = sort === 'oldest' ? 1 : -1;
 const [items,total] = await Promise.all([Todo.find(filter).sort({ createdAt: direction,_id: direction }).skip((page-1)*limit).limit(limit).lean(),Todo.countDocuments(filter)]);
 res.json({ items,total,page,limit,pages: Math.max(1,Math.ceil(total/limit)) });
});
export const create = asyncHandler(async (req,res) => {
 const counter = await Counter.findOneAndUpdate({ _id: 'todo' }, { $inc: { sequence: 1 } }, { new: true,upsert: true,setDefaultsOnInsert: true });
 const todo = await Todo.create({ userId: req.user._id,serialId: serialFromNumber(counter.sequence),title: req.body.title,description: req.body.description || '',priority: req.body.priority || 'Medium',status: req.body.status || 'Pending' });
 res.status(201).json({ todo });
});
export const get = asyncHandler(async (req,res) => res.json({ todo: fail404(await Todo.findOne({ ...owned(req), isDeleted: { $ne: true } })) }));
export const update = asyncHandler(async (req,res) => {
 const changes = Object.fromEntries(['title','description','priority','status'].filter(k => req.body[k] !== undefined).map(k => [k,req.body[k]]));
 if (!Object.keys(changes).length) throw new HttpError(400,'No valid changes provided.');
 const todo = fail404(await Todo.findOneAndUpdate({ ...owned(req), isDeleted: { $ne: true } },{ $set: changes },{ new: true,runValidators: true })); res.json({ todo });
});
export const remove = asyncHandler(async (req,res) => { fail404(await Todo.findOneAndUpdate({ ...owned(req), isDeleted: { $ne: true } }, { $set: { isDeleted: true, deletedAt: new Date() } })); res.status(204).end(); });
export const stats = asyncHandler(async (req,res) => {
 const rows = await Todo.aggregate([{ $match: { userId: req.user._id, isDeleted: { $ne: true } } },{ $group: { _id: { status: '$status', priority: '$priority' }, count: { $sum: 1 } } }]);
 const result = { total: 0, status: { Pending: 0,'In Progress': 0,Done: 0 }, priority: { Low: 0,Medium: 0,High: 0,Urgent: 0 } };
 for (const row of rows) { result.total += row.count; result.status[row._id.status] += row.count; result.priority[row._id.priority] += row.count; }
 res.json(result);
});
