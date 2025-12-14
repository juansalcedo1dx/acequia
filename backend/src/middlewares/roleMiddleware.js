// src/middlewares/roleMiddleware.js

function roleMiddleware(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      const err = new Error('Usuario no autenticado');
      err.status = 401;
      return next(err);
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      const err = new Error('No tienes permisos para esta operación');
      err.status = 403;
      return next(err);
    }

    next();
  };
}

module.exports = {
  roleMiddleware,
};
