import mongoose from 'mongoose';
const schema = new mongoose.Schema({ userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, version: { type: Number, required: true, default: 0 }, expiresAt: { type: Date, required: true, expires: 0 } }, { timestamps: true });
export default mongoose.model('Session', schema);
