const router = require('express').Router();
const ctrl   = require('../controllers/wompiController');

router.post('/signature',           ctrl.getSignature);
router.get('/sync/:transactionId',  ctrl.syncTransaction);
router.post('/webhook',             ctrl.webhook);

module.exports = router;
