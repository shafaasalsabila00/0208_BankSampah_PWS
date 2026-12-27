// Potongan kecil yang dipakai berulang
const str = { type: 'string' };
const int = { type: 'integer' };
const num = { type: 'number' };
const tgl = { type: 'string', format: 'date' };
const email = { type: 'string', format: 'email' };
const obj = (properties, required) => ({ type: 'object', properties, ...(required && { required }) });
const list = (items) => ({ type: 'array', items });
const ref = (nama) => ({ $ref: `#/components/schemas/${nama}` });
const json = (schema) => ({ content: { 'application/json': { schema } } });
const sukses = (data) => obj(data ? { message: str, data } : { message: str });

const arti = {
  400: 'Input tidak valid atau syarat tidak terpenuhi',
  401: 'Belum login, token salah, atau kedaluwarsa',
  403: 'Akses ditolak',
  404: 'Data tidak ditemukan',
  409: 'Bentrok dengan data yang ada',
  500: 'Kesalahan server',
};

const q = (name, description, schema = str) => ({ name, in: 'query', description, schema });
const cari = q('search', 'Kata kunci pencarian');
const idPath = { name: 'id', in: 'path', required: true, schema: int };

// Membuat dokumentasi satu endpoint
function op(tag, summary, { kode = 200, res, body, params = [], errors = [], publik = false } = {}) {
  const semua = [...errors, ...(publik ? [] : [401]), ...(params.includes(idPath) ? [404] : []), 500];
  const responses = { [kode]: { description: 'Berhasil', ...json(res || sukses()) } };
  for (const e of semua) responses[e] = { description: arti[e], ...json(ref('Pesan')) };

  return {
    tags: [tag],
    summary,
    parameters: params,
    ...(body && { requestBody: { required: true, ...json(body) } }),
    ...(publik && { security: [] }),
    responses,
  };
}

const jenisBody = obj({ nama: str, poin_per_kg: int, deskripsi: str }, ['nama', 'poin_per_kg']);
const hadiahBody = obj({ nama: str, poin_dibutuhkan: int, stok: int }, ['nama', 'poin_dibutuhkan']);
const wargaBody = obj({ nama: str, email, no_telepon: str, alamat: str }, ['nama', 'email']);
const tokenBody = obj({ refresh_token: str }, ['refresh_token']);
const setoranProps = { jenis_sampah_id: int, berat_kg: num, tanggal: tgl };

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'BankSampah API',
    version: '1.0.0',
    description: 'Aplikasi Bank Sampah Digital. Role: warga dan petugas. Login, lalu klik Authorize dan isi access_token.',
  },
  servers: [{ url: '/' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Pesan: obj({ message: str }),
      JenisSampah: obj({ id: int, nama: str, poin_per_kg: int, deskripsi: str }),
      Hadiah: obj({ id: int, nama: str, poin_dibutuhkan: int, stok: int }),
      Warga: obj({ id: int, nama: str, email, no_telepon: str, alamat: str, saldo_poin: int }),
      Setoran: obj({ id: int, user_id: int, ...setoranProps, poin_didapat: int }),
      Penukaran: obj({
        id: int, user_id: int, hadiah_id: int, poin_dipakai: int, tanggal: tgl,
        status: { type: 'string', enum: ['pending', 'selesai', 'dibatalkan'] },
      }),
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/api/health': {
      get: op('Umum', 'Cek server', { publik: true, res: sukses() }),
    },
    '/api/auth/register': {
      post: op('Auth', 'Daftar akun warga', {
        publik: true, kode: 201, errors: [400, 409],
        body: obj({ nama: str, email, password: { type: 'string', minLength: 8 }, no_telepon: str, alamat: str }, ['nama', 'email', 'password']),
        res: sukses(obj({ id: int, nama: str, email, role: str })),
      }),
    },
    '/api/auth/login': {
      post: op('Auth', 'Login', {
        publik: true, errors: [400, 401],
        body: obj({ email, password: str }, ['email', 'password']),
        res: sukses(obj({ access_token: str, refresh_token: str, role: str })),
      }),
    },
    '/api/auth/refresh': {
      post: op('Auth', 'Perbarui access token', { publik: true, errors: [400, 401], body: tokenBody, res: sukses(obj({ access_token: str })) }),
    },
    '/api/auth/logout': {
      post: op('Auth', 'Logout', { publik: true, errors: [400], body: tokenBody }),
    },
    '/api/profil': {
      get: op('Profil', 'Profil pengguna yang login', {
        errors: [404],
        res: obj({ data: obj({ id: int, nama: str, email, role: str, no_telepon: str, alamat: str, saldo_poin: int }) }),
      }),
    },
    '/api/jenis-sampah': {
      get: op('Jenis Sampah', 'Daftar dan cari (petugas)', { params: [cari], errors: [403], res: obj({ data: list(ref('JenisSampah')) }) }),
      post: op('Jenis Sampah', 'Tambah (petugas)', { kode: 201, body: jenisBody, errors: [400, 403, 409], res: sukses(ref('JenisSampah')) }),
    },
    '/api/jenis-sampah/{id}': {
      put: op('Jenis Sampah', 'Ubah (petugas)', { params: [idPath], body: jenisBody, errors: [400, 403, 409], res: sukses(ref('JenisSampah')) }),
      delete: op('Jenis Sampah', 'Hapus (petugas)', { params: [idPath], errors: [403, 409] }),
    },
    '/api/hadiah': {
      get: op('Hadiah', 'Daftar dan cari', { params: [cari], res: obj({ data: list(ref('Hadiah')) }) }),
      post: op('Hadiah', 'Tambah (petugas)', { kode: 201, body: hadiahBody, errors: [400, 403], res: sukses(ref('Hadiah')) }),
    },
    '/api/hadiah/{id}': {
      put: op('Hadiah', 'Ubah (petugas)', { params: [idPath], body: hadiahBody, errors: [400, 403], res: sukses(ref('Hadiah')) }),
      delete: op('Hadiah', 'Hapus (petugas)', { params: [idPath], errors: [403, 409] }),
    },
    '/api/warga': {
      get: op('Warga', 'Daftar dan cari (petugas)', { params: [cari], errors: [403], res: obj({ data: list(ref('Warga')) }) }),
      post: op('Warga', 'Tambah, password awal tampil sekali (petugas)', {
        kode: 201, body: wargaBody, errors: [400, 403, 409],
        res: sukses(obj({ id: int, nama: str, email, password_awal: str })),
      }),
    },
    '/api/warga/{id}': {
      put: op('Warga', 'Ubah (petugas)', { params: [idPath], body: wargaBody, errors: [400, 403, 409], res: sukses(ref('Warga')) }),
      delete: op('Warga', 'Hapus (petugas)', { params: [idPath], errors: [403, 409] }),
    },
    '/api/setoran': {
      get: op('Setoran', 'Daftar dan cari (warga hanya miliknya)', {
        params: [q('search', 'Nama warga'), q('tanggal', 'Format YYYY-MM-DD', tgl)], errors: [400],
        res: obj({ data: list(ref('Setoran')) }),
      }),
      post: op('Setoran', 'Catat setoran (petugas)', {
        kode: 201, errors: [400, 403, 404], res: sukses(ref('Setoran')),
        body: obj({ user_id: int, ...setoranProps }, ['user_id', 'jenis_sampah_id', 'berat_kg']),
      }),
    },
    '/api/setoran/{id}': {
      put: op('Setoran', 'Ubah, saldo disesuaikan (petugas)', { params: [idPath], body: obj(setoranProps), errors: [400, 403], res: sukses(ref('Setoran')) }),
      delete: op('Setoran', 'Hapus, poin ditarik (petugas)', { params: [idPath], errors: [400, 403] }),
    },
    '/api/penukaran': {
      get: op('Penukaran', 'Daftar dan cari (warga hanya miliknya)', { params: [q('search', 'Nama warga atau hadiah')], res: obj({ data: list(ref('Penukaran')) }) }),
      post: op('Penukaran', 'Tukar poin (warga)', { kode: 201, body: obj({ hadiah_id: int }, ['hadiah_id']), errors: [400, 403, 404], res: sukses(ref('Penukaran')) }),
    },
    '/api/penukaran/{id}/status': {
      put: op('Penukaran', 'Ubah status (petugas)', {
        params: [idPath], errors: [400, 403, 409], res: sukses(ref('Penukaran')),
        body: obj({ status: { type: 'string', enum: ['selesai', 'dibatalkan'] } }, ['status']),
      }),
    },
    '/api/penukaran/{id}': {
      delete: op('Penukaran', 'Hapus yang bukan pending (petugas)', { params: [idPath], errors: [400, 403, 409] }),
    },
  },
};