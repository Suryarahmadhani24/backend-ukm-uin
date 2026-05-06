const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'ukm_uin_ib_secret_2025';

/**
 * Middleware to verify JWT token on protected routes.
 * Attaches decoded payload to req.user.
 */
module.exports = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer '))
    return res.status(401).json({ message: 'Token tidak ada. Silakan login.' });

  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError'
      ? 'Sesi berakhir. Silakan login kembali.'
      : 'Token tidak valid.';
    res.status(401).json({ message: msg });
  }
};
