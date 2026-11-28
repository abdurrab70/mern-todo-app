import jwt from "jsonwebtoken";
import Session from "../models/Session.js";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { HttpError, asyncHandler } from "../utils/errors.js";
export const requireAuth = asyncHandler(async (req, res, next) => {
  console.log("Auth Debug:", {
    cookieReceived: Boolean(req.cookies?.clearlist_session),
    origin: req.headers.origin,
    cookieHeader: Boolean(req.headers.cookie),
  });

  let payload;

  try {
    payload = jwt.verify(req.cookies?.clearlist_session, env.secret, {
      algorithms: ["HS256"],
    });
  } catch {
    throw new HttpError(401, "Please sign in to continue.");
  }
  const session = await Session.findOne({
    _id: payload.sid,
    userId: payload.sub,
    expiresAt: { $gt: new Date() },
  });
  if (!session)
    throw new HttpError(401, "Your session has expired. Please sign in.");
  const user = await User.findById(payload.sub);
  if (!user || (session.version ?? 0) !== (user.sessionVersion ?? 0))
    throw new HttpError(401, "Your session has expired. Please sign in.");
  req.user = user;
  req.sessionId = session._id;
  next();
});
