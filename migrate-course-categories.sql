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

-- Give each sample course a second category without making Development universal.
-- Replace old demo memberships so rerunning this migration also corrects existing data.
DELETE FROM course_categories cc
USING courses c
WHERE cc.course_id = c.id
  AND c.name IN ('Web Development','Python Basics','UI/UX Design','Java Fundamentals',
                 'Data Analytics','Graphic Design','Frontend Advanced','SQL for Beginners',
                 'Node.js and Express','Machine Learning Basics','Product Design Workshop',
                 'Git and GitHub Essentials')
  AND cc.category <> c.category;

INSERT INTO course_categories (course_id, category)
SELECT id, CASE name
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
END
FROM courses
WHERE name IN ('Web Development','Python Basics','UI/UX Design','Java Fundamentals',
               'Data Analytics','Graphic Design','Frontend Advanced','SQL for Beginners',
               'Node.js and Express','Machine Learning Basics','Product Design Workshop',
               'Git and GitHub Essentials')
ON CONFLICT (course_id, category) DO NOTHING;

-- Set an existing course to Advanced; do not add or rename any course.
UPDATE courses
SET level = 'Advanced'
WHERE name = 'Node.js and Express'
  AND level IS DISTINCT FROM 'Advanced';
