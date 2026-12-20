// db.js — one shared connection pool to PostgreSQL.
// The settings (including the password) come from the .env file, never from the code.
require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Without this handler a lost database connection would crash the whole server.
pool.on("error", (error) => {
  console.error("Unexpected database error:", error.message);
});

module.exports = pool;
