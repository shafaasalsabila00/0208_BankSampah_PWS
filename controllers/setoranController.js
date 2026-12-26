const { Op } = require('sequelize');
const { sequelize, Setoran, User, JenisSampah } = require('../models');

const tanggalValid = (v) =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

async function getAll(req, res) {
  try {
    const { tanggal } = req.query;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where = {};

    if (req.user.role === 'warga') where.user_id = req.user.id;
    if (tanggal !== undefined) {
      if (!tanggalValid(tanggal)) {
        return res.status(400).json({ message: 'Format tanggal harus YYYY-MM-DD' });
      }
      where.tanggal = tanggal;
    }

    const data = await Setoran.findAll({
      where,
      include: [
        { model: User, attributes: ['id', 'nama'], where: search ? { nama: { [Op.iLike]: `%${search}%` } } : undefined },
        { model: JenisSampah, attributes: ['id', 'nama', 'poin_per_kg'] },
      ],
      order: [['id', 'ASC']],
    });
    return res.status(200).json({ data });
  } catch (error) {
    console.error('Ambil setoran gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

async function create(req, res) {
  try {
    const { user_id, jenis_sampah_id, berat_kg, tanggal } = req.body || {};

    if (![user_id, jenis_sampah_id].every((v) => Number.isInteger(v) && v > 0)) {
      return res.status(400).json({ message: 'user_id dan jenis_sampah_id wajib berupa angka' });
    }
    if (typeof berat_kg !== 'number' || berat_kg < 0.01 || berat_kg > 10000) {
      return res.status(400).json({ message: 'berat_kg harus angka 0.01 sampai 10000' });
    }
    if (tanggal !== undefined && !tanggalValid(tanggal)) {
      return res.status(400).json({ message: 'Format tanggal harus YYYY-MM-DD' });
    }

    const hasil = await sequelize.transaction(async (t) => {
      const warga = await User.findOne({
        where: { id: user_id, role: 'warga' },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!warga) return { status: 404, message: 'Warga tidak ditemukan' };

      const jenis = await JenisSampah.findByPk(jenis_sampah_id, { transaction: t });
      if (!jenis) return { status: 404, message: 'Jenis sampah tidak ditemukan' };

      const berat = Math.round(berat_kg * 100) / 100;
      const poin = Math.round(berat * jenis.poin_per_kg);

      const data = await Setoran.create({
        user_id,
        jenis_sampah_id,
        berat_kg: berat,
        poin_didapat: poin,
        tanggal: tanggal || new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }),
      }, { transaction: t });
      await warga.increment('saldo_poin', { by: poin, transaction: t });

      return { status: 201, message: 'Setoran ditambahkan', data };
    });

    const { status, ...body } = hasil;
    return res.status(status).json(body);
  } catch (error) {
    console.error('Tambah setoran gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { getAll, create };