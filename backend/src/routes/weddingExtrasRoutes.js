import { Router } from "express";
import {
  bookDress,
  bookExtraService,
  createDress,
  createExtraService,
  createWeddingPlan,
  decideDressBooking,
  decideServiceBooking,
  deleteDress,
  deleteExtraService,
  getDresses,
  getExtraServices,
  getPackages,
  getSaaitCalendar,
  listDressBookings,
  listPartnerApplications,
  listServiceBookings,
  listWeddingPlans,
  removeWeddingPlan,
  reviewPartnerApplication,
  submitPartnerApplication,
  updateDress,
  updateExtraService,
} from "../controllers/weddingExtrasController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/saait", getSaaitCalendar);
router.get("/packages", getPackages);

router.get("/dresses", getDresses);
router.post("/dresses", protect, restrictTo("owner", "admin"), createDress);
router.put("/dresses/:id", protect, restrictTo("owner", "admin"), updateDress);
router.delete("/dresses/:id", protect, restrictTo("owner", "admin"), deleteDress);
router.get("/dresses/bookings", protect, listDressBookings);
router.patch(
  "/dresses/bookings/:bookingId/status",
  protect,
  restrictTo("owner", "admin"),
  decideDressBooking,
);
router.post("/dresses/:id/book", protect, bookDress);

router.get("/services", getExtraServices);
router.post("/services", protect, restrictTo("owner", "admin"), createExtraService);
router.put("/services/:id", protect, restrictTo("owner", "admin"), updateExtraService);
router.delete("/services/:id", protect, restrictTo("owner", "admin"), deleteExtraService);
router.get("/services/bookings", protect, listServiceBookings);
router.patch(
  "/services/bookings/:bookingId/status",
  protect,
  restrictTo("owner", "admin"),
  decideServiceBooking,
);
router.post("/services/:id/book", protect, bookExtraService);

router.get("/plans", protect, listWeddingPlans);
router.post("/plans", protect, createWeddingPlan);
router.delete("/plans/:id", protect, removeWeddingPlan);

router.post("/join", submitPartnerApplication);
router.get(
  "/join/applications",
  protect,
  restrictTo("owner", "admin"),
  listPartnerApplications,
);
router.patch(
  "/join/applications/:id",
  protect,
  restrictTo("owner", "admin"),
  reviewPartnerApplication,
);

export default router;
