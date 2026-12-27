const router = require('express').Router();
const { getAll, create, updateStatus, remove } = require('../controllers/penukaranController');
const { verifyToken, onlyWarga, onlyPetugas } = require('../middleware/auth');

router.get('/', verifyToken, getAll);
router.post('/', verifyToken, onlyWarga, create);
router.put('/:id/status', verifyToken, onlyPetugas, updateStatus);
router.delete('/:id', verifyToken, onlyPetugas, remove);

module.exports = router;