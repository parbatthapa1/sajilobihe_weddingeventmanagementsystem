import { Router } from "express";
import {
  changeUserRole,
  createAdminUser,
  deleteAdminUser,
  listUsers,
  updateAdminUser,
} from "../controllers/adminController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";
import { uploadAvatar } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(protect, restrictTo("admin"));

router.get("/users", listUsers);
router.post("/users", uploadAvatar.single("profilePicture"), createAdminUser);
router.put("/users/:id", uploadAvatar.single("profilePicture"), updateAdminUser);
router.patch("/users/:id/role", changeUserRole);
router.delete("/users/:id", deleteAdminUser);

export default router;
