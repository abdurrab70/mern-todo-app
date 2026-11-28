import jwt from "jsonwebtoken";
import Session from "../models/Session.js";
import { env } from "../config/env.js";

const duration = 7 * 24 * 60 * 60 * 1000;

const options = {
  httpOnly: true,
  secure: env.production,
  sameSite: env.production ? "none" : "lax",
  path: "/",
};

export async function createSession(user, res, remember = false) {
  const expiresAt = new Date(Date.now() + duration);

  const session = await Session.create({
    userId: user._id,
    version: user.sessionVersion ?? 0,
    expiresAt,
  });

  const token = jwt.sign(
    {
      sub: String(user._id),
      sid: String(session._id),
    },
    env.secret,
    {
      expiresIn: "7d",
      algorithm: "HS256",
    },
  );

  res.cookie(
    "clearlist_session",
    token,
    remember ? { ...options, maxAge: duration } : options,
  );
}

export function clearSessionCookie(res) {
  res.clearCookie("clearlist_session", options);
}

export const publicUser = (user) => ({
  id: String(user._id),
  username: user.username,
});
