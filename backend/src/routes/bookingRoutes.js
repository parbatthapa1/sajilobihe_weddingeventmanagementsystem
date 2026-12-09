import { Router } from "express";
import {
  listBookings,
  createVenueBooking,
  changeBookingStatus,
  cancelBooking,
} from "../controllers/bookingController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", listBookings);
router.post("/", createVenueBooking);
router.patch("/:id/status", restrictTo("owner", "admin"), changeBookingStatus);
router.patch("/:id/cancel", cancelBooking);

export default router;
