const express = require('express');
const pool = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get quiz questions for a course (options only, no answers revealed)
router.get('/course/:courseId', requireAuth, async (req, res) => {
  const { courseId } = req.params;
  const [quizzes] = await pool.query('SELECT id, title FROM quizzes WHERE course_id = ?', [courseId]);
  if (!quizzes.length) return res.json({ quiz: null, questions: [] });
  const quiz = quizzes[0];
  const [questions] = await pool.query(
    'SELECT id, question, option_a, option_b, option_c, option_d FROM quiz_questions WHERE quiz_id = ?',
    [quiz.id]
  );
  res.json({ quiz, questions });
});

// Submit answers, get graded automatically
router.post('/:quizId/submit', requireAuth, requireRole('student'), async (req, res) => {
  const { quizId } = req.params;
  const { answers } = req.body; // { questionId: 'A' }
  const [questions] = await pool.query('SELECT id, correct_option FROM quiz_questions WHERE quiz_id = ?', [quizId]);

  let score = 0;
  questions.forEach(q => {
    if (answers[q.id] && answers[q.id].toUpperCase() === q.correct_option) score++;
  });

  await pool.query(
    'INSERT INTO quiz_results (user_id, quiz_id, score, total) VALUES (?, ?, ?, ?)',
    [req.user.id, quizId, score, questions.length]
  );
  res.json({ score, total: questions.length });
});

module.exports = router;
