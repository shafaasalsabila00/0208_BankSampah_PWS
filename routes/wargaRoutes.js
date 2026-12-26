const express = require('express');
const { verifyToken, onlyPetugas } = require('../middleware/auth');
const { getAll } = require('../controllers/wargaController');

const router = express.Router();

router.get('/', verifyToken, onlyPetugas, getAll);

module.exports = router;