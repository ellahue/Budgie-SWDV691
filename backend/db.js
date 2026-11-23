const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

module.exports = pool;
const createTables = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS "user" (
      user_id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      name VARCHAR(100)
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS "trip" (
      trip_id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES "user"(user_id) ON DELETE CASCADE,
      trip_title VARCHAR(100) UNIQUE NOT NULL,
      total_budget NUMERIC(10, 2) NOT NULL
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS "category_limit" (
      category_limit_id SERIAL PRIMARY KEY,
      trip_id INTEGER REFERENCES "trip"(trip_id) ON DELETE CASCADE,
      category VARCHAR(50) NOT NULL,
      limit_amount NUMERIC(12,2) NOT NULL
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS "expense" (
      expense_id SERIAL PRIMARY KEY,
      trip_id INTEGER REFERENCES "trip"(trip_id) ON DELETE CASCADE,
      amount NUMERIC(12, 2) NOT NULL,
      category VARCHAR(50) DEFAULT 'Uncategorized',
      title VARCHAR(50) NOT NULL,
      date DATE NOT NULL,
      description TEXT
    );
  `);
};

createTables();