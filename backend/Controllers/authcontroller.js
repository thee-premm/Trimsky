import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';

export const loginUser = async (req, res) => {
  const { loginID, password, role } = req.body;

  let table = '';
  if (role === 'customer') table = 'Customer';
  else if (role === 'employee') table = 'Employee';
  else if (role === 'admin') table = 'Admin';
  else return res.status(400).json({ msg: 'Invalid role' });

  try {
    const result = await pool.query(`SELECT * FROM ${table} WHERE LoginID = $1`, [loginID]);
    if (result.rows.length === 0) return res.status(401).json({ msg: 'User not found' });

    const user = result.rows[0];
    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(401).json({ msg: 'Wrong password' });

    const token = jwt.sign(
      { id: user[`${role}id`], role },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({ token, user: { name: user.name, role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
};
