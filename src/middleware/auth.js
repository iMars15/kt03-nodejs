const { verifyAccess } = require('../utils/jwt');

function authenticate(req, res, next) {
  try {
    const header = req.get('authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Требуется авторизация' });
    req.user = verifyAccess(token);
    next();
  } catch {
    res.status(401).json({ error: 'Недействительный токен' });
  }
}

module.exports = { authenticate };
