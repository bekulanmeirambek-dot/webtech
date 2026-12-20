# CodeStart — online IT courses

## 1. About the project

CodeStart is a website of an online school that teaches IT to complete beginners: web development, Python, UI/UX design, data and more. Visitors can browse the courses (search, filter by category, compare), read the answers to common questions, meet the mentors and send a question or an enrollment request with the contact form. The website is built with HTML, CSS and vanilla JavaScript and has a Node.js + Express server with a PostgreSQL database behind it: the course cards are loaded from the database, the contact form saves what visitors send, and a separate admin page shows the submissions and lets the school add and delete courses.

**Admin page:** `http://localhost:3000/admin.html` (it is not in the public menu, no login is required).

## 2. Team

> Fill in the real names and contributions before submitting. Each member must be able to explain their own part.

| Team member | What they did |
|---|---|
| | Team member | What they did |
|---|---|
| **Mustafa Amina** | Set up the PostgreSQL database, configured the database connection, ran the database setup scripts, and tested backend functionality. Fixed the Midterm 2 theme-switching issue so the entire website changes between light and dark themes. Improved the course card design, added interactive hover effects, updated icons, and implemented scroll animations and animated counters that count up from zero. | |
| **[Student 2 — Meirambek Bekulan]** | [Write here] |

Areas of work to divide between the two of you (edit this list): the Express server and the 5 routes (`server.js`) · the PostgreSQL schema, seed data and `db.js` · the cards loaded with `fetch` (`public/js/courses.js`) · the contact form saved on the server (`public/js/form.js`) · the admin page (`public/admin.html`, `public/js/admin.js`) · README and presentation.

## 3. Fixes table

Fixes from the earlier (Midterm) feedback:

| Feedback (what was wrong) | What we changed | File(s) |
|---|---|---|
| Header did not change color when switching between light and dark themes | The header used one color variable (`--black`) that differed only by a few shades between the themes (`#050505` / `#171717`), so it looked unchanged. The header now has its own theme variables (`--header-bg`, `--header-text`, `--header-link`, `--header-accent`, `--header-border`). `body.light-theme` gives them light values: the header is dark in the dark theme and white with dark-green accents in the light theme. | `public/css/styles.css` |

Other technical changes made while preparing the final version (not part of the lecturer's feedback):

| Change | Why | File(s) |
|---|---|---|
| The third page (`about.html`) was removed and its content moved to the two remaining pages (see the table below) | The team has two members, so the site has two pages | `public/index.html`, `public/courses.html` |
| Removed the Tailwind CDN `<script>` from every page and replaced the 3 utility classes that were used with plain CSS | The site depended on an internet connection to lay out the footer; it now works offline with no external requests | all `public/*.html`, `public/css/styles.css` |
| The "Compare courses" table and the course list in the contact form are built from the database; the "Format" column (always "Online") became "Level" | They must show the same courses as the cards, also after the admin adds or deletes a course | `public/js/courses.js`, `public/courses.html` |
| "Learn more" links on the home page point to `courses.html#course-1`, `#course-2`, `#course-3`; the page scrolls to the card after the cards are loaded | Card ids now come from the database | `public/index.html`, `public/js/courses.js` |
| `[id] { scroll-margin-top }` and a thin border above the footer | Anchor targets are no longer hidden under the sticky header; the dark team section does not merge with the dark footer | `public/css/styles.css` |

Visual and interactive additions (not part of the lecturer's feedback):

| Change | File(s) |
|---|---|
| Font changed to Manrope (Google Fonts; without internet the browser shows Arial) | all `public/*.html`, `public/css/styles.css` |
| Course card pictures: a dark gradient for each category and a thin line icon instead of emoji | `public/js/courses.js`, `public/index.html`, `public/css/styles.css` |
| Cards lift up and get a shadow when the cursor is over them | `public/css/styles.css` |
| The footer, the statistics block and "Our team" also change color with the light/dark theme | `public/css/styles.css` |
| "Popular courses" on Home are loaded from the database (the first 3 courses) instead of being written in the HTML; shared icon code moved to `icons.js` | `public/js/home.js`, `public/js/icons.js`, `public/index.html` |
| Home page: blocks fade in on scroll, statistics count up from 0, and a 3-question quiz "Which course is right for you?" that picks a course from the database and links to its card | `public/js/home.js`, `public/index.html`, `public/css/styles.css` |

### Where the content of the removed About page went

| Content of the old About page | New place | Why there |
|---|---|---|
| "About CodeStart" text (founded in 2020, mentors who help students find a job) | Home page, section "About CodeStart" (`#about`) | It introduces the school, like the hero and the numbers |
| "Our team" (4 mentors) | Home page, section "Our team" (`#team`) | It supports the "40 mentors" statistic and the About text |
| "Questions" (FAQ accordion) | Courses page, section "Questions" | The answers are about the courses: experience, studying while working, refunds |
| "Contact us" form and "Find us" (address, e-mail, phone, hours) | Courses page, section "Contact us" (`#contact`) | The form asks for the "Course of interest"; every "Enroll" button jumps to it and chooses the course |
| Character counter of the message field | Moves together with the form | Part of the form |

## 4. How to run the project on a new computer

You need **Node.js 18 or newer** (https://nodejs.org) and **PostgreSQL 14 or newer** with pgAdmin (https://www.postgresql.org/download/).

1. **Get the project** and open a terminal in its folder (the one that contains `server.js`):
   ```
   git clone <your repository link>
   cd <repository folder>
   ```
2. **Install the dependencies** (Express, pg, dotenv):
   ```
   npm install
   ```
3. **Create an empty database** named `codestart` (UTF-8). In pgAdmin: right-click *Databases* → *Create* → *Database…*, name `codestart`. Or in a terminal:
   ```
   psql -U postgres -c "CREATE DATABASE codestart ENCODING 'UTF8' TEMPLATE template0;"
   ```
   (On Windows `psql` is in `C:\Program Files\PostgreSQL\<version>\bin`; if the command is not found, use pgAdmin.)
4. **Create the settings file.** Copy `.env.example` to `.env` and write your own PostgreSQL password in `DB_PASSWORD` (and change `DB_USER`, `DB_HOST`, `DB_PORT` if yours are different):
   ```
   copy .env.example .env        (Windows)
   cp .env.example .env          (macOS / Linux)
   ```
   The `.env` file is in `.gitignore`: the real password never goes to GitHub.
5. **Create the tables and add the 12 sample courses:**
   ```
   npm run db:setup
   ```
   This runs `database/schema.sql` and `database/seed.sql` with the settings from `.env`. Alternative with psql:
   ```
   psql -U postgres -d codestart -f database/schema.sql
   psql -U postgres -d codestart -f database/seed.sql
   ```
   Running them again resets the database to the starting state.
6. **Start the server:**
   ```
   npm start
   ```
   The terminal shows `Connected to PostgreSQL` and `CodeStart is running at http://localhost:3000`. Keep this terminal open; stop the server with `Ctrl+C`.
7. **Open the website** in a browser: http://localhost:3000 — and the admin page: http://localhost:3000/admin.html

If the port is busy, change `PORT` in `.env`. If the terminal says it could not connect to PostgreSQL, check that PostgreSQL is running and that `.env` has the right user, password, port and database name.

Everything the visitors and the admin do is saved in PostgreSQL, so it is still there after restarting the server.

### Project structure

```
├── server.js              Express server: serves public/ and answers the 5 API routes
├── db.js                  PostgreSQL connection (settings from .env)
├── package.json
├── .env.example           names of the settings with fake values (the real .env is not on GitHub)
├── database/
│   ├── schema.sql         creates the 2 tables
│   ├── seed.sql           12 courses
│   └── setup.js           "npm run db:setup" runs both files
├── public/                the website
│   ├── index.html  courses.html  admin.html
│   ├── css/styles.css
│   └── js/  common.js (menu + theme) · icons.js (card icons) · home.js (popular courses, quiz, counters, scroll fade-in) · courses.js (cards) · form.js (contact form) · faq.js · admin.js
└── docs/presentation.pdf  slides for the pitch
```

## 5. API

The routes use the words of our website: **courses** (the cards) and **applications** (what visitors send with the form). Every answer with a body is JSON.

| Method | Route | What it does | Answer |
|---|---|---|---|
| GET | `/api/courses` | returns all course cards | `200` + array |
| POST | `/api/courses` | adds a course (admin page); the server checks every field again | `201` + the new course / `400` `{ "error": "..." }` |
| DELETE | `/api/courses/:id` | deletes a course (admin page) | `204` / `404` |
| POST | `/api/applications` | saves what a visitor sent with the contact form; the server checks every field again | `201` + the saved row / `400` `{ "error": "..." }` |
| GET | `/api/applications` | returns all submissions (admin page), newest first | `200` + array |

Other answers: `500` `{ "error": "Something went wrong on the server. Please try again later." }` when something breaks inside the server (the real error is written to the terminal with `console.error`); `400` for a request body that is not valid JSON; `404` JSON for an unknown `/api/...` address.

Every SQL query that uses data from visitors uses placeholders (`$1`, `$2`, …), so visitor input is never glued into SQL text.

Example of a request the server rejects:
```
curl -X POST http://localhost:3000/api/applications -H "Content-Type: application/json" -d "{\"name\":\"\"}"
→ 400 {"error":"Name is required"}
```

## 6. Database (PostgreSQL, database `codestart`)

### Table `courses` — the cards on the Courses page

| Field | Type | Rules | Meaning |
|---|---|---|---|
| `id` | `SERIAL` | primary key | course number |
| `name` | `VARCHAR(100)` | `NOT NULL` | course name |
| `category` | `VARCHAR(30)` | `NOT NULL`, `CHECK` in `development`, `design`, `data` | used by the filter buttons |
| `duration_months` | `INTEGER` | `NOT NULL`, `CHECK` 1…36 | length of the course |
| `level` | `VARCHAR(20)` | `NOT NULL`, `CHECK` in `Beginner`, `Intermediate`, `Advanced` | level |
| `price` | `INTEGER` | `NOT NULL`, `CHECK (price > 0)` | price in USD |
| `description` | `TEXT` | `NOT NULL`, `CHECK` at least 10 characters | text on the card |
| `icon` | `VARCHAR(10)` | `NOT NULL` | emoji shown on the card |

### Table `applications` — what visitors send with the contact form

| Field | Type | Rules | Meaning |
|---|---|---|---|
| `id` | `SERIAL` | primary key | submission number |
| `name` | `VARCHAR(100)` | `NOT NULL`, not only spaces | visitor's name |
| `email` | `VARCHAR(150)` | `NOT NULL` | visitor's e-mail |
| `course` | `VARCHAR(100)` | `NOT NULL` | course of interest (the name, or `Other`) |
| `message` | `TEXT` | `NOT NULL`, `CHECK` 10…300 characters | the message |
| `created_at` | `TIMESTAMP` | `NOT NULL`, default `NOW()` | when it was sent |

The tables are not linked with a foreign key on purpose: `course` keeps the name the visitor chose, so an application is still readable after the admin deletes that course, and "Other" is allowed.

## 7. Midterm 2 features (still working)

Burger menu and light/dark theme saved in `localStorage` (`public/js/common.js`, all pages) · course cards with search and category filter (`public/js/courses.js`) · contact form with validation and success/error messages (`public/js/form.js`) · FAQ accordion (`public/js/faq.js`) · message character counter (`public/js/form.js`).
