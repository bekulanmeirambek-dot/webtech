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

-- Add one secondary category to each standard sample card.
INSERT INTO course_categories (course_id, category)
SELECT id, CASE name
  WHEN 'Web Development' THEN 'design' WHEN 'Python Basics' THEN 'data'
  WHEN 'UI/UX Design' THEN 'development' WHEN 'Java Fundamentals' THEN 'data'
  WHEN 'Data Analytics' THEN 'development' WHEN 'Graphic Design' THEN 'development'
  WHEN 'Frontend Advanced' THEN 'design' WHEN 'SQL for Beginners' THEN 'development'
  WHEN 'Node.js and Express' THEN 'data' WHEN 'Machine Learning Basics' THEN 'development'
  WHEN 'Product Design Workshop' THEN 'data' WHEN 'Git and GitHub Essentials' THEN 'data'
END
FROM courses
WHERE name IN ('Web Development','Python Basics','UI/UX Design','Java Fundamentals','Data Analytics','Graphic Design','Frontend Advanced','SQL for Beginners','Node.js and Express','Machine Learning Basics','Product Design Workshop','Git and GitHub Essentials')
ON CONFLICT (course_id, category) DO NOTHING;


-- Set an existing course to Advanced; do not add or rename any course.
UPDATE courses
SET level = 'Advanced'
WHERE name = 'Node.js and Express'
  AND level <> 'Advanced';
