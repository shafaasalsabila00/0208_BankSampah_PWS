const express = require('express');
const { verifyToken, onlyPetugas } = require('../middleware/auth');
const { getAll, create } = require('../controllers/jenisSampahController');

const router = express.Router();

router.get('/', verifyToken, onlyPetugas, getAll);
router.post('/', verifyToken, onlyPetugas, create);

module.exports = router;