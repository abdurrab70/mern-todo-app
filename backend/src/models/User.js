import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, lowercase: true, trim: true, minlength: 3, maxlength: 32, unique: true },
  passwordHash: { type: String, required: true, select: false },
  recoveryHash: { type: String, select: false },
  sessionVersion: { type: Number, required: true, default: 0 }
}, { timestamps: true });
userSchema.index({ recoveryHash: 1 }, { unique: true, sparse: true });
export default mongoose.model('User', userSchema);
