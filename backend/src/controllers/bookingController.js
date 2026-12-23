import { AppError } from "../utils/AppError.js";
import { validateBooking } from "../utils/validator.js";
import { findAllVenues, findVenueById } from "../models/venueModel.js";
import {
  createBooking,
  deleteBookingById,
  findActiveSlot,
  findBookingById,
  findBookingsByUser,
  findBookingsForOwner,
  updateBookingById,
  updateBookingStatus,
} from "../models/bookingModel.js";

const DECOR_PACKAGE_NPR = 65000;
const VAT_RATE = 0.13;
const ADVANCE_RATE = 0.2;

function calculateTariff(venue, guestCount, includeCatering, includeDecor) {
  const baseAmountNpr = Number(venue.base_price_npr);
  const cateringAmountNpr = includeCatering
    ? guestCount * Number(venue.price_per_plate_npr)
    : 0;
  const decorAmountNpr = includeDecor ? DECOR_PACKAGE_NPR : 0;
  const subtotal = baseAmountNpr + cateringAmountNpr + decorAmountNpr;
  const vatAmountNpr = Math.round(subtotal * VAT_RATE);
  const totalAmountNpr = subtotal + vatAmountNpr;
  const advanceAmountNpr = Math.round(totalAmountNpr * ADVANCE_RATE);

  return {
    baseAmountNpr,
    cateringAmountNpr,
    decorAmountNpr,
    vatAmountNpr,
    totalAmountNpr,
    advanceAmountNpr,
  };
}

export async function listBookings(req, res) {
  if (req.userRole === "owner" || req.userRole === "admin") {
    const bookings = await findBookingsForOwner(
      req.userId,
      req.userRole === "admin",
    );
    const venues = await findAllVenues(
      req.userRole === "admin" ? {} : { ownerId: req.userId },
    );
    const approvedBookings = bookings.filter((b) => b.status === "approved");
    const totalConfirmedRevenue = approvedBookings.reduce(
      (sum, b) => sum + Number(b.total_amount_npr || 0),
      0,
    );
    const activeConfirmedCount = approvedBookings.length;
    const pendingCount = bookings.filter((b) => b.status === "pending").length;
    const activeAdvances = bookings.filter(
      (b) => b.status === "approved" || b.status === "pending",
    );
    const totalAdvanceEscrow = activeAdvances.reduce(
      (sum, b) => sum + Number(b.advance_amount_npr || 0),
      0,
    );
    const averageAdvance =
      activeAdvances.length > 0
        ? Math.round(totalAdvanceEscrow / activeAdvances.length)
        : 0;

    return res.json({
      bookings,
      venues,
      metrics: {
        totalConfirmedRevenue,
        activeConfirmedCount,
        pendingCount,
        totalAdvanceEscrow,
        averageAdvance,
      },
    });
  }

  const bookings = await findBookingsByUser(req.userId);
  const venues = await findAllVenues();
  const activeBookings = bookings.filter(
    (b) => b.status === "approved" || b.status === "pending",
  );
  const totalCommitted = activeBookings.reduce(
    (sum, b) => sum + Number(b.total_amount_npr || 0),
    0,
  );
  const escrowLocked = activeBookings.reduce(
    (sum, b) => sum + Number(b.advance_amount_npr || 0),
    0,
  );

  return res.json({
    bookings,
    venues,
    metrics: {
      totalCommitted,
      activeConfirmedCount: bookings.filter((b) => b.status === "approved")
        .length,
      pendingCount: bookings.filter((b) => b.status === "pending").length,
      escrowLocked,
    },
  });
}

export async function createVenueBooking(req, res) {
  const error = validateBooking(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const venueId = Number(req.body.venueId);
  const venue = await findVenueById(venueId);
  if (!venue) {
    throw new AppError("Venue not found", 404);
  }

  const guestCount = Number(req.body.guestCount);
  if (guestCount > venue.capacity_max) {
    throw new AppError(
      `Guest count exceeds maximum capacity (${venue.capacity_max}) for this venue`,
      400,
    );
  }

  const existingSlot = await findActiveSlot(
    venueId,
    req.body.eventDate,
    req.body.shift,
  );
  if (existingSlot) {
    throw new AppError(
      "This venue slot is already reserved or under hold for that date and shift",
      409,
    );
  }

  const includeCatering = req.body.includeCatering !== false;
  const includeDecor = req.body.includeDecor !== false;
  const tariff = calculateTariff(
    venue,
    guestCount,
    includeCatering,
    includeDecor,
  );

  const booking = await createBooking({
    venueId,
    userId: req.userId,
    eventType: req.body.eventType.trim(),
    eventDate: req.body.eventDate,
    shift: req.body.shift,
    guestCount,
    includeCatering,
    includeDecor,
    ...tariff,
    notes: typeof req.body.notes === "string" ? req.body.notes.trim() : "",
  });

  res.status(201).json({
    message: "Slot locked with 20% advance escrow request",
    booking,
  });
}

export async function updateVenueBooking(req, res) {
  const id = Number(req.params.id);
  const existing = await findBookingById(id);
  if (!existing) {
    throw new AppError("Booking not found", 404);
  }

  const isOwnerOfBooking = existing.user_id === req.userId;
  const isAdmin = req.userRole === "admin";
  if (!isOwnerOfBooking && !isAdmin) {
    throw new AppError("Forbidden: you can only edit your own bookings", 403);
  }

  if (!isAdmin && existing.status !== "pending") {
    throw new AppError("Only pending bookings can be edited by users", 400);
  }

  const mergedPayload = {
    venueId: existing.venue_id,
    eventType: req.body.eventType ?? existing.event_type,
    eventDate: req.body.eventDate ?? existing.event_date.toISOString().split("T")[0],
    shift: req.body.shift ?? existing.shift,
    guestCount: req.body.guestCount ?? existing.guest_count,
  };

  const error = validateBooking(mergedPayload);
  if (error) {
    throw new AppError(error, 400);
  }

  const venue = await findVenueById(existing.venue_id);
  if (!venue) {
    throw new AppError("Venue not found", 404);
  }

  const guestCount = Number(mergedPayload.guestCount);
  if (guestCount > venue.capacity_max) {
    throw new AppError(
      `Guest count exceeds maximum capacity (${venue.capacity_max}) for this venue`,
      400,
    );
  }

  const conflicting = await findActiveSlot(
    existing.venue_id,
    mergedPayload.eventDate,
    mergedPayload.shift,
    id,
  );
  if (conflicting) {
    throw new AppError(
      "This venue slot is already reserved or under hold for that date and shift",
      409,
    );
  }

  const includeCatering =
    req.body.includeCatering !== undefined
      ? Boolean(req.body.includeCatering)
      : existing.include_catering;
  const includeDecor =
    req.body.includeDecor !== undefined
      ? Boolean(req.body.includeDecor)
      : existing.include_decor;

  const tariff = calculateTariff(
    venue,
    guestCount,
    includeCatering,
    includeDecor,
  );

  const updated = await updateBookingById(id, {
    eventType: String(mergedPayload.eventType).trim(),
    eventDate: mergedPayload.eventDate,
    shift: mergedPayload.shift,
    guestCount,
    includeCatering,
    includeDecor,
    ...tariff,
    notes:
      typeof req.body.notes === "string"
        ? req.body.notes.trim()
        : existing.notes || "",
  });

  res.json({ message: "Booking updated successfully", booking: updated });
}

export async function deleteVenueBooking(req, res) {
  const id = Number(req.params.id);
  const existing = await findBookingById(id);
  if (!existing) {
    throw new AppError("Booking not found", 404);
  }

  const isOwnerOfBooking = existing.user_id === req.userId;
  const isAdmin = req.userRole === "admin";
  if (!isOwnerOfBooking && !isAdmin) {
    throw new AppError("Forbidden: you can only delete your own bookings", 403);
  }

  if (!isAdmin && existing.status === "approved") {
    throw new AppError(
      "Approved bookings cannot be deleted directly by clients; cancel or contact admin",
      400,
    );
  }

  const deleted = await deleteBookingById(id);
  res.json({ message: "Booking deleted successfully", booking: deleted });
}

export async function changeBookingStatus(req, res) {
  const id = Number(req.params.id);
  const { status } = req.body ?? {};
  if (!["approved", "rejected"].includes(status)) {
    throw new AppError("Status must be approved or rejected", 400);
  }

  const booking = await findBookingById(id);
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  if (req.userRole !== "admin" && booking.owner_id !== req.userId) {
    throw new AppError(
      "You can only manage reservations for your own venues",
      403,
    );
  }

  const updated = await updateBookingStatus(id, status);
  res.json({ message: `Booking ${status}`, booking: updated });
}

export async function cancelBooking(req, res) {
  const id = Number(req.params.id);
  const booking = await findBookingById(id);
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  if (booking.user_id !== req.userId && req.userRole !== "admin") {
    throw new AppError("You can only cancel your own booking", 403);
  }

  if (booking.status === "cancelled" || booking.status === "rejected") {
    throw new AppError("Booking is already closed", 400);
  }

  const updated = await updateBookingStatus(id, "cancelled");
  res.json({ message: "Booking cancelled", booking: updated });
}
