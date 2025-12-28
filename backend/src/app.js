// src/app.js
const express = require('express');
const path = require('path');
const cors = require('cors');
const compression = require('compression');
const helmet = require('helmet');

const apiRouter = require('./routes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

/* =========================
 * Middlewares base
 * ========================= */
app.use(helmet({
  contentSecurityPolicy: false,
}));

app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =========================
 * API (siempre primero)
 * ========================= */
app.use('/api', apiRouter);

/* =========================
 * Frontend estático (SOLO producción)
 * ========================= */
if (process.env.NODE_ENV === 'production') {
  const publicPath = path.resolve(__dirname, '..', 'public');

  // Servir archivos estáticos (Vue dist)
  app.use(express.static(publicPath));

  // Fallback SPA: cualquier ruta que no sea /api
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    return res.sendFile(path.join(publicPath, 'index.html'));
  });
}

/* =========================
 * Error handler (siempre al final)
 * ========================= */
app.use(errorHandler);

module.exports = app;
