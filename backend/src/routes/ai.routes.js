const router = require('express').Router();
const { verifyAccessToken } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const ctrl = require('../controllers/ai.controller');
router.post('/chat', verifyAccessToken, aiLimiter, ctrl.chat);
module.exports = router;
