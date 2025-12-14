// TODO: integrate express-rate-limit later
function rateLimiter(req, res, next) {
  next();
}

module.exports = { rateLimiter };
