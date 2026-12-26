import pool from "../config/db.js";

export async function createWeddingExtrasTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS wedding_packages (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(120) UNIQUE NOT NULL,
      category VARCHAR(60) NOT NULL,
      title VARCHAR(180) NOT NULL,
      city VARCHAR(120) NOT NULL,
      guest_range VARCHAR(80) NOT NULL,
      price_npr INTEGER NOT NULL,
      inclusions TEXT NOT NULL,
      summary TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS dress_rentals (
      id SERIAL PRIMARY KEY,
      name VARCHAR(160) NOT NULL,
      category VARCHAR(60) NOT NULL,
      size VARCHAR(80) NOT NULL,
      rental_days INTEGER NOT NULL DEFAULT 3,
      price_npr INTEGER NOT NULL,
      deposit_npr INTEGER NOT NULL DEFAULT 3000,
      fabric_note TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS dress_bookings (
      id SERIAL PRIMARY KEY,
      dress_id INTEGER NOT NULL REFERENCES dress_rentals(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      event_date DATE NOT NULL,
      selected_size VARCHAR(60) NOT NULL,
      notes TEXT DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'cancelled')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS wedding_services (
      id SERIAL PRIMARY KEY,
      category VARCHAR(80) NOT NULL,
      name VARCHAR(180) NOT NULL,
      city VARCHAR(100) NOT NULL,
      price_npr INTEGER NOT NULL,
      unit_label VARCHAR(60) NOT NULL DEFAULT 'per event',
      summary TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS service_bookings (
      id SERIAL PRIMARY KEY,
      service_id INTEGER NOT NULL REFERENCES wedding_services(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      event_date DATE NOT NULL,
      venue_name VARCHAR(160) DEFAULT '',
      notes TEXT DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'cancelled')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS wedding_plans (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      couple_title VARCHAR(160) NOT NULL,
      city VARCHAR(80) NOT NULL,
      event_date DATE NOT NULL,
      guest_count INTEGER NOT NULL,
      functions TEXT[] NOT NULL DEFAULT '{}',
      selected_services TEXT[] NOT NULL DEFAULT '{}',
      estimated_total_npr INTEGER NOT NULL,
      advance_deposit_npr INTEGER NOT NULL,
      notes TEXT DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS partner_applications (
      id SERIAL PRIMARY KEY,
      business_name VARCHAR(160) NOT NULL,
      partner_type VARCHAR(80) NOT NULL,
      city VARCHAR(80) NOT NULL,
      contact_phone VARCHAR(40) NOT NULL,
      contact_email VARCHAR(160) NOT NULL,
      base_price_npr INTEGER NOT NULL DEFAULT 0,
      details TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'reviewed', 'approved')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function countPackages() {
  const r = await pool.query("SELECT COUNT(*)::int AS total FROM wedding_packages");
  return r.rows[0].total;
}

export async function insertPackage(pkg) {
  await pool.query(
    `INSERT INTO wedding_packages (
      slug, category, title, city, guest_range, price_npr, inclusions, summary, image_url
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    ON CONFLICT (slug) DO NOTHING`,
    [
      pkg.slug,
      pkg.category,
      pkg.title,
      pkg.city,
      pkg.guestRange,
      pkg.priceNpr,
      pkg.inclusions,
      pkg.summary,
      pkg.imageUrl,
    ],
  );
}

export async function findAllPackages(category = "All") {
  if (category && category !== "All") {
    const r = await pool.query(
      "SELECT * FROM wedding_packages WHERE category = $1 ORDER BY price_npr ASC",
      [category],
    );
    return r.rows;
  }
  const r = await pool.query("SELECT * FROM wedding_packages ORDER BY price_npr ASC");
  return r.rows;
}

export async function countDresses() {
  const r = await pool.query("SELECT COUNT(*)::int AS total FROM dress_rentals");
  return r.rows[0].total;
}

export async function insertDress(dress) {
  const r = await pool.query(
    `INSERT INTO dress_rentals (
      name, category, size, rental_days, price_npr, deposit_npr, fabric_note, image_url
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    RETURNING *`,
    [
      dress.name,
      dress.category,
      dress.size,
      dress.rentalDays,
      dress.priceNpr,
      dress.depositNpr,
      dress.fabricNote,
      dress.imageUrl,
    ],
  );
  return r.rows[0];
}

export async function updateDressById(id, dress) {
  const r = await pool.query(
    `UPDATE dress_rentals
     SET name = $1,
         category = $2,
         size = $3,
         rental_days = $4,
         price_npr = $5,
         deposit_npr = $6,
         fabric_note = $7,
         image_url = $8
     WHERE id = $9
     RETURNING *`,
    [
      dress.name,
      dress.category,
      dress.size,
      dress.rentalDays,
      dress.priceNpr,
      dress.depositNpr,
      dress.fabricNote,
      dress.imageUrl || "",
      id,
    ],
  );
  return r.rows[0];
}

export async function deleteDressById(id) {
  const r = await pool.query(
    "DELETE FROM dress_rentals WHERE id = $1 RETURNING id, name",
    [id],
  );
  return r.rows[0];
}

export async function updateDressBookingStatus(id, status) {
  const r = await pool.query(
    `UPDATE dress_bookings
     SET status = $1
     WHERE id = $2
     RETURNING *, TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date_str`,
    [status, id],
  );
  return r.rows[0];
}

export async function findAllDresses({ category, search, sort } = {}) {
  const cond = [];
  const params = [];

  if (category && category !== "All") {
    params.push(category);
    cond.push(`category = $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    cond.push(
      `(name ILIKE $${params.length} OR fabric_note ILIKE $${params.length} OR category ILIKE $${params.length})`,
    );
  }
  const where = cond.length ? `WHERE ${cond.join(" AND ")}` : "";
  let order = "ORDER BY id ASC";
  if (sort === "price_asc") order = "ORDER BY price_npr ASC";
  if (sort === "price_desc") order = "ORDER BY price_npr DESC";

  const r = await pool.query(`SELECT * FROM dress_rentals ${where} ${order}`, params);
  return r.rows;
}

export async function insertDressBooking({
  dressId,
  userId,
  eventDate,
  selectedSize,
  notes,
}) {
  const r = await pool.query(
    `INSERT INTO dress_bookings (dress_id, user_id, event_date, selected_size, notes)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *, TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date_str`,
    [dressId, userId, eventDate, selectedSize, notes || ""],
  );
  return r.rows[0];
}

export async function findDressBookings(userId = null) {
  const params = [];
  let where = "";
  if (userId) {
    params.push(userId);
    where = "WHERE db.user_id = $1";
  }
  const r = await pool.query(
    `SELECT db.*,
            TO_CHAR(db.event_date, 'YYYY-MM-DD') AS event_date_str,
            dr.name AS dress_name,
            dr.category AS dress_category,
            dr.price_npr,
            u.name AS client_name
     FROM dress_bookings db
     JOIN dress_rentals dr ON dr.id = db.dress_id
     JOIN users u ON u.id = db.user_id
     ${where}
     ORDER BY db.created_at DESC`,
    params,
  );
  return r.rows;
}

export async function countExtraServices() {
  const r = await pool.query("SELECT COUNT(*)::int AS total FROM wedding_services");
  return r.rows[0].total;
}

export async function insertExtraService(s) {
  const r = await pool.query(
    `INSERT INTO wedding_services (
      category, name, city, price_npr, unit_label, summary, image_url
    ) VALUES ($1,$2,$3,$4,$5,$6,$7)
    RETURNING *`,
    [s.category, s.name, s.city, s.priceNpr, s.unitLabel, s.summary, s.imageUrl],
  );
  return r.rows[0];
}

export async function updateExtraServiceById(id, s) {
  const r = await pool.query(
    `UPDATE wedding_services
     SET category = $1,
         name = $2,
         city = $3,
         price_npr = $4,
         unit_label = $5,
         summary = $6,
         image_url = $7
     WHERE id = $8
     RETURNING *`,
    [
      s.category,
      s.name,
      s.city,
      s.priceNpr,
      s.unitLabel,
      s.summary,
      s.imageUrl || "",
      id,
    ],
  );
  return r.rows[0];
}

export async function deleteExtraServiceById(id) {
  const r = await pool.query(
    "DELETE FROM wedding_services WHERE id = $1 RETURNING id, name",
    [id],
  );
  return r.rows[0];
}

export async function updateServiceBookingStatus(id, status) {
  const r = await pool.query(
    `UPDATE service_bookings
     SET status = $1
     WHERE id = $2
     RETURNING *, TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date_str`,
    [status, id],
  );
  return r.rows[0];
}

export async function findAllExtraServices({ category, city, search } = {}) {
  const cond = [];
  const params = [];
  if (category && category !== "All") {
    params.push(category);
    cond.push(`category = $${params.length}`);
  }
  if (city && city !== "All") {
    params.push(city);
    cond.push(`city ILIKE $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    cond.push(
      `(name ILIKE $${params.length} OR summary ILIKE $${params.length} OR category ILIKE $${params.length})`,
    );
  }
  const where = cond.length ? `WHERE ${cond.join(" AND ")}` : "";
  const r = await pool.query(
    `SELECT * FROM wedding_services ${where} ORDER BY category ASC, id ASC`,
    params,
  );
  return r.rows;
}

export async function insertServiceBooking({
  serviceId,
  userId,
  eventDate,
  venueName,
  notes,
}) {
  const r = await pool.query(
    `INSERT INTO service_bookings (service_id, user_id, event_date, venue_name, notes)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *, TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date_str`,
    [serviceId, userId, eventDate, venueName || "", notes || ""],
  );
  return r.rows[0];
}

export async function findServiceBookings(userId = null) {
  const params = [];
  let where = "";
  if (userId) {
    params.push(userId);
    where = "WHERE sb.user_id = $1";
  }
  const r = await pool.query(
    `SELECT sb.*,
            TO_CHAR(sb.event_date, 'YYYY-MM-DD') AS event_date_str,
            ws.name AS service_name,
            ws.category AS service_category,
            ws.price_npr,
            u.name AS client_name
     FROM service_bookings sb
     JOIN wedding_services ws ON ws.id = sb.service_id
     JOIN users u ON u.id = sb.user_id
     ${where}
     ORDER BY sb.created_at DESC`,
    params,
  );
  return r.rows;
}

export async function getBookedVenueCountByDate(adDates = []) {
  if (!adDates.length) return {};
  const r = await pool.query(
    `SELECT TO_CHAR(event_date, 'YYYY-MM-DD') AS date_key,
            COUNT(DISTINCT venue_id)::int AS booked_venues
     FROM bookings
     WHERE event_date = ANY($1::date[])
       AND status IN ('pending', 'approved')
     GROUP BY event_date`,
    [adDates],
  );
  const map = {};
  for (const row of r.rows) {
    map[row.date_key] = row.booked_venues;
  }
  return map;
}

export async function insertWeddingPlan(plan) {
  const r = await pool.query(
    `INSERT INTO wedding_plans (
      user_id, couple_title, city, event_date, guest_count,
      functions, selected_services, estimated_total_npr, advance_deposit_npr, notes
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    RETURNING *, TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date_str`,
    [
      plan.userId,
      plan.coupleTitle,
      plan.city,
      plan.eventDate,
      plan.guestCount,
      plan.functions,
      plan.selectedServices,
      plan.estimatedTotalNpr,
      plan.advanceDepositNpr,
      plan.notes || "",
    ],
  );
  return r.rows[0];
}

export async function findWeddingPlans(userId = null) {
  const params = [];
  let where = "";
  if (userId) {
    params.push(userId);
    where = "WHERE wp.user_id = $1";
  }
  const r = await pool.query(
    `SELECT wp.*, TO_CHAR(wp.event_date, 'YYYY-MM-DD') AS event_date_str, u.name AS client_name
     FROM wedding_plans wp
     JOIN users u ON u.id = wp.user_id
     ${where}
     ORDER BY wp.created_at DESC`,
    params,
  );
  return r.rows;
}

export async function deleteWeddingPlanById(id, userId, isAdmin) {
  if (isAdmin) {
    const r = await pool.query("DELETE FROM wedding_plans WHERE id = $1 RETURNING id", [id]);
    return r.rows[0];
  }
  const r = await pool.query(
    "DELETE FROM wedding_plans WHERE id = $1 AND user_id = $2 RETURNING id",
    [id, userId],
  );
  return r.rows[0];
}

export async function insertPartnerApplication(app) {
  const r = await pool.query(
    `INSERT INTO partner_applications (
      business_name, partner_type, city, contact_phone, contact_email, base_price_npr, details
    ) VALUES ($1,$2,$3,$4,$5,$6,$7)
    RETURNING *`,
    [
      app.businessName,
      app.partnerType,
      app.city,
      app.contactPhone,
      app.contactEmail,
      app.basePriceNpr || 0,
      app.details,
    ],
  );
  return r.rows[0];
}

export async function findPartnerApplications() {
  const r = await pool.query(
    "SELECT * FROM partner_applications ORDER BY created_at DESC",
  );
  return r.rows;
}

export async function updatePartnerApplicationStatus(id, status) {
  const r = await pool.query(
    "UPDATE partner_applications SET status = $1 WHERE id = $2 RETURNING *",
    [status, id],
  );
  return r.rows[0];
}
