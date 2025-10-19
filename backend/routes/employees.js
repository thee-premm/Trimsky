// backend/routes/employees.js
const express = require('express');
const pool = require('../db');
const bcrypt = require('bcryptjs');

const router = express.Router();

// === GET ALL EMPLOYEES ===
// @route   GET /api/employees
// @desc    Sabhi employees ki list fetch karna
router.get('/', async (req, res) => {
    try {
        const allEmployees = await pool.query("SELECT EmployeeID, Name, Contact, Speciality FROM Employee ORDER BY Name");
        res.json(allEmployees.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// === ADD A NEW EMPLOYEE ===
// @route   POST /api/employees
// @desc    Ek naya employee add karna
router.post('/', async (req, res) => {
    const { name, contact, loginId, password, speciality } = req.body;

    if (!name || !contact || !loginId || !password) {
        return res.status(400).json({ msg: 'Please provide all required fields.' });
    }

    try {
        const userExists = await pool.query("SELECT * FROM Employee WHERE LoginID = $1 OR Contact = $2", [loginId, contact]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ msg: 'An employee with this Login ID or Contact already exists.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newEmployee = await pool.query(
            "INSERT INTO Employee (Name, Contact, LoginID, Password, Speciality) VALUES ($1, $2, $3, $4, $5) RETURNING EmployeeID, Name, Contact, Speciality",
            [name, contact, loginId, hashedPassword, speciality]
        );

        res.status(201).json(newEmployee.rows[0]);

    } catch (err) {
        console.error("Add Employee Error:", err.message);
        res.status(500).send('Server Error');
    }
});

// Yahan par hum baad mein employee ko delete/update karne ke routes add kar sakte hain.

module.exports = router;
