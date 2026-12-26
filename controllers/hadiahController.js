const { Op } = require('sequelize');
const { Hadiah } = require('../models');

async function getAll(req, res) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where = search ? { nama: { [Op.iLike]: `%${search}%` } } : {};

    const data = await Hadiah.findAll({ where, order: [['id', 'ASC']] });
    return res.status(200).json({ data });
  } catch (error) {
    console.error('Ambil hadiah gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

async function create(req, res) {
  try {
    const { nama, poin_dibutuhkan, stok = 0 } = req.body || {};

    if (typeof nama !== 'string' || !nama.trim()) {
      return res.status(400).json({ message: 'Nama wajib diisi' });
    }
    if (!Number.isInteger(poin_dibutuhkan) || poin_dibutuhkan <= 0) {
      return res.status(400).json({ message: 'poin_dibutuhkan harus bilangan bulat lebih dari 0' });
    }
    if (!Number.isInteger(stok) || stok < 0) {
      return res.status(400).json({ message: 'stok harus bilangan bulat, minimal 0' });
    }

    const data = await Hadiah.create({ nama: nama.trim(), poin_dibutuhkan, stok });
    return res.status(201).json({ message: 'Hadiah ditambahkan', data });
  } catch (error) {
    console.error('Tambah hadiah gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { getAll, create };