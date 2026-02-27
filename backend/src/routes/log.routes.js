const router = require('express').Router();
const { verifyAccessToken } = require('../middleware/auth');
const ctrl = require('../controllers/log.controller');
router.use(verifyAccessToken);
router.get('/',         ctrl.getAll);
router.get('/:date',    ctrl.getOne);
router.post('/',        ctrl.upsert);
router.delete('/:date', ctrl.remove);
module.exports = router;
