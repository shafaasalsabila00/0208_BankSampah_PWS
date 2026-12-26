const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Token tidak ditemukan' });
  }

  try {
    const { id, role } = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = { id, role };
    return next();
  } catch {
    return res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa' });
  }
}

const onlyRole = (role) => (req, res, next) =>
  req.user.role === role ? next() : res.status(403).json({ message: 'Akses ditolak' });

module.exports = {
  verifyToken,
  onlyPetugas: onlyRole('petugas'),
  onlyWarga: onlyRole('warga'),
};