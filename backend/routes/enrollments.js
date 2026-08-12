const express = require('express');
const pool = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Enroll current user (student) in a course
router.post('/', requireAuth, requireRole('student'), async (req, res) => {
  const { course_id } = req.body;
  if (!course_id) return res.status(400).json({ error: 'course_id is required' });
  try {
    await pool.query('INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)', [req.user.id, course_id]);
    res.status(201).json({ message: 'Enrolled successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Already enrolled' });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get current user's enrolled courses with progress %
router.get('/mine', requireAuth, requireRole('student'), async (req, res) => {
  const [courses] = await pool.query(
    `SELECT c.id, c.title, c.description,
       (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS total_lessons,
       (SELECT COUNT(*) FROM progress p JOIN lessons l ON p.lesson_id = l.id
          WHERE l.course_id = c.id AND p.user_id = ? AND p.completed = 1) AS completed_lessons
     FROM enrollments e JOIN courses c ON e.course_id = c.id
     WHERE e.user_id = ?`,
    [req.user.id, req.user.id]
  );
  res.json({ courses });
});

module.exports = router;
