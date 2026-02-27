const required = ['DATABASE_URL','JWT_ACCESS_SECRET','JWT_REFRESH_SECRET','OPENAI_API_KEY','ALLOWED_ORIGIN'];
required.forEach(k => { if (!process.env[k]) throw new Error(`Missing env var: ${k}`); });
module.exports = {
  PORT:               process.env.PORT || 5000,
  NODE_ENV:           process.env.NODE_ENV || 'development',
  JWT_ACCESS_SECRET:  process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRY:  process.env.JWT_ACCESS_EXPIRY || '15m',
  JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRY || '30d',
  ALLOWED_ORIGIN:     process.env.ALLOWED_ORIGIN,
  OPENAI_API_KEY:     process.env.OPENAI_API_KEY,
  COOKIE_SECURE:      process.env.COOKIE_SECURE === 'true',
};
