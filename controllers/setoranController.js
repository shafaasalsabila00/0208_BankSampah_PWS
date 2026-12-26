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

async function update(req, res) {
  try {
    const id = Number(req.params.id);
    const { user_id, jenis_sampah_id, berat_kg, tanggal } = req.body || {};

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID setoran tidak valid' });
    }
    if (user_id !== undefined) {
      return res.status(400).json({ message: 'user_id tidak bisa diubah' });
    }
    if ([jenis_sampah_id, berat_kg, tanggal].every((v) => v === undefined)) {
      return res.status(400).json({ message: 'Tidak ada data yang diubah' });
    }
    if (jenis_sampah_id !== undefined && !(Number.isInteger(jenis_sampah_id) && jenis_sampah_id > 0)) {
      return res.status(400).json({ message: 'jenis_sampah_id wajib berupa angka' });
    }
    if (berat_kg !== undefined && (typeof berat_kg !== 'number' || berat_kg < 0.01 || berat_kg > 10000)) {
      return res.status(400).json({ message: 'berat_kg harus angka 0.01 sampai 10000' });
    }
    if (tanggal !== undefined && !tanggalValid(tanggal)) {
      return res.status(400).json({ message: 'Format tanggal harus YYYY-MM-DD' });
    }

    const hasil = await sequelize.transaction(async (t) => {
      const setoran = await Setoran.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!setoran) return { status: 404, message: 'Setoran tidak ditemukan' };

      const warga = await User.findByPk(setoran.user_id, { transaction: t, lock: t.LOCK.UPDATE });

      const jenisBaru = jenis_sampah_id ?? setoran.jenis_sampah_id;
      const beratBaru = berat_kg !== undefined
        ? Math.round(berat_kg * 100) / 100
        : Number(setoran.berat_kg);
      let poinBaru = setoran.poin_didapat;

      // Poin dihitung ulang hanya kalau jenis atau berat berubah
      if (jenisBaru !== setoran.jenis_sampah_id || beratBaru !== Number(setoran.berat_kg)) {
        const jenis = await JenisSampah.findByPk(jenisBaru, { transaction: t });
        if (!jenis) return { status: 404, message: 'Jenis sampah tidak ditemukan' };
        poinBaru = Math.round(beratBaru * jenis.poin_per_kg);
      }

      const selisih = poinBaru - setoran.poin_didapat;
      if (warga.saldo_poin + selisih < 0) {
        return { status: 400, message: 'Saldo poin warga tidak cukup untuk perubahan ini' };
      }

      await setoran.update({
        jenis_sampah_id: jenisBaru,
        berat_kg: beratBaru,
        poin_didapat: poinBaru,
        tanggal: tanggal ?? setoran.tanggal,
      }, { transaction: t });
      if (selisih !== 0) await warga.increment('saldo_poin', { by: selisih, transaction: t });

      return { status: 200, message: 'Setoran diubah', data: setoran };
    });

    const { status, ...body } = hasil;
    return res.status(status).json(body);
  } catch (error) {
    console.error('Ubah setoran gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

async function remove(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID setoran tidak valid' });
    }

    const hasil = await sequelize.transaction(async (t) => {
      const setoran = await Setoran.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!setoran) return { status: 404, message: 'Setoran tidak ditemukan' };

      const warga = await User.findByPk(setoran.user_id, { transaction: t, lock: t.LOCK.UPDATE });
      if (warga.saldo_poin < setoran.poin_didapat) {
        return { status: 400, message: 'Saldo poin warga tidak cukup, setoran tidak bisa dihapus' };
      }

      await warga.decrement('saldo_poin', { by: setoran.poin_didapat, transaction: t });
      await setoran.destroy({ transaction: t });

      return { status: 200, message: 'Setoran dihapus' };
    });

    const { status, ...body } = hasil;
    return res.status(status).json(body);
  } catch (error) {
    console.error('Hapus setoran gagal:', error.message);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
}

module.exports = { getAll, create, update, remove };