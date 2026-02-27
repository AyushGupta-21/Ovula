const router = require('express').Router();
const { verifyAccessToken } = require('../middleware/auth');
const ctrl = require('../controllers/cycle.controller');
router.use(verifyAccessToken);
router.get('/',       ctrl.getAll);
router.post('/',      ctrl.create);
router.put('/:id',    ctrl.update);
router.delete('/:id', ctrl.remove);
module.exports = router;
