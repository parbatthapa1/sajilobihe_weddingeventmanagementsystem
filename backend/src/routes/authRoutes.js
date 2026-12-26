import { Router } from "express";
import {
  register,
  login,
  logout,
  me,
} from "../controllers/authController.js";
import { optionalAuth, protect } from "../middleware/authMiddleware.js";
import { uploadAvatar } from "../middleware/uploadMiddleware.js";

const router = Router();

router.post("/register", uploadAvatar.single("profilePicture"), register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", optionalAuth, me);
router.post("/me", optionalAuth, me);

export default router;
