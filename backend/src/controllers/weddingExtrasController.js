import { AppError } from "../utils/AppError.js";
import { SAAIT_2083_DATES } from "../data/weddingExtrasData.js";
import { countVenues } from "../models/venueModel.js";
import {
  deleteDressById,
  deleteExtraServiceById,
  deleteWeddingPlanById,
  findAllDresses,
  findAllExtraServices,
  findAllPackages,
  findDressBookings,
  findPartnerApplications,
  findServiceBookings,
  findWeddingPlans,
  getBookedVenueCountByDate,
  insertDress,
  insertDressBooking,
  insertExtraService,
  insertPartnerApplication,
  insertServiceBooking,
  insertWeddingPlan,
  updateDressBookingStatus,
  updateDressById,
  updateExtraServiceById,
  updatePartnerApplicationStatus,
  updateServiceBookingStatus,
} from "../models/weddingExtrasModel.js";
import pool from "../config/db.js";

export async function getSaaitCalendar(req, res) {
  const { category, month } = req.query;
  const totalHalls = await countVenues();
  const adDates = SAAIT_2083_DATES.map((d) => d.adDate);
  const bookedByDate = await getBookedVenueCountByDate(adDates);

  let items = SAAIT_2083_DATES.map((d) => {
    const booked = bookedByDate[d.adDate] || 0;
    return {
      ...d,
      bookedVenues: booked,
      availableHalls: Math.max(0, totalHalls - booked),
      totalHalls,
    };
  });

  if (category && category !== "All") {
    items = items.filter((d) => d.category === category);
  }
  if (month && month !== "All") {
    items = items.filter((d) => d.bsMonth === month);
  }

  res.json({ count: items.length, dates: items });
}

export async function getPackages(req, res) {
  const packages = await findAllPackages(req.query.category || "All");
  res.json({ count: packages.length, packages });
}

export async function getDresses(req, res) {
  const dresses = await findAllDresses(req.query);
  res.json({ count: dresses.length, dresses });
}

export async function createDress(req, res) {
  const { name, category, size, rentalDays, priceNpr, depositNpr, fabricNote, imageUrl } =
    req.body ?? {};
  if (!name || name.trim().length < 2) {
    throw new AppError("Dress name is required", 400);
  }
  const price = Number(priceNpr);
  if (!Number.isFinite(price) || price <= 0) {
    throw new AppError("Rental price must be a positive number", 400);
  }
  const dress = await insertDress({
    name: name.trim(),
    category: (category || "Bride").trim(),
    size: (size || "Free Size").trim(),
    rentalDays: Math.max(1, Number(rentalDays || 3)),
    priceNpr: price,
    depositNpr: Math.max(0, Number(depositNpr || 3000)),
    fabricNote: (fabricNote || "Standard 3-day rental, dry cleaning included.").trim(),
    imageUrl: (imageUrl || "").trim(),
  });
  res.status(201).json({ message: "Dress added", dress });
}

export async function updateDress(req, res) {
  const id = Number(req.params.id);
  const existing = (await pool.query("SELECT * FROM dress_rentals WHERE id = $1", [id])).rows[0];
  if (!existing) {
    throw new AppError("Dress item not found", 404);
  }
  const dress = await updateDressById(id, {
    name: (req.body.name ?? existing.name).trim(),
    category: (req.body.category ?? existing.category).trim(),
    size: (req.body.size ?? existing.size).trim(),
    rentalDays: Math.max(1, Number(req.body.rentalDays ?? existing.rental_days)),
    priceNpr: Number(req.body.priceNpr ?? existing.price_npr),
    depositNpr: Number(req.body.depositNpr ?? existing.deposit_npr),
    fabricNote: (req.body.fabricNote ?? existing.fabric_note).trim(),
    imageUrl: (req.body.imageUrl ?? existing.image_url ?? "").trim(),
  });
  res.json({ message: "Dress features updated", dress });
}

export async function deleteDress(req, res) {
  const id = Number(req.params.id);
  const deleted = await deleteDressById(id);
  if (!deleted) {
    throw new AppError("Dress item not found", 404);
  }
  res.json({ message: "Dress deleted", deleted });
}

export async function decideDressBooking(req, res) {
  const bookingId = Number(req.params.bookingId);
  const { status } = req.body ?? {};
  if (!["confirmed", "cancelled"].includes(status)) {
    throw new AppError("Status must be confirmed or cancelled", 400);
  }
  const updated = await updateDressBookingStatus(bookingId, status);
  if (!updated) {
    throw new AppError("Dress booking not found", 404);
  }
  res.json({ message: `Dress booking ${status}`, booking: updated });
}

export async function bookDress(req, res) {
  const dressId = Number(req.params.id);
  if (!Number.isInteger(dressId) || dressId <= 0) {
    throw new AppError("Invalid dress ID", 400);
  }

  const dRes = await pool.query("SELECT * FROM dress_rentals WHERE id = $1", [
    dressId,
  ]);
  const dress = dRes.rows[0];
  if (!dress) {
    throw new AppError("Dress item not found", 404);
  }

  const { eventDate, selectedSize, notes } = req.body ?? {};
  if (!eventDate || Number.isNaN(Date.parse(eventDate))) {
    throw new AppError("A valid event date is required", 400);
  }

  const booking = await insertDressBooking({
    dressId,
    userId: req.userId,
    eventDate,
    selectedSize: (selectedSize || dress.size).trim(),
    notes,
  });

  res.status(201).json({
    message: `Rental request submitted for ${dress.name}`,
    booking,
  });
}

export async function listDressBookings(req, res) {
  const isStaff = req.userRole === "owner" || req.userRole === "admin";
  const bookings = await findDressBookings(isStaff ? null : req.userId);
  res.json({ bookings });
}

export async function getExtraServices(req, res) {
  const services = await findAllExtraServices(req.query);
  res.json({ count: services.length, services });
}

export async function createExtraService(req, res) {
  const { category, name, city, priceNpr, unitLabel, summary, imageUrl } =
    req.body ?? {};
  if (!name || name.trim().length < 2) {
    throw new AppError("Service name is required", 400);
  }
  const price = Number(priceNpr);
  if (!Number.isFinite(price) || price <= 0) {
    throw new AppError("Service price must be a positive number", 400);
  }
  const service = await insertExtraService({
    category: (category || "Music & Entertainment").trim(),
    name: name.trim(),
    city: (city || "Kathmandu").trim(),
    priceNpr: price,
    unitLabel: (unitLabel || "per event").trim(),
    summary: (summary || "Verified wedding service package.").trim(),
    imageUrl: (imageUrl || "").trim(),
  });
  res.status(201).json({ message: "Service added", service });
}

export async function updateExtraService(req, res) {
  const id = Number(req.params.id);
  const existing = (await pool.query("SELECT * FROM wedding_services WHERE id = $1", [id])).rows[0];
  if (!existing) {
    throw new AppError("Wedding service not found", 404);
  }
  const service = await updateExtraServiceById(id, {
    category: (req.body.category ?? existing.category).trim(),
    name: (req.body.name ?? existing.name).trim(),
    city: (req.body.city ?? existing.city).trim(),
    priceNpr: Number(req.body.priceNpr ?? existing.price_npr),
    unitLabel: (req.body.unitLabel ?? existing.unit_label).trim(),
    summary: (req.body.summary ?? existing.summary).trim(),
    imageUrl: (req.body.imageUrl ?? existing.image_url ?? "").trim(),
  });
  res.json({ message: "Service features updated", service });
}

export async function deleteExtraService(req, res) {
  const id = Number(req.params.id);
  const deleted = await deleteExtraServiceById(id);
  if (!deleted) {
    throw new AppError("Wedding service not found", 404);
  }
  res.json({ message: "Service deleted", deleted });
}

export async function decideServiceBooking(req, res) {
  const bookingId = Number(req.params.bookingId);
  const { status } = req.body ?? {};
  if (!["confirmed", "cancelled"].includes(status)) {
    throw new AppError("Status must be confirmed or cancelled", 400);
  }
  const updated = await updateServiceBookingStatus(bookingId, status);
  if (!updated) {
    throw new AppError("Service booking not found", 404);
  }
  res.json({ message: `Service booking ${status}`, booking: updated });
}

export async function bookExtraService(req, res) {
  const serviceId = Number(req.params.id);
  if (!Number.isInteger(serviceId) || serviceId <= 0) {
    throw new AppError("Invalid service ID", 400);
  }

  const sRes = await pool.query("SELECT * FROM wedding_services WHERE id = $1", [
    serviceId,
  ]);
  const service = sRes.rows[0];
  if (!service) {
    throw new AppError("Wedding service not found", 404);
  }

  const { eventDate, venueName, notes } = req.body ?? {};
  if (!eventDate || Number.isNaN(Date.parse(eventDate))) {
    throw new AppError("A valid event date is required", 400);
  }

  const booking = await insertServiceBooking({
    serviceId,
    userId: req.userId,
    eventDate,
    venueName,
    notes,
  });

  res.status(201).json({
    message: `Booking inquiry submitted for ${service.name}`,
    booking,
  });
}

export async function listServiceBookings(req, res) {
  const isStaff = req.userRole === "owner" || req.userRole === "admin";
  const bookings = await findServiceBookings(isStaff ? null : req.userId);
  res.json({ bookings });
}

export async function listWeddingPlans(req, res) {
  const isStaff = req.userRole === "owner" || req.userRole === "admin";
  const plans = await findWeddingPlans(isStaff ? null : req.userId);
  res.json({ plans });
}

export async function createWeddingPlan(req, res) {
  const {
    coupleTitle,
    city,
    eventDate,
    guestCount,
    functions,
    selectedServices,
    estimatedTotalNpr,
    advanceDepositNpr,
    notes,
  } = req.body ?? {};

  if (!coupleTitle || coupleTitle.trim().length < 2) {
    throw new AppError("Please enter a family or event title for this plan", 400);
  }
  if (!eventDate || Number.isNaN(Date.parse(eventDate))) {
    throw new AppError("A valid target wedding date is required", 400);
  }

  const plan = await insertWeddingPlan({
    userId: req.userId,
    coupleTitle: coupleTitle.trim(),
    city: (city || "Kathmandu").trim(),
    eventDate,
    guestCount: Math.max(20, Number(guestCount || 300)),
    functions: Array.isArray(functions) ? functions : [],
    selectedServices: Array.isArray(selectedServices) ? selectedServices : [],
    estimatedTotalNpr: Math.max(0, Number(estimatedTotalNpr || 0)),
    advanceDepositNpr: Math.max(0, Number(advanceDepositNpr || 0)),
    notes,
  });

  res.status(201).json({
    message: "Wedding budget plan saved to your dashboard",
    plan,
  });
}

export async function removeWeddingPlan(req, res) {
  const id = Number(req.params.id);
  const deleted = await deleteWeddingPlanById(
    id,
    req.userId,
    req.userRole === "admin",
  );
  if (!deleted) {
    throw new AppError("Wedding plan not found or access denied", 404);
  }
  res.json({ message: "Wedding plan removed" });
}

export async function submitPartnerApplication(req, res) {
  const {
    businessName,
    partnerType,
    city,
    contactPhone,
    contactEmail,
    basePriceNpr,
    details,
  } = req.body ?? {};

  if (!businessName || businessName.trim().length < 2) {
    throw new AppError("Business or studio name is required", 400);
  }
  if (!partnerType || !city || !contactPhone || !contactEmail || !details) {
    throw new AppError("All business contact and service details are required", 400);
  }

  const application = await insertPartnerApplication({
    businessName: businessName.trim(),
    partnerType: partnerType.trim(),
    city: city.trim(),
    contactPhone: contactPhone.trim(),
    contactEmail: contactEmail.trim(),
    basePriceNpr: Number(basePriceNpr || 0),
    details: details.trim(),
  });

  res.status(201).json({
    message:
      "Partner listing submitted! Our Sajilobihe review desk will verify and publish it.",
    application,
  });
}

export async function listPartnerApplications(req, res) {
  const applications = await findPartnerApplications();
  res.json({ applications });
}

export async function reviewPartnerApplication(req, res) {
  const id = Number(req.params.id);
  const { status } = req.body ?? {};
  if (!["pending", "reviewed", "approved"].includes(status)) {
    throw new AppError("Status must be pending, reviewed, or approved", 400);
  }
  const updated = await updatePartnerApplicationStatus(id, status);
  if (!updated) {
    throw new AppError("Application not found", 404);
  }
  res.json({ message: `Partner application marked ${status}`, application: updated });
}
