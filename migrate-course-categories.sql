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

-- Add a few secondary memberships to the original demo courses, when present,
-- so AND can be demonstrated immediately after migrating the sample database.
INSERT INTO course_categories (course_id, category)
SELECT id, 'design' FROM courses WHERE name = 'Web Development'
ON CONFLICT (course_id, category) DO NOTHING;

INSERT INTO course_categories (course_id, category)
SELECT id, 'development' FROM courses WHERE name = 'Data Analytics'
ON CONFLICT (course_id, category) DO NOTHING;

INSERT INTO course_categories (course_id, category)
SELECT id, 'data' FROM courses WHERE name = 'Product Design Workshop'
ON CONFLICT (course_id, category) DO NOTHING;
