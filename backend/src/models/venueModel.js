import pool from "../config/db.js";

export async function createVenuesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS venues (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      name VARCHAR(150) NOT NULL,
      city VARCHAR(100) NOT NULL,
      address VARCHAR(200) NOT NULL,
      style VARCHAR(80) NOT NULL,
      description TEXT NOT NULL,
      capacity_min INTEGER NOT NULL,
      capacity_max INTEGER NOT NULL,
      base_price_npr INTEGER NOT NULL,
      price_per_plate_npr INTEGER NOT NULL,
      parking_capacity VARCHAR(80) NOT NULL DEFAULT '150 Cars',
      catering_style VARCHAR(120) NOT NULL DEFAULT 'Custom Buffet',
      amenities TEXT[] NOT NULL DEFAULT '{}',
      highlights TEXT[] NOT NULL DEFAULT '{}',
      badge VARCHAR(80) NOT NULL DEFAULT 'Verified Partner',
      rating NUMERIC(2,1) NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 0,
      image_url TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function countVenues() {
  const result = await pool.query("SELECT COUNT(*)::int AS total FROM venues");
  return result.rows[0].total;
}

export async function findAllVenues(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.city && filters.city !== "All") {
    params.push(`%${filters.city}%`);
    conditions.push(`(city ILIKE $${params.length} OR address ILIKE $${params.length})`);
  }

  if (filters.style && filters.style !== "All") {
    params.push(filters.style);
    conditions.push(`style = $${params.length}`);
  }

  if (filters.minCapacity) {
    params.push(Number(filters.minCapacity));
    conditions.push(`capacity_max >= $${params.length}`);
  }

  if (filters.amenity) {
    params.push(filters.amenity);
    conditions.push(`$${params.length} = ANY(amenities)`);
  }

  if (filters.search) {
    params.push(`%${filters.search}%`);
    conditions.push(
      `(name ILIKE $${params.length} OR city ILIKE $${params.length} OR address ILIKE $${params.length} OR style ILIKE $${params.length})`,
    );
  }

  if (filters.ownerId) {
    params.push(Number(filters.ownerId));
    conditions.push(`owner_id = $${params.length}`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderClause = "ORDER BY rating DESC, review_count DESC, id ASC";
  if (filters.sort === "price_asc") {
    orderClause = "ORDER BY base_price_npr ASC";
  } else if (filters.sort === "price_desc") {
    orderClause = "ORDER BY base_price_npr DESC";
  } else if (filters.sort === "capacity_desc") {
    orderClause = "ORDER BY capacity_max DESC";
  }

  const result = await pool.query(
    `SELECT * FROM venues ${whereClause} ${orderClause}`,
    params,
  );
  return result.rows;
}

export async function findVenueById(id) {
  const result = await pool.query("SELECT * FROM venues WHERE id = $1", [id]);
  return result.rows[0];
}

export async function insertVenue(venue) {
  const result = await pool.query(
    `INSERT INTO venues (
      owner_id, name, city, address, style, description,
      capacity_min, capacity_max, base_price_npr, price_per_plate_npr,
      parking_capacity, catering_style, amenities, highlights,
      badge, rating, review_count, image_url
    ) VALUES (
      $1, $2, $3, $4, $5, $6,
      $7, $8, $9, $10,
      $11, $12, $13, $14,
      $15, $16, $17, $18
    ) RETURNING *`,
    [
      venue.ownerId ?? null,
      venue.name,
      venue.city,
      venue.address,
      venue.style,
      venue.description,
      venue.capacityMin,
      venue.capacityMax,
      venue.basePriceNpr,
      venue.pricePerPlateNpr,
      venue.parkingCapacity || "150 Cars",
      venue.cateringStyle || "Custom Wedding Buffet",
      venue.amenities || [],
      venue.highlights || [],
      venue.badge || "Verified Partner",
      venue.rating ?? 4.8,
      venue.reviewCount ?? 0,
      venue.imageUrl ||
        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
    ],
  );
  return result.rows[0];
}

export async function updateVenueById(id, venue) {
  const result = await pool.query(
    `UPDATE venues SET
      name = $1,
      city = $2,
      address = $3,
      style = $4,
      description = $5,
      capacity_min = $6,
      capacity_max = $7,
      base_price_npr = $8,
      price_per_plate_npr = $9,
      parking_capacity = $10,
      catering_style = $11,
      amenities = $12,
      highlights = $13,
      image_url = COALESCE(NULLIF($14, ''), image_url)
     WHERE id = $15
     RETURNING *`,
    [
      venue.name,
      venue.city,
      venue.address,
      venue.style,
      venue.description,
      venue.capacityMin,
      venue.capacityMax,
      venue.basePriceNpr,
      venue.pricePerPlateNpr,
      venue.parkingCapacity || "150 Cars",
      venue.cateringStyle || "Custom Wedding Buffet",
      venue.amenities || [],
      venue.highlights || [],
      venue.imageUrl || "",
      id,
    ],
  );
  return result.rows[0];
}

export async function deleteVenueById(id) {
  const result = await pool.query(
    "DELETE FROM venues WHERE id = $1 RETURNING id, name",
    [id],
  );
  return result.rows[0];
}
