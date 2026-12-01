import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import Session from "../models/Session.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/errors.js";

const duration = 7 * 24 * 60 * 60 * 1000;
const MAX_DEVICES = 3;
const options = { httpOnly: true, secure: env.production, sameSite: env.production ? "none" : "lax", path: "/" };

export const deviceLabel = (req) => {
  const ua = String(req.get('user-agent') || 'Unknown device').slice(0, 300);
  let browser = 'Browser';
  if (/Edg\//.test(ua)) browser = 'Edge';
  else if (/Chrome\//.test(ua)) browser = 'Chrome';
  else if (/Firefox\//.test(ua)) browser = 'Firefox';
  else if (/Safari\//.test(ua)) browser = 'Safari';
  let os = 'Unknown OS';
  if (/Windows/.test(ua)) os = 'Windows'; else if (/Mac OS|Macintosh/.test(ua)) os = 'macOS'; else if (/Android/.test(ua)) os = 'Android'; else if (/iPhone|iPad|iOS/.test(ua)) os = 'iOS'; else if (/Linux/.test(ua)) os = 'Linux';
  return `${browser} on ${os}`;
};

export async function createSession(user, res, remember = false, req, { skipLimit = false } = {}) {
  const now = new Date();
  await Session.deleteMany({ userId: user._id, expiresAt: { $lte: now } });
  const suppliedDeviceId = String(req?.body?.deviceId || '');
  const deviceId = /^[A-Za-z0-9_-]{20,100}$/.test(suppliedDeviceId) ? suppliedDeviceId : crypto.randomUUID();
  const deviceName = req ? deviceLabel(req) : 'Browser';
  let session = await Session.findOne({ userId: user._id, deviceId, expiresAt: { $gt: now } });
  if (session) {
    session.version = user.sessionVersion ?? 0;
    session.deviceName = deviceName;
    session.expiresAt = new Date(Date.now() + duration);
    await session.save();
  } else {
    const activeCount = await Session.countDocuments({ userId: user._id, expiresAt: { $gt: now } });
    if (!skipLimit && activeCount >= MAX_DEVICES) throw new HttpError(409, 'DEVICE_LIMIT');
    session = await Session.create({ userId: user._id, deviceId, version: user.sessionVersion ?? 0, expiresAt: new Date(Date.now() + duration), deviceName });
  }
  const token = jwt.sign({ sub: String(user._id), sid: String(session._id) }, env.secret, { expiresIn: "7d", algorithm: "HS256" });
  res.cookie("todo_session", token, remember ? { ...options, maxAge: duration } : options);
  return session;
}

export function todoSessionCookie(res) { res.clearCookie("todo_session", options); }
export const publicUser = (user) => ({ id: String(user._id), username: user.username });
