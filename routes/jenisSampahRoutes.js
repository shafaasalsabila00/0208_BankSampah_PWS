const express = require('express');
const { verifyToken, onlyPetugas } = require('../middleware/auth');
const { getAll, create, update } = require('../controllers/jenisSampahController');

const router = express.Router();

router.get('/', verifyToken, onlyPetugas, getAll);
router.post('/', verifyToken, onlyPetugas, create);
router.put('/:id', verifyToken, onlyPetugas, update);

module.exports = router;