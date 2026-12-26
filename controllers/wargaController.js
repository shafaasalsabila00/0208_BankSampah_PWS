const { Op } = require('sequelize');
const { User } = require('../models');

const kolomWarga = ['id', 'nama', 'email', 'no_telepon', 'alamat', 'saldo_poin'];

async function getAll(req, res) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where = { role: 'warga' };
    if (search) where.nama = { [Op.iLike]: `%${search}%` };

    const data = await User.findAll({ where, attributes: kolomWarga, order: [['id', 'ASC']] });
    return res.status(200).json({ data });
  } catch (error) {
    console.error('Ambil warga gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { getAll };