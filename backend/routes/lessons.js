const express = require('express');
const pool = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

async function ownsCourse(userId, role, courseId) {
  if (role === 'admin') return true;
  const [[course]] = [(await pool.query('SELECT instructor_id FROM courses WHERE id = ?', [courseId]))[0]];
  return course && course.instructor_id === userId;
}

// Get a single lesson (must be enrolled or be the owning instructor/admin)
router.get('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query('SELECT * FROM lessons WHERE id = ?', [id]);
  if (!rows.length) return res.status(404).json({ error: 'Lesson not found' });
  const lesson = rows[0];

  if (req.user.role === 'student') {
    const [enr] = await pool.query(
      'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
      [req.user.id, lesson.course_id]
    );
    if (!enr.length) return res.status(403).json({ error: 'Enroll in this course to view the lesson' });
  }
  res.json({ lesson });
});

// Add lesson to a course (instructor who owns it, or admin)
router.post('/', requireAuth, requireRole('instructor', 'admin'), async (req, res) => {
  const { course_id, title, content, position } = req.body;
  if (!course_id || !title) return res.status(400).json({ error: 'course_id and title are required' });
  if (!(await ownsCourse(req.user.id, req.user.role, course_id))) {
    return res.status(403).json({ error: 'Not your course' });
  }
  const [result] = await pool.query(
    'INSERT INTO lessons (course_id, title, content, position) VALUES (?, ?, ?, ?)',
    [course_id, title, content || '', position || 0]
  );
  res.status(201).json({ id: result.insertId, title });
});

// Delete a lesson
router.delete('/:id', requireAuth, requireRole('instructor', 'admin'), async (req, res) => {
  const { id } = req.params;
  const [[lesson]] = [(await pool.query('SELECT course_id FROM lessons WHERE id = ?', [id]))[0]];
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  if (!(await ownsCourse(req.user.id, req.user.role, lesson.course_id))) {
    return res.status(403).json({ error: 'Not your course' });
  }
  await pool.query('DELETE FROM lessons WHERE id = ?', [id]);
  res.json({ message: 'Lesson deleted' });
});

module.exports = router;
