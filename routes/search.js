const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { requireAuth } = require('../middleware/auth');

// GET /search?query=...  -> tìm theo mã sinh viên, họ tên, hoặc tên lớp
router.get('/', requireAuth(), (req, res) => {
  const { query } = req.query;
  if (!query || !query.trim()) {
    return res.status(400).json({ error: 'Thiếu tham số "query".' });
  }
  const q = query.toLowerCase().trim();

  let result = store.students.filter((s) => {
    const cls = store.classes.find((c) => c.id === s.classId);
    return (
      s.id.toLowerCase().includes(q) ||
      (s.fullName || '').toLowerCase().includes(q) ||
      (cls?.name || '').toLowerCase().includes(q)
    );
  });
  
  if (req.session.role === 'student') {
      result = result.filter(s => s.id === req.session.studentId);
  }

  res.json(result);
});

module.exports = router;
