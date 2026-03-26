const pool = require('../db');

exports.getTransactions = async (req, res) => {
  try {
    const { type, category_id, start_date, end_date, search } = req.query;
    
    let query = `
      SELECT t.*, c.name as category_name 
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
    `;
    const params = [req.session.userId];

    if (type) {
      query += ` AND t.type = ?`;
      params.push(type);
    }
    if (category_id) {
      query += ` AND t.category_id = ?`;
      params.push(category_id);
    }
    if (start_date) {
      query += ` AND t.date >= ?`;
      params.push(start_date);
    }
    if (end_date) {
      query += ` AND t.date <= ?`;
      params.push(end_date);
    }
    if (search) {
      query += ` AND (t.description LIKE ? OR t.tags LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY t.date DESC, t.created_at DESC`;

    const [transactions] = await pool.query(query, params);
    res.json(transactions);
  } catch (err) {
    console.error('Get transactions error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addTransaction = async (req, res) => {
  try {
    const { type, amount, category_id, description, tags, date } = req.body;

    if (!type || !amount || !category_id || !date) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const parsedAmount = parseFloat(amount);
    const parsedCategoryId = parseInt(category_id);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    const [result] = await pool.query(
      'INSERT INTO transactions (user_id, type, amount, category_id, description, tags, date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.session.userId, type, parsedAmount, parsedCategoryId, description || null, tags || null, date]
    );

    const [newTransaction] = await pool.query(`
      SELECT t.*, c.name as category_name FROM transactions t 
      JOIN categories c ON t.category_id = c.id
      WHERE t.id = ?
    `, [result.insertId]);
    
    res.status(201).json(newTransaction[0]);
  } catch (err) {
    console.error('Add transaction error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateTransaction = async (req, res) => {
  try {
    const id = req.params.id;
    const { type, amount, category_id, description, tags, date } = req.body;
    
    const [tx] = await pool.query('SELECT * FROM transactions WHERE id = ? AND user_id = ?', [id, req.session.userId]);
    if (tx.length === 0) return res.status(404).json({ message: 'Transaction not found' });

    await pool.query(
      'UPDATE transactions SET type=?, amount=?, category_id=?, description=?, tags=?, date=? WHERE id=?',
      [type, amount, category_id, description, tags, date, id]
    );

    res.json({ message: 'Transaction updated successfully' });
  } catch (err) {
    console.error('Update transaction error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const id = req.params.id;
    const [result] = await pool.query('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, req.session.userId]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ message: 'Transaction removed' });
  } catch (err) {
    console.error('Delete transaction error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
