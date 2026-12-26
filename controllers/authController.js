const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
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

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi' });
    }

    const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    const valid = user && (await bcrypt.compare(password, user.password_hash));

    if (!valid) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    const payload = { id: user.id, role: user.role };
    const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

    await user.update({ refresh_token: refreshToken });

    return res.status(200).json({
      message: 'Login berhasil',
      data: { access_token: accessToken, refresh_token: refreshToken, role: user.role },
    });
  } catch (error) {
    console.error('Login gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { register, login };