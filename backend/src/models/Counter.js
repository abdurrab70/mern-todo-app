import mongoose from 'mongoose';
export default mongoose.model('Counter', new mongoose.Schema({ _id: String, sequence: { type: Number, default: 0 } }, { versionKey: false }));
