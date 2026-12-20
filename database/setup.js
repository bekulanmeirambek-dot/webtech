// database/setup.js — runs schema.sql and seed.sql with the settings from .env.
// Usage: npm run db:setup   (the database itself must already exist, see README)
const fs = require("fs");
const path = require("path");
const pool = require("../db");

async function setupDatabase() {
  const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  const seed = fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8");

  try {
    await pool.query(schema);
    console.log("Tables created: courses, applications");

    await pool.query(seed);
    const result = await pool.query("SELECT COUNT(*) AS total FROM courses");
    console.log(`Sample data added: ${result.rows[0].total} courses`);
  } catch (error) {
    console.error("Database setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

setupDatabase();
