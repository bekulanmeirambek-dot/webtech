-- CodeStart sample data: 12 real courses for the "courses" table.
-- Running this file again first empties the table, so the cards never get duplicated.

SET client_encoding = 'UTF8';

TRUNCATE TABLE courses RESTART IDENTITY;

INSERT INTO courses (name, category, categories, duration_months, level, price, description, icon) VALUES
  ('Web Development',          'development', ARRAY['development', 'design']::VARCHAR(30)[], 6, 'Beginner',     300, 'Build responsive websites with HTML, CSS, Tailwind and JavaScript.', '🌐'),
  ('Python Basics',            'development', ARRAY['development', 'data']::VARCHAR(30)[], 3, 'Beginner',     200, 'Learn variables, loops, functions and build a simple Telegram bot.', '🐍'),
  ('UI/UX Design',             'design',      ARRAY['design', 'development']::VARCHAR(30)[], 4, 'Beginner',     250, 'Learn layout, typography, user research and prototyping in Figma.', '🎨'),
  ('Java Fundamentals',        'development', ARRAY['development', 'data']::VARCHAR(30)[], 5, 'Beginner',     280, 'Understand object-oriented programming and write Java applications.', '☕'),
  ('Data Analytics',           'data',        ARRAY['data', 'design']::VARCHAR(30)[], 4, 'Beginner',     270, 'Work with spreadsheets, SQL and basic data visualisation.', '📊'),
  ('Graphic Design',           'design',      ARRAY['design', 'development']::VARCHAR(30)[], 3, 'Beginner',     220, 'Explore visual communication, colour, composition and branding.', '🖌️'),
  ('Frontend Advanced',        'development', ARRAY['development', 'design']::VARCHAR(30)[], 3, 'Intermediate', 320, 'Improve your JavaScript skills and build interactive interfaces.', '🧩'),
  ('SQL for Beginners',        'data',        ARRAY['data', 'design']::VARCHAR(30)[], 2, 'Beginner',     180, 'Learn how to create tables, retrieve information and use SQL queries.', '🗄️'),
  ('Node.js and Express',      'development', ARRAY['development', 'data']::VARCHAR(30)[], 4, 'Advanced',    340, 'Build servers and REST APIs with Node.js, Express and PostgreSQL.', '⚙️'),
  ('Machine Learning Basics',  'data',        ARRAY['data', 'design']::VARCHAR(30)[], 5, 'Intermediate', 360, 'Prepare data and train your first prediction models with Python.', '🤖'),
  ('Product Design Workshop',  'design',      ARRAY['design', 'data']::VARCHAR(30)[], 3, 'Intermediate', 300, 'Take a small project from user interviews to a finished prototype.', '📐'),
  ('Git and GitHub Essentials','development', ARRAY['development', 'data']::VARCHAR(30)[], 1, 'Beginner',      90, 'Save your work with Git, collaborate on GitHub and publish your site.', '🔀');
