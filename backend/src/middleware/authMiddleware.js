import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { findById } from "../models/userModel.js";

export async function protect(req, res, next) {
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null;
  const token = req.cookies?.[COOKIE_NAME] || bearer;

  if (!token) {
    throw new AppError("Not logged in", 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await findById(decoded.id);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  req.userId = user.id;
  req.userRole = user.role;
  req.user = user;
  next();
}

export async function optionalAuth(req, res, next) {
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null;
  const token = req.cookies?.[COOKIE_NAME] || bearer;

  if (!token) {
    return next();
  }

  try {
    const decoded = verifyToken(token);
    const user = await findById(decoded.id);
    if (user) {
      req.userId = user.id;
      req.userRole = user.role;
      req.user = user;
    }
  } catch {
    // Invalid or expired session cookies are equivalent to being logged out.
  }

  return next();
}

export function restrictTo(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      throw new AppError("You do not have permission for this action", 403);
    }
    next();
  };
}
