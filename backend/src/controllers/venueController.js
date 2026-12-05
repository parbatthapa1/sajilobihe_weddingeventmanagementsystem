import { AppError } from "../utils/AppError.js";
import { validateVenue } from "../utils/validator.js";
import {
  findAllVenues,
  findVenueById,
  insertVenue,
} from "../models/venueModel.js";
import { findBookedSlotsByVenue } from "../models/bookingModel.js";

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
    name: req.body.name.trim(),
    city: req.body.city.trim(),
    address: req.body.address.trim(),
    style: req.body.style.trim(),
    description: req.body.description.trim(),
    capacityMin: Number(req.body.capacityMin),
    capacityMax: Number(req.body.capacityMax),
    basePriceNpr: Number(req.body.basePriceNpr),
    pricePerPlateNpr: Number(req.body.pricePerPlateNpr),
    parkingCapacity: req.body.parkingCapacity?.trim() || "150 Cars",
    cateringStyle: req.body.cateringStyle?.trim() || "Custom Wedding Buffet",
    amenities: Array.isArray(req.body.amenities) ? req.body.amenities : [],
    highlights: Array.isArray(req.body.highlights) ? req.body.highlights : [],
    imageUrl: req.body.imageUrl?.trim() || undefined,
  });

  res.status(201).json({ message: "Venue listed successfully", venue });
}
