const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const studentsRouter = require('./routes/students');
const classesRouter = require('./routes/classes');
const gradesRouter = require('./routes/grades');
const searchRouter = require('./routes/search');
const summaryRouter = require('./routes/summary');
const authRouter = require('./routes/auth');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.get('/', (req, res) => {
  res.json({
    message: 'Student Management API',
    endpoints: [
      'GET/POST /students', 'GET/PUT/DELETE /students/:id', 'GET /students/:id/transcript',
      'GET/POST /classes', 'GET/PUT/DELETE /classes/:id',
      'GET/POST /grades', 'PUT/DELETE /grades/:id',
      'GET /search?query=',
      'GET /summary',
    ],
  });
});

app.use('/auth', authRouter);
app.use('/students', studentsRouter);
app.use('/classes', classesRouter);
app.use('/grades', gradesRouter);
app.use('/search', searchRouter);
app.use('/summary', summaryRouter);

// 404 fallback
app.use((req, res) => res.status(404).json({ error: 'Route không tồn tại.' }));

// Basic error handler (catches thrown errors from sync code / next(err))
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Lỗi máy chủ.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

module.exports = app;
