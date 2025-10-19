// backend/routes/auth.js
const express = require('express');
const pool = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

// === UNIVERSAL REGISTER API ===
// @route   POST /api/auth/register
router.post('/register', async (req, res) => {
    // 1. Frontend se saara data nikalna
    const { role, fullName, contact, loginId, password } = req.body;

    if (!role || !fullName || !contact || !loginId || !password) {
        return res.status(400).json({ msg: 'Please provide all required fields.' });
    }

    // 2. Role ke hisab se table ka naam set karna
    let tableName = '';
    const roleName = role.toLowerCase();
    switch (roleName) {
        case 'customer': tableName = 'Customer'; break;
        case 'employee': tableName = 'Employee'; break;
        case 'admin': tableName = 'Admin'; break;
        default: return res.status(400).json({ msg: 'Invalid role specified.' });
    }

    try {
        // 3. Check karna ki user pehle se exist to nahi karta
        const userExistsQuery = `SELECT * FROM ${tableName} WHERE LoginID = $1 OR Contact = $2`;
        const userExists = await pool.query(userExistsQuery, [loginId, contact]);

        if (userExists.rows.length > 0) {
            return res.status(400).json({ msg: `A user with this Login ID or Contact already exists in the ${roleName} table.` });
        }

        // 4. Password ko hash karna
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 5. Naye user ko sahi table mein INSERT karna
        const insertQuery = `INSERT INTO ${tableName} (Name, Contact, LoginID, Password) VALUES ($1, $2, $3, $4) RETURNING *`;
        const newUser = await pool.query(insertQuery, [fullName, contact, loginId, hashedPassword]);

        // 6. Success response bhejna
        res.status(201).json({
            msg: `${role} registered successfully!`,
            user: {
                id: newUser.rows[0][`${tableName}ID`.toLowerCase()],
                name: newUser.rows[0].name,
                loginId: newUser.rows[0].loginid
            }
        });

    } catch (err) {
        console.error("Universal Registration Error:", err.message);
        res.status(500).send('Server Error');
    }
});


// === UNIVERSAL LOGIN API (No changes needed here) ===
router.post('/login', async (req, res) => {
    const { role, loginId, password } = req.body;
    if (!role || !loginId || !password) { return res.status(400).json({ msg: 'Please provide all credentials.' }); }
    let table = ''; let idColumn = ''; const roleName = role.toLowerCase();
    switch (roleName) {
        case 'customer': table = 'Customer'; idColumn = 'CustomerID'; break;
        case 'employee': table = 'Employee'; idColumn = 'EmployeeID'; break;
        case 'admin': table = 'Admin'; idColumn = 'AdminID'; break;
        default: return res.status(400).json({ msg: 'Invalid role specified.' });
    }
    try {
        const query = `SELECT * FROM ${table} WHERE LoginID = $1`;
        const userResult = await pool.query(query, [loginId]);
        if (userResult.rows.length === 0) { return res.status(400).json({ msg: 'Invalid credentials. User not found.' });}
        const user = userResult.rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) { return res.status(400).json({ msg: 'Invalid credentials. Password incorrect.' }); }
        const payload = { user: { id: user[idColumn.toLowerCase()], name: user.name, role: roleName }};
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: payload.user });
        });
    } catch (err) {
        console.error("Login Error:", err.message);
        res.status(500).send('Server Error');
    }
});


module.exports = router;

