import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { uploadReviewPhoto } from "../middleware/uploadMiddleware.js";
import {
  createReview,
  deleteReview,
  getReviews,
  updateReview,
} from "../controllers/reviewController.js";

const router = Router();

router.get("/", getReviews);
router.post("/", protect, uploadReviewPhoto.single("photo"), createReview);
router.put("/:id", protect, uploadReviewPhoto.single("photo"), updateReview);
router.delete("/:id", protect, deleteReview);

export default router;
