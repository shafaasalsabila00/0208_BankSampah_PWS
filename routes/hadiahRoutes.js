const express = require('express');
const { verifyToken } = require('../middleware/auth');
const { getAll } = require('../controllers/hadiahController');

const router = express.Router();

router.get('/', verifyToken, getAll);

module.exports = router;