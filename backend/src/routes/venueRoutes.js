import { Router } from "express";
import {
  createVenue,
  deleteVenue,
  getVenueById,
  getVenues,
  updateVenue,
} from "../controllers/venueController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getVenues);
router.get("/:id", getVenueById);
router.post("/", protect, restrictTo("owner", "admin"), createVenue);
router.put("/:id", protect, restrictTo("owner", "admin"), updateVenue);
router.delete("/:id", protect, restrictTo("owner", "admin"), deleteVenue);

export default router;
