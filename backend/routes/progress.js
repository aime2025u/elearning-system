const express = require('express');
const pool = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Mark a lesson complete for current student
router.post('/complete', requireAuth, requireRole('student'), async (req, res) => {
  const { lesson_id } = req.body;
  if (!lesson_id) return res.status(400).json({ error: 'lesson_id is required' });
  await pool.query(
    `INSERT INTO progress (user_id, lesson_id, completed, completed_at)
     VALUES (?, ?, 1, NOW())
     ON DUPLICATE KEY UPDATE completed = 1, completed_at = NOW()`,
    [req.user.id, lesson_id]
  );
  res.json({ message: 'Lesson marked complete' });
});

// Get progress for a course (current student)
router.get('/course/:courseId', requireAuth, requireRole('student'), async (req, res) => {
  const { courseId } = req.params;
  const [rows] = await pool.query(
    `SELECT l.id AS lesson_id, l.title, IFNULL(p.completed, 0) AS completed
     FROM lessons l LEFT JOIN progress p ON p.lesson_id = l.id AND p.user_id = ?
     WHERE l.course_id = ? ORDER BY l.position`,
    [req.user.id, courseId]
  );
  res.json({ progress: rows });
});

module.exports = router;
