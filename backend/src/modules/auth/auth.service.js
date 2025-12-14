// src/modules/auth/auth.service.js
const jwt = require('jsonwebtoken');
const config = require('../../config/env');
const { hashPassword, comparePassword } = require('../../utils/password');
const { signAccessToken, signRefreshToken } = require('../../utils/jwt');
const authRepository = require('./auth.repository');

function createError(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function register(payload) {
  const { email, password } = payload;

  if (!email || !password) {
    throw createError('Email y contraseña son obligatorios', 400);
  }

  const existing = await authRepository.findUserByEmail(email);
  if (existing) {
    throw createError('El email ya está registrado', 409);
  }

  const passwordHash = await hashPassword(password);

  const user = await authRepository.createUser({
    email,
    passwordHash,
    role: 'customer',
  });

  // Opcional: auto-login después de registrarse
  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id, role: user.role });

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
}

async function login(payload) {
  const { email, password } = payload;

  if (!email || !password) {
    throw createError('Email y contraseña son obligatorios', 400);
  }

  const user = await authRepository.findUserByEmail(email);
  if (!user) {
    throw createError('Credenciales inválidas', 401);
  }

  const isValid = await comparePassword(password, user.password_hash);
  if (!isValid) {
    throw createError('Credenciales inválidas', 401);
  }

  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id, role: user.role });

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
}

async function refreshToken(payload) {
  const { refreshToken } = payload;

  if (!refreshToken) {
    throw createError('Refresh token requerido', 400);
  }

  try {
    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);

    // Podrías validar que el usuario siga existiendo en DB:
    const user = await authRepository.findUserByEmail(decoded.email || null);

    // Si no guardamos email en el token, al menos verificamos el id:
    // const user = await userRepository.findById(decoded.sub);

    // Por simplicidad asumimos que el usuario existe.
    const newAccessToken = signAccessToken({ sub: decoded.sub, role: decoded.role });

    return {
      accessToken: newAccessToken,
    };
  } catch (err) {
    throw createError('Refresh token inválido o expirado', 401);
  }
}

module.exports = {
  register,
  login,
  refreshToken,
};
