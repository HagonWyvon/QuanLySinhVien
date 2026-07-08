const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { validateClass } = require('../utils/validate');
const { requireAuth } = require('../middleware/auth');

// GET /classes
router.get('/', requireAuth(), (req, res) => res.json(store.classes));

// GET /classes/:id  -> includes list of students in the class
router.get('/:id', requireAuth(), (req, res) => {
  const cls = store.classes.find((c) => c.id === req.params.id);
  if (!cls) return res.status(404).json({ error: 'Không tìm thấy lớp học.' });
  
  let studentsInClass = store.students.filter((s) => s.classId === cls.id);
  
  // Nếu là sinh viên, chỉ thấy bạn bè trong lớp nhưng có thể ẩn thông tin cá nhân của bạn,
  // nhưng bài toán đơn giản thì trả về hết cũng được.
  
  res.json({ ...cls, studentCount: studentsInClass.length, students: studentsInClass });
});

// POST /classes
router.post('/', requireAuth(['teacher']), (req, res) => {
  const errors = validateClass(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const cls = { id: store.genId(), ...req.body };
  store.classes.push(cls);
  res.status(201).json(cls);
});

// PUT /classes/:id
router.put('/:id', requireAuth(['teacher']), (req, res) => {
  const index = store.classes.findIndex((c) => c.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Không tìm thấy lớp học.' });

  const errors = validateClass(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ errors });

  store.classes[index] = { ...store.classes[index], ...req.body, id: store.classes[index].id };
  res.json(store.classes[index]);
});

// DELETE /classes/:id
router.delete('/:id', requireAuth(['teacher']), (req, res) => {
  const exists = store.classes.some((c) => c.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Không tìm thấy lớp học.' });

  const inUse = store.students.some((s) => s.classId === req.params.id);
  if (inUse) {
    return res.status(400).json({ error: 'Không thể xóa: vẫn còn sinh viên thuộc lớp này.' });
  }

  store.classes = store.classes.filter((c) => c.id !== req.params.id);
  res.json({ message: 'Đã xóa lớp học.' });
});

module.exports = router;
