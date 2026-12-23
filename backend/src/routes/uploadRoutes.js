import { Router } from "express";
import { protect, restrictTo } from "../middleware/authMiddleware.js";
import {
  uploadAvatar,
  uploadReviewPhoto,
  uploadVenueImage,
} from "../middleware/uploadMiddleware.js";
import { handleFileUpload } from "../controllers/uploadController.js";

const router = Router();

router.use(protect);

router.post(
  "/avatar",
  uploadAvatar.single("file"),
  handleFileUpload("avatars"),
);
router.post(
  "/review",
  uploadReviewPhoto.single("file"),
  handleFileUpload("reviews"),
);
router.post(
  "/venue",
  restrictTo("owner", "admin"),
  uploadVenueImage.single("file"),
  handleFileUpload("venues"),
);

export default router;
