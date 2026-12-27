# BankSampah: Aplikasi Bank Sampah Digital

Backend project akhir Pengembangan Web Service.
Shafa Salsabila Ramadhani (20240140208)

Warga menyetor sampah, mendapat poin sesuai jenis dan beratnya, lalu menukar poin dengan hadiah.

## Link
- API: https://0208-bank-sampah-pws.vercel.app
- Dokumentasi Swagger: https://0208-bank-sampah-pws.vercel.app/api-docs

## Teknologi
Node.js, Express, PostgreSQL (Supabase), Sequelize, JWT, bcrypt, Swagger UI, Vercel.

## Fitur
- Register, login, refresh token, logout
- Dua role: `warga` dan `petugas`
- CRUDS jenis sampah, hadiah, warga, setoran, dan penukaran
- Poin dan stok diproses dalam transaksi database dengan row lock

## Struktur
```
config/       koneksi database
models/       model dan relasi Sequelize
controllers/  logika tiap fitur
middleware/   verifikasi token dan role
routes/       daftar endpoint
docs/         spesifikasi OpenAPI
scripts/      sync tabel, seed, ganti password
index.js      titik masuk aplikasi
```

## Menjalankan di komputer
1. `npm install`
2. Salin `.env.example` menjadi `.env`, lalu isi:

| Variabel | Isi |
|---|---|
| `PORT` | Port server, bawaan 3000 |
| `DATABASE_URL` | Connection string PostgreSQL |
| `JWT_ACCESS_SECRET` | Teks acak untuk access token |
| `JWT_REFRESH_SECRET` | Teks acak untuk refresh token |
| `SEED_PETUGAS_PASSWORD` | Password akun petugas |

3. `npm run db:sync` (membuat tabel)
4. `npm run db:seed` (membuat akun petugas)
5. `npm run dev`, lalu buka `http://localhost:3000/api-docs`

## Cara memakai API
1. Warga mendaftar lewat `POST /api/auth/register`.
2. Login lewat `POST /api/auth/login` untuk mendapat `access_token` dan `refresh_token`.
3. Kirim header `Authorization: Bearer <access_token>`, atau pakai tombol **Authorize** di Swagger.
4. Kalau access token kedaluwarsa, minta yang baru lewat `POST /api/auth/refresh`.

## Endpoint
| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/health` | Publik |
| POST | `/api/auth/register`, `/login`, `/refresh`, `/logout` | Publik |
| GET | `/api/profil` | Login |
| GET, POST | `/api/jenis-sampah` | Petugas |
| PUT, DELETE | `/api/jenis-sampah/{id}` | Petugas |
| GET | `/api/hadiah` | Login |
| POST | `/api/hadiah` | Petugas |
| PUT, DELETE | `/api/hadiah/{id}` | Petugas |
| GET, POST | `/api/warga` | Petugas |
| PUT, DELETE | `/api/warga/{id}` | Petugas |
| GET | `/api/setoran` | Login (warga hanya miliknya) |
| POST | `/api/setoran` | Petugas |
| PUT, DELETE | `/api/setoran/{id}` | Petugas |
| GET | `/api/penukaran` | Login (warga hanya miliknya) |
| POST | `/api/penukaran` | Warga |
| PUT | `/api/penukaran/{id}/status` | Petugas |
| DELETE | `/api/penukaran/{id}` | Petugas |

Pencarian memakai `?search=`. Setoran juga bisa disaring dengan `?tanggal=YYYY-MM-DD`.

## Aturan bisnis
- Poin setoran = berat (kg) x poin per kg, dibulatkan dan dihitung server.
- Perubahan atau penghapusan setoran ditolak jika membuat saldo poin negatif.
- Penukaran mulai dari `pending`, lalu `selesai` atau `dibatalkan`. Jika dibatalkan, poin dan stok kembali.
- Penukaran `pending` tidak bisa dihapus.
- Data yang sudah dipakai di transaksi tidak bisa dihapus (409).

## Progress Mingguan

### Minggu 1 (22-27 Desember 2026)

**22 Desember**
- Inisialisasi project, endpoint health, koneksi Supabase
- Model, relasi, seed petugas, dan register

**26 Desember**
- Login, refresh token, logout, middleware token dan role, profil
- CRUDS jenis sampah, hadiah, warga, dan setoran

**27 Desember**
- CRUDS penukaran
- Dokumentasi Swagger, ganti password petugas, deploy ke Vercel