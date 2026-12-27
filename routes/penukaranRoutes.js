const router = require('express').Router();
const { getAll, create } = require('../controllers/penukaranController');
const { verifyToken, onlyWarga } = require('../middleware/auth');

router.get('/', verifyToken, getAll);
router.post('/', verifyToken, onlyWarga, create);

module.exports = router;