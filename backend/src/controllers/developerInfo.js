import DeveloperInfo from "../models/DeveloperInfo.js";
import { asyncHandler, HttpError } from "../utils/errors.js";

const defaults = {
  name: "Md. Abdur Rab",
  designation: "MERN Stack Developer",
  imageUrl: "",
  portfolioUrl: "",
  githubUrl: "",
  contactEmail: "",
};

function validOptionalUrl(value, label) {
  if (!value) return;
  try {
    const parsed = new URL(value);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
  } catch {
    throw new HttpError(400, `${label} must be a valid HTTP or HTTPS URL.`);
  }
}

export const getPublic = asyncHandler(async (_req, res) => {
  const info = await DeveloperInfo.findOne({ key: "primary" }).select("-key -_id -createdAt -updatedAt").lean();
  res.set("Cache-Control", "no-store");
  res.json({ developer: { ...defaults, ...(info || {}) } });
});

export const getAdmin = asyncHandler(async (_req, res) => {
  const info = await DeveloperInfo.findOne({ key: "primary" }).lean();
  res.json({ developer: { ...defaults, ...(info || {}) } });
});

export const update = asyncHandler(async (req, res) => {
  const fields = ["name", "designation", "imageUrl", "portfolioUrl", "githubUrl", "contactEmail"];
  const update = {};
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      if (typeof req.body[field] !== "string") throw new HttpError(400, `${field} must be text.`);
      update[field] = req.body[field].trim();
    }
  }

  if (update.name !== undefined && (update.name.length < 2 || update.name.length > 80)) {
    throw new HttpError(400, "Developer name must be between 2 and 80 characters.");
  }
  if (update.designation !== undefined && (update.designation.length < 2 || update.designation.length > 100)) {
    throw new HttpError(400, "Designation must be between 2 and 100 characters.");
  }
  if (update.imageUrl) {
    const isStoredImage = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(update.imageUrl);
    if (!isStoredImage) {
      validOptionalUrl(update.imageUrl, "Profile image URL");
      if (new URL(update.imageUrl).protocol !== "https:") throw new HttpError(400, "Profile image URL must use HTTPS.");
    }
  }
  validOptionalUrl(update.portfolioUrl, "Portfolio URL");
  validOptionalUrl(update.githubUrl, "GitHub URL");
  if (update.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(update.contactEmail)) {
    throw new HttpError(400, "Enter a valid contact email address.");
  }
  if (update.contactEmail && update.contactEmail.length > 254) throw new HttpError(400, "Contact email is too long.");

  const info = await DeveloperInfo.findOneAndUpdate(
    { key: "primary" },
    { $set: update },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).select("-key -_id -createdAt -updatedAt").lean();

  res.json({ message: "Developer information updated.", developer: { ...defaults, ...info } });
});


export const uploadImage = asyncHandler(async (req, res) => {
  const image = req.body;
  const contentType = req.get("content-type") || "";
  if (!Buffer.isBuffer(image) || !image.length) throw new HttpError(400, "Choose an image to upload.");
  if (image.length > 650 * 1024) throw new HttpError(413, "Image must be 650 KB or smaller.");
  let mime = "";
  if (contentType === "image/jpeg" && image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff) mime = "image/jpeg";
  else if (contentType === "image/png" && image.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) mime = "image/png";
  else if (contentType === "image/webp" && image.toString("ascii",0,4) === "RIFF" && image.toString("ascii",8,12) === "WEBP") mime = "image/webp";
  else throw new HttpError(400, "The uploaded file is not a valid JPG, PNG, or WebP image.");
  const imageUrl = `data:${mime};base64,${image.toString("base64")}`;
  await DeveloperInfo.findOneAndUpdate({ key: "primary" }, { $set: { imageUrl } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  res.json({ message: "Profile image uploaded.", imageUrl });
});
