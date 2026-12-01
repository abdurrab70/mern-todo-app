import mongoose from 'mongoose';
const schema = new mongoose.Schema({
 userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
 serialId: { type: String, required: true, unique: true },
 title: { type: String, required: true, trim: true, maxlength: 160 },
 description: { type: String, default: '', trim: true, maxlength: 2000 },
 priority: { type: String, enum: ['Low','Medium','High','Urgent'], default: 'Medium', required: true },
 status: { type: String, enum: ['Pending','In Progress','Done'], default: 'Pending', required: true },
 isDeleted: { type: Boolean, default: false, index: true },
 deletedAt: { type: Date, default: null }
}, { timestamps: true });
schema.index({ userId: 1, isDeleted: 1, createdAt: -1, _id: -1 });
schema.index({ userId: 1, status: 1, createdAt: -1 });
schema.index({ userId: 1, priority: 1, createdAt: -1 });
export default mongoose.model('Todo', schema);
