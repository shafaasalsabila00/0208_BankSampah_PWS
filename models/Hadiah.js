const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('Hadiah', {
  nama: { type: DataTypes.STRING, allowNull: false },
  poin_dibutuhkan: { type: DataTypes.INTEGER, allowNull: false },
  stok: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'hadiah', underscored: true });