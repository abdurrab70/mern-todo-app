import jwt from "jsonwebtoken";
import Session from "../models/Session.js";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { HttpError, asyncHandler } from "../utils/errors.js";

export const requireAuth = asyncHandler(async (req, res, next) => {
  let payload;
  try {
    payload = jwt.verify(req.cookies?.todo_session, env.secret, { algorithms: ["HS256"] });
  } catch {
    throw new HttpError(401, "Please sign in to continue.");
  }

  const session = await Session.findOne({
    _id: payload.sid,
    userId: payload.sub,
    expiresAt: { $gt: new Date() },
  });

  if (!session) throw new HttpError(401, "Your session has expired. Please sign in.");

  const user = await User.findById(payload.sub);
  if (!user || (session.version ?? 0) !== (user.sessionVersion ?? 0)) {
    throw new HttpError(401, "Your session has expired. Please sign in.");
  }
  if (user.isSuspended) throw new HttpError(403, "This account has been suspended. Contact support.");

  req.user = user;
  req.sessionId = session._id;
  Session.updateOne({ _id: session._id }, { $set: { updatedAt: new Date() } }).catch(() => {});
  next();
});

export const requireAdmin = (req, _res, next) => {
  if (req.user?.role !== "admin") {
    return next(new HttpError(403, "Administrator access required."));
  }
  next();
};
