import { AppError } from "../utils/AppError.js";
import {
  deleteVendorBookingById,
  deleteVendorById,
  findAllVendors,
  findVendorBookingById,
  findVendorBookings,
  findVendorById,
  hasVendorSlotConflict,
  insertVendor,
  insertVendorBooking,
  updateVendorBookingStatus,
  updateVendorById,
} from "../models/vendorModel.js";

function validateVendorPayload(body) {
  const { category, name, city, specialty, packagePriceNpr, deliverables } =
    body ?? {};

  if (!["photographer", "makeup"].includes(category)) {
    return "Category must be either 'photographer' or 'makeup'";
  }
  if (typeof name !== "string" || name.trim().length < 2) {
    return "Vendor name must be at least 2 characters";
  }
  if (typeof city !== "string" || city.trim().length < 2) {
    return "City is required";
  }
  if (typeof specialty !== "string" || specialty.trim().length < 2) {
    return "Specialty is required";
  }
  const price = Number(packagePriceNpr);
  if (!Number.isFinite(price) || price <= 0) {
    return "Package price must be a positive number";
  }
  if (typeof deliverables !== "string" || deliverables.trim().length < 3) {
    return "Package deliverables summary is required";
  }
  return null;
}

export async function getVendors(req, res) {
  const { category, city, search, sort } = req.query;
  const vendors = await findAllVendors({ category, city, search, sort });
  res.json({ count: vendors.length, vendors });
}

export async function getVendorById(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid vendor ID", 400);
  }
  const vendor = await findVendorById(id);
  if (!vendor) {
    throw new AppError("Photographer or artist not found", 404);
  }
  res.json({ vendor });
}

export async function createVendor(req, res) {
  const err = validateVendorPayload(req.body);
  if (err) {
    throw new AppError(err, 400);
  }

  const vendor = await insertVendor({
    category: req.body.category,
    name: req.body.name.trim(),
    city: req.body.city.trim(),
    specialty: req.body.specialty.trim(),
    experienceYears: Math.max(1, Number(req.body.experienceYears || 5)),
    packagePriceNpr: Number(req.body.packagePriceNpr),
    deliverables: req.body.deliverables.trim(),
    bio: (req.body.bio || "").trim(),
    contactPhone: (req.body.contactPhone || "").trim(),
    imageUrl: (req.body.imageUrl || "").trim(),
  });

  res.status(201).json({
    message: "Vendor listing created successfully",
    vendor,
  });
}

export async function updateVendor(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid vendor ID", 400);
  }

  const existing = await findVendorById(id);
  if (!existing) {
    throw new AppError("Photographer or artist not found", 404);
  }

  const payload = {
    category: req.body.category ?? existing.category,
    name: req.body.name ?? existing.name,
    city: req.body.city ?? existing.city,
    specialty: req.body.specialty ?? existing.specialty,
    experienceYears: req.body.experienceYears ?? existing.experience_years,
    packagePriceNpr: req.body.packagePriceNpr ?? existing.package_price_npr,
    deliverables: req.body.deliverables ?? existing.deliverables,
    bio: req.body.bio ?? existing.bio,
    contactPhone: req.body.contactPhone ?? existing.contact_phone,
    imageUrl: req.body.imageUrl ?? existing.image_url,
  };

  const err = validateVendorPayload(payload);
  if (err) {
    throw new AppError(err, 400);
  }

  const vendor = await updateVendorById(id, {
    ...payload,
    name: payload.name.trim(),
    city: payload.city.trim(),
    specialty: payload.specialty.trim(),
    experienceYears: Math.max(1, Number(payload.experienceYears || 5)),
    packagePriceNpr: Number(payload.packagePriceNpr),
    deliverables: payload.deliverables.trim(),
    bio: (payload.bio || "").trim(),
    contactPhone: (payload.contactPhone || "").trim(),
    imageUrl: (payload.imageUrl || "").trim(),
  });

  res.json({ message: "Vendor listing updated", vendor });
}

export async function deleteVendor(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid vendor ID", 400);
  }
  const deleted = await deleteVendorById(id);
  if (!deleted) {
    throw new AppError("Photographer or artist not found", 404);
  }
  res.json({ message: "Vendor listing deleted", deleted });
}

export async function listVendorBookings(req, res) {
  const isStaff = req.userRole === "owner" || req.userRole === "admin";
  const bookings = await findVendorBookings({
    userId: isStaff ? null : req.userId,
  });
  res.json({ bookings });
}

export async function bookVendor(req, res) {
  const vendorId = Number(req.params.id);
  if (!Number.isInteger(vendorId) || vendorId <= 0) {
    throw new AppError("Invalid vendor ID", 400);
  }

  const vendor = await findVendorById(vendorId);
  if (!vendor) {
    throw new AppError("Photographer or artist not found", 404);
  }

  const { eventDate, shift, venueName, notes } = req.body ?? {};
  if (!eventDate || Number.isNaN(Date.parse(eventDate))) {
    throw new AppError("A valid event date is required", 400);
  }
  if (!["day", "evening"].includes(shift)) {
    throw new AppError("Shift must be either 'day' or 'evening'", 400);
  }

  const conflict = await hasVendorSlotConflict({
    vendorId,
    eventDate,
    shift,
  });
  if (conflict) {
    throw new AppError(
      `${vendor.name} is already reserved for the ${shift} shift on ${eventDate}`,
      409,
    );
  }

  const booking = await insertVendorBooking({
    vendorId,
    userId: req.userId,
    eventDate,
    shift,
    venueName: (venueName || "").trim(),
    packagePriceNpr: vendor.package_price_npr,
    notes: (notes || "").trim(),
  });

  res.status(201).json({
    message: `Booking request sent for ${vendor.name}`,
    booking,
  });
}

export async function decideVendorBooking(req, res) {
  const bookingId = Number(req.params.bookingId);
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError("Invalid booking ID", 400);
  }

  const { status } = req.body ?? {};
  if (!["confirmed", "cancelled"].includes(status)) {
    throw new AppError("Status must be 'confirmed' or 'cancelled'", 400);
  }

  const existing = await findVendorBookingById(bookingId);
  if (!existing) {
    throw new AppError("Vendor booking not found", 404);
  }

  const booking = await updateVendorBookingStatus(bookingId, status);
  res.json({ message: `Vendor booking ${status}`, booking });
}

export async function removeVendorBooking(req, res) {
  const bookingId = Number(req.params.bookingId);
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError("Invalid booking ID", 400);
  }

  const existing = await findVendorBookingById(bookingId);
  if (!existing) {
    throw new AppError("Vendor booking not found", 404);
  }

  if (req.userRole !== "admin" && existing.user_id !== req.userId) {
    throw new AppError("You can only remove your own vendor booking", 403);
  }

  await deleteVendorBookingById(bookingId);
  res.json({ message: "Vendor booking deleted" });
}
