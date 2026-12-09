import pool from "../config/db.js";

try {
  await pool.query("DROP TABLE IF EXISTS bookings");
  await pool.query("DROP TABLE IF EXISTS venues");
  await pool.query("DROP TABLE IF EXISTS users");
  console.log("Tables dropped. Restart the server to recreate and seed them.");
} finally {
  await pool.end();
}
