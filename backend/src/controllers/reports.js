import mongoose from 'mongoose';
import Report from '../models/Report.js';
import { asyncHandler, HttpError } from '../utils/errors.js';

export const create = asyncHandler(async (req, res) => {
  const report = await Report.create({ userId: req.user._id, category: req.body.category, subject: req.body.subject, message: req.body.message });
  res.status(201).json({ report, message: 'Your report has been submitted.' });
});
export const mine = asyncHandler(async (req, res) => {
  const items = await Report.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50).select('category subject message status adminReply repliedAt createdAt updatedAt').lean();
  res.json({ items });
});
