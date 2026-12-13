import jwt from "jsonwebtoken";

export const COOKIE_NAME = "token";

const baseOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export const cookieOptions = {
  ...baseOptions,
  maxAge: 24 * 60 * 60 * 1000,
};

export const clearCookieOptions = baseOptions;

export function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    },
  );
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
