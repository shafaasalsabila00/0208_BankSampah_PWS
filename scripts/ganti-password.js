const bcrypt = require('bcrypt');
const { sequelize, User } = require('../models');

async function gantiPassword() {
  const password = process.env.SEED_PETUGAS_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error('SEED_PETUGAS_PASSWORD minimal 12 karakter');
  }

  const [jumlah] = await User.update(
    { password_hash: await bcrypt.hash(password, 10) },
    { where: { email: 'petugas@banksampah.com', role: 'petugas' } },
  );

  console.log(jumlah ? 'Password petugas diganti' : 'Akun petugas tidak ditemukan');
}

gantiPassword()
  .catch((err) => console.error('Ganti password gagal:', err.message))
  .finally(() => sequelize.close());