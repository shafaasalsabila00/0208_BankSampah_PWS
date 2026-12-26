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

async function update(req, res) {
  try {
    const { id } = req.params;
    const { nama, poin_dibutuhkan, stok } = req.body || {};

    if (typeof nama !== 'string' || !nama.trim()) {
      return res.status(400).json({ message: 'Nama wajib diisi' });
    }
    if (!Number.isInteger(poin_dibutuhkan) || poin_dibutuhkan <= 0) {
      return res.status(400).json({ message: 'poin_dibutuhkan harus bilangan bulat lebih dari 0' });
    }
    if (stok !== undefined && (!Number.isInteger(stok) || stok < 0)) {
      return res.status(400).json({ message: 'stok harus bilangan bulat, minimal 0' });
    }

    const data = /^\d+$/.test(id) ? await Hadiah.findByPk(id) : null;
    if (!data) {
      return res.status(404).json({ message: 'Hadiah tidak ditemukan' });
    }

    await data.update({ nama: nama.trim(), poin_dibutuhkan, stok: stok ?? data.stok });
    return res.status(200).json({ message: 'Hadiah diperbarui', data });
  } catch (error) {
    console.error('Ubah hadiah gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

async function remove(req, res) {
  try {
    const { id } = req.params;
    const data = /^\d+$/.test(id) ? await Hadiah.findByPk(id) : null;
    if (!data) {
      return res.status(404).json({ message: 'Hadiah tidak ditemukan' });
    }

    await data.destroy();
    return res.status(200).json({ message: 'Hadiah dihapus' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({ message: 'Hadiah sudah dipakai di penukaran' });
    }
    console.error('Hapus hadiah gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { getAll, create, update, remove };