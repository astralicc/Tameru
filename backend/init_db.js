const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDB() {
  try {
    const dbName = process.env.MYSQLDATABASE || process.env.DB_NAME || 'tameru_db';
    
    // Prefer Public URL for local development compatibility
    const connectionUri = process.env.MYSQL_PUBLIC_URL || process.env.MYSQL_URL;
    
    let connection;
    if (connectionUri) {
      connection = await mysql.createConnection(connectionUri);
      console.log('Terhubung ke MySQL via URI.');
    } else {
      connection = await mysql.createConnection({
        host: process.env.MYSQLHOST || process.env.DB_HOST || 'localhost',
        user: process.env.MYSQLUSER || process.env.DB_USER || 'root',
        password: process.env.MYSQLPASSWORD || process.env.DB_PASSWORD || '',
        port: process.env.MYSQLPORT || 3306
      });
      console.log('Terhubung ke server MySQL.');
      
      // Try to create database if it doesn't exist (might fail on some RDS-like hosts)
      try {
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
        console.log(`Database ${dbName} dipastikan ada.`);
      } catch (err) {
        console.warn(`Gagal membuat database ${dbName} (mungkin sudah ada atau tidak ada izin):`, err.message);
      }
      
      await connection.changeUser({ database: dbName });
    }

    console.log(`Menggunakan database: ${dbName}`);

    const createUsersTable = `
CREATE TABLE IF NOT EXISTS users (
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
      CREATE TABLE IF NOT EXISTS categories (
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
      CREATE TABLE IF NOT EXISTS transactions (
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
