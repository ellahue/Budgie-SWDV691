const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

//import both the router and the authMiddleware from auth.js
const { router: authRouter } = require('./auth');
const tripsRouter = require('./trips');
const expensesRouter = require('./expenses');

// Mount routes
app.use('/api/auth', authRouter);
app.use('/api/trips', tripsRouter);
// For POST /api/trips/:trip_id/expenses and GET /api/trips/:trip_id/expenses
app.use('/api/trips/:trip_id/expenses', expensesRouter);
// For PUT /api/expenses/:expense_id and DELETE /api/expenses/:expense_id
app.use('/api/expenses', expensesRouter);


// Test route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Budgie backend is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const pool = require('./db');