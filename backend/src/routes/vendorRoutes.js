import { Router } from "express";
import {
  bookVendor,
  createVendor,
  decideVendorBooking,
  deleteVendor,
  getVendorById,
  getVendors,
  listVendorBookings,
  removeVendorBooking,
  updateVendor,
} from "../controllers/vendorController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/bookings/list", protect, listVendorBookings);
router.patch(
  "/bookings/:bookingId/status",
  protect,
  restrictTo("owner", "admin"),
  decideVendorBooking,
);
router.delete("/bookings/:bookingId", protect, removeVendorBooking);

router.get("/", getVendors);
router.get("/:id", getVendorById);
router.post("/:id/book", protect, bookVendor);
router.post("/", protect, restrictTo("owner", "admin"), createVendor);
router.put("/:id", protect, restrictTo("owner", "admin"), updateVendor);
router.delete("/:id", protect, restrictTo("owner", "admin"), deleteVendor);

export default router;
