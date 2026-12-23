import { Router } from "express";
import {
  cancelBooking,
  changeBookingStatus,
  createVenueBooking,
  deleteVenueBooking,
  listBookings,
  updateVenueBooking,
} from "../controllers/bookingController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", listBookings);
router.post("/", createVenueBooking);
router.put("/:id", updateVenueBooking);
router.delete("/:id", deleteVenueBooking);
router.patch("/:id/status", restrictTo("owner", "admin"), changeBookingStatus);
router.patch("/:id/cancel", cancelBooking);

export default router;
