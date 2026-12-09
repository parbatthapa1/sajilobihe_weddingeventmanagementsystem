import { Router } from "express";
import {
  getVenues,
  getVenueById,
  createVenue,
} from "../controllers/venueController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getVenues);
router.get("/:id", getVenueById);
router.post("/", protect, restrictTo("owner", "admin"), createVenue);

export default router;
