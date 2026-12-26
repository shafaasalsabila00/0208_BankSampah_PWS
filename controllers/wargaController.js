const { Op } = require('sequelize');
const { User } = require('../models');
const crypto = require('crypto');
const bcrypt = require('bcrypt');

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

async function create(req, res) {
  try {
    const { nama, email, no_telepon, alamat } = req.body || {};

    if ([nama, email].some((v) => typeof v !== 'string' || !v.trim())) {
      return res.status(400).json({ message: 'Nama dan email wajib diisi' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({ message: 'Format email tidak valid' });
    }

    const passwordAwal = crypto.randomBytes(9).toString('base64url');
    const user = await User.create({
      nama: nama.trim(),
      email: email.trim().toLowerCase(),
      password_hash: await bcrypt.hash(passwordAwal, 10),
      no_telepon,
      alamat,
    });

    return res.status(201).json({
      message: 'Warga ditambahkan',
      data: { id: user.id, nama: user.nama, email: user.email, password_awal: passwordAwal },
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Email sudah terdaftar' });
    }
    console.error('Tambah warga gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { getAll, create };