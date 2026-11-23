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
    total_spent: spent.toFixed(2)
  };
}

// GET all trips for the logged-in user
router.get('/', authMiddleware, async (req, res) => {
  const userId = req.user.user_id;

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
      [userId]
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
  console.log('req.user =', req.user);   // ← add this
  const { trip_title, total_budget, category_limits } = req.body;
  const userId = req.user.user_id;
  console.log('userId =', userId);       // ← and this

  if (!trip_title || total_budget == null) {
    return res.status(400).json({ error: 'Title and total budget are required' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Create the trip
    const tripResult = await client.query(
      `INSERT INTO trip (user_id, trip_title, total_budget)
       VALUES ($1, $2, $3)
       RETURNING trip_id, trip_title, total_budget`,
      [userId, trip_title, total_budget]
    );

    const trip = tripResult.rows[0];

    // Handle category limits (supports one object or an array)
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

    // Match your example response (single object if only one limit)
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

module.exports = router;