import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Session from "../models/Session.js";
import { asyncHandler, HttpError } from "../utils/errors.js";
import { hashToken, newRecoveryCode } from "../utils/security.js";
import {
  createSession,
  todoSessionCookie,
  publicUser,
} from "../services/session.js";
export const register = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  const recoveryCode = newRecoveryCode();
  const user = await User.create({
    username,
    passwordHash,
    recoveryHash: hashToken(recoveryCode),
  });
  await createSession(user, res);
  res.status(201).json({ user: publicUser(user), recoveryCode });
});
export const checkUsernameAvailability = asyncHandler(async (req, res) => {
  const exists = await User.exists({ username: req.query.username });
  res.json({
    available: !exists,
    message: exists ? "Username already taken." : "Username is available.",
  });
});
export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.body.username }).select(
    "+passwordHash",
  );
  const hash =
    user?.passwordHash ||
    "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYzg33qHBP/kXWSWrB8wJ80MJ6E5Wx8K";
  const valid = await bcrypt.compare(req.body.password, hash);
  if (!user || !valid)
    throw new HttpError(
      401,
      "Invalid credentials. Please check your username or password.",
    );
  await createSession(user, res, req.body.remember === true);
  res.json({ user: publicUser(user) });
});
export const logout = asyncHandler(async (req, res) => {
  await Session.deleteOne({ _id: req.sessionId, userId: req.user._id });
  clearSessionCookie(res);
  res.status(204).end();
});
export const me = (req, res) => res.json({ user: publicUser(req.user) });
// This existence check is specified by the product. It reveals which usernames exist.
export const forgot = asyncHandler(async (req, res) => {
  const exists = await User.exists({ username: req.body.username });
  if (!exists)
    throw new HttpError(
      404,
      "No account found with this username. Please check and try again.",
    );
  res.json({ message: "Enter your recovery code and new password." });
});
export const resetPassword = asyncHandler(async (req, res) => {
  const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  // One atomic match-and-update makes a code single-use even with concurrent reset requests.
  const user = await User.findOneAndUpdate(
    {
      username: req.body.username,
      recoveryHash: hashToken(req.body.recoveryCode),
    },
    {
      $set: { passwordHash },
      $unset: { recoveryHash: 1 },
      $inc: { sessionVersion: 1 },
    },
    { new: true },
  );
  if (!user)
    throw new HttpError(
      400,
      "Invalid username or recovery code, or the code has already been used.",
    );
  await Session.deleteMany({ userId: user._id });
  todoSessionCookie(res);
  res.json({
    message:
      "Password reset. Sign in with your new password, then generate a new recovery code in account settings.",
  });
});
export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+passwordHash");
  if (
    !user ||
    !(await bcrypt.compare(req.body.currentPassword, user.passwordHash))
  )
    throw new HttpError(400, "Current password is incorrect.");
  const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  // Include the old hash to avoid overwriting a concurrent password change.
  const updated = await User.findOneAndUpdate(
    { _id: user._id, passwordHash: user.passwordHash },
    { $set: { passwordHash }, $inc: { sessionVersion: 1 } },
    { new: true },
  );
  if (!updated)
    throw new HttpError(
      409,
      "Password changed elsewhere. Please sign in again.",
    );
  await Session.deleteMany({ userId: user._id });
  await createSession(updated, res);
  res.json({ message: "Password updated. Other sessions were signed out." });
});
export const generateRecovery = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+passwordHash");
  if (
    !user ||
    !(await bcrypt.compare(req.body.currentPassword, user.passwordHash))
  )
    throw new HttpError(400, "Current password is incorrect.");
  const code = newRecoveryCode();
  const updated = await User.findOneAndUpdate(
    { _id: user._id, passwordHash: user.passwordHash },
    { $set: { recoveryHash: hashToken(code) } },
    { new: true },
  );
  if (!updated)
    throw new HttpError(
      409,
      "Password changed elsewhere. Please sign in again.",
    );
  res.json({ recoveryCode: code });
});
