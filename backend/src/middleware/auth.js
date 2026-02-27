const { verifyAccess } = require('../utils/jwt');
const { fail } = require('../utils/apiResponse');
const verifyAccessToken = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return fail(res,'Access token required',401);
  try { req.user = verifyAccess(header.split(' ')[1]); next(); }
  catch { return fail(res,'Invalid or expired access token',401); }
};
module.exports = { verifyAccessToken };
