const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { requireAuth, extractToken } = require('../middleware/auth');
const crypto = require('crypto'); // For generating tokens

// Helper to generate a random token
const generateToken = () => crypto.randomBytes(32).toString('hex');

// POST /auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Vui lòng nhập tên đăng nhập và mật khẩu.' });
  }

  const user = store.users.find((u) => u.username === username && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không chính xác.' });
  }

  const token = generateToken();
  const session = {
    userId: user.id,
    role: user.role,
    studentId: user.studentId,
    createdAt: Date.now()
  };

  store.sessions.set(token, session);

  // Trả về thông tin không bao gồm password
  const userInfo = { id: user.id, username: user.username, role: user.role, displayName: user.displayName, studentId: user.studentId };
  res.json({ token, user: userInfo });
});

// POST /auth/logout
router.post('/logout', (req, res) => {
  const token = extractToken(req);
  if (token) {
    store.sessions.delete(token);
  }
  res.json({ message: 'Đăng xuất thành công.' });
});

// GET /auth/me - Check current session
router.get('/me', requireAuth(), (req, res) => {
  const user = store.users.find(u => u.id === req.session.userId);
  if (!user) {
     return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
  }
  const userInfo = { id: user.id, username: user.username, role: user.role, displayName: user.displayName, studentId: user.studentId };
  res.json({ user: userInfo });
});

module.exports = router;
