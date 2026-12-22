const bcrypt = require('bcrypt');
const { sequelize, User } = require('../models');

async function seed() {
  const password = process.env.SEED_PETUGAS_PASSWORD;
  if (!password) throw new Error('SEED_PETUGAS_PASSWORD belum diisi');

  const [, created] = await User.findOrCreate({
    where: { email: 'petugas@banksampah.com' },
    defaults: {
      nama: 'Petugas',
      password_hash: await bcrypt.hash(password, 10),
      role: 'petugas',
    },
  });

  console.log(created ? 'Akun petugas dibuat' : 'Akun petugas sudah ada');
}

seed()
  .catch((err) => console.error('Seed gagal:', err.message))
  .finally(() => sequelize.close());