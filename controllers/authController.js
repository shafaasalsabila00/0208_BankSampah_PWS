const bcrypt = require('bcrypt');
const { User } = require('../models');

async function register(req, res) {
  try {
    const { nama, email, password, no_telepon, alamat } = req.body || {};

    if ([nama, email, password].some((v) => typeof v !== 'string' || !v.trim())) {
      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({ message: 'Format email tidak valid' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password minimal 8 karakter' });
    }

    const user = await User.create({
      nama: nama.trim(),
      email: email.trim().toLowerCase(),
      password_hash: await bcrypt.hash(password, 10),
      no_telepon,
      alamat,
    });

    return res.status(201).json({
      message: 'Registrasi berhasil',
      data: { id: user.id, nama: user.nama, email: user.email, role: user.role },
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Email sudah terdaftar' });
    }
    console.error('Register gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { register };