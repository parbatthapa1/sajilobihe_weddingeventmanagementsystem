import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { AppError } from "../utils/AppError.js";

const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads");
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function createUploader(subfolder) {
  const destDir = path.join(UPLOAD_ROOT, subfolder);
  fs.mkdirSync(destDir, { recursive: true });

  const storage = multer.diskStorage({
    destination(req, file, cb) {
      cb(null, destDir);
    },
    filename(req, file, cb) {
      const ext = path.extname(file.originalname || "").toLowerCase() || ".png";
      const safeBase = path
        .basename(file.originalname || "file", ext)
        .replace(/[^a-zA-Z0-9_-]/g, "")
        .slice(0, 32);
      cb(null, `${safeBase || "upload"}-${Date.now()}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter(req, file, cb) {
      if (!ALLOWED_MIME.has(file.mimetype)) {
        return cb(
          new AppError(
            "Only JPEG, PNG, WEBP, and GIF image files are allowed",
            400,
          ),
        );
      }
      cb(null, true);
    },
  });
}

export const uploadAvatar = createUploader("avatars");
export const uploadVenueImage = createUploader("venues");
export const uploadReviewPhoto = createUploader("reviews");

export function toUploadUrl(subfolder, filename) {
  return `/uploads/${subfolder}/${filename}`;
}
