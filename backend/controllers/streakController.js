const pool = require('../db');

exports.getStreak = async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT hitung_streak, terakhir_diperbarui_streak FROM users WHERE id = ?',
      [req.session.userId]
    );
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(users[0]);
  } catch (err) {
    console.error('Get streak error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
