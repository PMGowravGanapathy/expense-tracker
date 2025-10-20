const pool = require('../config/db');

const Expense = {
  async create(expenseData) {
    const { user_id, amount, category, description, date } = expenseData;
    
    const query = `
      INSERT INTO expenses (user_id, amount, category, description, date) 
      VALUES ($1, $2, $3, $4, $5) 
      RETURNING *
    `;
    
    const result = await pool.query(query, [user_id, amount, category, description, date]);
    return result.rows[0];
  },

  async findByUserId(userId) {
    const query = 'SELECT * FROM expenses WHERE user_id = $1 ORDER BY date DESC';
    const result = await pool.query(query, [userId]);
    return result.rows;
  },

  async update(id, userId, expenseData) {
    const { amount, category, description, date } = expenseData;
    
    const query = `
      UPDATE expenses 
      SET amount = $1, category = $2, description = $3, date = $4, updated_at = CURRENT_TIMESTAMP
      WHERE id = $5 AND user_id = $6 
      RETURNING *
    `;
    
    const result = await pool.query(query, [amount, category, description, date, id, userId]);
    return result.rows[0];
  },

  async delete(id, userId) {
    const query = 'DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING *';
    const result = await pool.query(query, [id, userId]);
    return result.rows[0];
  },

  async getMonthlySummary(userId, year, month) {
    const query = `
      SELECT 
        category,
        SUM(amount) as total_amount,
        COUNT(*) as transaction_count
      FROM expenses 
      WHERE user_id = $1 AND EXTRACT(YEAR FROM date) = $2 AND EXTRACT(MONTH FROM date) = $3
      GROUP BY category
      ORDER BY total_amount DESC
    `;
    
    const result = await pool.query(query, [userId, year, month]);
    return result.rows;
  }
};

module.exports = Expense;