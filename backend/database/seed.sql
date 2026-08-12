USE elearning;
-- password for all seed users is: password123
INSERT INTO users (name, email, password_hash, role) VALUES
('Admin User', 'admin@example.com', '$2b$10$KvNY.PLE3/.uAABpNSlAXud/tqjLgccDijuxfYbepNoMR5XC38yCa', 'admin'),
('Jane Instructor', 'jane@example.com', '$2b$10$KvNY.PLE3/.uAABpNSlAXud/tqjLgccDijuxfYbepNoMR5XC38yCa', 'instructor'),
('Sam Student', 'sam@example.com', '$2b$10$KvNY.PLE3/.uAABpNSlAXud/tqjLgccDijuxfYbepNoMR5XC38yCa', 'student');

INSERT INTO courses (title, description, instructor_id) VALUES
('Intro to Web Development', 'Learn HTML, CSS and JavaScript from scratch.', 2),
('Node.js for Beginners', 'Build backend APIs with Node.js and Express.', 2);

INSERT INTO lessons (course_id, title, content, position) VALUES
(1, 'What is HTML?', 'HTML structures web content using tags and elements.', 1),
(1, 'Styling with CSS', 'CSS controls layout, color, and typography.', 2),
(1, 'JavaScript Basics', 'JavaScript adds interactivity to web pages.', 3),
(2, 'Setting up Node.js', 'Install Node.js and initialize a project with npm.', 1),
(2, 'Building an Express server', 'Create routes and handle HTTP requests.', 2);

INSERT INTO quizzes (course_id, title) VALUES
(1, 'Web Basics Quiz');

INSERT INTO quiz_questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_option) VALUES
(1, 'What does HTML stand for?', 'Hyper Trainer Markup Language', 'HyperText Markup Language', 'HighText Markup Language', 'None of these', 'B'),
(1, 'Which tag is used for the largest heading?', '<h6>', '<heading>', '<h1>', '<head>', 'C');
