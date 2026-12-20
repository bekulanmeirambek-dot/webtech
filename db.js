
// db.js — shared PostgreSQL connection pool.

require("dotenv").config();

const { Pool } = require("pg");

const pool = new Pool(
    process.env.DATABASE_URL
        ? {
            // Render database
            connectionString: process.env.DATABASE_URL,
            ssl: {
                rejectUnauthorized: false
            }
        }
        : {
            // Local database
            host: process.env.DB_HOST || "localhost",
            port: Number(process.env.DB_PORT) || 5432,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        }
);

pool.on("error", (error) => {
    console.error("Unexpected database error:", error.message);
});

module.exports = pool;
