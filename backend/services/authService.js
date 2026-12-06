// Admin login: check the username/password from .env, issue and check 12-hour tokens.
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const config = require('../config/env');
const safeEqual = require('../utils/safeEqual');

async function checkCredentials(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') return false;
  // check both before deciding, so timing doesn't reveal which one was wrong
  const userOk = safeEqual(username, config.adminUsername);
  const passOk = config.adminPasswordHash
    ? await bcrypt.compare(password, config.adminPasswordHash) // preferred: hashed
    : safeEqual(password, config.adminPassword || ''); // simple option for local testing
  return userOk && passOk;
}

const signToken = () =>
  jwt.sign({ role: 'admin' }, config.jwtSecret, { expiresIn: '12h', algorithm: 'HS256' });

// throws if the token is missing, forged or expired
const verifyToken = (token) => jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });

module.exports = { checkCredentials, signToken, verifyToken };
