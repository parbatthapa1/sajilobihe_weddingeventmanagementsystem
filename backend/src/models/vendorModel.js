import pool from "../config/db.js";

export async function createVendorTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS vendor_services (
      id SERIAL PRIMARY KEY,
      category VARCHAR(30) NOT NULL CHECK (category IN ('photographer', 'makeup')),
      name VARCHAR(150) NOT NULL,
      city VARCHAR(100) NOT NULL,
      specialty VARCHAR(150) NOT NULL,
      experience_years INTEGER NOT NULL DEFAULT 5,
      package_price_npr INTEGER NOT NULL,
      deliverables TEXT NOT NULL,
      bio TEXT NOT NULL DEFAULT '',
      contact_phone VARCHAR(40) NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS vendor_bookings (
      id SERIAL PRIMARY KEY,
      vendor_id INTEGER NOT NULL REFERENCES vendor_services(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      event_date DATE NOT NULL,
      shift VARCHAR(20) NOT NULL CHECK (shift IN ('day', 'evening')),
      venue_name VARCHAR(150) NOT NULL DEFAULT '',
      package_price_npr INTEGER NOT NULL,
      notes TEXT DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'cancelled')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function countVendors() {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS total FROM vendor_services",
  );
  return result.rows[0].total;
}

export async function findAllVendors(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.category && filters.category !== "all") {
    params.push(filters.category);
    conditions.push(`category = $${params.length}`);
  }

  if (filters.city && filters.city !== "All") {
    params.push(filters.city);
    conditions.push(`city ILIKE $${params.length}`);
  }

  if (filters.search) {
    params.push(`%${filters.search}%`);
    conditions.push(
      `(name ILIKE $${params.length} OR specialty ILIKE $${params.length} OR city ILIKE $${params.length} OR deliverables ILIKE $${params.length})`,
    );
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderClause = "ORDER BY category ASC, id ASC";
  if (filters.sort === "price_asc") {
    orderClause = "ORDER BY package_price_npr ASC, id ASC";
  } else if (filters.sort === "price_desc") {
    orderClause = "ORDER BY package_price_npr DESC, id ASC";
  } else if (filters.sort === "exp_desc") {
    orderClause = "ORDER BY experience_years DESC, id ASC";
  }

  const result = await pool.query(
    `SELECT * FROM vendor_services ${whereClause} ${orderClause}`,
    params,
  );
  return result.rows;
}

export async function findVendorById(id) {
  const result = await pool.query(
    "SELECT * FROM vendor_services WHERE id = $1",
    [id],
  );
  return result.rows[0];
}

export async function insertVendor({
  category,
  name,
  city,
  specialty,
  experienceYears,
  packagePriceNpr,
  deliverables,
  bio,
  contactPhone,
  imageUrl,
}) {
  const result = await pool.query(
    `INSERT INTO vendor_services (
      category, name, city, specialty, experience_years,
      package_price_npr, deliverables, bio, contact_phone, image_url
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    RETURNING *`,
    [
      category,
      name,
      city,
      specialty,
      experienceYears,
      packagePriceNpr,
      deliverables,
      bio || "",
      contactPhone || "",
      imageUrl || "",
    ],
  );
  return result.rows[0];
}

export async function updateVendorById(id, fields) {
  const result = await pool.query(
    `UPDATE vendor_services
     SET category = $1,
         name = $2,
         city = $3,
         specialty = $4,
         experience_years = $5,
         package_price_npr = $6,
         deliverables = $7,
         bio = $8,
         contact_phone = $9,
         image_url = $10
     WHERE id = $11
     RETURNING *`,
    [
      fields.category,
      fields.name,
      fields.city,
      fields.specialty,
      fields.experienceYears,
      fields.packagePriceNpr,
      fields.deliverables,
      fields.bio || "",
      fields.contactPhone || "",
      fields.imageUrl || "",
      id,
    ],
  );
  return result.rows[0];
}

export async function deleteVendorById(id) {
  const result = await pool.query(
    "DELETE FROM vendor_services WHERE id = $1 RETURNING id, name, category",
    [id],
  );
  return result.rows[0];
}

export async function hasVendorSlotConflict({ vendorId, eventDate, shift }) {
  const result = await pool.query(
    `SELECT 1 FROM vendor_bookings
     WHERE vendor_id = $1
       AND event_date = $2
       AND shift = $3
       AND status IN ('pending', 'confirmed')
     LIMIT 1`,
    [vendorId, eventDate, shift],
  );
  return result.rows.length > 0;
}

export async function insertVendorBooking({
  vendorId,
  userId,
  eventDate,
  shift,
  venueName,
  packagePriceNpr,
  notes,
}) {
  const result = await pool.query(
    `INSERT INTO vendor_bookings (
      vendor_id, user_id, event_date, shift, venue_name, package_price_npr, notes
    ) VALUES ($1,$2,$3,$4,$5,$6,$7)
    RETURNING *, TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date_str`,
    [
      vendorId,
      userId,
      eventDate,
      shift,
      venueName || "",
      packagePriceNpr,
      notes || "",
    ],
  );
  return result.rows[0];
}

export async function findVendorBookings({ userId = null } = {}) {
  const params = [];
  let where = "";
  if (userId) {
    params.push(userId);
    where = "WHERE vb.user_id = $1";
  }

  const result = await pool.query(
    `SELECT vb.*,
            TO_CHAR(vb.event_date, 'YYYY-MM-DD') AS event_date_str,
            vs.name AS vendor_name,
            vs.category AS vendor_category,
            vs.city AS vendor_city,
            vs.specialty AS vendor_specialty,
            u.name AS client_name,
            u.email AS client_email
     FROM vendor_bookings vb
     JOIN vendor_services vs ON vs.id = vb.vendor_id
     JOIN users u ON u.id = vb.user_id
     ${where}
     ORDER BY vb.created_at DESC, vb.id DESC`,
    params,
  );
  return result.rows;
}

export async function findVendorBookingById(id) {
  const result = await pool.query(
    `SELECT vb.*, TO_CHAR(vb.event_date, 'YYYY-MM-DD') AS event_date_str
     FROM vendor_bookings vb
     WHERE vb.id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function updateVendorBookingStatus(id, status) {
  const result = await pool.query(
    `UPDATE vendor_bookings
     SET status = $1
     WHERE id = $2
     RETURNING *, TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date_str`,
    [status, id],
  );
  return result.rows[0];
}

export async function deleteVendorBookingById(id) {
  const result = await pool.query(
    "DELETE FROM vendor_bookings WHERE id = $1 RETURNING id",
    [id],
  );
  return result.rows[0];
}
