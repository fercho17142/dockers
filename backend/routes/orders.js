const router = require('express').Router();
const ctrl   = require('../controllers/orderController');

router.post('/',     ctrl.create);
router.get('/:ref',  ctrl.getByReference);

module.exports = router;
