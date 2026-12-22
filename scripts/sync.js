const { sequelize } = require('../models');

sequelize
  .sync()
  .then(() => console.log('Semua tabel siap'))
  .catch((err) => console.error('Gagal membuat tabel:', err.message))
  .finally(() => sequelize.close());