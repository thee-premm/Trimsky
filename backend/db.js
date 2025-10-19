// backend/db.js
require('dotenv').config();
const { Pool } = require('pg');

// .env file se database ki details lekar ek connection pool banata hai
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// Is pool ko export karein taaki doosri files iska istemal kar sakein
module.exports = pool;

