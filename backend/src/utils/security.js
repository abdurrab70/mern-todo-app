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
