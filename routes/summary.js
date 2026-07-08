const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { computeStudentStats, classify } = require('../utils/gpa');
const { requireAuth } = require('../middleware/auth');

// GET /summary -> tổng số sinh viên, số lượng theo lớp, xếp loại học lực toàn trường
router.get('/', requireAuth(), (req, res) => {
  const byClass = store.students.reduce((acc, s) => {
    const cls = store.classes.find((c) => c.id === s.classId);
    const label = cls ? cls.name : 'Chưa xếp lớp';
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, {});

  const classificationCounts = { 'Giỏi': 0, 'Khá': 0, 'Trung bình': 0, 'Yếu': 0, 'Chưa có điểm': 0 };
  let sumAllAverages = 0;
  let countWithGrades = 0;

  store.students.forEach((s) => {
    const { average } = computeStudentStats(s.id, store.grades);
    if (average === null) {
      classificationCounts['Chưa có điểm'] += 1;
    } else {
      classificationCounts[classify(average)] += 1;
      sumAllAverages += average;
      countWithGrades += 1;
    }
  });

  res.json({
    totalStudents: store.students.length,
    totalClasses: store.classes.length,
    byClass,
    academicClassification: classificationCounts,
    schoolAverage: countWithGrades ? Math.round((sumAllAverages / countWithGrades) * 100) / 100 : null,
  });
});

module.exports = router;
