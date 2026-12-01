import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";
import Session from "../models/Session.js";
import { asyncHandler, HttpError } from "../utils/errors.js";
import { hashToken, newRecoveryCode, normalizePhone, hashRecoveryPhone, maskRecoveryPhone } from "../utils/security.js";
import {
  createSession,
  todoSessionCookie,
  publicUser,
} from "../services/session.js";
const cryptoSafeEqual = (a, b) => {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
};

export const register = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  const recoveryCode = newRecoveryCode();
  const user = await User.create({
    username,
    passwordHash,
    recoveryHash: hashToken(recoveryCode),
  });
  await createSession(user, res, false, req);
  res.status(201).json({ user: publicUser(user), recoveryCode });
});
export const checkUsernameAvailability = asyncHandler(async (req, res) => {
  const exists = await User.exists({ username: req.query.username });
  res.json({
    available: !exists,
    message: exists ? "Invalid Username." : "Username is available.",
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
      "Invalid credentials. Please try again.",
    );
  try {
    await createSession(user, res, req.body.remember === true, req);
    res.json({ user: publicUser(user) });
  } catch (error) {
    if (error.status !== 409 || error.message !== 'DEVICE_LIMIT') throw error;
    const deviceToken = jwt.sign({ sub: String(user._id), purpose: 'device-limit-override', version: user.sessionVersion ?? 0, remember: req.body.remember === true, deviceId: req.body.deviceId }, env.secret, { expiresIn: '5m', algorithm: 'HS256' });
    res.status(409).json({ code: 'DEVICE_LIMIT', message: 'This account is already signed in on 3 devices. Sign out other devices to continue here.', deviceToken });
  }
});

export const forceLoginAfterDeviceLimit = asyncHandler(async (req, res) => {
  let payload;
  try { payload = jwt.verify(req.body.deviceToken, env.secret, { algorithms: ['HS256'] }); }
  catch { throw new HttpError(400, 'This device confirmation expired. Please sign in again.'); }
  if (payload.purpose !== 'device-limit-override' || !payload.sub) throw new HttpError(400, 'Invalid device confirmation.');
  const user = await User.findOneAndUpdate(
    { _id: payload.sub, sessionVersion: payload.version, isSuspended: { $ne: true } },
    { $inc: { sessionVersion: 1 } },
    { new: true },
  );
  if (!user) throw new HttpError(401, 'Please sign in again.');
  await Session.deleteMany({ userId: user._id });
  req.body.deviceId = payload.deviceId;
  await createSession(user, res, payload.remember === true, req, { skipLimit: true });
  res.json({ user: publicUser(user), message: 'Other devices were signed out. You are now signed in here.' });
});

export const listSessions = asyncHandler(async (req, res) => {
  const sessions = await Session.find({ userId: req.user._id, expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 }).lean();
  res.json({ items: sessions.map(s => ({ id: String(s._id), deviceName: s.deviceName || 'Unknown device', current: String(s._id) === String(req.sessionId), createdAt: s.createdAt, lastActiveAt: s.updatedAt })) });
});

export const logoutOtherSessions = asyncHandler(async (req, res) => {
  const result = await Session.deleteMany({ userId: req.user._id, _id: { $ne: req.sessionId } });
  res.json({ message: 'All other devices have been signed out.', signedOut: result.deletedCount });
});

export const deleteOwnAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user || !(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) throw new HttpError(400, 'Current password is incorrect.');
  await Promise.all([
    Session.deleteMany({ userId: user._id }),
    (await import('../models/Todo.js')).default.deleteMany({ userId: user._id }),
    (await import('../models/Report.js')).default.deleteMany({ userId: user._id }),
  ]);
  await User.deleteOne({ _id: user._id });
  todoSessionCookie(res);
  res.status(204).end();
});
export const logout = asyncHandler(async (req, res) => {
  await Session.deleteOne({ _id: req.sessionId, userId: req.user._id });
  todoSessionCookie(res);
  res.status(204).end();
});
export const me = (req, res) => res.json({ user: publicUser(req.user) });
// Username lookup returns only a masked recovery number. Phone matching is a
// convenience check, not proof of ownership (there is no OTP verification).
export const forgot = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.body.username }).select('+recoveryPhoneHash');
  if (!user || !user.recoveryPhoneHash || !user.recoveryPhoneMasked)
    throw new HttpError(400, 'Recovery phone number is not set for this account.');
  res.json({ maskedPhone: user.recoveryPhoneMasked, message: 'Enter the full recovery phone number.' });
});

export const getRecoveryPhone = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ maskedPhone: user?.recoveryPhoneMasked || null });
});

export const setRecoveryPhone = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user || !(await bcrypt.compare(req.body.currentPassword, user.passwordHash)))
    throw new HttpError(400, 'Current password is incorrect.');
  const digits = normalizePhone(req.body.phoneNumber);
  const updated = await User.findOneAndUpdate(
    { _id: user._id, passwordHash: user.passwordHash },
    { $set: { recoveryPhoneHash: hashRecoveryPhone(digits), recoveryPhoneMasked: maskRecoveryPhone(digits) } },
    { new: true },
  );
  if (!updated) throw new HttpError(409, 'Account changed. Please try again.');
  res.json({ message: 'Recovery phone number saved successfully.', maskedPhone: updated.recoveryPhoneMasked });
});

export const verifyRecoveryPhone = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.body.username }).select('+recoveryPhoneHash');
  const suppliedHash = hashRecoveryPhone(req.body.phoneNumber);
  const valid = Boolean(user?.recoveryPhoneHash) &&
    cryptoSafeEqual(user.recoveryPhoneHash, suppliedHash);
  if (!valid) throw new HttpError(400, 'The phone number does not match. Please check and try again.');
  const resetToken = jwt.sign(
    { sub: String(user._id), purpose: 'phone-password-reset', version: user.sessionVersion ?? 0 },
    env.secret, { expiresIn: '10m', algorithm: 'HS256' },
  );
  res.json({ resetToken, message: 'Phone number matched. Set your new password.' });
});

export const resetPasswordWithPhone = asyncHandler(async (req, res) => {
  let payload;
  try {
    payload = jwt.verify(req.body.resetToken, env.secret, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(400, 'Recovery session expired. Please start again.');
  }
  if (payload.purpose !== 'phone-password-reset' || !payload.sub)
    throw new HttpError(400, 'Invalid recovery session. Please start again.');
  const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  const user = await User.findOneAndUpdate(
    { _id: payload.sub, sessionVersion: payload.version },
    { $set: { passwordHash }, $inc: { sessionVersion: 1 } },
    { new: true },
  );
  if (!user) throw new HttpError(400, 'Recovery session expired or already used. Please start again.');
  await Session.deleteMany({ userId: user._id });
  todoSessionCookie(res);
  res.json({ message: 'Password reset successfully. Sign in with your username and new password.' });
});


export const resetPassword = asyncHandler(async (req, res) => {
  const passwordHash = await bcrypt.hash(req.body.newPassword, 12);

  // Consume the recovery code atomically so it cannot be replayed.
  const user = await User.findOneAndUpdate(
    {
      ...(req.body.username ? { username: req.body.username } : {}),
      recoveryHash: hashToken(req.body.recoveryCode),
    },
    {
      $set: { passwordHash },
      $unset: { recoveryHash: 1 },
      $inc: { sessionVersion: 1 },
    },
    { new: true },
  );

  if (!user) throw new HttpError(400, "Invalid username or recovery code.");

  // Revoke all existing sessions after password reset.
  await Session.deleteMany({ userId: user._id });

  // Clear the current authentication cookie.
  todoSessionCookie(res);

  res.json({
    message: "Password reset. Sign in with your new password.",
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
  await createSession(updated, res, false, req);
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
