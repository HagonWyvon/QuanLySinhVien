const store = require('../data/store');

/**
 * Lấy token từ header Authorization: Bearer <token>
 */
function extractToken(req) {
  const auth = req.headers['authorization'] || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

/**
 * Middleware factory.
 * roles: mảng role được phép, ví dụ ['teacher'] hoặc ['teacher','student']
 * Nếu roles rỗng => chỉ cần đăng nhập, không phân biệt role.
 */
function requireAuth(roles = []) {
  return (req, res, next) => {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Chưa đăng nhập. Vui lòng cung cấp token.' });
    }

    const session = store.sessions.get(token);
    if (!session) {
      return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
    }

    if (roles.length > 0 && !roles.includes(session.role)) {
      return res.status(403).json({ error: 'Bạn không có quyền thực hiện thao tác này.' });
    }

    // Gắn thông tin session vào request để các route dùng tiếp
    req.session = session;
    next();
  };
}

module.exports = { requireAuth, extractToken };
