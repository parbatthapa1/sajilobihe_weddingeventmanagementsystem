import { Router } from "express";
import { changeUserRole, listUsers } from "../controllers/adminController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, restrictTo("admin"));

router.get("/users", listUsers);
router.patch("/users/:id/role", changeUserRole);

export default router;
