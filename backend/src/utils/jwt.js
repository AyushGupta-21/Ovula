const jwt = require('jsonwebtoken');
const env = require('../config/env');
const signAccess   = (p) => jwt.sign(p, env.JWT_ACCESS_SECRET,  { expiresIn: env.JWT_ACCESS_EXPIRY });
const signRefresh  = (p) => jwt.sign(p, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRY });
const verifyAccess = (t) => jwt.verify(t, env.JWT_ACCESS_SECRET);
const verifyRefresh= (t) => jwt.verify(t, env.JWT_REFRESH_SECRET);
module.exports = { signAccess, signRefresh, verifyAccess, verifyRefresh };
