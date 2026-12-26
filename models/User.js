const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('User', {
  nama: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('warga', 'petugas'), allowNull: false, defaultValue: 'warga' },
  no_telepon: DataTypes.STRING,
  alamat: DataTypes.TEXT,
  saldo_poin: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  refresh_token: DataTypes.TEXT,
}, { tableName: 'users', underscored: true });