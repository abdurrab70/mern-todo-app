import mongoose from 'mongoose';
const schema = new mongoose.Schema({
 userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
 category: { type: String, enum: ['Bug Report','Account Issue','Todo Issue','Feature Request','Other'], required: true },
 subject: { type: String, required: true, trim: true, maxlength: 120 },
 message: { type: String, required: true, trim: true, maxlength: 5000 },
 status: { type: String, enum: ['Pending','In Progress','Resolved','Rejected'], default: 'Pending', index: true },
 adminReply: { type: String, default: '', maxlength: 5000 },
 repliedAt: { type: Date, default: null }
}, { timestamps: true });
schema.index({ createdAt: -1 });
export default mongoose.model('Report', schema);
