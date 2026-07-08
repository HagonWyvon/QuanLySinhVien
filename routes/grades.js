const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { validateGrade } = require('../utils/validate');
const { requireAuth } = require('../middleware/auth');

// GET /grades  (supports optional ?studentId= filter)
router.get('/', requireAuth(), (req, res) => {
  let result = store.grades;
  
  if (req.session.role === 'student') {
    // Sinh viên chỉ thấy điểm của chính mình
    result = result.filter(g => g.studentId === req.session.studentId);
  } else {
    const { studentId } = req.query;
    if (studentId) {
      result = result.filter((g) => g.studentId === studentId);
    }
  }
  
  res.json(result);
});

// POST /grades
router.post('/', requireAuth(['teacher']), (req, res) => {
  const errors = validateGrade(req.body);
  if (errors.length) return res.status(400).json({ errors });

  if (!store.students.find((s) => s.id === req.body.studentId)) {
    return res.status(400).json({ errors: ['studentId không tồn tại.'] });
  }

  const grade = {
    id: store.genId(),
    studentId: req.body.studentId,
    subject: req.body.subject,
    score: Number(req.body.score),
    semester: req.body.semester || null,
  };
  store.grades.push(grade);
  res.status(201).json(grade);
});

// PUT /grades/:id
router.put('/:id', requireAuth(['teacher']), (req, res) => {
  const index = store.grades.findIndex((g) => g.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Không tìm thấy điểm.' });

  const errors = validateGrade(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ errors });

  const updated = { ...store.grades[index], ...req.body, id: store.grades[index].id };
  if (req.body.score !== undefined) updated.score = Number(req.body.score);
  store.grades[index] = updated;
  res.json(updated);
});

// DELETE /grades/:id
router.delete('/:id', requireAuth(['teacher']), (req, res) => {
  const exists = store.grades.some((g) => g.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Không tìm thấy điểm.' });

  store.grades = store.grades.filter((g) => g.id !== req.params.id);
  res.json({ message: 'Đã xóa điểm.' });
});

module.exports = router;
