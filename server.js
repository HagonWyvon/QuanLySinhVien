const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

let students = [];
let classes = [];

// Student CRUD
app.get('/students', (req, res) => res.json(students));

app.post('/students', (req, res) => {
  const student = { id: Date.now().toString(), ...req.body };
  students.push(student);
  res.json(student);
});

app.put('/students/:id', (req, res) => {
  const index = students.findIndex(s => s.id === req.params.id);
  if (index !== -1) {
    students[index] = { ...students[index], ...req.body };
    res.json(students[index]);
  } else res.status(404).send('Not found');
});

app.delete('/students/:id', (req, res) => {
  students = students.filter(s => s.id !== req.params.id);
  res.send('Deleted');
});

// Search
app.get('/search', (req, res) => {
  const { query } = req.query;
  const result = students.filter(s => 
    s.id.includes(query) || 
    s.fullName.toLowerCase().includes(query.toLowerCase()) ||
    s.class?.toLowerCase().includes(query.toLowerCase())
  );
  res.json(result);
});

// Classes
app.get('/classes', (req, res) => res.json(classes));

app.post('/classes', (req, res) => {
  classes.push(req.body);
  res.json(req.body);
});

// Summary
app.get('/summary', (req, res) => {
  res.json({
    totalStudents: students.length,
    byClass: students.reduce((acc, s) => {
      acc[s.class] = (acc[s.class] || 0) + 1;
      return acc;
    }, {})
  });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
