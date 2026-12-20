-- CodeStart database schema (PostgreSQL)
-- Creates the two tables from scratch.
-- WARNING: running this file again deletes the old tables and all their data.

SET client_encoding = 'UTF8';

DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS course_categories; -- remove the obsolete table from older database versions
DROP TABLE IF EXISTS courses;

-- Table 1: the course cards shown on the website (courses.html) and managed on the admin page.
CREATE TABLE courses (
  id              SERIAL       PRIMARY KEY,
  name            VARCHAR(100) NOT NULL,
  category        VARCHAR(30)  NOT NULL CHECK (category IN ('development', 'design', 'data')),
  categories      VARCHAR(30)[] NOT NULL CHECK (
    cardinality(categories) BETWEEN 2 AND 3
    AND categories <@ ARRAY['development', 'design', 'data']::VARCHAR(30)[]
  ),
  duration_months INTEGER      NOT NULL CHECK (duration_months BETWEEN 1 AND 36),
  level           VARCHAR(20)  NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
  price           INTEGER      NOT NULL CHECK (price > 0),
  description     TEXT         NOT NULL CHECK (char_length(description) >= 10),
  icon            VARCHAR(10)  NOT NULL
);

-- Table 2: what visitors send with the contact form (applications and questions about courses).
-- "course" stores the name the visitor chose, so an application stays readable
-- even if the course card is deleted later.
CREATE TABLE applications (
  id         SERIAL       PRIMARY KEY,
  name       VARCHAR(100) NOT NULL CHECK (char_length(trim(name)) > 0),
  email      VARCHAR(150) NOT NULL,
  course     VARCHAR(100) NOT NULL,
  message    TEXT         NOT NULL CHECK (char_length(message) BETWEEN 10 AND 300),
  created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);
