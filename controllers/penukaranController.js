const { Op } = require('sequelize');
const { sequelize, Penukaran, User, Hadiah } = require('../models');

async function getAll(req, res) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where = {};

    if (req.user.role === 'warga') where.user_id = req.user.id;
    if (search) {
      where[Op.or] = [
        { '$User.nama$': { [Op.iLike]: `%${search}%` } },
        { '$Hadiah.nama$': { [Op.iLike]: `%${search}%` } },
      ];
    }

    const data = await Penukaran.findAll({
      where,
      include: [
        { model: User, attributes: ['id', 'nama'] },
        { model: Hadiah, attributes: ['id', 'nama'] },
      ],
      order: [['id', 'ASC']],
    });
    return res.status(200).json({ data });
  } catch (error) {
    console.error('Ambil penukaran gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

async function create(req, res) {
  try {
    const { hadiah_id } = req.body || {};

    if (!Number.isInteger(hadiah_id) || hadiah_id <= 0) {
      return res.status(400).json({ message: 'hadiah_id wajib berupa angka' });
    }

    const hasil = await sequelize.transaction(async (t) => {
      const warga = await User.findByPk(req.user.id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!warga) return { status: 404, message: 'Warga tidak ditemukan' };

      const hadiah = await Hadiah.findByPk(hadiah_id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!hadiah) return { status: 404, message: 'Hadiah tidak ditemukan' };
      if (hadiah.stok <= 0) return { status: 400, message: 'Stok hadiah habis' };
      if (warga.saldo_poin < hadiah.poin_dibutuhkan) {
        return { status: 400, message: 'Saldo poin tidak cukup' };
      }

      const data = await Penukaran.create({
        user_id: warga.id,
        hadiah_id: hadiah.id,
        poin_dipakai: hadiah.poin_dibutuhkan,
        tanggal: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }),
      }, { transaction: t });
      await warga.decrement('saldo_poin', { by: hadiah.poin_dibutuhkan, transaction: t });
      await hadiah.decrement('stok', { by: 1, transaction: t });

      return { status: 201, message: 'Penukaran dibuat', data };
    });

    const { status, ...body } = hasil;
    return res.status(status).json(body);
  } catch (error) {
    console.error('Tambah penukaran gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { getAll, create };