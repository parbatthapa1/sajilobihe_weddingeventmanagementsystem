import { AppError } from "../utils/AppError.js";
import { findAllUsers, findById, updateUserRole } from "../models/userModel.js";

export async function listUsers(req, res) {
  const users = await findAllUsers();
  res.json({ users });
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
