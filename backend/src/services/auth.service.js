const prisma = require('../utils/prisma');

const bcrypt = require('bcryptjs');
const { signAccess, signRefresh, verifyRefresh } = require('../utils/jwt');

async function register({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true },
  });
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.deletedAt)
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid)
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  return _issueTokens(user);
}

async function refresh(oldToken) {
  let payload;
  try { payload = verifyRefresh(oldToken); }
  catch { throw Object.assign(new Error('Invalid refresh token'), { status: 401 }); }

  const stored = await prisma.refreshToken.findUnique({ where: { token: oldToken } });
  if (!stored || stored.revoked || stored.expiresAt < new Date())
    throw Object.assign(new Error('Refresh token expired or revoked'), { status: 401 });

  // Rotate: revoke old token
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });

  const user = await prisma.user.findUnique({ where: { id: payload.id } });
  if (!user || user.deletedAt)
    throw Object.assign(new Error('User not found'), { status: 401 });

  return _issueTokens(user);
}

async function logout(userId, refreshToken) {
  if (!refreshToken) return;
  await prisma.refreshToken.updateMany({
    where: { userId, token: refreshToken, revoked: false },
    data: { revoked: true },
  });
}

async function _issueTokens(user) {
  const payload      = { id: user.id, email: user.email };
  const accessToken  = signAccess(payload);
  const refreshToken = signRefresh(payload);
  const expiresAt    = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt },
  });

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, name: user.name, email: user.email },
  };
}

module.exports = { register, login, refresh, logout };
