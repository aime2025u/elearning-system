const express = require('express');
const pool = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// List all courses (public catalog)
router.get('/', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.id, c.title, c.description, u.name AS instructor_name, c.created_at
     FROM courses c JOIN users u ON c.instructor_id = u.id
     ORDER BY c.created_at DESC`
  );
  res.json({ courses: rows });
});

// Get single course with lessons
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const [courseRows] = await pool.query(
    `SELECT c.id, c.title, c.description, u.name AS instructor_name, c.instructor_id
     FROM courses c JOIN users u ON c.instructor_id = u.id WHERE c.id = ?`, [id]
  );
  if (!courseRows.length) return res.status(404).json({ error: 'Course not found' });

  const [lessons] = await pool.query(
    'SELECT id, title, position FROM lessons WHERE course_id = ? ORDER BY position', [id]
  );
  res.json({ course: courseRows[0], lessons });
});

// Create course (instructor/admin only)
router.post('/', requireAuth, requireRole('instructor', 'admin'), async (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const [result] = await pool.query(
    'INSERT INTO courses (title, description, instructor_id) VALUES (?, ?, ?)',
    [title, description || '', req.user.id]
  );
  res.status(201).json({ id: result.insertId, title, description });
});

// Update course (owner instructor or admin)
router.put('/:id', requireAuth, requireRole('instructor', 'admin'), async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;
  const [[course]] = [(await pool.query('SELECT instructor_id FROM courses WHERE id = ?', [id]))[0]];
  if (!course) return res.status(404).json({ error: 'Course not found' });
  if (req.user.role !== 'admin' && course.instructor_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your course' });
  }
  await pool.query('UPDATE courses SET title = ?, description = ? WHERE id = ?', [title, description, id]);
  res.json({ message: 'Course updated' });
});

// Delete course
router.delete('/:id', requireAuth, requireRole('instructor', 'admin'), async (req, res) => {
  const { id } = req.params;
  const [[course]] = [(await pool.query('SELECT instructor_id FROM courses WHERE id = ?', [id]))[0]];
  if (!course) return res.status(404).json({ error: 'Course not found' });
  if (req.user.role !== 'admin' && course.instructor_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your course' });
  }
  await pool.query('DELETE FROM courses WHERE id = ?', [id]);
  res.json({ message: 'Course deleted' });
});

// Courses created by the logged-in instructor
router.get('/mine/list', requireAuth, requireRole('instructor', 'admin'), async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM courses WHERE instructor_id = ? ORDER BY created_at DESC', [req.user.id]);
  res.json({ courses: rows });
});

module.exports = router;
