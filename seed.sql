-- CodeStart sample data: 12 real courses for the "courses" table.
-- Running this file again first empties the table, so the cards never get duplicated.

SET client_encoding = 'UTF8';

TRUNCATE TABLE courses RESTART IDENTITY CASCADE;

INSERT INTO courses (name, category, duration_months, level, price, description, icon) VALUES
  ('Web Development',          'development', 6, 'Beginner',     300, 'Build responsive websites with HTML, CSS, Tailwind and JavaScript.', '🌐'),
  ('Python Basics',            'development', 3, 'Beginner',     200, 'Learn variables, loops, functions and build a simple Telegram bot.', '🐍'),
  ('UI/UX Design',             'design',      4, 'Beginner',     250, 'Learn layout, typography, user research and prototyping in Figma.', '🎨'),
  ('Java Fundamentals',        'development', 5, 'Beginner',     280, 'Understand object-oriented programming and write Java applications.', '☕'),
  ('Data Analytics',           'data',        4, 'Beginner',     270, 'Work with spreadsheets, SQL and basic data visualisation.', '📊'),
  ('Graphic Design',           'design',      3, 'Beginner',     220, 'Explore visual communication, colour, composition and branding.', '🖌️'),
  ('Frontend Advanced',        'development', 3, 'Advanced',     320, 'Improve your JavaScript skills and build interactive interfaces.', '🧩'),
  ('SQL for Beginners',        'data',        2, 'Beginner',     180, 'Learn how to create tables, retrieve information and use SQL queries.', '🗄️'),
  ('Node.js and Express',      'development', 4, 'Intermediate', 340, 'Build servers and REST APIs with Node.js, Express and PostgreSQL.', '⚙️'),
  ('Machine Learning Basics',  'data',        5, 'Intermediate', 360, 'Prepare data and train your first prediction models with Python.', '🤖'),
  ('Product Design Workshop',  'design',      3, 'Intermediate', 300, 'Take a small project from user interviews to a finished prototype.', '📐'),
  ('Git and GitHub Essentials','development', 1, 'Beginner',      90, 'Save your work with Git, collaborate on GitHub and publish your site.', '🔀');


-- Additional memberships let the same course match multiple selected categories.
INSERT INTO course_categories (course_id, category) VALUES
  (1, 'design'),
  (2, 'data'),
  (3, 'development'),
  (4, 'data'),
  (5, 'development'),
  (6, 'development'),
  (7, 'design'),
  (8, 'development'),
  (9, 'data'),
  (10, 'development'),
  (11, 'data'),
  (12, 'data');
