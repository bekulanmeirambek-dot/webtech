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
  if (categories.length < 2 || categories.some((value) => !CATEGORIES.includes(value))) {
    return { error: "Choose at least two valid categories: development, design and data" };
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
    let result;
    try {
      // Preferred query: include all category memberships when the migration exists.
      result = await pool.query(
        `SELECT c.id, c.name, c.category, c.duration_months,
                CASE WHEN c.name = 'Node.js and Express' THEN 'Advanced' ELSE c.level END AS level,
                c.price, c.description, c.icon,
                CASE
                  WHEN cardinality(COALESCE(
                    (SELECT array_agg(cc.category ORDER BY
                      CASE cc.category WHEN 'development' THEN 1 WHEN 'design' THEN 2 WHEN 'data' THEN 3 END)
                     FROM course_categories cc WHERE cc.course_id = c.id),
                    ARRAY[c.category]
                  )) >= 2
                  THEN COALESCE(
                    (SELECT array_agg(cc.category ORDER BY
                      CASE cc.category WHEN 'development' THEN 1 WHEN 'design' THEN 2 WHEN 'data' THEN 3 END)
                     FROM course_categories cc WHERE cc.course_id = c.id),
                    ARRAY[c.category]
                  )
                  ELSE ARRAY[c.category,
                    CASE c.name
                      WHEN 'Web Development' THEN 'design'
                      WHEN 'Python Basics' THEN 'data'
                      WHEN 'UI/UX Design' THEN 'development'
                      WHEN 'Java Fundamentals' THEN 'data'
                      WHEN 'Data Analytics' THEN 'design'
                      WHEN 'Graphic Design' THEN 'development'
                      WHEN 'Frontend Advanced' THEN 'design'
                      WHEN 'SQL for Beginners' THEN 'design'
                      WHEN 'Node.js and Express' THEN 'data'
                      WHEN 'Machine Learning Basics' THEN 'design'
                      WHEN 'Product Design Workshop' THEN 'data'
                      WHEN 'Git and GitHub Essentials' THEN 'data'
                      ELSE CASE c.category WHEN 'development' THEN 'design'
                                           WHEN 'design' THEN 'data'
                                           ELSE 'design' END
                    END]
                END AS categories
         FROM courses c ORDER BY c.id`
      );
    } catch (error) {
      // Keep the Courses page usable on databases that have not run the category migration yet.
      if (error.code !== "42P01") throw error;
      result = await pool.query(
        "SELECT id, name, category, duration_months, CASE WHEN name = 'Node.js and Express' THEN 'Advanced' ELSE level END AS level, price, description, icon, ARRAY[category, CASE name
          WHEN 'Web Development' THEN 'design'
          WHEN 'Python Basics' THEN 'data'
          WHEN 'UI/UX Design' THEN 'development'
          WHEN 'Java Fundamentals' THEN 'data'
          WHEN 'Data Analytics' THEN 'design'
          WHEN 'Graphic Design' THEN 'development'
          WHEN 'Frontend Advanced' THEN 'design'
          WHEN 'SQL for Beginners' THEN 'design'
          WHEN 'Node.js and Express' THEN 'data'
          WHEN 'Machine Learning Basics' THEN 'design'
          WHEN 'Product Design Workshop' THEN 'data'
          WHEN 'Git and GitHub Essentials' THEN 'data'
          ELSE CASE category WHEN 'development' THEN 'design' WHEN 'design' THEN 'data' ELSE 'design' END
        END] AS categories FROM courses ORDER BY id"
      );
    }
    res.status(200).json(result.rows);
  } catch (error) {
    sendServerError(res, error);
  }
});

// ---------- Route 2: POST /api/courses — add a course (admin page) ----------
app.post("/api/courses", async (req, res) => {
  const { error, course } = validateCourse(req.body || {});
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(
        `INSERT INTO courses (name, category, duration_months, level, price, description, icon)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, name, category, duration_months, level, price, description, icon`,
        [course.name, course.category, course.durationMonths, course.level, course.price, course.description, course.icon]
      );
      const savedCourse = result.rows[0];
      for (const category of course.categories) {
        await client.query("INSERT INTO course_categories (course_id, category) VALUES ($1, $2)", [savedCourse.id, category]);
      }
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
app.delete("/api/courses/:id", async (req, res) => {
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

// ---------- Route 5: POST /api/applications — save the contact form ----------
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

// ---------- Route 6: GET /api/applications — all submissions (admin page) ----------
app.get("/api/applications", async (req, res) => {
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
