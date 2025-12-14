function validationMiddleware(validator) {
  return (req, res, next) => {
    const { error } = validator(req.body);
    if (error) {
      return res.status(400).json({ message: error.details?.[0]?.message || 'Validation error' });
    }
    next();
  };
}

module.exports = { validationMiddleware };
