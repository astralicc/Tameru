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
- [Default Categories](#default-categories)
- [Session](#session)

---

## Features

- **Session-based authentication:** register, login, logout, and persistent sessions stored in MySQL
- **Transaction management:** create, read, update, and delete income/expense records
- **Advanced filtering:** filter transactions by type, category, date range, or keyword search
- **Category management:** global default categories plus custom user-defined categories
- **Financial reports:** overall summary (income, expenses, balance), month-by-month breakdown, and per-category spending breakdown
- **CSV export:** download all transactions as a `.csv` file
- **Daily streak system:** tracks consecutive days a user records a transaction; auto-increments or resets based on activity

---

## Tech Stack

| Layer        | Technology                         |
|--------------|------------------------------------|
| Runtime      | Node.js                            |
| Framework    | Express v5                         |
| Database     | MySQL (via `mysql2`)               |
| Auth         | Session-based (`express-session`)  |
| Session Store| MySQL (`express-mysql-session`)    |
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

Then edit `backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=tameru_db
JWT_SECRET=your_super_secret_jwt_key_here
```

> **Note:** `.env` is git-ignored and will never be committed. Never share it publicly.

### 3. Initialize the Database

This will **drop and recreate** `tameru_db` with all required tables and default categories:

```bash
node init_db.js
```

> Warning: This will delete all existing data in `tameru_db`.

### 4. Start the Server

```bash
npm run dev
```

The API will be available at: **`http://localhost:5000`**

---

## Project Structure

```
backend/
├── controllers/
│   ├── authController.js         # Register, login, logout, /me
│   ├── categoryController.js     # Category CRUD
│   ├── reportController.js       # Summary, monthly, breakdown, CSV export
│   ├── streakController.js       # Get user streak
│   └── transactionController.js  # Transaction CRUD + streak update trigger
├── middleware/
│   └── authMiddleware.js         # Session auth guard
├── routes/
│   ├── auth.js                   # /api/auth/* (includes /streak)
│   ├── categories.js             # /api/categories/*
│   ├── reports.js                # /api/reports/*
│   └── transactions.js           # /api/transactions/*
├── db.js                         # MySQL connection pool
├── init_db.js                    # DB setup script
├── server.js                     # App entry point
└── package.json
```

---

## Database Schema

### `users`
| Column                      | Type         | Notes                         |
|-----------------------------|--------------|-------------------------------|
| `id`                        | INT (PK, AI) |                               |
| `name`                      | VARCHAR(255) |                               |
| `email`                     | VARCHAR(255) | Unique                        |
| `password_hash`             | VARCHAR(255) |                               |
| `hitung_streak`             | INT          | Current login/activity streak |
| `terakhir_diperbarui_streak`| DATE         | Last streak update date       |
| `created_at`                | TIMESTAMP    |                               |

### `categories`
| Column       | Type         | Notes                          |
|--------------|--------------|--------------------------------|
| `id`         | INT (PK, AI) |                                |
| `user_id`    | INT (FK)     | NULL = global default category |
| `name`       | VARCHAR(100) |                                |
| `created_at` | TIMESTAMP    |                                |

### `transactions`
| Column        | Type                  | Notes                |
|---------------|-----------------------|----------------------|
| `id`          | INT (PK, AI)          |                      |
| `user_id`     | INT (FK → users)      |                      |
| `category_id` | INT (FK → categories) |                      |
| `type`        | ENUM(`income`,`expense`) |                   |
| `amount`      | DECIMAL(10,2)         |                      |
| `description` | TEXT                  | Optional             |
| `tags`        | VARCHAR(255)          | Optional             |
| `date`        | DATE                  |                      |
| `created_at`  | TIMESTAMP             |                      |

---

## API Reference

All routes are prefixed with `/api`. Protected routes require an active session cookie.

### Auth — `/api/auth`

| Method | Endpoint         | Auth? | Description                              |
|--------|------------------|-------|------------------------------------------|
| POST   | `/register`      | No    | Create account, starts a session         |
| POST   | `/login`         | No    | Login and start session                  |
| POST   | `/logout`        | No    | Destroy session                          |
| GET    | `/me`            | Yes   | Get current user info + streak count     |
| GET    | `/streak`        | Yes   | Get streak info for the current user     |

### Transactions — `/api/transactions`

| Method | Endpoint  | Auth? | Description                                    |
|--------|-----------|-------|------------------------------------------------|
| GET    | `/`       | Yes   | List transactions (filterable, see below)      |
| POST   | `/`       | Yes   | Add a transaction (triggers streak update)     |
| PUT    | `/:id`    | Yes   | Update a transaction by ID                     |
| DELETE | `/:id`    | Yes   | Delete a transaction by ID                     |

**GET `/api/transactions` query params:**

| Param        | Type   | Description                          |
|--------------|--------|--------------------------------------|
| `type`       | string | Filter by `income` or `expense`      |
| `category_id`| number | Filter by category                   |
| `start_date` | date   | Start of date range (`YYYY-MM-DD`)   |
| `end_date`   | date   | End of date range (`YYYY-MM-DD`)     |
| `search`     | string | Search by description or tags        |

### Categories — `/api/categories`

| Method | Endpoint | Auth? | Description            |
|--------|----------|-------|------------------------|
| GET    | `/`      | Yes   | List all categories    |
| POST   | `/`      | Yes   | Create a category      |

### Reports — `/api/reports`

| Method | Endpoint              | Auth? | Description                          |
|--------|-----------------------|-------|--------------------------------------|
| GET    | `/summary`            | Yes   | Total income, expenses, balance      |
| GET    | `/monthly`            | Yes   | Month-by-month breakdown             |
| GET    | `/category-breakdown` | Yes   | Spending breakdown per category      |
| GET    | `/export`             | Yes   | Export transactions as CSV           |

---

## API Examples

All examples use the browser `fetch` API with `credentials: 'include'` so the session cookie is automatically sent.

---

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

### Transactions

#### Get all transactions

```js
// GET /api/transactions
const res = await fetch('http://localhost:5000/api/transactions', {
  credentials: 'include'
});
const data = await res.json();
// [{ id: 1, type: 'expense', amount: '25000.00', category_name: 'Food', date: '2026-04-10', ... }, ...]
```

#### Get transactions with filters

```js
// GET /api/transactions?type=expense&start_date=2026-04-01&end_date=2026-04-30
const params = new URLSearchParams({
  type: 'expense',
  start_date: '2026-04-01',
  end_date: '2026-04-30'
});
const res = await fetch(`http://localhost:5000/api/transactions?${params}`, {
  credentials: 'include'
});
const data = await res.json();
```

#### Add a transaction

```js
// POST /api/transactions
const res = await fetch('http://localhost:5000/api/transactions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    type: 'expense',
    amount: 25000,
    category_id: 1,
    description: 'Makan siang',
    tags: 'lunch,food',
    date: '2026-04-10'
  })
});
const data = await res.json();
// { id: 5, type: 'expense', amount: '25000.00', category_name: 'Food', date: '2026-04-10', ... }
```

#### Update a transaction

```js
// PUT /api/transactions/:id
const res = await fetch('http://localhost:5000/api/transactions/5', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    type: 'expense',
    amount: 30000,
    category_id: 1,
    description: 'Makan siang (diperbarui)',
    tags: 'lunch',
    date: '2026-04-10'
  })
});
const data = await res.json();
// { message: 'Transaksi berhasil diupdate' }
```

#### Delete a transaction

```js
// DELETE /api/transactions/:id
const res = await fetch('http://localhost:5000/api/transactions/5', {
  method: 'DELETE',
  credentials: 'include'
});
const data = await res.json();
// { message: 'Transaksi dihapus' }
```

---

### Categories

#### Get all categories

```js
// GET /api/categories
const res = await fetch('http://localhost:5000/api/categories', {
  credentials: 'include'
});
const data = await res.json();
// [{ id: 1, name: 'Food', user_id: null }, { id: 7, name: 'Investasi', user_id: 1 }, ...]
```

#### Create a category

```js
// POST /api/categories
const res = await fetch('http://localhost:5000/api/categories', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ name: 'Investasi' })
});
const data = await res.json();
// { id: 7, name: 'Investasi', user_id: 1 }
```

---

### Reports

#### Summary

```js
// GET /api/reports/summary
const res = await fetch('http://localhost:5000/api/reports/summary', {
  credentials: 'include'
});
const data = await res.json();
// { total_income: '500000.00', total_expense: '120000.00', balance: '380000.00' }
```

#### Monthly breakdown

```js
// GET /api/reports/monthly
const res = await fetch('http://localhost:5000/api/reports/monthly', {
  credentials: 'include'
});
const data = await res.json();
// [{ month: '2026-04', total_income: '500000.00', total_expense: '120000.00' }, ...]
```

#### Category breakdown

```js
// GET /api/reports/category-breakdown
const res = await fetch('http://localhost:5000/api/reports/category-breakdown', {
  credentials: 'include'
});
const data = await res.json();
// [{ category_name: 'Food', total: '75000.00' }, { category_name: 'Transport', total: '45000.00' }, ...]
```

#### Export CSV

```js
// GET /api/reports/export — triggers a file download
window.location.href = 'http://localhost:5000/api/reports/export';
// or fetch and handle the blob manually:
const res = await fetch('http://localhost:5000/api/reports/export', {
  credentials: 'include'
});
const blob = await res.blob();
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'transactions.csv';
a.click();
```

---

## Streak System

The streak system rewards users for recording transactions consistently every day.

### How it works

- **Streak count** (`hitung_streak`) and **last updated date** (`terakhir_diperbarui_streak`) are stored directly on the `users` table.
- When a transaction is added via `POST /api/transactions`, the backend checks if the transaction date is **today**.
  - If it is, it calls `updateUserStreak()` in `transactionController.js`.
  - That function checks whether the user also had a transaction **yesterday** (`date - 1 day`):
    - **Yes** → streak continues (increments).
    - **No** → streak resets to 1.
- The streak is **not affected** by updating or deleting transactions.

### Streak endpoints

| Method | Endpoint          | Description                                        |
|--------|-------------------|----------------------------------------------------|
| GET    | `/api/auth/streak`| Returns `hitung_streak` and `terakhir_diperbarui_streak` for the logged-in user |
| GET    | `/api/auth/me`    | Also returns `hitung_streak` alongside user info  |

### Example response — `GET /api/auth/streak`

```json
{
  "hitung_streak": 5,
  "terakhir_diperbarui_streak": "2026-04-10"
}
```

---

## Default Categories

The following global categories are seeded at DB initialization and are available to all users:

- Food
- Transport
- Salary
- Utilities
- Entertainment
- Health

---

## Session

- Sessions are stored in MySQL via `express-mysql-session`.
- Session cookie name: `connect.sid`
- Cookie lifetime: **7 days**
- `httpOnly: true`, `secure: false` (set to `true` in production with HTTPS)
