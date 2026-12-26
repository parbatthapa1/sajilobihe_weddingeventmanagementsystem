import { AppError } from "../utils/AppError.js";
import { validateVenue } from "../utils/validator.js";
import {
  deleteVenueById,
  findAllVenues,
  findVenueById,
  insertVenue,
  updateVenueById,
} from "../models/venueModel.js";
import { findBookedSlotsByVenue } from "../models/bookingModel.js";

function parseVenuePayload(body) {
  return {
    name: body.name.trim(),
    city: body.city.trim(),
    address: body.address.trim(),
    style: body.style.trim(),
    description: body.description.trim(),
    capacityMin: Number(body.capacityMin),
    capacityMax: Number(body.capacityMax),
    basePriceNpr: Number(body.basePriceNpr),
    pricePerPlateNpr: Number(body.pricePerPlateNpr),
    parkingCapacity: body.parkingCapacity?.trim() || "150 Cars",
    cateringStyle: body.cateringStyle?.trim() || "Custom Wedding Buffet",
    amenities: Array.isArray(body.amenities) ? body.amenities : [],
    highlights: Array.isArray(body.highlights) ? body.highlights : [],
    imageUrl: body.imageUrl?.trim() || undefined,
  };
}

export async function getVenues(req, res) {
  const venues = await findAllVenues({
    city: req.query.city,
    style: req.query.style,
    minCapacity: req.query.minCapacity,
    amenity: req.query.amenity,
    search: req.query.search,
    sort: req.query.sort,
    ownerId: req.query.ownerId,
  });
  res.json({ venues });
}

export async function getVenueById(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid venue ID", 400);
  }

  const venue = await findVenueById(id);
  if (!venue) {
    throw new AppError("Venue not found", 404);
  }

  const bookedSlots = await findBookedSlotsByVenue(id);
  res.json({ venue, bookedSlots });
}

export async function createVenue(req, res) {
  const error = validateVenue(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const venue = await insertVenue({
    ownerId: req.userId,
    ...parseVenuePayload(req.body),
  });

  res.status(201).json({ message: "Venue listed successfully", venue });
}

export async function updateVenue(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid venue ID", 400);
  }

  const existing = await findVenueById(id);
  if (!existing) {
    throw new AppError("Venue not found", 404);
  }

  if (
    req.userRole !== "admin" &&
    existing.owner_id !== null &&
    existing.owner_id !== req.userId
  ) {
    throw new AppError(
      "Forbidden: you can only update venues that you own",
      403,
    );
  }

  const error = validateVenue(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const venue = await updateVenueById(id, parseVenuePayload(req.body));
  res.json({ message: "Venue updated successfully", venue });
}

export async function deleteVenue(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid venue ID", 400);
  }

  const existing = await findVenueById(id);
  if (!existing) {
    throw new AppError("Venue not found", 404);
  }

  if (
    req.userRole !== "admin" &&
    existing.owner_id !== null &&
    existing.owner_id !== req.userId
  ) {
    throw new AppError(
      "Forbidden: you can only delete venues that you own",
      403,
    );
  }

  const deleted = await deleteVenueById(id);
  res.json({ message: "Venue deleted successfully", venue: deleted });
}
