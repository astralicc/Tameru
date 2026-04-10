# Tameru

## Frontend
Nothing

---

## Backend
### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Before copying the environment variables, please edit the `.env` file in this folder. The default values of the environment variables:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=tameru_db
```

Change `DB_USER` / `DB_PASSWORD` to match your MySQL setup.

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
API docs (Uses Swagger UI): **`http://localhost:5000/api-docs`**

---

## Project Structure

```
backend/
├── controllers/
│   ├── authController.js        # Register, Login, Logout, User, Streak
│   ├── categoryController.js    # Get & Add categories
│   ├── transactionController.js # CRUD for transactions + Streak updates
│   ├── streakController.js      # Streak details
│   └── reportController.js      # Analytics & CSV export
├── middleware/
│   └── authMiddleware.js        # Session-based auth guard
├── routes/
│   ├── auth.js
│   ├── categories.js
│   ├── transactions.js
│   └── reports.js
├── db.js                        # MySQL connection pool
├── server.js                    # Express entry point
├── swagger.js                   # Swagger/OpenAPI config
├── init_db.js                   # DB initializer script
└── .env                         # Environment variables
```

---

## API Endpoints

### Auth — `/api/auth`

| Method | Endpoint             | Description                      | Auth Required |
|--------|----------------------|----------------------------------|---------------|
| POST   | `/api/auth/register` | Register a new user              | ❌             |
| POST   | `/api/auth/login`    | Login with email & password      | ❌             |
| POST   | `/api/auth/logout`   | Destroy session and log out      | ✅             |
| GET    | `/api/auth/me`       | Get current logged-in user info + streak | ✅             |
| GET    | `/api/auth/streak`   | Get detailed streak info             | ✅             |

### Usage Examples
**`/me` Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "streak_count": 3
}
**
#### Register Body
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "yourpassword"
}
```

#### Login Body
```json
{
  "email": "john@example.com",
  "password": "yourpassword"
}
```

---

### Categories — `/api/categories`

| Method | Endpoint          | Description                       | Auth Required |
|--------|-------------------|-----------------------------------|---------------|
| GET    | `/api/categories` | Get all categories (global + own) | ✅             |
| POST   | `/api/categories` | Add a custom category             | ✅             |

#### Default Global Categories

These are automatically seeded when you run `init_db.js`:
`Food`, `Transport`, `Salary`, `Utilities`, `Entertainment`, `Health`

#### Add Category Body
```json
{
  "name": "Groceries"
}
```

---

### Transactions — `/api/transactions`

All routes require authentication.

| Method | Endpoint                   | Description                   |
|--------|----------------------------|-------------------------------|
| GET    | `/api/transactions`        | Get all transactions (with filters) |
| POST   | `/api/transactions`        | Add a new transaction         |
| PUT    | `/api/transactions/:id`    | Update an existing transaction |
| DELETE | `/api/transactions/:id`    | Delete a transaction          |

#### Query Filters for GET

| Parameter     | Type   | Example                | Description            |
|---------------|--------|------------------------|------------------------|
| `type`        | string | `?type=expense`        | Filter by income/expense |
| `category_id` | number | `?category_id=1`       | Filter by category     |
| `start_date`  | date   | `?start_date=2025-01-01` | Filter from date     |
| `end_date`    | date   | `?end_date=2025-12-31` | Filter to date         |
| `search`      | string | `?search=groceries`    | Search in description/tags |

#### Add/Update Transaction Body
```json
{
  "type": "expense",
  "amount": 50000,
  "category_id": 1,
  "description": "Lunch at the office",
  "tags": "food, work",
  "date": "2026-03-26"
}
```

#### Field Reference

| Field         | Type             | Required | Notes                        |
|---------------|------------------|----------|------------------------------|
| `type`        | `income`/`expense` | ✅      |                              |
| `amount`      | number           | ✅       | Must be a positive number    |
| `category_id` | integer          | ✅       | Must exist in categories     |
| `description` | string           | ❌       |                              |
| `tags`        | string           | ❌       | Comma-separated tags         |
| `date`        | `YYYY-MM-DD`     | ✅       |                              |

---

### Reports — `/api/reports`

All routes require authentication.

| Method | Endpoint                         | Description                        |
|--------|----------------------------------|------------------------------------|
| GET    | `/api/reports/summary`           | Total balance, income, and expense |
| GET    | `/api/reports/monthly`           | Monthly income vs expense          |
| GET    | `/api/reports/category-breakdown`| Expense totals per category        |
| GET    | `/api/reports/export`            | Download all transactions as CSV   |

#### Example: Summary Response
```json
{
  "income": 5000000,
  "expense": 1200000,
  "balance": 3800000
}
```

#### Example: Category Breakdown Response
```json
[
  { "category": "Food", "total": "500000.00" },
  { "category": "Transport", "total": "200000.00" }
]
```

#### CSV Export

Visit **`http://localhost:5000/api/reports/export`** in your browser while logged in to automatically download a `.csv` file of all your transactions.

---

## Security

- **bcrypt** password hashing (salt rounds: 10)
- **Session-based authentication** — no JWT exposure in localStorage
- **Session persistence** — sessions are stored in MySQL, surviving server restarts
- **User isolation** — all queries are scoped to `req.session.userId`
- Input validation on all required fields

---

## Testing with Swagger UI

1. Open **`http://localhost:5000/api-docs`** in your browser.
2. Use `POST /api/auth/login` to log in — the session cookie is set automatically by your browser.
3. You can test all protected routes directly in the Swagger UI.

---

## Dependencies

| Package                 | Purpose                              |
|-------------------------|--------------------------------------|
| `express`               | Web framework                        |
| `mysql2`                | MySQL driver with promise support    |
| `bcrypt`                | Password hashing                     |
| `express-session`       | Session middleware                   |
| `express-mysql-session` | Persist sessions in MySQL            |
| `cors`                  | Cross-Origin Resource Sharing        |
| `dotenv`                | Environment variable loading         |
| `fast-csv`              | CSV export streaming                 |
| `swagger-jsdoc`         | Generate OpenAPI spec from JSDoc     |
| `swagger-ui-express`    | Serve Swagger UI                     |
