const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('Penukaran', {
  poin_dipakai: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM('pending', 'selesai', 'dibatalkan'), allowNull: false, defaultValue: 'pending' },
  tanggal: { type: DataTypes.DATEONLY, allowNull: false },
}, { tableName: 'penukaran', underscored: true });