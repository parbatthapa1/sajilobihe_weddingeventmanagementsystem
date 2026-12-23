import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { uploadAvatar } from "../middleware/uploadMiddleware.js";
import {
  getMyProfile,
  removeMyProfilePicture,
  updateMyProfile,
} from "../controllers/profileController.js";

const router = Router();

router.use(protect);

router.get("/", getMyProfile);
router.put("/", uploadAvatar.single("profilePicture"), updateMyProfile);
router.delete("/picture", removeMyProfilePicture);

export default router;
