import crypto from "node:crypto";
// A full 256 bits of randomness, encoded without padding. Only the SHA-256 hash is persisted.
export const newRecoveryCode = () =>
  `rc_${crypto.randomBytes(32).toString("base64url")}`;
export const validRecoveryCode = (value) =>
  typeof value === "string" && /^rc_[A-Za-z0-9_-]{43}$/.test(value);
export const hashToken = (value) =>
  crypto.createHash("sha256").update(value, "utf8").digest("hex");
export const serialFromNumber = (n) => `TODO-${String(n).padStart(4, "0")}`;
export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// bcrypt has a 72-byte limit; never silently truncate passwords.
export const passwordIsStrong = (s) =>
  typeof s === "string" &&
  Array.from(s).length >= 6 &&
  Buffer.byteLength(s, "utf8") <= 72;

// Recovery phone numbers are stored as keyed hashes, never as plain text.
export const normalizePhone = (value) => {
  if (typeof value !== "string") return "";
  const digits = value.replace(/[^0-9]/g, "");
  // Treat Bangladesh local mobile format (01XXXXXXXXX) and +880 format as equal.
  if (/^01[0-9]{9}$/.test(digits)) return `880${digits.slice(1)}`;
  return digits;
};
export const hashRecoveryPhone = (value) => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET is required to hash recovery phone numbers.");
  return crypto.createHmac("sha256", secret).update(normalizePhone(value), "utf8").digest("hex");
};
export const maskRecoveryPhone = (value) => {
  const digits = normalizePhone(value);
  if (digits.length < 7) return "••••";
  return `+${digits.slice(0, 3)} ${digits.slice(3, 5)}••••${digits.slice(-2)}`;
};
