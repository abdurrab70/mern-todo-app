import mongoose from "mongoose";
import User from "../models/User.js";
import Todo from "../models/Todo.js";
import Session from "../models/Session.js";
import Report from "../models/Report.js";
import { asyncHandler, HttpError } from "../utils/errors.js";
import { escapeRegex } from "../utils/security.js";

const pageParams = (query) => ({
  page: Math.max(1, Number.parseInt(query.page, 10) || 1),
  limit: Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 10)),
});

export const me = (req, res) => res.json({
  admin: { id: String(req.user._id), username: req.user.username, role: "admin" }
});

export const overview = asyncHandler(async (_req, res) => {
  const [users, todos, completed, pending, inProgress, suspended, recentUsers, recentTodos, daily] = await Promise.all([
    User.countDocuments(),
    Todo.countDocuments({ isDeleted: { $ne: true } }),
    Todo.countDocuments({ status: "Done", isDeleted: { $ne: true } }),
    Todo.countDocuments({ status: "Pending", isDeleted: { $ne: true } }),
    Todo.countDocuments({ status: "In Progress", isDeleted: { $ne: true } }),
    User.countDocuments({ isSuspended: true }),
    User.find().sort({ createdAt: -1 }).limit(6).select("username createdAt isSuspended").lean(),
    Todo.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).limit(6).populate("userId", "username").lean(),
    Todo.aggregate([
      { $match: { isDeleted: { $ne: true }, createdAt: { $gte: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ])
  ]);
  const userCount = await User.countDocuments({ role: "user" });
  res.json({
    stats: { users, normalUsers: userCount, todos, completed, pending, inProgress, suspended },
    recentUsers,
    recentTodos: recentTodos.map(t => ({ ...t, username: t.userId?.username || "Deleted user" })),
    daily
  });
});

export const users = asyncHandler(async (req, res) => {
  const { page, limit } = pageParams(req.query);
  const search = String(req.query.search || "").trim().slice(0, 80);
  const filter = search ? { username: { $regex: escapeRegex(search), $options: "i" } } : {};
  const [items, total] = await Promise.all([
    User.find(filter).select("username role isSuspended createdAt updatedAt").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter)
  ]);
  const ids = items.map(x => x._id);
  const counts = await Todo.aggregate([{ $match: { userId: { $in: ids }, isDeleted: { $ne: true } } }, { $group: { _id: "$userId", count: { $sum: 1 } } }]);
  const countMap = new Map(counts.map(x => [String(x._id), x.count]));
  res.json({ items: items.map(x => ({ ...x, todoCount: countMap.get(String(x._id)) || 0 })), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, "Invalid user identifier.");
  if (String(req.user._id) === req.params.id) throw new HttpError(400, "You cannot suspend your own account.");
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, "User not found.");
  if (user.role === "admin") throw new HttpError(403, "Admin accounts cannot be suspended here.");
  user.isSuspended = Boolean(req.body.isSuspended);
  if (user.isSuspended) {
    user.sessionVersion = (user.sessionVersion || 0) + 1;
    await Session.deleteMany({ userId: user._id });
  }
  await user.save();
  res.json({ message: user.isSuspended ? "User suspended." : "User reactivated.", user: { id: String(user._id), username: user.username, isSuspended: user.isSuspended } });
});

export const todos = asyncHandler(async (req, res) => {
  const { page, limit } = pageParams(req.query);
  const search = String(req.query.search || "").trim().slice(0, 100);
  const status = String(req.query.status || "");
  const priority = String(req.query.priority || "");
  const filter = { isDeleted: { $ne: true } };
  if (status && ["Pending", "In Progress", "Done"].includes(status)) filter.status = status;
  if (priority && ["Low", "Medium", "High", "Urgent"].includes(priority)) filter.priority = priority;
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    const matchingUsers = await User.find({ username: regex }).select("_id").lean();
    filter.$or = [{ title: regex }, { description: regex }, { serialId: regex }, { userId: { $in: matchingUsers.map(u => u._id) } }];
  }
  const [items, total] = await Promise.all([
    Todo.find(filter).populate("userId", "username").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Todo.countDocuments(filter)
  ]);
  res.json({ items: items.map(t => ({ ...t, username: t.userId?.username || "Deleted user" })), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const deleteTodo = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, "Invalid todo identifier.");
  const todo = await Todo.findByIdAndDelete(req.params.id);
  if (!todo) throw new HttpError(404, "Todo not found.");
  res.status(204).end();
});


export const userDetails = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, "Invalid user identifier.");
  const user = await User.findById(req.params.id).select("username role isSuspended createdAt updatedAt").lean();
  if (!user) throw new HttpError(404, "User not found.");
  const [todoCount, deletedTodoCount, reportCount, recentTodos, removedTodos, reports] = await Promise.all([
    Todo.countDocuments({ userId: user._id, isDeleted: { $ne: true } }),
    Todo.countDocuments({ userId: user._id, isDeleted: true }),
    Report.countDocuments({ userId: user._id }),
    Todo.find({ userId: user._id, isDeleted: { $ne: true } }).sort({ createdAt: -1 }).limit(30).lean(),
    Todo.find({ userId: user._id, isDeleted: true }).sort({ deletedAt: -1 }).limit(30).lean(),
    Report.find({ userId: user._id }).sort({ createdAt: -1 }).limit(10).select("category subject status createdAt").lean()
  ]);
  res.json({ user, stats: { todoCount, deletedTodoCount, reportCount }, todos: recentTodos, deletedTodos: removedTodos, reports });
});

export const deletedTodos = asyncHandler(async (req, res) => {
  const { page, limit } = pageParams(req.query);
  const search = String(req.query.search || "").trim().slice(0, 100);
  const filter = { isDeleted: true };
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    const matchingUsers = await User.find({ username: regex }).select("_id").lean();
    filter.$or = [{ title: regex }, { description: regex }, { serialId: regex }, { userId: { $in: matchingUsers.map(u => u._id) } }];
  }
  const [items, total] = await Promise.all([
    Todo.find(filter).populate("userId", "username").sort({ deletedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Todo.countDocuments(filter)
  ]);
  res.json({ items: items.map(t => ({ ...t, username: t.userId?.username || "Deleted user" })), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const reports = asyncHandler(async (req, res) => {
  const { page, limit } = pageParams(req.query);
  const status = String(req.query.status || "");
  const search = String(req.query.search || "").trim().slice(0, 100);
  const filter = {};
  if (["Pending", "In Progress", "Resolved", "Rejected"].includes(status)) filter.status = status;
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    const matchingUsers = await User.find({ username: regex }).select("_id").lean();
    filter.$or = [{ subject: regex }, { message: regex }, { userId: { $in: matchingUsers.map(u => u._id) } }];
  }
  const [items, total] = await Promise.all([
    Report.find(filter).populate("userId", "username").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Report.countDocuments(filter)
  ]);
  res.json({ items: items.map(r => ({ ...r, username: r.userId?.username || "Deleted user" })), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const updateReport = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, "Invalid report identifier.");
  const allowed = ["Pending", "In Progress", "Resolved", "Rejected"];
  if (!allowed.includes(req.body.status)) throw new HttpError(400, "Choose a valid report status.");
  const adminReply = typeof req.body.adminReply === "string" ? req.body.adminReply.trim().slice(0, 5000) : "";
  const report = await Report.findByIdAndUpdate(req.params.id, { $set: { status: req.body.status, adminReply, repliedAt: adminReply ? new Date() : null } }, { new: true, runValidators: true });
  if (!report) throw new HttpError(404, "Report not found.");
  res.json({ message: "Report updated.", report });
});

export const permanentlyDeleteUser = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, "Invalid user identifier.");
  if (String(req.user._id) === req.params.id) throw new HttpError(400, "You cannot delete your own admin account here.");
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, "User not found.");
  if (user.role === "admin") throw new HttpError(403, "Admin accounts cannot be deleted from this screen.");
  await Promise.all([Session.deleteMany({ userId: user._id }), Todo.deleteMany({ userId: user._id }), Report.deleteMany({ userId: user._id })]);
  await User.deleteOne({ _id: user._id });
  res.json({ message: "User and associated data permanently deleted." });
});
