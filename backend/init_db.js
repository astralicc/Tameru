const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDB() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    console.log('Terhubung ke server MySQL.');

    // Warning: We are dropping the old db to cleanly transition to V2
    await connection.query(`DROP DATABASE IF EXISTS tameru_db`);
    await connection.query(`CREATE DATABASE tameru_db`);
    console.log('Database tameru_db dibuat ulang.');

    await connection.changeUser({ database: 'tameru_db' });

    const createUsersTable = `
CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        hitung_streak INT DEFAULT 0,
        terakhir_diperbarui_streak DATE NULL,
        reset_token VARCHAR(255) NULL,
        reset_token_expiry DATETIME NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await connection.query(createUsersTable);
    console.log('Users table created.');

    const createCategoriesTable = `
      CREATE TABLE categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `;
    await connection.query(createCategoriesTable);
    console.log('Categories table created.');

    const createTransactionsTable = `
      CREATE TABLE transactions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        category_id INT NOT NULL,
        type ENUM('income', 'expense') NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        description TEXT,
        tags VARCHAR(255),
        date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
      )
    `;
    await connection.query(createTransactionsTable);
    console.log('Transactions table created.');

    // Add some default global categories (user_id = null)
    const defaultCategories = [
      ['Food', null],
      ['Transport', null],
      ['Salary', null],
      ['Utilities', null],
      ['Entertainment', null],
      ['Health', null]
    ];
    for (const [name, userId] of defaultCategories) {
      await connection.query('INSERT INTO categories (name, user_id) VALUES (?, ?)', [name, userId]);
    }
    console.log('Default global categories inserted.');

    await connection.end();
    console.log('Database V2 initialization complete.');
  } catch (err) {
    console.error('Error initializing database:', err);
  }
}

initDB();
