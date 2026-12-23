import { AppError } from "../utils/AppError.js";
import { toUploadUrl } from "../middleware/uploadMiddleware.js";
import { findVenueById } from "../models/venueModel.js";
import {
  deleteReviewById,
  findAllReviews,
  findReviewById,
  insertReview,
  updateReviewById,
} from "../models/reviewModel.js";

function validateReviewInput(body) {
  const rating = Number(body?.rating);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const comment = typeof body?.comment === "string" ? body.comment.trim() : "";

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return "Rating must be an integer between 1 and 5";
  }
  if (title.length < 3 || title.length > 120) {
    return "Review title must be between 3 and 120 characters";
  }
  if (comment.length < 8) {
    return "Review comment must be at least 8 characters";
  }
  return null;
}

export async function getReviews(req, res) {
  const reviews = await findAllReviews({
    venueId: req.query.venueId,
  });
  res.json({ reviews });
}

export async function createReview(req, res) {
  const venueId = Number(req.body?.venueId);
  if (!Number.isInteger(venueId) || venueId <= 0) {
    throw new AppError("A valid venue is required", 400);
  }
  const venue = await findVenueById(venueId);
  if (!venue) {
    throw new AppError("Venue not found", 404);
  }

  const err = validateReviewInput(req.body);
  if (err) {
    throw new AppError(err, 400);
  }

  const photoUrl = req.file
    ? toUploadUrl("reviews", req.file.filename)
    : typeof req.body?.photoUrl === "string"
      ? req.body.photoUrl.trim()
      : "";

  const review = await insertReview({
    venueId,
    userId: req.userId,
    rating: Number(req.body.rating),
    title: req.body.title.trim(),
    comment: req.body.comment.trim(),
    photoUrl,
  });

  res.status(201).json({ message: "Review published", review });
}

export async function updateReview(req, res) {
  const id = Number(req.params.id);
  const existing = await findReviewById(id);
  if (!existing) {
    throw new AppError("Review not found", 404);
  }

  if (req.userRole !== "admin" && existing.user_id !== req.userId) {
    throw new AppError("Forbidden: you can only edit your own reviews", 403);
  }

  const err = validateReviewInput({
    rating: req.body?.rating ?? existing.rating,
    title: req.body?.title ?? existing.title,
    comment: req.body?.comment ?? existing.comment,
  });
  if (err) {
    throw new AppError(err, 400);
  }

  const photoUrl = req.file
    ? toUploadUrl("reviews", req.file.filename)
    : typeof req.body?.photoUrl === "string"
      ? req.body.photoUrl.trim()
      : "";

  const review = await updateReviewById(id, {
    rating: Number(req.body?.rating ?? existing.rating),
    title: String(req.body?.title ?? existing.title).trim(),
    comment: String(req.body?.comment ?? existing.comment).trim(),
    photoUrl,
  });

  res.json({ message: "Review updated", review });
}

export async function deleteReview(req, res) {
  const id = Number(req.params.id);
  const existing = await findReviewById(id);
  if (!existing) {
    throw new AppError("Review not found", 404);
  }

  if (req.userRole !== "admin" && existing.user_id !== req.userId) {
    throw new AppError("Forbidden: you can only delete your own reviews", 403);
  }

  const deleted = await deleteReviewById(id);
  res.json({ message: "Review deleted", review: deleted });
}
