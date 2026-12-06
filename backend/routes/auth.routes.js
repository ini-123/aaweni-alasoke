// Admin login.   (mounted at /api/admin)
const express = require('express');
const { checkCredentials, signToken } = require('../services/authService');
const requireAdmin = require('../middleware/auth');
const { loginLimiter } = require('../middleware/security');
const wrap = require('../utils/asyncHandler');

const router = express.Router();

router.post(
  '/login',
  loginLimiter,
  wrap(async (req, res) => {
    const { username, password } = req.body || {};
    if (!(await checkCredentials(username, password))) {
      return res.status(401).json({ error: 'Wrong username or password.' });
    }
    res.json({ token: signToken(), expiresInHours: 12 });
  }),
);

// lets the admin page check "is my saved token still good?"
router.get('/me', requireAdmin, (req, res) => res.json({ ok: true }));

module.exports = router;
