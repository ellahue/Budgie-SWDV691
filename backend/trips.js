const express = require('express');
const router = express.Router();
const { authMiddleware } = require('./auth');
const pool = require('./db');

function calculateBudget(totalBudget, totalSpent) {
  const budget = parseFloat(totalBudget) || 0;
  const spent = parseFloat(totalSpent) || 0;
  const remaining = budget - spent;
  const percentUsed = budget > 0
    ? Math.round((spent / budget) * 1000) / 10
    : 0;

  return {
    remaining: remaining.toFixed(2),
    percent_used: percentUsed,
    total_spent: spent.toFixed(2),
    over_budget: remaining < 0
  };
}

// GET all trips for the logged-in user
router.get('/', authMiddleware, async (req, res) => {
  const user_id = req.user.user_id;

  try {
    const result = await pool.query(
      `SELECT
         t.trip_id,
         t.trip_title,
         t.total_budget,
         COALESCE(SUM(e.amount), 0) AS total_spent
       FROM trip t
       LEFT JOIN expense e ON t.trip_id = e.trip_id
       WHERE t.user_id = $1
       GROUP BY t.trip_id
       ORDER BY trip_id DESC`,
      [user_id]
    );

    const trips = result.rows.map(trip => ({
      trip_id: trip.trip_id,
      trip_title: trip.trip_title,
      ...calculateBudget(trip.total_budget, trip.total_spent)
    }));

    res.json(trips);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not get trips' });
  }
});

// CREATE a trip
router.post('/', authMiddleware, async (req, res) => {
  console.log('req.user =', req.user);
  const { trip_title, total_budget, category_limits } = req.body;
  const user_id = req.user.user_id;
  console.log('user_id =', user_id);

  if (!trip_title || total_budget == null) {
    return res.status(400).json({ error: 'Title and total budget are required' });
  }

  const existing = await pool.query(
      'SELECT trip_id FROM trip WHERE user_id = $1 AND LOWER(trip_title) = LOWER($2)',
      [user_id, trip_title]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'You already have a trip with this name' });
    }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const tripResult = await client.query(
      `INSERT INTO trip (user_id, trip_title, total_budget)
       VALUES ($1, $2, $3)
       RETURNING trip_id, trip_title, total_budget`,
      [user_id, trip_title, total_budget]
    );

    const trip = tripResult.rows[0];

    let savedLimits = [];
    const limitsArray = Array.isArray(category_limits)
      ? category_limits
      : (category_limits ? [category_limits] : []);

    for (const limit of limitsArray) {
      if (limit.category && limit.limit_amount != null) {
        const limitResult = await client.query(
          `INSERT INTO category_limit (trip_id, category, limit_amount)
           VALUES ($1, $2, $3)
           RETURNING category_limit_id, category, limit_amount`,
          [trip.trip_id, limit.category, limit.limit_amount]
        );
        savedLimits.push(limitResult.rows[0]);
      }
    }

    await client.query('COMMIT');

    const responseLimits = savedLimits.length === 1 ? savedLimits[0] : savedLimits;

    res.status(201).json({
      trip_id: trip.trip_id,
      trip_title: trip.trip_title,
      total_budget: trip.total_budget,
      category_limits: responseLimits
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Could not create trip' });
  } finally {
    client.release();
  }
});

// GET single trip with calculations for dashboard
router.get('/:trip_id', authMiddleware, async (req, res) => {
  const { trip_id } = req.params;
  const user_id = req.user.user_id;

  try {
    const tripResult = await pool.query(
      `SELECT t.*, COALESCE(SUM(e.amount), 0) AS total_spent
       FROM trip t
       LEFT JOIN expense e ON t.trip_id = e.trip_id
       WHERE t.trip_id = $1 AND t.user_id = $2
       GROUP BY t.trip_id`,
      [trip_id, user_id]
    );

    if (tripResult.rows.length === 0) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const trip = tripResult.rows[0];
    const calc = calculateBudget(trip.total_budget, trip.total_spent);

    const catResult = await pool.query(
      `SELECT
         e.category,
         SUM(e.amount) AS spent,
         cl.limit_amount AS limit
       FROM expense e
       LEFT JOIN category_limit cl
         ON e.trip_id = cl.trip_id AND e.category = cl.category
       WHERE e.trip_id = $1
       GROUP BY e.category, cl.limit_amount`,
      [trip_id]
    );

    const category_breakdown = catResult.rows.map(row => {
      const spent = parseFloat(row.spent);
      const percent = calc.total_spent > 0 ? Math.round((spent / calc.total_spent) * 1000) / 10 : 0;
      const limit = row.limit ? parseFloat(row.limit) : null;
      return {
        category: row.category,
        spent: parseFloat(spent.toFixed(2)),
        percent,
        limit,
        over_limit: limit !== null && spent > limit
      };
    });

    // Category limits list
    const limitsResult = await pool.query(
      `SELECT category_limit_id, category, limit_amount FROM category_limit WHERE trip_id = $1`,
      [trip_id]
    );

    res.json({
      trip_id: trip.trip_id,
      trip_title: trip.trip_title,
      total_budget: parseFloat(trip.total_budget),
      ...calc,
      category_breakdown,
      category_limits: limitsResult.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not get trip' });
  }
});

// PUT /api/trips/:trip_id (edit trip)
router.put('/:trip_id', authMiddleware, async (req, res) => {
  const { trip_id } = req.params;
  const { trip_title, total_budget, category_limits } = req.body;
  const user_id = req.user.user_id;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const updateResult = await client.query(
      `UPDATE trip
       SET trip_title = COALESCE($1, trip_title),
           total_budget = COALESCE($2, total_budget)
       WHERE trip_id = $3 AND user_id = $4
       RETURNING trip_id`,
      [trip_title, total_budget, trip_id, user_id]
    );

    if (updateResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Trip not found' });
    }

    if (category_limits) {
      const limitsArray = Array.isArray(category_limits)
      ? category_limits
      : [category_limits];
      await client.query('DELETE FROM category_limit WHERE trip_id = $1', [trip_id]);
      for (const limit of limitsArray) {
        if (limit.category && limit.limit_amount != null) {
          await client.query(
            `INSERT INTO category_limit (trip_id, category, limit_amount)
            VALUES ($1, $2, $3)`,
            [trip_id, limit.category, limit.limit_amount]
          );
        }
      }
    }

    await client.query('COMMIT');

    res.json({ message: 'Updated', trip_id: trip_id });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Could not update trip' });
  } finally {
    client.release();
  }
});

module.exports = router;