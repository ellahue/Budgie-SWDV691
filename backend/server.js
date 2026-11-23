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

// Mount routes
app.use('/api/auth', authRouter);
app.use('/api/trips', tripsRouter);

// Test route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Budgie backend is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});