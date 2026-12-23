import pool from "../config/db.js";

export async function createReviewsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      venue_id INTEGER NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      title VARCHAR(120) NOT NULL,
      comment TEXT NOT NULL,
      photo_url TEXT DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function countReviews() {
  const result = await pool.query("SELECT COUNT(*)::int AS total FROM reviews");
  return result.rows[0].total;
}

export async function findAllReviews(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.venueId) {
    params.push(Number(filters.venueId));
    conditions.push(`r.venue_id = $${params.length}`);
  }

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT r.*,
            v.name AS venue_name,
            v.city AS venue_city,
            u.name AS author_name,
            u.role AS author_role,
            u.profile_picture AS author_avatar
     FROM reviews r
     JOIN venues v ON v.id = r.venue_id
     JOIN users u ON u.id = r.user_id
     ${where}
     ORDER BY r.created_at DESC, r.id DESC`,
    params,
  );
  return result.rows;
}

export async function findReviewById(id) {
  const result = await pool.query("SELECT * FROM reviews WHERE id = $1", [id]);
  return result.rows[0];
}

export async function insertReview({
  venueId,
  userId,
  rating,
  title,
  comment,
  photoUrl = "",
}) {
  const result = await pool.query(
    `INSERT INTO reviews (venue_id, user_id, rating, title, comment, photo_url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [venueId, userId, rating, title, comment, photoUrl],
  );
  return result.rows[0];
}

export async function updateReviewById(
  id,
  { rating, title, comment, photoUrl },
) {
  const result = await pool.query(
    `UPDATE reviews
     SET rating = $1,
         title = $2,
         comment = $3,
         photo_url = COALESCE(NULLIF($4, ''), photo_url)
     WHERE id = $5
     RETURNING *`,
    [rating, title, comment, photoUrl || "", id],
  );
  return result.rows[0];
}

export async function deleteReviewById(id) {
  const result = await pool.query(
    "DELETE FROM reviews WHERE id = $1 RETURNING id, title",
    [id],
  );
  return result.rows[0];
}
