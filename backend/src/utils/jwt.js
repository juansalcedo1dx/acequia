// src/utils/jwt.js
const jwt = require('jsonwebtoken');
const config = require('../config/env');

function signAccessToken(payload, options = {}) {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: '15m',
    ...options,
  });
}

function signRefreshToken(payload, options = {}) {
  return jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: '7d',
    ...options,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, config.jwt.secret);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
};
