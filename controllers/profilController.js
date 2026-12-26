const { User } = require('../models');

async function getProfil(req, res) {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'nama', 'email', 'role', 'no_telepon', 'alamat', 'saldo_poin'],
    });
    if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan' });

    return res.status(200).json({ data: user });
  } catch (error) {
    console.error('Profil gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { getProfil };