import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  deviceId: { type: String, required: true, maxlength: 100 },
  version: { type: Number, required: true, default: 0 },
  deviceName: { type: String, default: 'Unknown device', maxlength: 160 },
  expiresAt: { type: Date, required: true, expires: 0 }
}, { timestamps: true });
schema.index({ userId: 1, deviceId: 1 });
export default mongoose.model('Session', schema);
