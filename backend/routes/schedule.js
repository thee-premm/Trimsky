// backend/routes/schedule.js
const express = require('express');
const pool = require('../db');
const router = express.Router();

// === GET SCHEDULE & SLOTS FOR A SPECIFIC DATE ===
// @route   GET /api/schedule/:date (e.g., /api/schedule/2025-10-19)
// @desc    Ek particular date ke liye sabhi employees aur unke slots fetch karna
router.get('/:date', async (req, res) => {
    const { date } = req.params;
    try {
        // Yeh ek advanced SQL query hai jo PostgreSQL ki power use karti hai.
        const scheduleQuery = `
            SELECT
                e.EmployeeID,
                e.Name,
                e.Speciality,
                json_agg(
                    json_build_object(
                        'slotid', s.SlotID,
                        'starttime', s.StartTime,
                        'endtime', s.EndTime,
                        'isbooked', s.IsBooked
                    ) ORDER BY s.StartTime
                ) as slots
            FROM Employee e
            JOIN ScheduleDetails sd ON e.EmployeeID = sd.EmployeeID
            JOIN Schedule sch ON sd.ScheduleID = sch.ScheduleID
            JOIN Slots s ON sd.DetailID = s.DetailID
            WHERE sch.Date = $1
            GROUP BY e.EmployeeID, e.Name, e.Speciality
            ORDER BY e.Name;
        `;
        
        const scheduleForDay = await pool.query(scheduleQuery, [date]);
        res.json(scheduleForDay.rows);

    } catch (err) {
        console.error("Fetch Schedule Error:", err.message);
        res.status(500).send('Server Error');
    }
});


// === SET SCHEDULE AND GENERATE SLOTS ===
// @route   POST /api/schedule
// @desc    Admin ek employee ke liye daily schedule set karega
router.post('/', async (req, res) => {
    const { employeeId, date, startTime, endTime, breakStart } = req.body;
    const breakEndHour = parseInt(breakStart.split(':')[0]) + 1;
    const breakEnd = `${breakEndHour.toString().padStart(2, '0')}:00`;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        let schedule = await client.query("SELECT * FROM Schedule WHERE Date = $1", [date]);
        let scheduleId;
        if (schedule.rows.length === 0) {
            const adminId = 1; 
            const newSchedule = await client.query("INSERT INTO Schedule (AdminID, Date, OpenTime, CloseTime) VALUES ($1, $2, '09:00', '21:00') RETURNING ScheduleID", [adminId, date]);
            scheduleId = newSchedule.rows[0].scheduleid;
        } else {
            scheduleId = schedule.rows[0].scheduleid;
        }
        const scheduleDetails = await client.query("INSERT INTO ScheduleDetails (ScheduleID, EmployeeID, StartTime, EndTime, BreakStart, BreakEnd) VALUES ($1, $2, $3, $4, $5, $6) RETURNING DetailID", [scheduleId, employeeId, startTime, endTime, breakStart, breakEnd]);
        const detailId = scheduleDetails.rows[0].detailid;
        const slotsToInsert = [];
        let currentHour = parseInt(startTime.split(':')[0]);
        const endHour = parseInt(endTime.split(':')[0]);
        const breakHour = parseInt(breakStart.split(':')[0]);
        while (currentHour < endHour) {
            if (currentHour !== breakHour) {
                slotsToInsert.push(`(${detailId}, '${currentHour.toString().padStart(2, '0')}:00:00', '${currentHour.toString().padStart(2, '0')}:30:00')`);
                slotsToInsert.push(`(${detailId}, '${currentHour.toString().padStart(2, '0')}:30:00', '${(currentHour + 1).toString().padStart(2, '0')}:00:00')`);
            }
            currentHour++;
        }
        if (slotsToInsert.length > 0) {
            const slotsQuery = "INSERT INTO Slots (DetailID, StartTime, EndTime) VALUES " + slotsToInsert.join(', ');
            await client.query(slotsQuery);
        }
        await client.query('COMMIT');
        res.status(201).json({ msg: `Schedule and ${slotsToInsert.length} slots generated successfully for employee.` });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error("Schedule Generation Error:", err.message);
        res.status(500).send('Server Error');
    } finally {
        client.release();
    }
});

module.exports = router;

