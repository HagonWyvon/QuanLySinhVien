const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { validateStudent } = require('../utils/validate');
const { computeStudentStats } = require('../utils/gpa');

// GET /students  (supports optional ?classId= filter)
router.get('/', (req, res) => {
  const { classId } = req.query;
  const result = classId
    ? store.students.filter((s) => s.classId === classId)
    : store.students;
  res.json(result);
});

// GET /students/:id
router.get('/:id', (req, res) => {
  const student = store.students.find((s) => s.id === req.params.id);
  if (!student) return res.status(404).json({ error: 'Không tìm thấy sinh viên.' });
  res.json(student);
});

// GET /students/:id/transcript  -> thông tin + điểm + xếp loại
router.get('/:id/transcript', (req, res) => {
  const student = store.students.find((s) => s.id === req.params.id);
  if (!student) return res.status(404).json({ error: 'Không tìm thấy sinh viên.' });
  const stats = computeStudentStats(student.id, store.grades);
  res.json({ ...student, ...stats });
});

// POST /students
router.post('/', (req, res) => {
  const errors = validateStudent(req.body);
  if (errors.length) return res.status(400).json({ errors });

  if (req.body.classId && !store.classes.find((c) => c.id === req.body.classId)) {
    return res.status(400).json({ errors: ['classId không tồn tại.'] });
  }

  const student = { id: store.genId(), ...req.body };
  store.students.push(student);
  res.status(201).json(student);
});

// PUT /students/:id
router.put('/:id', (req, res) => {
  const index = store.students.findIndex((s) => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Không tìm thấy sinh viên.' });

  const errors = validateStudent(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ errors });

  if (req.body.classId && !store.classes.find((c) => c.id === req.body.classId)) {
    return res.status(400).json({ errors: ['classId không tồn tại.'] });
  }

  store.students[index] = { ...store.students[index], ...req.body, id: store.students[index].id };
  res.json(store.students[index]);
});

// DELETE /students/:id
router.delete('/:id', (req, res) => {
  const exists = store.students.some((s) => s.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Không tìm thấy sinh viên.' });

  store.students = store.students.filter((s) => s.id !== req.params.id);
  // Also remove that student's grades to keep data consistent.
  const remainingGrades = store.grades.filter((g) => g.studentId !== req.params.id);
  store.grades.length = 0;
  store.grades.push(...remainingGrades);

  res.json({ message: 'Đã xóa sinh viên.' });
});

module.exports = router;
