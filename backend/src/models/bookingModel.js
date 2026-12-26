import pool from "../config/db.js";

export async function createBookingsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      booking_code VARCHAR(24) UNIQUE NOT NULL,
      venue_id INTEGER NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      event_type VARCHAR(100) NOT NULL,
      event_date DATE NOT NULL,
      shift VARCHAR(20) NOT NULL CHECK (shift IN ('day', 'evening')),
      guest_count INTEGER NOT NULL,
      include_catering BOOLEAN NOT NULL DEFAULT TRUE,
      include_decor BOOLEAN NOT NULL DEFAULT TRUE,
      base_amount_npr INTEGER NOT NULL,
      catering_amount_npr INTEGER NOT NULL,
      decor_amount_npr INTEGER NOT NULL,
      vat_amount_npr INTEGER NOT NULL,
      total_amount_npr INTEGER NOT NULL,
      advance_amount_npr INTEGER NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
      notes TEXT DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findActiveSlot(venueId, eventDate, shift, excludeBookingId = null) {
  const params = [venueId, eventDate, shift];
  let excludeClause = "";
  if (excludeBookingId) {
    params.push(Number(excludeBookingId));
    excludeClause = `AND id <> $${params.length}`;
  }
  const result = await pool.query(
    `SELECT id, status FROM bookings
     WHERE venue_id = $1 AND event_date = $2 AND shift = $3
       AND status IN ('pending', 'approved')
       ${excludeClause}
     LIMIT 1`,
    params,
  );
  return result.rows[0];
}

export async function findBookedSlotsByVenue(venueId) {
  const result = await pool.query(
    `SELECT TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date, shift, status
     FROM bookings
     WHERE venue_id = $1 AND status IN ('pending', 'approved')
       AND event_date >= CURRENT_DATE
     ORDER BY event_date ASC`,
    [venueId],
  );
  return result.rows;
}

export async function countBookings() {
  const result = await pool.query("SELECT COUNT(*)::int AS total FROM bookings");
  return result.rows[0].total;
}

export async function createBooking(data) {
  const code =
    data.bookingCode ||
    `SB-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;
  const initialStatus = data.status || "pending";
  const result = await pool.query(
    `INSERT INTO bookings (
      booking_code, venue_id, user_id, event_type, event_date, shift,
      guest_count, include_catering, include_decor,
      base_amount_npr, catering_amount_npr, decor_amount_npr,
      vat_amount_npr, total_amount_npr, advance_amount_npr,
      status, notes
    ) VALUES (
      $1, $2, $3, $4, $5, $6,
      $7, $8, $9,
      $10, $11, $12,
      $13, $14, $15,
      $16, $17
    ) RETURNING *`,
    [
      code,
      data.venueId,
      data.userId,
      data.eventType,
      data.eventDate,
      data.shift,
      data.guestCount,
      data.includeCatering,
      data.includeDecor,
      data.baseAmountNpr,
      data.cateringAmountNpr,
      data.decorAmountNpr,
      data.vatAmountNpr,
      data.totalAmountNpr,
      data.advanceAmountNpr,
      initialStatus,
      data.notes || "",
    ],
  );
  return result.rows[0];
}

export async function findBookingsByUser(userId) {
  const result = await pool.query(
    `SELECT b.*,
            TO_CHAR(b.event_date, 'YYYY-MM-DD') AS event_date_str,
            v.name AS venue_name,
            v.city AS venue_city,
            v.address AS venue_address,
            v.image_url AS venue_image
     FROM bookings b
     JOIN venues v ON v.id = b.venue_id
     WHERE b.user_id = $1
     ORDER BY b.created_at DESC`,
    [userId],
  );
  return result.rows;
}

export async function findBookingsForOwner(ownerId, isAdmin = false) {
  const where = isAdmin
    ? ""
    : "WHERE (v.owner_id = $1 OR v.owner_id IS NULL OR b.user_id = $1)";
  const params = isAdmin ? [] : [ownerId];
  const result = await pool.query(
    `SELECT b.*,
            TO_CHAR(b.event_date, 'YYYY-MM-DD') AS event_date_str,
            v.name AS venue_name,
            v.city AS venue_city,
            v.owner_id AS venue_owner_id,
            u.name AS client_name,
            u.email AS client_email,
            u.phone AS client_phone
     FROM bookings b
     JOIN venues v ON v.id = b.venue_id
     JOIN users u ON u.id = b.user_id
     ${where}
     ORDER BY b.created_at DESC`,
    params,
  );
  return result.rows;
}

export async function findBookingById(id) {
  const result = await pool.query(
    `SELECT b.*, v.owner_id
     FROM bookings b
     JOIN venues v ON v.id = b.venue_id
     WHERE b.id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function updateBookingStatus(id, status) {
  const result = await pool.query(
    `UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *`,
    [status, id],
  );
  return result.rows[0];
}

export async function updateBookingById(id, data) {
  const result = await pool.query(
    `UPDATE bookings SET
      event_type = $1,
      event_date = $2,
      shift = $3,
      guest_count = $4,
      include_catering = $5,
      include_decor = $6,
      base_amount_npr = $7,
      catering_amount_npr = $8,
      decor_amount_npr = $9,
      vat_amount_npr = $10,
      total_amount_npr = $11,
      advance_amount_npr = $12,
      notes = $13
     WHERE id = $14
     RETURNING *, TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date_str`,
    [
      data.eventType,
      data.eventDate,
      data.shift,
      data.guestCount,
      data.includeCatering,
      data.includeDecor,
      data.baseAmountNpr,
      data.cateringAmountNpr,
      data.decorAmountNpr,
      data.vatAmountNpr,
      data.totalAmountNpr,
      data.advanceAmountNpr,
      data.notes || "",
      id,
    ],
  );
  return result.rows[0];
}

export async function deleteBookingById(id) {
  const result = await pool.query(
    "DELETE FROM bookings WHERE id = $1 RETURNING id, booking_code",
    [id],
  );
  return result.rows[0];
}
