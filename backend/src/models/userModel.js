import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      phone VARCHAR(30) DEFAULT '',
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'client'
        CHECK (role IN ('admin', 'owner', 'client')),
      profile_picture TEXT DEFAULT '',
      terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
      terms_accepted_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_picture TEXT DEFAULT ''",
  );
}

const PUBLIC_COLUMNS =
  "id, name, email, phone, role, profile_picture, terms_accepted, terms_accepted_at, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function createUser({
  name,
  email,
  phone = "",
  passwordHash,
  role = "client",
  profilePicture = "",
  termsAccepted = true,
}) {
  const result = await pool.query(
    `INSERT INTO users (name, email, phone, password_hash, role, profile_picture, terms_accepted, terms_accepted_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $7 THEN NOW() ELSE NULL END)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, phone, passwordHash, role, profilePicture, termsAccepted],
  );
  return result.rows[0];
}

export async function findAllUsers() {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY id ASC`,
  );
  return result.rows;
}

export async function updateUserRole(id, role) {
  const result = await pool.query(
    `UPDATE users SET role = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [role, id],
  );
  return result.rows[0];
}

export async function updateUserProfile(id, { name, phone, profilePicture }) {
  const result = await pool.query(
    `UPDATE users
     SET name = $1,
         phone = $2,
         profile_picture = COALESCE($3, profile_picture)
     WHERE id = $4
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, phone, profilePicture, id],
  );
  return result.rows[0];
}

export async function updateUserByAdmin(
  id,
  { name, phone, role, profilePicture },
) {
  const result = await pool.query(
    `UPDATE users
     SET name = $1,
         phone = $2,
         role = $3,
         profile_picture = COALESCE($4, profile_picture)
     WHERE id = $5
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, phone, role, profilePicture, id],
  );
  return result.rows[0];
}

export async function deleteUserById(id) {
  const result = await pool.query(
    "DELETE FROM users WHERE id = $1 RETURNING id, name, email",
    [id],
  );
  return result.rows[0];
}
