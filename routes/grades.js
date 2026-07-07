const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { validateGrade } = require('../utils/validate');

// GET /grades  (supports optional ?studentId= filter)
router.get('/', (req, res) => {
  const { studentId } = req.query;
  const result = studentId
    ? store.grades.filter((g) => g.studentId === studentId)
    : store.grades;
  res.json(result);
});

// POST /grades
router.post('/', (req, res) => {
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
router.put('/:id', (req, res) => {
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
router.delete('/:id', (req, res) => {
  const exists = store.grades.some((g) => g.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Không tìm thấy điểm.' });

  store.grades = store.grades.filter((g) => g.id !== req.params.id);
  res.json({ message: 'Đã xóa điểm.' });
});

module.exports = router;
