require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/profil', require('./routes/profilRoutes'));
app.use('/api/jenis-sampah', require('./routes/jenisSampahRoutes'));
app.use('/api/hadiah', require('./routes/hadiahRoutes'));
app.use('/api/warga', require('./routes/wargaRoutes'));
app.use('/api/setoran', require('./routes/setoranRoutes'));
app.use('/api/penukaran', require('./routes/penukaranRoutes'));
app.use('/api-docs', require('./routes/docsRoutes'));
app.get('/', (req, res) => res.redirect('/api-docs'));

app.get('/api/health', (req, res) => {
  res.status(200).json({ message: 'API BankSampah berjalan' });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
  });

  sequelize
    .authenticate()
    .then(() => console.log('Database terhubung'))
    .catch((err) => console.error('Gagal konek database:', err.message));
}

module.exports = app;