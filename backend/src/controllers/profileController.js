import { AppError } from "../utils/AppError.js";
import { findById, updateUserProfile } from "../models/userModel.js";
import { toUploadUrl } from "../middleware/uploadMiddleware.js";

const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

export async function getMyProfile(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  res.json({ user });
}

export async function updateMyProfile(req, res) {
  const existing = await findById(req.userId);
  if (!existing) {
    throw new AppError("User not found", 404);
  }

  const name =
    typeof req.body?.name === "string" ? req.body.name.trim() : existing.name;
  const phone =
    typeof req.body?.phone === "string"
      ? req.body.phone.trim()
      : existing.phone || "";

  if (name.length < 2 || name.length > 100) {
    throw new AppError("Name must be between 2 and 100 characters", 400);
  }
  if (phone && !PHONE_REGEX.test(phone)) {
    throw new AppError("Enter a valid phone number", 400);
  }

  let nextPicture = null;
  if (req.file) {
    nextPicture = toUploadUrl("avatars", req.file.filename);
  } else if (
    typeof req.body?.profilePicture === "string" &&
    req.body.profilePicture.trim()
  ) {
    nextPicture = req.body.profilePicture.trim();
  }

  const finalPicture = nextPicture ?? existing.profile_picture;
  if (req.userRole !== "admin" && !finalPicture) {
    throw new AppError(
      "Profile picture is mandatory for client and owner accounts",
      400,
    );
  }

  const user = await updateUserProfile(req.userId, {
    name,
    phone,
    profilePicture: nextPicture,
  });

  res.json({ message: "Profile updated successfully", user });
}

export async function removeMyProfilePicture(req, res) {
  if (req.userRole !== "admin") {
    throw new AppError(
      "Profile picture is mandatory for standard users and cannot be removed",
      400,
    );
  }

  const user = await updateUserProfile(req.userId, {
    name: req.user.name,
    phone: req.user.phone || "",
    profilePicture: "",
  });
  res.json({ message: "Profile picture removed", user });
}
