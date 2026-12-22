const sequelize = require('../config/database');
const User = require('./user');
const JenisSampah = require('./JenisSampah');
const Hadiah = require('./Hadiah');
const Setoran = require('./Setoran');
const Penukaran = require('./Penukaran');

const fk = (name) => ({ foreignKey: { name, allowNull: false }, onDelete: 'RESTRICT' });

User.hasMany(Setoran, fk('user_id'));
Setoran.belongsTo(User, fk('user_id'));
JenisSampah.hasMany(Setoran, fk('jenis_sampah_id'));
Setoran.belongsTo(JenisSampah, fk('jenis_sampah_id'));
User.hasMany(Penukaran, fk('user_id'));
Penukaran.belongsTo(User, fk('user_id'));
Hadiah.hasMany(Penukaran, fk('hadiah_id'));
Penukaran.belongsTo(Hadiah, fk('hadiah_id'));

module.exports = { sequelize, User, JenisSampah, Hadiah, Setoran, Penukaran };