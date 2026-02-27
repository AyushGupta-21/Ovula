const prisma = require('../utils/prisma');
const asyncWrapper = require('../utils/asyncWrapper');
const { ok, fail } = require('../utils/apiResponse');
const authService = require('../services/auth.service');

// Cross-domain cookie config (Vercel frontend → Render backend are different domains)
// SameSite=None + Secure=true is required for cross-origin cookies
// In local dev (http) we use lax to avoid "SameSite=None requires Secure" browser error
const isProd = process.env.NODE_ENV === 'production';

const COOKIE_OPTS = {
  httpOnly:  true,
  secure:    isProd,                    // must be true when sameSite='none'
  sameSite:  isProd ? 'none' : 'lax',  // 'none' required for cross-domain in prod
  path:      '/',
  maxAge:    30 * 24 * 60 * 60 * 1000, // 30 days in ms
};

// Must match COOKIE_OPTS exactly (browser won't clear otherwise)
const CLEAR_COOKIE_OPTS = {
  httpOnly:  true,
  secure:    isProd,
  sameSite:  isProd ? 'none' : 'lax',
  path:      '/',
};

exports.register = asyncWrapper(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return fail(res, 'name, email, and password are required');
  if (password.length < 8)
    return fail(res, 'Password must be at least 8 characters');
  const user = await authService.register({ name, email, password });
  ok(res, { user }, 'Account created successfully', 201);
});

exports.login = asyncWrapper(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return fail(res, 'email and password are required');
  const { accessToken, refreshToken, user } = await authService.login({ email, password });
  res.cookie('refreshToken', refreshToken, COOKIE_OPTS);
  ok(res, { accessToken, user }, 'Login successful');
});

exports.refresh = asyncWrapper(async (req, res) => {
  const oldToken = req.cookies?.refreshToken;
  if (!oldToken) return fail(res, 'No refresh token', 401);
  const { accessToken, refreshToken, user } = await authService.refresh(oldToken);
  res.cookie('refreshToken', refreshToken, COOKIE_OPTS);
  ok(res, { accessToken, user }, 'Token refreshed');
});

exports.logout = asyncWrapper(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  await authService.logout(req.user.id, refreshToken);
  res.clearCookie('refreshToken', CLEAR_COOKIE_OPTS);
  ok(res, {}, 'Logged out');
});

exports.me = asyncWrapper(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true, name: true, email: true, langCode: true,
      cycleLength: true, periodLength: true, notifPeriod: true,
      notifFertile: true, notifOvul: true, notifHealth: true,
      avatarUrl: true, createdAt: true,
    },
  });
  if (!user) return fail(res, 'User not found', 404);
  ok(res, { user });
});
