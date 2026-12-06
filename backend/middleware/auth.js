// Put in front of any route only the owner may use.
const { verifyToken } = require('../services/authService');

module.exports = function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Please log in.' });
  try {
    verifyToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'Login expired. Please log in again.' });
  }
};
