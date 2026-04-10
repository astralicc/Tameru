const pool = require('../db');
const { format } = require('fast-csv');

exports.getSummary = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
      FROM transactions WHERE user_id = ?
    `, [req.session.userId]);

    const total_income = parseFloat(rows[0].total_income) || 0;
    const total_expense = parseFloat(rows[0].total_expense) || 0;
    const balance = total_income - total_expense;

    res.json({ total_income, total_expense, balance });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCategoryBreakdown = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.name as category, SUM(t.amount) as total 
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ? AND t.type = 'expense'
      GROUP BY c.id
      ORDER BY total DESC
    `, [req.session.userId]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getMonthlySummary = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        DATE_FORMAT(date, '%Y-%m') as month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
      FROM transactions WHERE user_id = ?
      GROUP BY month
      ORDER BY month ASC
    `, [req.session.userId]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.exportCSV = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT t.id, t.date, t.type, t.amount, COALESCE(c.name, 'Uncategorized') as category, t.description, t.tags
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
      ORDER BY t.date DESC
    `, [req.session.userId]);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="transactions.csv"');

    // Explicitly define headers so they always appear even if rows is empty
    const headers = ['id', 'date', 'type', 'amount', 'category', 'description', 'tags'];
    const csvStream = format({ headers, writeHeaders: true });
    csvStream.pipe(res);
    rows.forEach(row => csvStream.write([
      row.id,
      row.date,
      row.type,
      row.amount,
      row.category,
      row.description,
      row.tags,
    ]));
    csvStream.end();

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
