import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { toUploadUrl } from "../middleware/uploadMiddleware.js";
import { createUser, findByEmail, findById } from "../models/userModel.js";

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const phone = typeof req.body.phone === "string" ? req.body.phone.trim() : "";
  const role = req.body.role === "owner" ? "owner" : "client";

  const uploadedPicture = req.file
    ? toUploadUrl("avatars", req.file.filename)
    : typeof req.body.profilePicture === "string"
      ? req.body.profilePicture.trim()
      : "";

  // Profile picture is mandatory for regular users (client / owner)
  if (!uploadedPicture) {
    throw new AppError(
      "Profile picture upload is mandatory for user registration",
      400,
    );
  }

  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser({
    name,
    email,
    phone,
    passwordHash,
    role,
    profilePicture: uploadedPicture,
    termsAccepted: true,
  });

  res.status(201).json({
    message: "Registered successfully. Please log in to continue.",
    user,
  });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, cookieOptions);

  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profile_picture: user.profile_picture || "",
      terms_accepted: user.terms_accepted,
      terms_accepted_at: user.terms_accepted_at,
    },
  });
}

export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  res.json({ user });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}
