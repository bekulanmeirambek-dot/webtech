// server.js — the CodeStart server.
// 1) serves the website from the "public" folder,
// 2) answers 5 API routes with JSON, using the PostgreSQL database.
require("dotenv").config();
const path = require("path");
const express = require("express");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

// Allowed values (the same rules exist as CHECK constraints in database/schema.sql)
const CATEGORIES = ["development", "design", "data"];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.use(express.json({ limit: "10kb" })); // fills req.body from JSON requests
app.use(express.urlencoded({ extended: false, limit: "10kb" })); // also accepts standard HTML form requests

// ---------- Admin authentication ----------
// Credentials come from .env. Sessions are stored on the server, not in localStorage.
const crypto = require("crypto");
const adminSessions = new Map();
const loginAttempts = new Map();
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;

function readCookie(req, name) {
  const cookieHeader = req.headers.cookie || "";
  const item = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(name + "="));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : "";
}

function getAdminSession(req) {
  const token = readCookie(req, "codestart_admin_session");
  const session = adminSessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    adminSessions.delete(token);
    return null;
  }
  return { token, session };
}

function requireAdmin(req, res, next) {
  if (!getAdminSession(req)) {
    if (req.path === "/admin.html") return res.redirect("/admin-login.html");
    return res.status(401).json({ error: "Admin login required." });
  }
  next();
}

app.post("/api/admin/login", (req, res) => {
  const username = cleanText(req.body?.username);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const configuredUsername = process.env.ADMIN_USERNAME;
  const configuredPassword = process.env.ADMIN_PASSWORD;
  const ip = req.ip;
  const now = Date.now();
  const attempt = loginAttempts.get(ip);

  if (attempt && now - attempt.startedAt < LOGIN_WINDOW_MS && attempt.count >= MAX_LOGIN_ATTEMPTS) {
    return res.status(429).json({ error: "Too many login attempts. Try again in 15 minutes." });
  }
  if (!configuredUsername || !configuredPassword) {
    return res.status(503).json({ error: "Admin login is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD in .env." });
  }

  const usernameMatches = username === configuredUsername;
  const supplied = Buffer.from(password);
  const expected = Buffer.from(configuredPassword);
  const passwordMatches = supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);

  if (!usernameMatches || !passwordMatches) {
    const nextAttempt = !attempt || now - attempt.startedAt >= LOGIN_WINDOW_MS
      ? { startedAt: now, count: 1 }
      : { ...attempt, count: attempt.count + 1 };
    loginAttempts.set(ip, nextAttempt);
    return res.status(401).json({ error: "Incorrect username or password." });
  }

  loginAttempts.delete(ip);
  const token = crypto.randomBytes(32).toString("hex");
  adminSessions.set(token, { expiresAt: now + SESSION_DURATION_MS });
  res.cookie("codestart_admin_session", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_DURATION_MS,
    path: "/",
  });
  res.status(200).json({ message: "Login successful." });
});

app.post("/api/admin/logout", (req, res) => {
  const current = getAdminSession(req);
  if (current) adminSessions.delete(current.token);
  res.clearCookie("codestart_admin_session", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  res.status(200).json({ message: "Logged out." });
});

app.get("/api/admin/session", requireAdmin, (req, res) => {
  res.status(200).json({ authenticated: true });
});

// Protect the HTML page before express.static can serve it.
app.get("/admin.html", requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.use(express.static(path.join(__dirname, "public"))); // the website

// ---------- Helpers ----------

// Real errors go to the terminal; the visitor only gets a short message.
function sendServerError(res, error) {
  console.error("Server error:", error);
  res.status(500).json({ error: "Something went wrong on the server. Please try again later." });
}

// Returns the trimmed text, or "" when the value is missing or is not a string.
function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Accepts 5 or "5" and returns a number; anything else becomes NaN.
function toNumber(value) {
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    return Number(value);
  }
  return NaN;
}

// Checks a new course. Returns { error } or { course }.
function validateCourse(body) {
  const name = cleanText(body.name);
  const rawCategories = Array.isArray(body.categories) ? body.categories : [body.category];
  const categories = [...new Set(rawCategories.map(cleanText).filter(Boolean))];
  const category = categories[0] || "";
  const level = cleanText(body.level);
  const description = cleanText(body.description);
  const icon = cleanText(body.icon) || "📘";
  const durationMonths = toNumber(body.duration_months);
  const price = toNumber(body.price);

  if (name === "") {
    return { error: "Course name is required" };
  }
  if (name.length > 100) {
    return { error: "Course name must be 100 characters or fewer" };
  }
  if (categories.length < 2 || categories.length > 3 || categories.some((value) => !CATEGORIES.includes(value))) {
    return { error: "Choose at least two valid categories: development, design or data" };
  }
  if (!Number.isInteger(durationMonths) || durationMonths < 1 || durationMonths > 36) {
    return { error: "Duration must be a whole number of months from 1 to 36" };
  }
  if (!LEVELS.includes(level)) {
    return { error: "Level must be Beginner, Intermediate or Advanced" };
  }
  if (!Number.isInteger(price) || price < 1 || price > 100000) {
    return { error: "Price must be a whole number from 1 to 100000" };
  }
  if (description.length < 10 || description.length > 300) {
    return { error: "Description must be between 10 and 300 characters" };
  }
  if ([...icon].length > 10) {
    return { error: "Icon must be 10 characters or fewer" };
  }

  return { course: { name, category, categories, durationMonths, level, price, description, icon } };
}

// Checks a contact form submission. Returns { error } or { application }.
function validateApplication(body) {
  const name = cleanText(body.name);
  const email = cleanText(body.email);
  const course = cleanText(body.course);
  const message = cleanText(body.message);

  if (name === "") {
    return { error: "Name is required" };
  }
  if (name.length > 100) {
    return { error: "Name must be 100 characters or fewer" };
  }
  if (email === "") {
    return { error: "Email is required" };
  }
  if (email.length > 150 || !EMAIL_PATTERN.test(email)) {
    return { error: "Enter an email like name@mail.kz" };
  }
  if (course === "") {
    return { error: "Course is required" };
  }
  if (course.length > 100) {
    return { error: "Course must be 100 characters or fewer" };
  }
  if (message === "") {
    return { error: "Message is required" };
  }
  if (message.length < 10) {
    return { error: "Message must be at least 10 characters" };
  }
  if (message.length > 300) {
    return { error: "Message must be 300 characters or fewer" };
  }

  return { application: { name, email, course, message } };
}

// ---------- Route 1: GET /api/courses — all course cards ----------
app.get("/api/courses", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, category, categories, duration_months, level,
              price, description, icon
       FROM courses
       ORDER BY id`
    );
    res.status(200).json(result.rows);
  } catch (error) {
    sendServerError(res, error);
  }
});

// ---------- Route 2: POST /api/courses — add a course (admin page) ----------
app.post("/api/courses", requireAdmin, async (req, res) => {
  const { error, course } = validateCourse(req.body || {});
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(
        `INSERT INTO courses (name, category, categories, duration_months, level, price, description, icon)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, name, category, categories, duration_months, level, price, description, icon`,
        [course.name, course.category, course.categories, course.durationMonths, course.level, course.price, course.description, course.icon]
      );
      const savedCourse = result.rows[0];
      await client.query("COMMIT");
      res.status(201).json({ ...savedCourse, categories: course.categories });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    sendServerError(res, error);
  }
});

// ---------- Route 3: DELETE /api/courses/:id — delete a course (admin page) ----------
app.delete("/api/courses/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);

  // An id that is not a normal whole number cannot exist in the table
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(404).json({ error: "Course not found" });
  }

  try {
    const result = await pool.query("DELETE FROM courses WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.status(204).end();
  } catch (error) {
    sendServerError(res, error);
  }
});

// ---------- Route 4: POST /api/applications — save the contact form ----------
app.post("/api/applications", async (req, res) => {
  const { error, application } = validateApplication(req.body || {});
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const result = await pool.query(
      `INSERT INTO applications (name, email, course, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, course, message, created_at`,
      [application.name, application.email, application.course, application.message]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    sendServerError(res, error);
  }
});

// ---------- Route 5: GET /api/applications — all submissions (admin page) ----------
app.get("/api/applications", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, course, message, created_at FROM applications ORDER BY created_at DESC, id DESC"
    );
    res.status(200).json(result.rows);
  } catch (error) {
    sendServerError(res, error);
  }
});

// ---------- Errors ----------

// Unknown /api addresses answer with JSON too (not with an HTML page)
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found" });
});

// Broken JSON from a client, or any error that was not handled above
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large" });
  }
  sendServerError(res, error);
});

// ---------- Start ----------
async function startServer() {
  try {
    await pool.query("SELECT 1");
    console.log("Connected to PostgreSQL");
  } catch (error) {
    // The server still starts, so the website can show its own error message.
    console.error("Could not connect to PostgreSQL. Check that it is running and that .env is correct:", error.message);
  }

  app.listen(PORT, () => {
    console.log(`CodeStart is running at http://localhost:${PORT}`);
    console.log(`Admin page: http://localhost:${PORT}/admin.html`);
  });
}

startServer();
