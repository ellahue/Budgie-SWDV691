const express = require('express');
const router = express.Router({ mergeParams: true });
const { authMiddleware } = require('./auth');
const pool = require('./db');

// POST /api/trips/:trip_id/expenses
//log a new expense
router.post('/', authMiddleware, async (req, res) => {
  const { trip_id } = req.params;
  const { amount, category, title, description, date } = req.body;
  const user_id = req.user.user_id;

  if (!amount || !category) {
    return res.status(400).json({ error: 'Amount and category are required' });
  }
  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ error: 'Amount must be a positive number' });
  }

  try {
    const tripCheck = await pool.query(
      'SELECT trip_id FROM "trip" WHERE trip_id = $1 AND user_id = $2',
      [trip_id, user_id]
    );
    if (tripCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const result = await pool.query(
      `INSERT INTO expense (trip_id, amount, category, title, date, description)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING expense_id, trip_id, amount, category, title, description, date`,
      [trip_id, amount, category, title, date || new Date().toISOString().split('T')[0], description || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not add expense' });
  }
});

// GET /api/trips/:trip_id/expenses
router.get('/', authMiddleware, async (req, res) => {
  const { trip_id } = req.params;
  const user_id = req.user.user_id;

  try {
    const tripCheck = await pool.query(
      'SELECT trip_id FROM "trip" WHERE trip_id = $1 AND user_id = $2',
      [trip_id, user_id]
    );
    if (tripCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const result = await pool.query(
      `SELECT expense_id, amount, category, title, description, date
       FROM expense
       WHERE trip_id = $1
       ORDER BY date DESC`,
      [trip_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not get expenses' });
  }
});

// PUT /api/expenses/:expense_id
router.put('/:expense_id', authMiddleware, async (req, res) => {
  const { expense_id } = req.params;
  const { amount, category, title, description, date } = req.body;
  const user_id = req.user.user_id;

  if (amount != null && (isNaN(amount) || amount <= 0)) {
    return res.status(400).json({ error: 'Amount must be a positive number' });
  }

  try {
    // Check the expense exists and the user has access to its trip
    const check = await pool.query(
      `SELECT e.expense_id, e.trip_id
       FROM expense e
       JOIN trip t ON e.trip_id = t.trip_id
       WHERE e.expense_id = $1 AND t.user_id = $2`,
      [expense_id, user_id]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const result = await pool.query(
      `UPDATE expense
       SET amount = COALESCE($1, amount),
           category = COALESCE($2, category),
           title = COALESCE($3, title),
           description = COALESCE($4, description),
           date = COALESCE($5, date)
       WHERE expense_id = $6
       RETURNING expense_id, trip_id, amount, category, title, description, date`,
      [amount, category, title, description, date, expense_id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not update expense' });
  }
});

// DELETE /api/expenses/:expense_id
router.delete('/:expense_id', authMiddleware, async (req, res) => {
  const { expense_id } = req.params;
  const user_id = req.user.user_id;

  try {
    const check = await pool.query(
      `SELECT e.expense_id
       FROM  expense e
       JOIN "trip" t ON e.trip_id = t.trip_id
       WHERE e.expense_id = $1 AND t.user_id = $2`,
      [expense_id, user_id]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    await pool.query('DELETE FROM expense WHERE expense_id = $1', [expense_id]);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not delete expense' });
  }
});


module.exports = router;