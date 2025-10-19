// backend/routes/services.js
const express = require('express');
const pool = require('../db');
const router = express.Router();

// @route   GET /api/services
// @desc    Saari services ki list fetch karna
router.get('/', async (req, res) => {
    try {
        const services = await pool.query("SELECT * FROM Services ORDER BY ServiceName");
        res.json(services.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
