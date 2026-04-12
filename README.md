# Tameru Frontend
placeholder

---

# Tameru Backend

REST API backend for **Tameru**. Built with **Node.js**, **Express**, and **MySQL**.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
  - [Auth](#auth--apiauth)
  - [Transactions](#transactions--apitransactions)
  - [Categories](#categories--apicategories)
  - [Reports](#reports--apireports)
- [API Examples](#api-examples)
  - [Auth Examples](#auth)
  - [Transaction Examples](#transactions)
  - [Category Examples](#categories)
  - [Report Examples](#reports)
- [Streak System](#streak-system)
- [Email System (Nodemailer)](#email-system-nodemailer)
- [Security Measures](#security-measures)
- [Default Categories](#default-categories)
- [Session](#session)

---

## Features

- **Session-based authentication:** Registrasi, login, logout, dan manajemen sesi menggunakan MySQL.
- **Email System:** Pengiriman email selamat datang otomatis dan sistem pemulihan kata sandi (Forgot Password).
- **Transaction management:** Membuat, membaca, memperbarui, dan menghapus catatan pemasukan/pengeluaran.
- **Advanced filtering:** Filter transaksi berdasarkan tipe, kategori, rentang tanggal, atau pencarian kata kunci.
- **Category management:** Kategori default global ditambah kategori kustom yang ditentukan pengguna.
- **Financial reports:** Ringkasan keseluruhan, rincian bulan demi bulan, dan rincian pengeluaran per kategori.
- **CSV export:** Mengunduh semua transaksi sebagai file `.csv`.
- **Daily streak system:** Melacak hari berturut-turut pengguna mencatat transaksi.
- **Security Hardening:** Dilengkapi dengan Rate Limiting, perlindungan XSS, dan header keamanan standar.

---

## Tech Stack

| Layer        | Technology                         |
|--------------|------------------------------------|
| Runtime      | Node.js                            |
| Framework    | Express v5                         |
| Database     | MySQL (via `mysql2`)               |
| Auth         | Session-based (`express-session`)  |
| Email        | `nodemailer`                       |
| Security     | `helmet`, `express-rate-limit`     |
| Password hash| `bcrypt`                           |
| CSV Export   | `fast-csv`                         |

---

## Getting Started

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Copy the example env file and fill in your own values:

```bash
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=tameru_db
SESSION_SECRET=your_secret_key

# Email Config (e.g. Mailtrap or Gmail)
EMAIL_HOST=sandbox.smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_username
EMAIL_PASS=your_password
```

### 3. Initialize the Database

```bash
node init_db.js
```

### 4. Start the Server

```bash
npm run dev
```

---

## Project Structure

```
backend/
├── controllers/
│   ├── authController.js         # Auth, Forgot/Reset Password
│   ├── transactionController.js  # Transaction CRUD
│   └── ...
├── utils/
│   ├── emailService.js           # Transporter setup
│   └── security.js               # HTML Escaping & Validation
├── server.js                     # App entry point with Rate Limiting
└── ...
```

---

## Database Schema

### `users`
| Column                      | Type         | Notes                         |
|-----------------------------|--------------|-------------------------------|
| `id`                        | INT (PK, AI) |                               |
| `name`                      | VARCHAR(255) | Escaped for XSS protection    |
| `email`                     | VARCHAR(255) | Unique                        |
| `password_hash`             | VARCHAR(255) |                               |
| `reset_token`               | VARCHAR(255) | For password recovery         |
| `reset_token_expiry`        | DATETIME     | Token expiration (15 mins)    |
| `hitung_streak`             | INT          | Current activity streak       |
| `created_at`                | TIMESTAMP    |                               |

---

## API Reference

### Auth — `/api/auth`

| Method | Endpoint            | Auth | Description                              |
|--------|---------------------|------|------------------------------------------|
| POST   | `/register`         | No   | Create account & Send Welcome Email      |
| POST   | `/login`            | No   | Login and start session                  |
| POST   | `/forgot-password`  | No   | Generate reset token & Send Email        |
| POST   | `/reset-password`   | No   | Update password using token              |
| GET    | `/me`               | Yes  | Get current user info                    |

---

## API Examples

### Auth

#### Register

```js
// POST /api/auth/register
const res = await fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    name: 'Budi',
    email: 'budi@email.com',
    password: 'rahasia123'
  })
});
const data = await res.json();
// { message: 'Pendaftaran berhasil', user: { id: 1, name: 'Budi', email: 'budi@email.com' } }
```

#### Login

```js
// POST /api/auth/login
const res = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    email: 'budi@email.com',
    password: 'rahasia123'
  })
});
const data = await res.json();
// { message: 'Logged in successfully', user: { id: 1, name: 'Budi', email: 'budi@email.com' } }
```

#### Logout

```js
// POST /api/auth/logout
const res = await fetch('http://localhost:5000/api/auth/logout', {
  method: 'POST',
  credentials: 'include'
});
const data = await res.json();
// { message: 'Logged out successfully' }
```

#### Get current user (`/me`)

```js
// GET /api/auth/me
const res = await fetch('http://localhost:5000/api/auth/me', {
  credentials: 'include'
});
const data = await res.json();
// { id: 1, name: 'Budi', email: 'budi@email.com', hitung_streak: 3 }
```

#### Get streak

```js
// GET /api/auth/streak
const res = await fetch('http://localhost:5000/api/auth/streak', {
  credentials: 'include'
});
const data = await res.json();
// { hitung_streak: 3, terakhir_diperbarui_streak: '2026-04-10' }
```

---

## Streak System

Sistem streak memberi penghargaan kepada pengguna yang mencatat transaksi secara konsisten setiap hari.

### Cara Kerja
- **Hitung streak** (`hitung_streak`) dan **tanggal terakhir diperbarui** (`terakhir_diperbarui_streak`) disimpan langsung pada tabel `users`.
- Ketika transaksi ditambahkan via `POST /api/transactions`, backend memeriksa apakah tanggal transaksi adalah **hari ini**.
  - Jika ya, fungsi `updateUserStreak()` akan dipicu.
  - Streak akan bertambah jika pengguna memiliki transaksi kemarin, atau reset ke 1 jika ada hari yang terlewat.

---

## Email System (Nodemailer)

Tameru uses **Nodemailer** to handle automated email notifications.

### Features
- **Welcome Email**: Sent automatically upon successful registration.
- **Password Reset**: Sends a secure link with a reset token to users who have forgotten their password.
- **XSS Protection**: All user-provided names are escaped before being embedded in HTML email templates.

### Configuration
To enable emails, you must provide SMTP credentials in your environment variables:

```env
EMAIL_HOST=smtp.yourprovider.com
EMAIL_PORT=587
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_app_password
APP_NAME=Tameru
```

> [!TIP]
> For development, you can use [Mailtrap](https://mailtrap.io/) to capture emails without sending them to real addresses. For production, use a service like SendGrid, Amazon SES, or a Gmail App Password.

> [!IMPORTANT]
> If deploying to **Vercel**, ensure you add these variables to the Vercel Dashboard. Do not use port 25, as it is usually blocked by cloud providers.

---

## Security Measures

### 1. Rate Limiting
Endpoint autentikasi (`/api/auth/*`) dibatasi maksimal **20 permintaan per 15 menit** per alamat IP untuk mencegah serangan brute-force.

### 2. XSS Protection
Semua nama pengguna di-escape sebelum digunakan dalam email HTML untuk mencegah serangan Cross-Site Scripting.

### 3. Helmet.js
Menggunakan header keamanan standar untuk melindungi aplikasi dari kerentanan umum di web.

---

## Default Categories

Kategori global berikut tersedia untuk semua pengguna:
- Food, Transport, Salary, Utilities, Entertainment, Health.

---

## Session

- Sesi disimpan di MySQL via `express-mysql-session`.
- Nama cookie: `connect.sid`
- Masa berlaku: **7 hari**
- Pengaturan: `httpOnly: true`, `secure: false` (ubah ke `true` jika menggunakan HTTPS).
