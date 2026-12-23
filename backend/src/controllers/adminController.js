import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { toUploadUrl } from "../middleware/uploadMiddleware.js";
import {
  createUser,
  deleteUserById,
  findAllUsers,
  findByEmail,
  findById,
  updateUserByAdmin,
  updateUserRole,
} from "../models/userModel.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

export async function listUsers(req, res) {
  const users = await findAllUsers();
  res.json({ users });
}

export async function createAdminUser(req, res) {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const phone =
    typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
  const password =
    typeof req.body?.password === "string" ? req.body.password : "";
  const role = ["client", "owner", "admin"].includes(req.body?.role)
    ? req.body.role
    : "client";

  if (name.length < 2 || name.length > 100) {
    throw new AppError("Name must be between 2 and 100 characters", 400);
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new AppError("Valid email is required", 400);
  }
  if (phone && !PHONE_REGEX.test(phone)) {
    throw new AppError("Enter a valid phone number", 400);
  }
  if (
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[0-9]/.test(password)
  ) {
    throw new AppError(
      "Password must be 8+ chars with uppercase, lowercase, and a number",
      400,
    );
  }

  const profilePicture = req.file
    ? toUploadUrl("avatars", req.file.filename)
    : typeof req.body?.profilePicture === "string"
      ? req.body.profilePicture.trim()
      : "";

  if (role !== "admin" && !profilePicture) {
    throw new AppError(
      "Profile picture is mandatory for client and owner accounts (optional for admin)",
      400,
    );
  }

  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({
    name,
    email,
    phone,
    passwordHash,
    role,
    profilePicture,
    termsAccepted: true,
  });

  res.status(201).json({ message: `User ${user.name} created`, user });
}

export async function updateAdminUser(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid user ID", 400);
  }

  const target = await findById(id);
  if (!target) {
    throw new AppError("User not found", 404);
  }

  const name =
    typeof req.body?.name === "string" ? req.body.name.trim() : target.name;
  const phone =
    typeof req.body?.phone === "string"
      ? req.body.phone.trim()
      : target.phone || "";
  const role = ["client", "owner", "admin"].includes(req.body?.role)
    ? req.body.role
    : target.role;

  if (name.length < 2 || name.length > 100) {
    throw new AppError("Name must be between 2 and 100 characters", 400);
  }
  if (phone && !PHONE_REGEX.test(phone)) {
    throw new AppError("Enter a valid phone number", 400);
  }
  if (id === req.userId && role !== "admin") {
    throw new AppError("You cannot downgrade your own admin role", 400);
  }

  const nextPicture = req.file
    ? toUploadUrl("avatars", req.file.filename)
    : typeof req.body?.profilePicture === "string" &&
        req.body.profilePicture.trim()
      ? req.body.profilePicture.trim()
      : null;

  const finalPicture = nextPicture ?? target.profile_picture;
  if (role !== "admin" && !finalPicture) {
    throw new AppError(
      "Profile picture is mandatory for client and owner accounts",
      400,
    );
  }

  const user = await updateUserByAdmin(id, {
    name,
    phone,
    role,
    profilePicture: nextPicture,
  });

  res.json({ message: `User ${user.name} updated`, user });
}

export async function changeUserRole(req, res) {
  const id = Number(req.params.id);
  const { role } = req.body ?? {};
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid user ID", 400);
  }
  if (!["client", "owner", "admin"].includes(role)) {
    throw new AppError("Role must be client, owner, or admin", 400);
  }
  if (id === req.userId && role !== "admin") {
    throw new AppError("You cannot downgrade your own admin role", 400);
  }

  const target = await findById(id);
  if (!target) {
    throw new AppError("User not found", 404);
  }

  const user = await updateUserRole(id, role);
  res.json({ message: `Updated ${user.name}'s role to ${role}`, user });
}

export async function deleteAdminUser(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid user ID", 400);
  }
  if (id === req.userId) {
    throw new AppError("You cannot delete your own active admin account", 400);
  }

  const target = await findById(id);
  if (!target) {
    throw new AppError("User not found", 404);
  }

  const deleted = await deleteUserById(id);
  res.json({ message: `User ${deleted.name} deleted`, user: deleted });
}
