const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { validateStudent } = require('../utils/validate');
const { computeStudentStats } = require('../utils/gpa');
const { requireAuth } = require('../middleware/auth');

// GET /students  (supports optional ?classId= filter)
router.get('/', requireAuth(), (req, res) => {
  if (req.session.role === 'student') {
    // Sinh viên chỉ thấy chính mình
    const result = store.students.filter(s => s.id === req.session.studentId);
    return res.json(result);
  }

  const { classId } = req.query;
  const result = classId
    ? store.students.filter((s) => s.classId === classId)
    : store.students;
  res.json(result);
});

// GET /students/:id
router.get('/:id', requireAuth(), (req, res) => {
  if (req.session.role === 'student' && req.session.studentId !== req.params.id) {
    return res.status(403).json({ error: 'Bạn không có quyền xem thông tin sinh viên khác.' });
  }

  const student = store.students.find((s) => s.id === req.params.id);
  if (!student) return res.status(404).json({ error: 'Không tìm thấy sinh viên.' });
  res.json(student);
});

// GET /students/:id/transcript  -> thông tin + điểm + xếp loại
router.get('/:id/transcript', requireAuth(), (req, res) => {
  if (req.session.role === 'student' && req.session.studentId !== req.params.id) {
    return res.status(403).json({ error: 'Bạn không có quyền xem bảng điểm sinh viên khác.' });
  }

  const student = store.students.find((s) => s.id === req.params.id);
  if (!student) return res.status(404).json({ error: 'Không tìm thấy sinh viên.' });
  const stats = computeStudentStats(student.id, store.grades);
  res.json({ ...student, ...stats });
});

// POST /students
router.post('/', requireAuth(['teacher']), (req, res) => {
  const errors = validateStudent(req.body);
  if (errors.length) return res.status(400).json({ errors });

  if (req.body.classId && !store.classes.find((c) => c.id === req.body.classId)) {
    return res.status(400).json({ errors: ['classId không tồn tại.'] });
  }

  const student = { id: store.genId(), ...req.body };
  store.students.push(student);

  // Tạo tài khoản đăng nhập cho sinh viên
  // Email có thể dùng làm username nếu có, nếu không thì dùng mã sinh viên
  let username = 'sv' + student.id;
  
  // Update the demo student account studentId if this is the first student being added
  let demoUser = store.users.find(u => u.username === 'sinhvien01' && u.studentId === null);
  if (demoUser) {
    demoUser.studentId = student.id;
  } else {
    store.users.push({
      id: store.genId(),
      username: username,
      password: '123456', // Mặc định
      role: 'student',
      displayName: student.fullName,
      studentId: student.id
    });
  }

  res.status(201).json(student);
});

// PUT /students/:id
router.put('/:id', requireAuth(['teacher']), (req, res) => {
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
router.delete('/:id', requireAuth(['teacher']), (req, res) => {
  const exists = store.students.some((s) => s.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Không tìm thấy sinh viên.' });

  store.students = store.students.filter((s) => s.id !== req.params.id);
  // Also remove that student's grades to keep data consistent.
  const remainingGrades = store.grades.filter((g) => g.studentId !== req.params.id);
  store.grades.length = 0;
  store.grades.push(...remainingGrades);
  
  // Remove user account
  store.users = store.users.filter(u => u.studentId !== req.params.id);

  res.json({ message: 'Đã xóa sinh viên.' });
});

module.exports = router;
