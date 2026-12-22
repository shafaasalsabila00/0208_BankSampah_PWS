const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('Setoran', {
  berat_kg: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
  poin_didapat: { type: DataTypes.INTEGER, allowNull: false },
  foto_bukti: DataTypes.STRING,
  tanggal: { type: DataTypes.DATEONLY, allowNull: false },
}, { tableName: 'setoran', underscored: true });