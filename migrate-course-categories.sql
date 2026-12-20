-- Safe migration: preserves existing courses and applications.
CREATE TABLE IF NOT EXISTS course_categories (
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  category VARCHAR(30) NOT NULL CHECK (category IN ('development', 'design', 'data')),
  PRIMARY KEY (course_id, category)
);

-- Copy every course's current category into the new relationship table.
INSERT INTO course_categories (course_id, category)
SELECT id, category FROM courses
ON CONFLICT (course_id, category) DO NOTHING;
