const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('JenisSampah', {
  nama: { type: DataTypes.STRING, allowNull: false, unique: true },
  poin_per_kg: { type: DataTypes.INTEGER, allowNull: false },
  deskripsi: DataTypes.TEXT,
}, { tableName: 'jenis_sampah', underscored: true });