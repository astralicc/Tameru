const pool = require('../db');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const emailService = require('../utils/emailService');
const { escapeHTML, isValidEmail } = require('../utils/security');

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan kata sandi wajib diisi.' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Format email tidak valid.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Kata sandi harus terdiri dari minimal 8 karakter.' });
    }

    if (name.length > 50) {
      return res.status(400).json({ message: 'Nama terlalu panjang (maksimal 50 karakter).' });
    }

    const [existing] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email sudah terdaftar.' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, password_hash]
    );

    req.session.userId = result.insertId;
    req.session.name = name;
    req.session.email = email;

    const escapedName = escapeHTML(name);

    req.session.save(async (err) => {
      if (err) console.error('Session save error:', err);

      // Send welcome email
      await emailService.sendEmail({
        to: email,
        subject: 'Selamat Datang di Tameru',
        text: `Selamat datang ${name}! Akun Anda telah berhasil dibuat di aplikasi Tameru.`,
        html: `<h1>Selamat Datang di Tameru</h1><p>Hai ${escapedName},</p><p>Akun Anda telah berhasil dibuat. Selamat mengelola keuangan Anda!</p>`,
      });

      res.status(201).json({ message: 'Registrasi berhasil.', user: { id: result.insertId, name, email } });
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Kesalahan pada server.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan kata sandi wajib diisi.' });
    }

    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(400).json({ message: 'Kredensial tidak valid.' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({ message: 'Kredensial tidak valid.' });
    }

    req.session.userId = user.id;
    req.session.name = user.name;
    req.session.email = user.email;

    req.session.save((err) => {
      if (err) console.error('Session save error:', err);
      res.json({ message: 'Berhasil masuk.', user: { id: user.id, name: user.name, email: user.email } });
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Kesalahan pada server.' });
  }
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Tidak dapat keluar.' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Berhasil keluar.' });
  });
};

exports.me = async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Tidak terautentikasi.' });
  }
  try {
    const [users] = await pool.query(
      'SELECT id, name, email, hitung_streak FROM users WHERE id = ?',
      [req.session.userId]
    );
    if (users.length === 0) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
    }
    const user = users[0];
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      hitung_streak: user.hitung_streak,
    });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ message: 'Kesalahan pada server.' });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email wajib diisi.' });
    }

    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

    // "Do not reveal if email exists" rule
    if (users.length === 0) {
      return res.json({ message: 'Jika ada akun dengan alamat email tersebut, tautan untuk mereset kata sandi telah dikirimkan.' });
    }

    const user = users[0];
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await pool.query(
      'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?',
      [token, expiry, user.id]
    );

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    await emailService.sendEmail({
      to: user.email,
      subject: 'Permintaan Reset Password',
      text: `Anda meminta reset password. Gunakan link berikut untuk mengatur ulang password Anda: ${resetUrl}`,
      html: `<h1>Reset Password</h1><p>Anda meminta reset password. Klik link di bawah ini untuk mengatur ulang:</p><a href="${resetUrl}">Atur Ulang Password</a><p>Link ini akan kedaluwarsa dalam 15 menit.</p>`,
    });

    res.json({ message: 'Jika ada akun dengan alamat email tersebut, tautan untuk mereset kata sandi telah dikirimkan.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Kesalahan pada server.' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token dan kata sandi baru wajib diisi.' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'Kata sandi harus terdiri dari minimal 8 karakter.' });
    }

    const [users] = await pool.query(
      'SELECT * FROM users WHERE reset_token = ? AND reset_token_expiry > NOW()',
      [token]
    );

    if (users.length === 0) {
      return res.status(400).json({ message: 'Token tidak valid atau sudah kedaluwarsa.' });
    }

    const user = users[0];
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);

    await pool.query(
      'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
      [password_hash, user.id]
    );

    // Send confirmation email
    await emailService.sendEmail({
      to: user.email,
      subject: 'Password Berhasil Diubah',
      text: 'Password Anda telah berhasil direset. Sekarang Anda bisa login dengan password baru.',
      html: '<h1>Password Berhasil Diubah</h1><p>Hai,</p><p>Ini adalah konfirmasi bahwa password akun Tameru Anda telah berhasil direset.</p><p>Jika Anda tidak melakukan tindakan ini, segera hubungi support.</p>',
    });

    res.json({ message: 'Kata sandi berhasil direset. Anda sekarang dapat masuk dengan kata sandi baru.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Kesalahan pada server.' });
  }
};
