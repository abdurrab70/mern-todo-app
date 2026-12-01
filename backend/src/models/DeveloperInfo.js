import mongoose from "mongoose";

const developerInfoSchema = new mongoose.Schema({
  key: { type: String, default: "primary", unique: true, immutable: true },
  name: { type: String, default: "Md. Abdur Rab", trim: true, maxlength: 80 },
  designation: { type: String, default: "MERN Stack Developer", trim: true, maxlength: 100 },
  imageUrl: { type: String, default: "", trim: true, maxlength: 900000 },
  portfolioUrl: { type: String, default: "", trim: true, maxlength: 500 },
  githubUrl: { type: String, default: "", trim: true, maxlength: 500 },
  contactEmail: { type: String, default: "", trim: true, lowercase: true, maxlength: 254 },
}, { timestamps: true, versionKey: false });

export default mongoose.model("DeveloperInfo", developerInfoSchema);
