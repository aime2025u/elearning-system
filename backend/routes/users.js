const express = require('express');
const pool = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Admin: list all users
router.get('/', requireAuth, requireRole('admin'), async (req, res) => {
  const [rows] = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
  res.json({ users: rows });
});

// Admin: change a user's role
router.put('/:id/role', requireAuth, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  if (!['student', 'instructor', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }
  await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  res.json({ message: 'Role updated' });
});

// Admin: delete a user
router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.json({ message: 'User deleted' });
});

// Admin: site stats for dashboard
router.get('/stats/summary', requireAuth, requireRole('admin'), async (req, res) => {
  const [[{ userCount }]] = await pool.query('SELECT COUNT(*) AS userCount FROM users');
  const [[{ courseCount }]] = await pool.query('SELECT COUNT(*) AS courseCount FROM courses');
  const [[{ enrollmentCount }]] = await pool.query('SELECT COUNT(*) AS enrollmentCount FROM enrollments');
  res.json({ userCount, courseCount, enrollmentCount });
});

module.exports = router;
