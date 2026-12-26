const { Op } = require('sequelize');
const { JenisSampah } = require('../models');

async function getAll(req, res) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where = search ? { nama: { [Op.iLike]: `%${search}%` } } : {};

    const data = await JenisSampah.findAll({ where, order: [['id', 'ASC']] });
    return res.status(200).json({ data });
  } catch (error) {
    console.error('Ambil jenis sampah gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

async function create(req, res) {
  try {
    const { nama, poin_per_kg, deskripsi } = req.body || {};

    if (typeof nama !== 'string' || !nama.trim()) {
      return res.status(400).json({ message: 'Nama wajib diisi' });
    }
    if (!Number.isInteger(poin_per_kg) || poin_per_kg <= 0) {
      return res.status(400).json({ message: 'poin_per_kg harus bilangan bulat lebih dari 0' });
    }

    const data = await JenisSampah.create({ nama: nama.trim(), poin_per_kg, deskripsi });
    return res.status(201).json({ message: 'Jenis sampah ditambahkan', data });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Nama jenis sampah sudah ada' });
    }
    console.error('Tambah jenis sampah gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { getAll, create };