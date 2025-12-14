require('dotenv').config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  db: {
    url: process.env.DATABASE_URL || 'postgres://user:password@db:5432/ecommerce_db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'change_me_in_production',
    expiresIn: '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'change_refresh_in_production',
    refreshExpiresIn: '7d',
  },
};

module.exports = config;
