// src/middlewares/authMiddleware.js
const { verifyAccessToken } = require('../utils/jwt');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';

  if (!authHeader.startsWith('Bearer ')) {
    const err = new Error('Token de autenticación requerido');
    err.status = 401;
    return next(err);
  }

  const token = authHeader.replace('Bearer ', '').trim();

  try {
    const decoded = verifyAccessToken(token);
    // Ej: { sub: 1, role: 'customer', iat, exp }
    req.user = decoded;
    next();
  } catch (err) {
    const error = new Error('Token inválido o expirado');
    error.status = 401;
    return next(error);
  }
}

module.exports = {
  authMiddleware,
};
